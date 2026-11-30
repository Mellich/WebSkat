// Label for an unreleased dev build: the branch name, reduced to characters that are valid in a
// semver pre-release (`X.Y.Z-<label>`). A detached HEAD (or an empty result) falls back to the
// short commit hash. Used by scripts/publish-gh-pages.mjs (docs/dev/versioning.md §5).

export function devVersionLabel(branch, shortSha) {
  const cleaned = branch === 'HEAD' ? '' : branch.replace(/[^0-9A-Za-z]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned === '' ? shortSha : cleaned;
}
