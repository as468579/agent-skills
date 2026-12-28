#!/usr/bin/env node
/**
 * ui-verify offline deterministic static UI scanner (zero external dependencies, Node >= 18 ESM).
 * Scans UI source files against pinned rules V-01..V-14 and optional `.ui-studio/profile/checks.json`.
 * Usage: node checks.mjs --repo <dir> [--files "a.tsx,b.tsx" | --dir <subdir>] [--out <file>]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const UI_EXTS = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html', '.css', '.scss']);
const IGNORE_DIRS = new Set(['node_modules', '.git', '.ui-studio', 'dist', '.next', 'build', 'coverage']);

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

function collectFiles(repoDir, opts) {
  if (opts.files) {
    return String(opts.files)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((f) => (path.isAbsolute(f) ? f : path.resolve(repoDir, f)))
      .filter((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  }
  const root = opts.dir ? path.resolve(repoDir, opts.dir) : repoDir;
  const out = [];
  const walk = (d, depth = 0) => {
    if (depth > 6) return;
    let entries = [];
    try {
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (IGNORE_DIRS.has(e.name)) continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full, depth + 1);
      else if (e.isFile() && UI_EXTS.has(path.extname(e.name).toLowerCase())) {
        if (!/\.(test|spec)\./i.test(e.name)) out.push(full);
      }
    }
  };
  walk(root);
  return out;
}

function loadRepoChecks(repoDir) {
  const p = path.join(repoDir, '.ui-studio', 'profile', 'checks.json');
  if (!fs.existsSync(p)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Array.isArray(parsed.rules) ? parsed.rules : [];
  } catch {
    return [];
  }
}

function lineNumberAt(text, index) {
  return text.slice(0, index).split(/\r?\n/).length;
}

function scanFile(repoDir, absPath, hasTokenSystem, repoRules) {
  const rel = path.relative(repoDir, absPath).replace(/\\/g, '/');
  const ext = path.extname(absPath).toLowerCase();
  const isMarkup = ['.tsx', '.jsx', '.vue', '.svelte', '.html'].includes(ext);
  const content = fs.readFileSync(absPath, 'utf8');
  const lines = content.split(/\r?\n/);
  const findings = [];

  const push = (rule_id, severity, line, evidence, root_cause_tag, fix_hint) => {
    findings.push({
      id: `${rule_id}-${rel}:${line}`,
      rule_id,
      severity,
      file: rel,
      line,
      evidence: String(evidence).trim().slice(0, 140),
      root_cause_tag,
      fix_hint,
      fingerprint: sha1(`${rule_id}|${rel}`),
    });
  };

  if (isMarkup) {
    // V-01: <img ...> without alt=
    for (const m of content.matchAll(/<img\b([^>]*?)>/gi)) {
      if (!/\balt\s*=/i.test(m[1])) {
        push('V-01', 'P0', lineNumberAt(content, m.index), m[0], 'a11y-missing-alt', 'Add descriptive alt text or alt="" for decorative images.');
      }
    }

    // V-03: clickable <div onClick> or <span onClick> without role=
    for (const m of content.matchAll(/<(div|span)\b([^>]*?\bonClick\s*=[^>]*?)>/g)) {
      if (!/\brole\s*=/i.test(m[2])) {
        push('V-03', 'P0', lineNumberAt(content, m.index), m[0], 'a11y-clickable-div', 'Replace clickable div/span with a native <button type="button"> or <a href>.');
      }
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    // V-04: stripped focus ring without focus-visible replacement
    if (/\boutline-none\b/.test(line) && !/focus-visible:(ring|outline)/.test(line) && !/focus:(ring|outline)/.test(line)) {
      push('V-04', 'P0', lineNo, line, 'a11y-missing-focus', 'Keep visible focus indicator or pair outline-none with focus-visible:ring-2.');
    }

    // V-09: raw hex color inside component markup when token system exists
    if (isMarkup && hasTokenSystem && /(?:#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b)/.test(line) && !/^\s*\/\//.test(line)) {
      push('V-09', 'P1', lineNo, line, 'token-drift-hex', 'Use semantic design tokens instead of hardcoded hex colors.');
    }

    // V-10: hardcoded bg-white / text-black in markup when token system exists
    if (isMarkup && hasTokenSystem && /\b(bg-white|text-black)\b/.test(line) && !/\bdark:/.test(line)) {
      push('V-10', 'P1', lineNo, line, 'darkmode-hardcoded', 'Use semantic surface/foreground tokens (e.g., bg-background / text-foreground) for dark-mode safety.');
    }

    // V-11: CJK anti-slop (tracking-widest or italic near CJK characters, or sub-12px arbitrary font)
    const hasCjk = /[\u4e00-\u9fff]/.test(line);
    if (hasCjk && /\b(tracking-widest|tracking-wider|italic)\b/.test(line)) {
      push('V-11', 'P1', lineNo, line, 'cjk-typography', 'Avoid wide tracking and synthetic italics on Traditional Chinese text.');
    }
    if (/\btext-\[(?:[1-9]|1[01])px\]/.test(line) || /font-size\s*:\s*(?:[1-9]|1[01])px\b/.test(line)) {
      push('V-11', 'P1', lineNo, line, 'cjk-typography', 'Keep readable UI text at >= 12px.');
    }

    // V-13: placeholder without label/aria-label on input
    if (isMarkup && /<input\b/.test(line) && /\bplaceholder\s*=/.test(line) && !/\b(aria-label|aria-labelledby|id)\s*=/.test(line)) {
      push('V-13', 'P2', lineNo, line, 'form-missing-label', 'Pair every input with a visible <label htmlFor> or aria-label.');
    }
  }

  // Custom graduated repo rules from .ui-studio/profile/checks.json
  for (const rule of repoRules) {
    if (!rule.id || !rule.pattern) continue;
    let re;
    try {
      re = new RegExp(rule.pattern, 'g');
    } catch {
      continue;
    }
    for (let i = 0; i < lines.length; i++) {
      re.lastIndex = 0;
      if (re.test(lines[i])) {
        push(rule.id, rule.severity || 'P1', i + 1, lines[i], `repo-${rule.id.toLowerCase()}`, rule.message || 'Follow repo checks.json rule.');
      }
    }
  }

  return findings;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const repoDir = path.resolve(opts.repo || process.cwd());
  const files = collectFiles(repoDir, opts);
  const stackPath = path.join(repoDir, '.ui-studio', 'profile', 'stack.json');
  const hasTokenSystem = fs.existsSync(stackPath) || fs.existsSync(path.join(repoDir, 'tailwind.config.ts')) || fs.existsSync(path.join(repoDir, 'tailwind.config.js'));
  const repoRules = loadRepoChecks(repoDir);

  const findings = [];
  for (const f of files) {
    findings.push(...scanFile(repoDir, f, hasTokenSystem, repoRules));
  }

  const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const f of findings) counts[f.severity] = (counts[f.severity] || 0) + 1;

  const result = {
    version: 1,
    mode: 'static',
    files_scanned: files.length,
    repo_rules_loaded: repoRules.length,
    counts,
    findings,
    scanned_at: new Date().toISOString(),
  };

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(result, null, 2) + '\n', 'utf8');
  }
  console.log(JSON.stringify(result, null, 2));
}

main();
