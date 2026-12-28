#!/usr/bin/env node
/**
 * ui-profile zero-dependency repository scanner (Node >= 18 ESM).
 * Detects framework, styling system, design tokens, component dirs, scripts, and test/browser capabilities.
 * Usage: node sync.mjs --repo <dir> [--check-fresh]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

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

function writeJson(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function computeConfigHash(repoDir) {
  const candidates = [
    'package.json',
    'package-lock.json',
    'pnpm-lock.yaml',
    'yarn.lock',
    'components.json',
    'tailwind.config.js',
    'tailwind.config.ts',
    'tailwind.config.mjs',
    'postcss.config.js',
    'postcss.config.mjs',
    'tsconfig.json',
    'next.config.js',
    'next.config.mjs',
    'next.config.ts',
    'vite.config.ts',
    'vite.config.js',
  ];
  const hash = crypto.createHash('sha1');
  let foundAny = false;
  for (const rel of candidates) {
    const full = path.join(repoDir, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      foundAny = true;
      hash.update(rel + '\n');
      hash.update(fs.readFileSync(full));
    }
  }
  return foundAny ? hash.digest('hex') : 'greenfield';
}

function detectPackageManager(repoDir) {
  if (fs.existsSync(path.join(repoDir, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(repoDir, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(repoDir, 'bun.lockb')) || fs.existsSync(path.join(repoDir, 'bun.lock'))) return 'bun';
  if (fs.existsSync(path.join(repoDir, 'package.json'))) return 'npm';
  return 'none';
}

function scanCssVariables(repoDir) {
  const vars = new Map();
  const walk = (dir, depth = 0) => {
    if (depth > 4) return;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (['node_modules', '.git', '.ui-studio', 'dist', '.next', 'build', 'coverage'].includes(e.name)) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full, depth + 1);
      else if (e.isFile() && /\.(css|scss)$/i.test(e.name)) {
        const text = fs.readFileSync(full, 'utf8');
        const rel = path.relative(repoDir, full).replace(/\\/g, '/');
        for (const m of text.matchAll(/(--[a-zA-Z0-9-_]+)\s*:\s*([^;\n}]+)/g)) {
          if (!vars.has(m[1]) && vars.size < 120) {
            vars.set(m[1], { value: m[2].trim(), file: rel });
          }
        }
      }
    }
  };
  walk(repoDir);
  return Object.fromEntries(vars);
}

function listComponentFiles(repoDir) {
  const dirs = ['src/components/ui', 'components/ui', 'src/components', 'components', 'app/components'];
  const found = [];
  for (const relDir of dirs) {
    const abs = path.join(repoDir, relDir);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isDirectory()) continue;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      if (entry.isFile() && /\.(tsx|jsx|vue|svelte)$/i.test(entry.name) && !/\.(test|spec|stories)\./i.test(entry.name)) {
        found.push(path.join(relDir, entry.name).replace(/\\/g, '/'));
      }
    }
    if (found.length >= 60) break;
  }
  return [...new Set(found)].slice(0, 60);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const repoDir = path.resolve(opts.repo || process.cwd());
  const profileDir = path.join(repoDir, '.ui-studio', 'profile');
  const stackPath = path.join(profileDir, 'stack.json');
  const currentHash = computeConfigHash(repoDir);

  if (opts['check-fresh']) {
    const prev = readJsonSafe(stackPath);
    const fresh = Boolean(prev && prev.config_hash === currentHash);
    console.log(JSON.stringify({ fresh, config_hash: currentHash, profile_exists: Boolean(prev) }, null, 2));
    process.exit(fresh ? 0 : 1);
  }

  const pkg = readJsonSafe(path.join(repoDir, 'package.json'));
  const allDeps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const scripts = pkg?.scripts || {};
  const pm = detectPackageManager(repoDir);

  let framework = 'unknown';
  if (allDeps.next) framework = 'nextjs';
  else if (allDeps.nuxt) framework = 'nuxt';
  else if (allDeps['@sveltejs/kit'] || allDeps.svelte) framework = 'svelte';
  else if (allDeps.vue) framework = 'vue';
  else if (allDeps.react && allDeps.vite) framework = 'react-vite';
  else if (allDeps.react) framework = 'react';
  else if (!pkg) framework = 'greenfield';

  const styling = [];
  if (allDeps.tailwindcss || fs.existsSync(path.join(repoDir, 'tailwind.config.ts')) || fs.existsSync(path.join(repoDir, 'tailwind.config.js'))) {
    styling.push('tailwind');
  }
  const cssVars = scanCssVariables(repoDir);
  if (Object.keys(cssVars).length > 0) styling.push('css-variables');
  if (allDeps['@mui/material']) styling.push('mui');
  if (allDeps['styled-components'] || allDeps['@emotion/react']) styling.push('css-in-js');

  const componentLibs = [];
  if (fs.existsSync(path.join(repoDir, 'components.json'))) componentLibs.push('shadcn/ui');
  if (Object.keys(allDeps).some((d) => d.startsWith('@radix-ui/'))) componentLibs.push('radix-ui');
  if (Object.keys(allDeps).some((d) => d.startsWith('@base-ui-components/'))) componentLibs.push('base-ui');
  if (allDeps['@mui/material']) componentLibs.push('mui');
  if (allDeps.antd) componentLibs.push('antd');

  const hasNodeMod = (name) => fs.existsSync(path.join(repoDir, 'node_modules', ...name.split('/')));

  const stack = {
    version: 1,
    source: pkg ? 'detected' : 'greenfield-default',
    config_hash: currentHash,
    framework,
    styling,
    component_libs: componentLibs,
    i18n: Boolean(allDeps['next-intl'] || allDeps.i18next || allDeps['react-i18next'] || allDeps['vue-i18n']),
    capabilities: {
      playwright_installed: Boolean(allDeps['@playwright/test'] || allDeps.playwright || hasNodeMod('playwright') || hasNodeMod('@playwright/test')),
      axe_installed: Boolean(allDeps['axe-core'] || allDeps['@axe-core/playwright'] || hasNodeMod('axe-core')),
      testing_library_installed: Boolean(allDeps['@testing-library/react'] || allDeps['@testing-library/vue'] || allDeps['@testing-library/dom']),
      storybook_available: Boolean(fs.existsSync(path.join(repoDir, '.storybook')) || allDeps.storybook || allDeps['@ladle/react']),
      node_version: process.version,
    },
    synced_at: new Date().toISOString(),
  };

  const runPrefix = pm === 'none' ? '' : `${pm} run `;
  const commands = {
    package_manager: pm,
    dev: scripts.dev ? `${runPrefix}dev` : null,
    build: scripts.build ? `${runPrefix}build` : null,
    typecheck: scripts.typecheck ? `${runPrefix}typecheck` : scripts['type-check'] ? `${runPrefix}type-check` : fs.existsSync(path.join(repoDir, 'tsconfig.json')) ? 'npx tsc --noEmit' : null,
    lint: scripts.lint ? `${runPrefix}lint` : null,
    test: scripts.test ? `${runPrefix}test` : null,
    storybook: scripts.storybook ? `${runPrefix}storybook` : null,
    default_port: framework === 'react-vite' ? 5173 : 3000,
  };

  const components = listComponentFiles(repoDir);

  writeJson(stackPath, stack);
  writeJson(path.join(profileDir, 'commands.json'), commands);
  writeJson(path.join(profileDir, 'scan-candidates.json'), {
    css_variables_count: Object.keys(cssVars).length,
    css_variables: cssVars,
    component_files: components,
  });

  if (!fs.existsSync(path.join(profileDir, 'checks.json'))) {
    writeJson(path.join(profileDir, 'checks.json'), { version: 1, rules: [] });
  }
  if (!fs.existsSync(path.join(profileDir, 'learned-rules.md'))) {
    fs.writeFileSync(path.join(profileDir, 'learned-rules.md'), '# Project Learned UI Rules (Max 30, H3 Approved Only)\n\n', 'utf8');
  }

  console.log(JSON.stringify({ ok: true, profile_dir: profileDir, stack, commands, components_found: components.length, css_vars_found: Object.keys(cssVars).length }, null, 2));
}

main();
