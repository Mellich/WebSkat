import { describe, expect, it } from 'vitest';
import { devVersionLabel } from './dev-version-label.mjs';

describe('devVersionLabel', () => {
  it('uses the branch name as it is when it is a plain identifier', () => {
    expect(devVersionLabel('dev', 'abc1234')).toBe('dev');
    expect(devVersionLabel('tutorial-claude', 'abc1234')).toBe('tutorial-claude');
  });

  it('replaces characters that are not allowed in a semver pre-release label', () => {
    expect(devVersionLabel('feature/tutorial', 'abc1234')).toBe('feature-tutorial');
    expect(devVersionLabel('release.1.0', 'abc1234')).toBe('release-1-0');
    expect(devVersionLabel('fix//weird__name!', 'abc1234')).toBe('fix-weird-name');
  });

  it('trims separators at the start and end', () => {
    expect(devVersionLabel('---a--', 'abc1234')).toBe('a');
  });

  it('uses the short commit hash when HEAD is detached', () => {
    expect(devVersionLabel('HEAD', 'abc1234')).toBe('abc1234');
  });

  it('uses the short commit hash when the branch name has no usable characters', () => {
    expect(devVersionLabel('', 'abc1234')).toBe('abc1234');
    expect(devVersionLabel('!!!', 'abc1234')).toBe('abc1234');
  });
});
