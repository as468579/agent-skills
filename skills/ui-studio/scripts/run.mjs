#!/usr/bin/env node
/**
 * ui-pipeline deterministic state-machine controller (zero external dependencies, Node >= 18 ESM).
 * Subcommands: init | status | next | validate-contract | checkpoint | rollback | gate | finalize
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORKFLOWS_DIR = path.join(SKILL_ROOT, 'workflows');
const REFERENCES_DIR = path.join(SKILL_ROOT, 'references');
const SCRIPTS_DIR = path.join(SKILL_ROOT, 'scripts');

const VALID_LANES = new Set(['fix', 'refine', 'feature', 'redesign']);
const VALID_SURFACE = new Set(['persuade', 'operate', 'read', 'experience']);
const VALID_CHANGE = new Set(['fix', 'refine', 'feature', 'redesign']);
const VALID_VERIFY_BY = new Set(['static', 'dom', 'render', 'critic', 'human']);
const VALID_TRIGGER = new Set(['story', 'intercept', 'props', 'dom-test', 'url']);
const TERMINAL_STATUSES = new Set(['PASS', 'PASS-WITH-NOTES', 'ESCALATE', 'BLOCKED(env)']);

function parseArgs(argv) {
  const [cmd, ...rest] = argv;
  const opts = {};
  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith('--')) {
        opts[key] = next;
        i++;
      } else {
        opts[key] = true;
      }
    }
  }
  return { cmd, opts };
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function sha1(text) {
  return crypto.createHash('sha1').update(String(text), 'utf8').digest('hex');
}

function isGitRepo(repoDir) {
  try {
    const out = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd: repoDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out === 'true';
  } catch {
    return false;
  }
}

function gitCmd(repoDir, args, envExtra = {}) {
  return execFileSync('git', args, {
    cwd: repoDir,
    encoding: 'utf8',
    env: { ...process.env, ...envExtra },
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function ensureGitExclude(repoDir) {
  if (!isGitRepo(repoDir)) return false;
  try {
    const gitDir = gitCmd(repoDir, ['rev-parse', '--git-dir']);
    const excludePath = path.resolve(repoDir, gitDir, 'info', 'exclude');
    fs.mkdirSync(path.dirname(excludePath), { recursive: true });
    const existing = fs.existsSync(excludePath) ? fs.readFileSync(excludePath, 'utf8') : '';
    const entry = '.ui-studio/runs/';
    if (!existing.split(/\r?\n/).some((line) => line.trim() === entry)) {
      const prefix = existing.length > 0 && !existing.endsWith('\n') ? '\n' : '';
      fs.writeFileSync(excludePath, existing + prefix + entry + '\n', 'utf8');
    }
    return true;
  } catch {
    return false;
  }
}

function computeWorkspaceHash(repoDir) {
  if (!repoDir || !fs.existsSync(repoDir)) return 'no-repo';
  if (isGitRepo(repoDir)) {
    try {
      const head = gitCmd(repoDir, ['rev-parse', 'HEAD']);
      const status = gitCmd(repoDir, ['status', '--porcelain', '--untracked-files=all']);
      const lines = status
        .split(/\r?\n/)
        .filter((l) => l && !l.includes('.ui-studio/runs/'));
      const hash = crypto.createHash('sha1').update(head + '\n');
      for (const line of lines) {
        const rel = line.slice(3).trim().replace(/^"|"$/g, '');
        const full = path.join(repoDir, rel);
        hash.update(line + '\n');
        if (fs.existsSync(full) && fs.statSync(full).isFile()) {
          hash.update(fs.readFileSync(full));
        }
      }
      return hash.digest('hex');
    } catch {
      // Fallback when repo has no initial commit yet
    }
  }
  const hash = crypto.createHash('sha1');
  const walk = (dir, depth = 0) => {
    if (depth > 4) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.git', '.ui-studio', 'dist', '.next', 'build'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, depth + 1);
      else if (entry.isFile()) {
        hash.update(path.relative(repoDir, full).replace(/\\/g, '/') + '\n');
        hash.update(String(fs.statSync(full).mtimeMs) + ':' + String(fs.statSync(full).size) + '\n');
      }
    }
  };
  walk(repoDir);
  return hash.digest('hex');
}

function globToRegex(glob) {
  const norm = glob.replace(/\\/g, '/').replace(/^\.\//, '');
  let re = '^';
  for (let i = 0; i < norm.length; i++) {
    const ch = norm[i];
    if (ch === '*') {
      if (norm[i + 1] === '*') {
        re += '.*';
        i++;
        if (norm[i + 1] === '/') i++;
      } else {
        re += '[^/]*';
      }
    } else if (ch === '?') {
      re += '[^/]';
    } else if ('+.^$()[]{}|\\'.includes(ch)) {
      re += '\\' + ch;
    } else {
      re += ch;
    }
  }
  re += '$';
  return new RegExp(re);
}

function listChangedFiles(repoDir) {
  if (!isGitRepo(repoDir)) return [];
  try {
    const out = gitCmd(repoDir, ['status', '--porcelain', '--untracked-files=all']);
    return out
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => line.slice(3).trim().replace(/^"|"$/g, '').replace(/\\/g, '/'))
      .filter((f) => !f.startsWith('.ui-studio/runs/'));
  } catch {
    return [];
  }
}

function extractContractFromSpec(specPath) {
  const md = fs.readFileSync(specPath, 'utf8');
  const matches = [...md.matchAll(/```json\s+ui-contract\s*\r?\n([\s\S]*?)```/g)];
  if (matches.length !== 1) {
    return { ok: false, errors: [`Expected exactly 1 fenced \`\`\`json ui-contract block, found ${matches.length}`] };
  }
  let contract;
  try {
    contract = JSON.parse(matches[0][1]);
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON in ui-contract block: ${err.message}`] };
  }
  const errors = [];
  if (!VALID_SURFACE.has(contract.surface_mode)) errors.push(`Invalid surface_mode: ${contract.surface_mode}`);
  if (!VALID_CHANGE.has(contract.change_mode)) errors.push(`Invalid change_mode: ${contract.change_mode}`);
  if (!Array.isArray(contract.scope_globs) || contract.scope_globs.length === 0) {
    errors.push('scope_globs must be a non-empty string array');
  }
  if (!Array.isArray(contract.acceptance) || contract.acceptance.length < 1 || contract.acceptance.length > 15) {
    errors.push('acceptance must contain 1..15 items');
  } else {
    for (const item of contract.acceptance) {
      if (!item.id || !item.text || !VALID_VERIFY_BY.has(item.verify_by)) {
        errors.push(`Invalid acceptance item: ${JSON.stringify(item)}`);
      }
    }
  }
  if (!Array.isArray(contract.states) || contract.states.length === 0) {
    errors.push('states must be a non-empty array');
  } else {
    for (const st of contract.states) {
      if (!st.id || !VALID_TRIGGER.has(st.trigger)) {
        errors.push(`Invalid state item: ${JSON.stringify(st)}`);
      }
    }
  }
  return { ok: errors.length === 0, errors, contract };
}

function compareVectors(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function timestampSlug() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function cmdInit(opts) {
  const repoDir = path.resolve(opts.repo || process.cwd());
  const lane = opts.lane || 'feature';
  if (!VALID_LANES.has(lane)) {
    throw new Error(`Invalid --lane "${lane}". Expected one of: ${[...VALID_LANES].join(', ')}`);
  }
  const slug = String(opts.slug || 'ui-task').toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 40) || 'ui-task';
  const runId = `${timestampSlug()}-${slug}`;
  const runDir = path.join(repoDir, '.ui-studio', 'runs', runId);
  fs.mkdirSync(path.join(runDir, 'shots'), { recursive: true });
  fs.mkdirSync(path.join(runDir, 'fixtures'), { recursive: true });
  fs.mkdirSync(path.join(runDir, 'concepts'), { recursive: true });

  const gitExcluded = ensureGitExclude(repoDir);
  const profileStack = path.join(repoDir, '.ui-studio', 'profile', 'stack.json');
  const profilePresent = fs.existsSync(profileStack);
  const preRunDirty = listChangedFiles(repoDir);

  const state = {
    version: 2,
    run_id: runId,
    repo: repoDir,
    lane,
    status: 'IN_PROGRESS',
    current_stage: profilePresent ? (lane === 'fix' ? 'build' : 'spec') : 'profile_sync',
    iterations: 0,
    max_fix_iterations: 3,
    critic_polish_used: 0,
    max_critic_polish: 1,
    git_excluded: gitExcluded,
    pre_run_dirty_files: preRunDirty,
    baseline_errors: { typecheck: Number(opts['baseline-typecheck'] || 0), lint: Number(opts['baseline-lint'] || 0) },
    best_checkpoint: null,
    best_vector: null,
    checkpoints: {},
    fingerprint_history: [],
    rule_attempt_counts: {},
    gates: {},
    created_at: new Date().toISOString(),
  };

  writeJson(path.join(runDir, 'run.json'), state);
  console.log(JSON.stringify({ ok: true, run_id: runId, run_dir: runDir, next_stage: state.current_stage, git_excluded: gitExcluded }, null, 2));
}

function cmdStatus(opts) {
  const runDir = path.resolve(opts.run);
  const state = readJson(path.join(runDir, 'run.json'));
  console.log(JSON.stringify(state, null, 2));
}

function cmdNext(opts) {
  const runDir = path.resolve(opts.run);
  const state = readJson(path.join(runDir, 'run.json'));
  if (TERMINAL_STATUSES.has(state.status)) {
    console.log(JSON.stringify({ terminal: true, status: state.status, run_dir: runDir }, null, 2));
    return;
  }
  const stageMap = {
    profile_sync: {
      workflow: 'profile',
      workflow_doc: path.join(WORKFLOWS_DIR, 'profile.md'),
      references_dir: path.join(REFERENCES_DIR, 'profile'),
      scripts_dir: SCRIPTS_DIR,
      mode: 'sync',
      inputs: [state.repo],
      allowed_writes: [path.join(state.repo, '.ui-studio', 'profile')],
      human_gate: null,
    },
    spec: {
      workflow: 'spec',
      workflow_doc: path.join(WORKFLOWS_DIR, 'spec.md'),
      references_dir: path.join(REFERENCES_DIR, 'spec'),
      scripts_dir: SCRIPTS_DIR,
      mode: state.lane,
      inputs: [path.join(state.repo, '.ui-studio', 'profile')],
      allowed_writes: [path.join(runDir, '01-spec.md'), path.join(runDir, 'concepts')],
      human_gate: state.lane === 'fix' ? null : 'H1_VISUAL_CONCEPT_CONFIRMATION',
    },
    build: {
      workflow: 'build',
      workflow_doc: path.join(WORKFLOWS_DIR, 'build.md'),
      references_dir: path.join(REFERENCES_DIR, 'build'),
      scripts_dir: SCRIPTS_DIR,
      mode: state.iterations === 0 ? 'build' : 'fix',
      inputs: [path.join(runDir, '01-spec.md'), path.join(runDir, '03-verify.json'), path.join(runDir, '04-critique.json')].filter((p) => fs.existsSync(p)),
      allowed_writes: ['contract.scope_globs', path.join(runDir, 'fixtures')],
      human_gate: null,
    },
    verify: {
      workflow: 'verify',
      workflow_doc: path.join(WORKFLOWS_DIR, 'verify.md'),
      references_dir: path.join(REFERENCES_DIR, 'verify'),
      scripts_dir: SCRIPTS_DIR,
      mode: 'read-only',
      inputs: [path.join(runDir, '01-spec.md'), path.join(state.repo, '.ui-studio', 'profile')],
      allowed_writes: [path.join(runDir, '03-verify.json'), path.join(runDir, 'shots')],
      human_gate: null,
    },
    critic: {
      workflow: 'critic',
      workflow_doc: path.join(WORKFLOWS_DIR, 'critic.md'),
      references_dir: path.join(REFERENCES_DIR, 'critic'),
      scripts_dir: SCRIPTS_DIR,
      mode: 'clean-room-read-only',
      inputs: [path.join(runDir, '01-spec.md'), path.join(state.repo, '.ui-studio', 'profile', 'tokens.md'), path.join(runDir, '03-verify.json'), path.join(runDir, 'shots')].filter((p) => fs.existsSync(p)),
      allowed_writes: [path.join(runDir, '04-critique.json')],
      human_gate: null,
    },
    polish: {
      workflow: 'build',
      workflow_doc: path.join(WORKFLOWS_DIR, 'build.md'),
      references_dir: path.join(REFERENCES_DIR, 'build'),
      scripts_dir: SCRIPTS_DIR,
      mode: 'polish',
      inputs: [path.join(runDir, '01-spec.md'), path.join(runDir, '04-critique.json')],
      allowed_writes: ['contract.scope_globs'],
      human_gate: null,
    },
    finalize: {
      workflow: 'deliver',
      workflow_doc: path.join(WORKFLOWS_DIR, 'deliver.md'),
      references_dir: path.join(REFERENCES_DIR, 'pipeline'),
      scripts_dir: SCRIPTS_DIR,
      mode: 'finalize',
      inputs: [path.join(runDir, 'run.json'), path.join(runDir, '03-verify.json'), path.join(runDir, '04-critique.json')].filter((p) => fs.existsSync(p)),
      allowed_writes: [path.join(runDir, 'handoff.md')],
      human_gate: state.lane === 'redesign' || state.gates?.G3?.tier === 'T1-static-only' ? 'H2_BLOCKING' : 'H2_SUMMARY',
    },
  };
  const info = stageMap[state.current_stage] || {
    workflow: 'deliver',
    workflow_doc: path.join(WORKFLOWS_DIR, 'deliver.md'),
    references_dir: path.join(REFERENCES_DIR, 'pipeline'),
    scripts_dir: SCRIPTS_DIR,
    mode: 'unknown',
  };
  console.log(JSON.stringify({ terminal: false, stage: state.current_stage, iteration: state.iterations, ...info }, null, 2));
}

function cmdCheckpoint(opts) {
  const runDir = path.resolve(opts.run);
  const statePath = path.join(runDir, 'run.json');
  const state = readJson(statePath);
  const repoDir = path.resolve(opts.repo || state.repo);
  const label = String(opts.label || `iter-${state.iterations}`).replace(/[^a-zA-Z0-9._-]+/g, '-');

  let record = null;
  if (isGitRepo(repoDir)) {
    const tmpIndex = path.join(runDir, `tmp-${label}.index`);
    try {
      if (fs.existsSync(tmpIndex)) fs.unlinkSync(tmpIndex);
      const env = { GIT_INDEX_FILE: tmpIndex };
      try {
        gitCmd(repoDir, ['read-tree', 'HEAD'], env);
      } catch {
        // Empty repo without HEAD is still valid
      }
      gitCmd(repoDir, ['add', '-A', '--', '.', ':!.ui-studio/runs'], env);
      const tree = gitCmd(repoDir, ['write-tree'], env);
      const commit = gitCmd(repoDir, ['commit-tree', tree, '-m', `ui-studio checkpoint ${state.run_id}/${label}`], env);
      const refName = `refs/ui-studio/${state.run_id}/${label}`;
      gitCmd(repoDir, ['update-ref', refName, commit]);
      record = { method: 'git-temp-index', ref: refName, tree, commit, changed_files: listChangedFiles(repoDir), created_at: new Date().toISOString() };
    } catch {
      record = null;
    } finally {
      if (fs.existsSync(tmpIndex)) fs.unlinkSync(tmpIndex);
    }
  }

  if (!record) {
    const snapDir = path.join(runDir, 'snapshots', label);
    fs.mkdirSync(snapDir, { recursive: true });
    const files = listChangedFiles(repoDir);
    const manifest = [];
    for (const rel of files) {
      const src = path.join(repoDir, rel);
      if (fs.existsSync(src) && fs.statSync(src).isFile()) {
        const dst = path.join(snapDir, rel);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.copyFileSync(src, dst);
        manifest.push({ path: rel, exists: true });
      }
    }
    writeJson(path.join(snapDir, '_manifest.json'), manifest);
    record = { method: 'file-copy', dir: snapDir, changed_files: files, created_at: new Date().toISOString() };
  }

  state.checkpoints[label] = record;
  writeJson(statePath, state);
  console.log(JSON.stringify({ ok: true, label, ...record }, null, 2));
}

function cmdRollback(opts) {
  const runDir = path.resolve(opts.run);
  const statePath = path.join(runDir, 'run.json');
  const state = readJson(statePath);
  const repoDir = path.resolve(opts.repo || state.repo);
  const label = opts.label || state.best_checkpoint || '00-pre-run';
  const ckpt = state.checkpoints[label];
  if (!ckpt) throw new Error(`Checkpoint "${label}" not found in run.json`);

  const preSet = new Set(state.pre_run_dirty_files || []);
  const currentChanged = listChangedFiles(repoDir);
  const runTouched = currentChanged.filter((f) => !preSet.has(f) || (ckpt.changed_files || []).includes(f));

  if (ckpt.method === 'git-temp-index') {
    const ckptFiles = new Set(
      gitCmd(repoDir, ['ls-tree', '-r', '--name-only', ckpt.tree])
        .split(/\r?\n/)
        .filter(Boolean)
    );
    for (const rel of runTouched) {
      const full = path.join(repoDir, rel);
      if (ckptFiles.has(rel)) {
        const content = execFileSync('git', ['show', `${ckpt.tree}:${rel}`], { cwd: repoDir });
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, content);
      } else if (!preSet.has(rel) && fs.existsSync(full)) {
        fs.unlinkSync(full);
      }
    }
  } else {
    const manifest = readJson(path.join(ckpt.dir, '_manifest.json'));
    const snapSet = new Set(manifest.map((m) => m.path));
    for (const rel of runTouched) {
      const full = path.join(repoDir, rel);
      if (snapSet.has(rel)) {
        const src = path.join(ckpt.dir, rel);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.copyFileSync(src, full);
      } else if (!preSet.has(rel) && fs.existsSync(full)) {
        fs.unlinkSync(full);
      }
    }
  }

  state.last_rollback = { label, restored_files: runTouched, at: new Date().toISOString() };
  writeJson(statePath, state);
  console.log(JSON.stringify({ ok: true, rolled_back_to: label, restored_count: runTouched.length }, null, 2));
}

function cmdGate(opts) {
  const runDir = path.resolve(opts.run);
  const statePath = path.join(runDir, 'run.json');
  const state = readJson(statePath);
  const repoDir = path.resolve(opts.repo || state.repo);
  const gate = String(opts.gate || '').toUpperCase();

  if (gate === 'G0' || gate === 'PROFILE') {
    state.gates.G0 = { pass: true, at: new Date().toISOString() };
    state.current_stage = state.lane === 'fix' ? 'build' : 'spec';
    writeJson(statePath, state);
    console.log(JSON.stringify({ ok: true, gate: 'G0', next_stage: state.current_stage }, null, 2));
    return;
  }

  if (gate === 'G1') {
    const specPath = opts.spec ? path.resolve(opts.spec) : path.join(runDir, '01-spec.md');
    const res = extractContractFromSpec(specPath);
    state.gates.G1 = { pass: res.ok, errors: res.errors, at: new Date().toISOString() };
    if (res.ok) {
      state.scope_globs = res.contract.scope_globs;
      state.surface_mode = res.contract.surface_mode;
      state.current_stage = 'build';
    }
    writeJson(statePath, state);
    console.log(JSON.stringify({ ok: res.ok, gate: 'G1', errors: res.errors, next_stage: state.current_stage }, null, 2));
    if (!res.ok) process.exit(1);
    return;
  }

  if (gate === 'G2') {
    const newTypeErrors = Math.max(0, Number(opts['typecheck-errors'] || 0) - (state.baseline_errors?.typecheck || 0));
    const newLintErrors = Math.max(0, Number(opts['lint-errors'] || 0) - (state.baseline_errors?.lint || 0));
    const globs = (state.scope_globs || []).map(globToRegex);
    const preSet = new Set(state.pre_run_dirty_files || []);
    const touched = listChangedFiles(repoDir).filter((f) => !preSet.has(f));
    const outOfScope = globs.length > 0 ? touched.filter((f) => !globs.some((re) => re.test(f))) : [];
    const pass = newTypeErrors === 0 && newLintErrors === 0 && outOfScope.length === 0;
    state.gates.G2 = { pass, new_type_errors: newTypeErrors, new_lint_errors: newLintErrors, out_of_scope: outOfScope, tree_hash: computeWorkspaceHash(repoDir), at: new Date().toISOString() };
    if (pass) {
      state.current_stage = 'verify';
    } else if (state.iterations >= state.max_fix_iterations) {
      state.status = 'ESCALATE';
    } else {
      state.iterations += 1;
      state.current_stage = 'build';
    }
    writeJson(statePath, state);
    console.log(JSON.stringify({ ok: pass, gate: 'G2', ...state.gates.G2, next_stage: state.current_stage, status: state.status }, null, 2));
    if (!pass) process.exit(1);
    return;
  }

  if (gate === 'G3') {
    const reportPath = opts.report ? path.resolve(opts.report) : path.join(runDir, '03-verify.json');
    const report = readJson(reportPath);
    const currentHash = computeWorkspaceHash(repoDir);
    const hashMatches = !report.tree_hash || report.tree_hash === currentHash || opts['skip-hash-check'];
    const p0 = Number(report.counts?.P0 || 0);
    const p1 = Number(report.counts?.P1 || 0);
    const p2 = Number(report.counts?.P2 || 0);
    const authBlocked = (report.env_flags || []).includes('blocked:auth');
    const vector = [0, p0, p1, 0, p2];

    const fpSet = [...new Set((report.findings || []).filter((f) => f.severity === 'P0' || f.severity === 'P1').map((f) => sha1(`${f.rule_id}|${f.file || f.selector || ''}`)))].sort();
    const fpSig = fpSet.join(',');
    const oscillated = fpSig.length > 0 && state.fingerprint_history.includes(fpSig);
    state.fingerprint_history.push(fpSig);

    for (const f of (report.findings || []).filter((x) => x.severity === 'P0' || x.severity === 'P1')) {
      const k = `${f.rule_id}|${f.file || f.selector || ''}`;
      state.rule_attempt_counts[k] = (state.rule_attempt_counts[k] || 0) + 1;
    }
    const repeatedRuleCapHit = Object.values(state.rule_attempt_counts).some((n) => n > 2);

    const pass = hashMatches && p0 === 0 && p1 === 0 && !authBlocked;
    const regressed = state.best_vector ? compareVectors(vector, state.best_vector) >= 0 && !pass : false;

    if (!state.best_vector || compareVectors(vector, state.best_vector) < 0) {
      state.best_vector = vector;
      state.best_checkpoint = opts.checkpoint || `iter-${state.iterations}`;
    }

    state.gates.G3 = { pass, hash_matches: hashMatches, tier: report.tier || 'T1-static-only', counts: { P0: p0, P1: p1, P2: p2 }, auth_blocked: authBlocked, oscillated, regressed, repeated_rule_cap_hit: repeatedRuleCapHit, at: new Date().toISOString() };

    if (state.current_stage === 'verify' && state.critic_polish_used > 0) {
      if (!pass) {
        state.gates.G3.polish_reverted = true;
        state.status = 'PASS-WITH-NOTES';
        state.current_stage = 'finalize';
      } else {
        state.current_stage = 'finalize';
      }
    } else if (pass) {
      state.current_stage = state.lane === 'fix' ? 'finalize' : 'critic';
    } else if (authBlocked) {
      state.status = 'BLOCKED(env)';
    } else if (oscillated || regressed || repeatedRuleCapHit || state.iterations >= state.max_fix_iterations) {
      state.status = 'ESCALATE';
    } else {
      state.iterations += 1;
      state.current_stage = 'build';
    }

    writeJson(statePath, state);
    console.log(JSON.stringify({ ok: pass, gate: 'G3', ...state.gates.G3, next_stage: state.current_stage, status: state.status }, null, 2));
    if (!pass) process.exit(1);
    return;
  }

  if (gate === 'G4') {
    const reportPath = opts.report ? path.resolve(opts.report) : path.join(runDir, '04-critique.json');
    const report = readJson(reportPath);
    const blockers = (report.blocking_findings || []).length;
    const isolation = report.isolation_level || 'L0';
    const pass = blockers === 0;
    state.gates.G4 = { pass, blocking_count: blockers, isolation_level: isolation, at: new Date().toISOString() };

    if (pass) {
      state.current_stage = 'finalize';
    } else if (state.critic_polish_used < state.max_critic_polish && state.iterations < state.max_fix_iterations) {
      state.critic_polish_used += 1;
      state.iterations += 1;
      state.current_stage = 'polish';
    } else {
      state.status = 'ESCALATE';
    }
    writeJson(statePath, state);
    console.log(JSON.stringify({ ok: pass, gate: 'G4', ...state.gates.G4, next_stage: state.current_stage, status: state.status }, null, 2));
    if (!pass) process.exit(1);
    return;
  }

  throw new Error(`Unknown gate "${gate}". Expected G0, G1, G2, G3, or G4.`);
}

function cmdFinalize(opts) {
  const runDir = path.resolve(opts.run);
  const statePath = path.join(runDir, 'run.json');
  const state = readJson(statePath);

  if (!TERMINAL_STATUSES.has(state.status)) {
    const tier = state.gates?.G3?.tier || 'T1-static-only';
    const iso = state.gates?.G4?.isolation_level || 'L1';
    const p2 = state.gates?.G3?.counts?.P2 || 0;
    if (state.gates?.G3?.pass && (state.lane === 'fix' || state.gates?.G4?.pass)) {
      state.status = tier === 'T1-static-only' || iso === 'L0' || p2 > 0 ? 'PASS-WITH-NOTES' : 'PASS';
    } else {
      state.status = 'ESCALATE';
    }
  }
  state.finished_at = new Date().toISOString();
  writeJson(statePath, state);

  const handoffPath = path.join(runDir, 'handoff.md');
  const handoff = [
    `# UI Pipeline Handoff — ${state.run_id}`,
    '',
    `- **Final Status**: \`${state.status}\``,
    `- **Lane**: \`${state.lane}\``,
    `- **Fix Iterations Used**: ${state.iterations} / ${state.max_fix_iterations} (Critic polish: ${state.critic_polish_used}/${state.max_critic_polish})`,
    `- **Verification Tier**: \`${state.gates?.G3?.tier || 'unknown'}\``,
    `- **Critic Isolation**: \`${state.gates?.G4?.isolation_level || 'skipped'}\``,
    `- **Best Checkpoint**: \`${state.best_checkpoint || 'none'}\``,
    '',
    '## Gate Summary',
    '```json',
    JSON.stringify(state.gates, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(handoffPath, handoff, 'utf8');
  console.log(JSON.stringify({ ok: state.status === 'PASS' || state.status === 'PASS-WITH-NOTES', status: state.status, handoff: handoffPath }, null, 2));
}

try {
  const { cmd, opts } = parseArgs(process.argv.slice(2));
  if (cmd === 'init') cmdInit(opts);
  else if (cmd === 'status') cmdStatus(opts);
  else if (cmd === 'next') cmdNext(opts);
  else if (cmd === 'validate-contract') {
    const res = extractContractFromSpec(path.resolve(opts.spec));
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exit(1);
  } else if (cmd === 'checkpoint') cmdCheckpoint(opts);
  else if (cmd === 'rollback') cmdRollback(opts);
  else if (cmd === 'gate') cmdGate(opts);
  else if (cmd === 'finalize') cmdFinalize(opts);
  else {
    console.error('Usage: node run.mjs <init|status|next|validate-contract|checkpoint|rollback|gate|finalize> [options]');
    process.exit(2);
  }
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
}
