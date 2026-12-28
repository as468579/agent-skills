#!/usr/bin/env node
/**
 * ui-verify capability probe (zero external dependencies, Node >= 18 ESM).
 * Detects repo Playwright, axe-core, Testing Library, Storybook, and live localhost server.
 * Does NOT install packages and does NOT launch system Chrome/Edge binaries.
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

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

function readJsonSafe(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function checkUrl(urlStr) {
  return new Promise((resolve) => {
    if (!urlStr) return resolve(false);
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

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const repoDir = path.resolve(opts.repo || process.cwd());
  const pkg = readJsonSafe(path.join(repoDir, 'package.json')) || {};
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const hasMod = (m) => fs.existsSync(path.join(repoDir, 'node_modules', ...m.split('/')));

  const playwrightInstalled = hasMod('playwright') || hasMod('@playwright/test');
  const axeInstalled = hasMod('axe-core') || hasMod('@axe-core/playwright');
  const testingLibrary = Boolean(deps['@testing-library/react'] || deps['@testing-library/vue'] || deps['@testing-library/dom']);
  const storybookAvailable = Boolean(fs.existsSync(path.join(repoDir, '.storybook')) || deps.storybook || deps['@ladle/react']);
  const urlReachable = await checkUrl(opts.url);

  let recommendedCliTier = 'T1-static-only';
  if (playwrightInstalled) recommendedCliTier = 'T2-playwright';
  else if (testingLibrary) recommendedCliTier = 'T1.5-dom-test';

  console.log(
    JSON.stringify(
      {
        ok: true,
        repo: repoDir,
        node_version: process.version,
        playwright_in_node_modules: playwrightInstalled,
        axe_in_node_modules: axeInstalled,
        testing_library_available: testingLibrary,
        storybook_available: storybookAvailable,
        live_server_reachable: urlReachable,
        recommended_cli_tier: recommendedCliTier,
        note: 'Prefer T2-mcp when platform Browser MCP (e.g., Chrome DevTools MCP) is active in session; otherwise use recommended_cli_tier.',
      },
      null,
      2
    )
  );
}

main();
