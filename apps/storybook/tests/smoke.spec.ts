import { readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

interface StoryIndex {
  entries: Record<string, { id: string; type: string }>;
}

const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as StoryIndex;
const stories = Object.values(index.entries).filter((entry) => entry.type === 'story');

for (const story of stories) {
  test(`story ${story.id} renders without page errors`, async ({ page }) => {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(`/iframe.html?id=${story.id}&viewMode=story`);

    await expect(page.locator('#storybook-root')).toBeVisible();

    expect(errors).toEqual([]);
  });
}
