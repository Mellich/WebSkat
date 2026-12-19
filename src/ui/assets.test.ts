import { describe, expect, it } from 'vitest';
import { backUrl, cardUrl, logoUrl, resolveAssetUrl } from './assets';

describe('resolveAssetUrl', () => {
  // The released build sits under a sub-path and uses BASE_URL './'; the stamp must still point at the page's folder.
  it('resolves a relative path against the page URL', () => {
    expect(resolveAssetUrl('./felt-stamp.webp', 'https://example.github.io/WebSkat/')).toBe(
      'https://example.github.io/WebSkat/felt-stamp.webp',
    );
  });

  it('keeps an absolute path on the same origin', () => {
    expect(resolveAssetUrl('/felt-stamp.webp', 'http://localhost:5173/')).toBe('http://localhost:5173/felt-stamp.webp');
  });
});

describe('winter asset urls', () => {
  it('redraws only the Jacks and the card backs in the winter theme', () => {
    expect(cardUrl('CJ', 'winter')).toMatch(/winter\/cards\/CJ\.webp$/);
    expect(cardUrl('H10', 'winter')).toMatch(/\/cards\/H10\.webp$/);
    expect(cardUrl('H10', 'winter')).not.toContain('winter');
    expect(cardUrl('CJ')).not.toContain('winter');
    expect(backUrl(1, 'winter')).toMatch(/winter\/backs\/1\.webp$/);
    expect(backUrl(2, 'winter')).toMatch(/winter\/backs\/2\.webp$/); // the Christmas artwork of mistral-winter
    expect(backUrl(1)).not.toContain('winter');
  });

  it('has a winter logo', () => {
    expect(logoUrl('winter')).toMatch(/winter\/logo\.png$/);
    expect(logoUrl()).toMatch(/skatastisches-logo\.png$/);
  });
});
