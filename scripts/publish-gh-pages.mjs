// Build and prepare a gh-pages branch commit from dist/ without changing the current worktree.
// Usage: npm run publish:pages [dev]  (docs/deployment.md §2, docs/dev/versioning.md §5)
// Without an argument the site root is replaced with dist/. With `dev` only the dev/ subfolder is
// replaced and the build is marked as an unreleased dev build (version X.Y.Z-<branch>).

import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { devVersionLabel } from './dev-version-label.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const branch = 'gh-pages';
const target = process.argv[2] ?? '';
if (target !== '' && target !== 'dev') {
  console.error(`publish-gh-pages: unknown target "${target}"; use no argument or "dev"`);
  process.exit(1);
}
const worktree = await mkdtemp(path.join(os.tmpdir(), 'webskat-gh-pages-'));
let worktreeAdded = false;

function git(args, cwd = root) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
}

// The dev build is labelled with the current branch, e.g. X.Y.Z-tutorial-claude (dev-version-label.mjs).
function devBuildEnv() {
  const branchName = git(['rev-parse', '--abbrev-ref', 'HEAD']);
  const label = devVersionLabel(branchName, git(['rev-parse', '--short', 'HEAD']));
  return { ...process.env, WEBSKAT_VERSION_SUFFIX: label };
}

function npm(args, env) {
  execFileSync('npm', args, { cwd: root, stdio: 'inherit', env });
}

try {
  npm(['run', 'check'], process.env);
  const buildEnv = target === 'dev' ? devBuildEnv() : process.env;
  npm(['run', 'build'], buildEnv);

  const branchExists = git(['branch', '--list', branch]) !== '';

  if (branchExists) {
    git(['worktree', 'add', worktree, branch]);
  } else {
    git(['worktree', 'add', '--orphan', '-b', branch, worktree]);
  }
  worktreeAdded = true;

  const status = git(['status', '--porcelain'], worktree);
  if (status !== '') {
    throw new Error(`The ${branch} worktree is not clean; refusing to overwrite it.`);
  }

  const destination = target === 'dev' ? path.join(worktree, 'dev') : worktree;
  for (const entry of await readdir(worktree)) {
    if (entry === '.git') continue;
    if (target === '' && entry === 'dev') continue;
    await rm(path.join(worktree, entry), { recursive: true, force: true });
  }
  await cp(path.join(root, 'dist'), destination, { recursive: true });
  await writeFile(path.join(worktree, '.nojekyll'), '');

  git(['add', '--all'], worktree);
  const changes = git(['status', '--porcelain'], worktree);
  if (changes === '') {
    console.log(`The ${branch} branch already matches dist/${target === 'dev' ? ' → dev/' : ''}.`);
  } else {
    const sourceRevision = git(['rev-parse', '--short', 'HEAD']);
    const message = target === 'dev' ? `Deploy ${sourceRevision} to dev` : `Deploy ${sourceRevision}`;
    git(['commit', '-m', message], worktree);
    console.log(`Prepared a new ${branch} deployment commit from ${sourceRevision}.`);
  }
  console.log(`Push it with: git push origin ${branch}`);
} finally {
  if (worktreeAdded) {
    git(['worktree', 'remove', '--force', worktree]);
  }
  await rm(worktree, { recursive: true, force: true });
}
