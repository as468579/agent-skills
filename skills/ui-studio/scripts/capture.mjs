#!/usr/bin/env node
/**
 * ui-verify single-process browser render & DOM probe (zero bundled dependencies, Node >= 18 ESM).
 * - Dynamically imports ONLY the repo's existing node_modules/playwright (and optional axe-core).
 * - Never installs packages and never launches unapproved system Chrome/Edge binaries.
 * - Starts/reuses localhost dev server inside ONE process and kills the entire tree in `finally`.
 *
 * Usage: node capture.mjs --repo <dir> --run <runDir> --spec <01-spec.md> [--url <http://localhost:port>]
 */

import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import http from 'node:http';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';

const FREEZE_CSS = `
*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  caret-color: transparent !important;
  scroll-behavior: auto !important;
}
`;

const SVG_STUB = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cbd5e1"/></svg>';

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t.startsWith('--')) {
      const k = t.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        opts[k] = next;
        i++;
      } else {
        opts[k] = true;
      }
    }
  }
  return opts;
}

function sha1(s) {
  return crypto.createHash('sha1').update(String(s), 'utf8').digest('hex');
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
    srv.on('error', reject);
  });
}

function isUrlReady(urlStr) {
  return new Promise((resolve) => {
    try {
      const req = http.get(urlStr, { timeout: 2000 }, (res) => {
        res.resume();
        resolve(res.statusCode >= 200 && res.statusCode < 500);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });
    } catch {
      resolve(false);
    }
  });
}

async function waitForServer(urlStr, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isUrlReady(urlStr)) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function killTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/T', '/F', '/PID', String(child.pid)], { stdio: 'ignore' });
    } else {
      process.kill(-child.pid, 'SIGTERM');
    }
  } catch {
    try {
      child.kill('SIGKILL');
    } catch {
      // Already exited
    }
  }
}

function loadContract(specPath) {
  if (!specPath || !fs.existsSync(specPath)) {
    return { viewports: [320, 375, 768, 1280], target_route: '/', states: [{ id: 'default', trigger: 'url' }], interactions: [] };
  }
  const md = fs.readFileSync(specPath, 'utf8');
  const m = md.match(/```json\s+ui-contract\s*\r?\n([\s\S]*?)```/);
  if (!m) return { viewports: [320, 375, 768, 1280], target_route: '/', states: [{ id: 'default', trigger: 'url' }], interactions: [] };
  return JSON.parse(m[1]);
}

