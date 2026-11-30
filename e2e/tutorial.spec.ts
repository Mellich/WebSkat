// The Skat tutorial (docs/plans/tutorial/09): picker, slides with a quiz, a guided game with coach
// and hints, the lesson end, free play and the layout of a phone. Offline: no relay is needed.

import { expect, test, type Page } from '@playwright/test';
import { handCards } from './helpers';
import { playUntilResult } from './robot';

/** The middlehand hand of the suit lesson (src/table/tutorial/scenarios.ts). */
const SUIT_HAND = ['CJ', 'SJ', 'HA', 'H10', 'HK', 'H8', 'H7', 'SA', 'S10', 'D7'];

async function openLesson(page: Page, hash: string): Promise<void> {
  await page.goto(`/${hash}`);
}

test.describe('tutorial', () => {
  test.setTimeout(180_000);

  test('picker, basics quiz, suit lesson with hints, lesson end, free play, no stored records', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('open-tutorial').click();
    await expect(page.getByTestId('tutorial-picker')).toBeVisible();
    for (const id of ['basics', 'suit', 'grand', 'null', 'defense']) {
      await expect(page.getByTestId(`lesson-${id}`)).toBeVisible();
    }

    // the basics: slides and a quiz; the points slide is the third one
    await page.getByTestId('lesson-basics').click();
    await expect(page.getByTestId('tutorial-slides')).toContainText('1 of 10');
    await page.getByTestId('tutorial-slide-next').click();
    await page.getByTestId('tutorial-slide-next').click();
    await page.getByTestId('tutorial-quiz-option-1').click();
    await expect(page.getByRole('status').first()).toContainText('Correct!');
    for (let i = 0; i < 7; i++) {
      await page.getByTestId('tutorial-slide-next').click();
    }
    await page.getByTestId('tutorial-slide-done').click();
    await expect(page.getByTestId('lesson-end')).toBeVisible();
    await page.getByTestId('lesson-end-next').click();
    await expect(page).toHaveURL(/#\/tutorial\/suit$/);

    // the suit lesson: skip the slides, the coach opens at the bidding, the hint names the bid
    await page.getByTestId('tutorial-slide-skip').click();
    await expect(page.getByTestId('tutorial-bar')).toBeVisible();
    await expect(page.getByTestId('coach-dialog')).toContainText('Bidding');
    await page.getByTestId('coach-ok').click();
    await page.getByTestId('tutorial-hint').click();
    await expect(page.getByTestId('tutorial-tip')).toContainText('Hint: bid 18');

    // the coach off, the robot plays the rest (every choice is legal; the result is not checked)
    await page.getByTestId('tutorial-coach-toggle').click();
    await playUntilResult([page]);
    // the lesson intercepts "ready": the result dialog stays open behind the lesson end
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('lesson-end')).toBeVisible();

    // free play: a random game is dealt, with ten cards in the hand
    await page.getByTestId('lesson-end-free').click();
    await expect(page.locator('[data-testid^="hand-card-"]')).toHaveCount(10);
    expect(await handCards(page)).not.toEqual(expect.arrayContaining(SUIT_HAND));

    // nothing of the lesson was stored in the browser
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => k.startsWith('webskat.records.') || k.startsWith('webskat.host.'))).toEqual([]);
  });

  test('the grand lesson fits a phone (360 by 640) with the tip line and the first card in view', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await openLesson(page, '#/tutorial/grand');
    await page.getByTestId('tutorial-slide-skip').click();
    await expect(page.getByTestId('coach-dialog')).toBeVisible();
    await page.getByTestId('coach-ok').click();
    await expect(page.getByTestId('coach-dialog')).toHaveCount(0);

    const fits = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
    expect(fits).toBe(true);
    for (const id of ['tutorial-tip', 'tutorial-hint']) {
      const box = await page.getByTestId(id).boundingBox();
      expect(box, id).not.toBeNull();
      expect((box?.y ?? -1) >= 0 && (box?.y ?? 0) + (box?.height ?? 0) <= 640, id).toBe(true);
    }
    const firstCard = page.locator('[data-testid^="hand-card-"]').first();
    const cardBox = await firstCard.boundingBox();
    expect(cardBox !== null && cardBox.y >= 0 && cardBox.y + cardBox.height <= 640).toBe(true);
  });
});
