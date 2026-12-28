#!/usr/bin/env node
/**
 * ui-verify report aggregator (zero external dependencies, Node >= 18 ESM).
 * Merges static + render results, binds current workspace tree_hash, caps critic keyframes <= 6,
 * and writes canonical `03-verify.json`.
 *
 * Usage: node report.mjs --repo <dir> --run <runDir> --static <static.json> [--render <render.json>]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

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
  if (!p || !fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function computeWorkspaceHash(repoDir) {
  try {
    const inside = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: repoDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (inside === 'true') {
      const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repoDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      const lines = status.split(/\r?\n/).filter((l) => l && !l.includes('.ui-studio/runs/'));
      const hash = crypto.createHash('sha1').update(head + '\n');
      for (const line of lines) {
        const rel = line.slice(3).trim().replace(/^"|"$/g, '');
        const full = path.join(repoDir, rel);
        hash.update(line + '\n');
        if (fs.existsSync(full) && fs.statSync(full).isFile()) hash.update(fs.readFileSync(full));
      }
      return hash.digest('hex');
    }
  } catch {
    // Fallback below
  }
  return 'non-git-' + crypto.createHash('sha1').update(repoDir).digest('hex').slice(0, 12);
}

function selectKeyframes(screenshots) {
  if (!Array.isArray(screenshots) || screenshots.length <= 6) return screenshots || [];
  const picked = [];
  const tryPick = (pred) => {
    const found = screenshots.find((s) => pred(s) && !picked.includes(s));
    if (found && picked.length < 6) picked.push(found);
  };
  tryPick((s) => s.viewport >= 1280 && s.state === 'default');
  tryPick((s) => s.viewport === 375 && s.state === 'default');
  tryPick((s) => s.state === 'error');
  tryPick((s) => s.state === 'empty');
  tryPick((s) => s.state === 'stress-cjk');
  for (const s of screenshots) {
    if (picked.length >= 6) break;
    if (!picked.includes(s)) picked.push(s);
  }
  return picked;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const repoDir = path.resolve(opts.repo || process.cwd());
  const runDir = path.resolve(opts.run || path.join(repoDir, '.ui-studio', 'runs', 'adhoc'));
  const staticRep = readJsonSafe(opts.static ? path.resolve(opts.static) : path.join(runDir, 'static-verify.json')) || { findings: [] };
  const renderRep = readJsonSafe(opts.render ? path.resolve(opts.render) : path.join(runDir, 'render-verify.json'));

  const findings = [...(staticRep.findings || []), ...(renderRep?.findings || [])];
  const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const f of findings) counts[f.severity] = (counts[f.severity] || 0) + 1;

  const tier = opts.tier || renderRep?.tier || 'T1-static-only';
  const visualVerified = Boolean(renderRep?.visual_verified) && tier.startsWith('T2');
  const envFlags = [...new Set(renderRep?.env_flags || [])];
  const screenshots = renderRep?.screenshots || [];
  const keyframes = selectKeyframes(screenshots);

  const report = {
    version: 1,
    tree_hash: computeWorkspaceHash(repoDir),
    tier,
    visual_verified: visualVerified,
    env_flags: envFlags,
    counts,
    findings,
    screenshots_total: screenshots.length,
    keyframe_screenshots: keyframes,
    generated_at: new Date().toISOString(),
  };

  const outPath = path.resolve(opts.out || path.join(runDir, '03-verify.json'));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main();