async function loadRepoPlaywright(repoDir) {
  for (const pkg of ['playwright', '@playwright/test']) {
    const entry = path.join(repoDir, 'node_modules', ...pkg.split('/'), 'index.mjs');
    const cjsEntry = path.join(repoDir, 'node_modules', ...pkg.split('/'), 'index.js');
    const target = fs.existsSync(entry) ? entry : fs.existsSync(cjsEntry) ? cjsEntry : null;
    if (target) {
      try {
        const mod = await import(pathToFileURL(target).href);
        if (mod.chromium || mod.default?.chromium) return mod.chromium ? mod : mod.default;
      } catch {
        // Try next candidate
      }
    }
  }
  return null;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const repoDir = path.resolve(opts.repo || process.cwd());
  const runDir = path.resolve(opts.run || path.join(repoDir, '.ui-studio', 'runs', 'adhoc'));
  const shotsDir = path.join(runDir, 'shots');
  fs.mkdirSync(shotsDir, { recursive: true });
  const outPath = path.resolve(opts.out || path.join(runDir, 'render-verify.json'));

  const pw = await loadRepoPlaywright(repoDir);
  if (!pw) {
    const fallback = {
      version: 1,
      tier: 'T1-static-only',
      visual_verified: false,
      env_flags: ['env:no-repo-playwright'],
      findings: [],
      screenshots: [],
      note: 'No Playwright found in repo node_modules; skipped browser capture cleanly without installing external packages.',
    };
    fs.writeFileSync(outPath, JSON.stringify(fallback, null, 2) + '\n', 'utf8');
    console.log(JSON.stringify(fallback, null, 2));
    return;
  }

  const contract = loadContract(opts.spec ? path.resolve(opts.spec) : path.join(runDir, '01-spec.md'));
  const cmdsPath = path.join(repoDir, '.ui-studio', 'profile', 'commands.json');
  const cmds = fs.existsSync(cmdsPath) ? JSON.parse(fs.readFileSync(cmdsPath, 'utf8')) : {};
  const fixturesDir = path.join(runDir, 'fixtures');
  const routesMapPath = path.join(fixturesDir, 'routes.json');
  const routesMap = fs.existsSync(routesMapPath) ? JSON.parse(fs.readFileSync(routesMapPath, 'utf8')) : {};

  let baseUrl = opts.url || null;
  let serverChild = null;
  const envFlags = new Set();
  const findings = [];
  const screenshots = [];

  const pushFinding = (rule_id, severity, target, evidence, root_cause_tag, fix_hint) => {
    findings.push({
      id: `${rule_id}-${sha1(target + evidence).slice(0, 8)}`,
      rule_id,
      severity,
      selector: target,
      evidence: String(evidence).slice(0, 180),
      root_cause_tag,
      fix_hint,
      fingerprint: sha1(`${rule_id}|${target}`),
    });
  };

  try {
    if (!baseUrl || !(await isUrlReady(baseUrl))) {
      if (!cmds.dev) {
        envFlags.add('env:no-dev-command');
        const res = { version: 1, tier: 'T1-static-only', visual_verified: false, env_flags: [...envFlags], findings, screenshots };
        fs.writeFileSync(outPath, JSON.stringify(res, null, 2) + '\n', 'utf8');
        console.log(JSON.stringify(res, null, 2));
        return;
      }
      const port = await getFreePort();
      baseUrl = `http://127.0.0.1:${port}`;
      const shellCmd = process.platform === 'win32' ? cmds.dev.replace(/^npm\b/, 'npm.cmd').replace(/^pnpm\b/, 'pnpm.cmd') : cmds.dev;
      serverChild = spawn(shellCmd, {
        cwd: repoDir,
        shell: true,
        detached: process.platform !== 'win32',
        env: { ...process.env, PORT: String(port), BROWSER: 'none' },
        stdio: 'ignore',
      });
      const ready = await waitForServer(baseUrl, 45000);
      if (!ready) {
        envFlags.add('env:server-timeout');
        const res = { version: 1, tier: 'T1-static-only', visual_verified: false, env_flags: [...envFlags], findings, screenshots };
        fs.writeFileSync(outPath, JSON.stringify(res, null, 2) + '\n', 'utf8');
        console.log(JSON.stringify(res, null, 2));
        return;
      }
    }

    const browser = await pw.chromium.launch({ headless: true });
    try {
      const authStorage = path.join(repoDir, '.ui-studio', 'profile', 'auth-storage.json');
      const contextOpts = {
        reducedMotion: 'reduce',
        locale: contract.locale || 'zh-TW',
        timezoneId: 'Asia/Taipei',
      };
      if (fs.existsSync(authStorage)) contextOpts.storageState = authStorage;

      const viewports = Array.isArray(contract.viewports) && contract.viewports.length > 0 ? contract.viewports : [320, 375, 768, 1280];
      const states = Array.isArray(contract.states) && contract.states.length > 0 ? contract.states : [{ id: 'default', trigger: 'url' }];
      const targetRoute = contract.target_route || '/';

      for (const state of states) {
        const context = await browser.newContext(contextOpts);
        const page = await context.newPage();

        // Intercept external non-localhost requests to prevent offline sandbox hangs
        await page.route('**/*', async (route) => {
          const reqUrl = new URL(route.request().url());
          if (!['localhost', '127.0.0.1', '::1'].includes(reqUrl.hostname)) {
            envFlags.add('env:offline-stubbed');
            if (route.request().resourceType() === 'image') {
              return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG_STUB });
            }
            return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
          }
          return route.continue();
        });

        // Apply state interception fixtures from routes.json (zero product-code intrusion)
        const stateRoutes = routesMap[state.id] || [];
        for (const r of stateRoutes) {
          await page.route(r.url, async (route) => {
            if (r.delayMs) await new Promise((res) => setTimeout(res, Math.min(r.delayMs, 3000)));
            const body = r.bodyFile && fs.existsSync(path.join(fixturesDir, r.bodyFile)) ? fs.readFileSync(path.join(fixturesDir, r.bodyFile), 'utf8') : JSON.stringify(r.body ?? {});
            await route.fulfill({ status: r.status || 200, contentType: 'application/json', body });
          });
        }

        const consoleErrors = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', (err) => consoleErrors.push(err.message));

        for (const vp of viewports) {
          const height = vp <= 375 ? 812 : vp <= 768 ? 1024 : 800;
          await page.setViewportSize({ width: vp, height });
          const fullUrl = new URL(state.route || targetRoute, baseUrl).toString();
          await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
          await page.addStyleTag({ content: FREEZE_CSS });
          await page.evaluate(() => document.fonts?.ready);

          // Auth-redirect preflight
          const finalPath = new URL(page.url()).pathname;
          const expectedPath = new URL(fullUrl).pathname;
          const hasLoginForm = await page.evaluate(() => Boolean(document.querySelector('input[type="password"]')));
          if (finalPath !== expectedPath && (/login|signin|auth/i.test(finalPath) || hasLoginForm)) {
            envFlags.add('blocked:auth');
            break;
          }

          // Font availability check
          const cjkFontOk = await page.evaluate(() => (document.fonts ? document.fonts.check('16px "Noto Sans TC"') || document.fonts.check('16px "Microsoft JhengHei"') || document.fonts.check('16px "PingFang TC"') : true));
          if (!cjkFontOk) envFlags.add('env:font-missing');

          // DOM geometry, error overlays, touch targets, overflow
          const probes = await page.evaluate((width) => {
            const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
            const hasOverlay = Boolean(document.querySelector('nextjs-portal, vite-error-overlay, #webpack-dev-server-client-overlay'));
            const smallTargets = [];
            if (width <= 375) {
              for (const el of document.querySelectorAll('button, a, input, select, [role="button"]')) {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44)) {
                  smallTargets.push(`${el.tagName.toLowerCase()}:${Math.round(r.width)}x${Math.round(r.height)}`);
                }
              }
            }
            return { overflow, hasOverlay, smallTargets: smallTargets.slice(0, 5) };
          }, vp);

          if (probes.hasOverlay) pushFinding('V-06', 'P0', `${vp}/${state.id}`, 'Dev error overlay visible on page', 'runtime-crash', 'Resolve build/runtime error overlay.');
          if (probes.overflow) pushFinding('V-07', 'P1', `${vp}/${state.id}`, `Horizontal overflow detected at ${vp}px (${state.id})`, 'layout-overflow', 'Add min-w-0/wrap rules and eliminate fixed widths exceeding viewport.');
          if (probes.smallTargets.length > 0) pushFinding('V-08', 'P1', `${vp}/${state.id}`, `Mobile touch targets < 44x44px: ${probes.smallTargets.join(', ')}`, 'touch-target-small', 'Expand hit targets to >= 44x44px on mobile.');

          if (vp !== 320 || probes.overflow) {
            const shotRel = `shots/${vp}-${state.id}.png`;
            await page.screenshot({ path: path.join(runDir, shotRel), fullPage: false });
            screenshots.push({ viewport: vp, state: state.id, path: shotRel });
          }
        }

        if (consoleErrors.length > 0) {
          pushFinding('V-06', 'P0', state.id, `Console/page errors: ${consoleErrors.slice(0, 3).join(' | ')}`, 'runtime-crash', 'Fix runtime console/hydration errors.');
        }

        await context.close();
        if (envFlags.has('blocked:auth')) break;
      }
    } finally {
      await browser.close();
    }

    const result = {
      version: 1,
      tier: 'T2-playwright',
      visual_verified: !envFlags.has('blocked:auth'),
      env_flags: [...envFlags],
      findings,
      screenshots,
      captured_at: new Date().toISOString(),
    };
    fs.writeFileSync(outPath, JSON.stringify(result, null, 2) + '\n', 'utf8');
    console.log(JSON.stringify(result, null, 2));
  } finally {
    killTree(serverChild);
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
});
