import { test, expect } from '@playwright/test';

test.describe('Layout Tests for Portfolio Quality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('tabs should be centered in the navigation bar', async ({ page }) => {
    const toolbar = page.locator('header[class*="MuiAppBar"] .MuiToolbar-root');
    const tabs = page.locator('header[class*="MuiAppBar"] .MuiTabs-root');

    await expect(toolbar).toBeVisible();
    await expect(tabs).toBeVisible();

    // Check that toolbar has centered content
    const toolbarBox = await toolbar.boundingBox();
    const tabsBox = await tabs.boundingBox();

    expect(toolbarBox).not.toBeNull();
    expect(tabsBox).not.toBeNull();

    // Calculate if tabs are approximately centered
    if (toolbarBox && tabsBox) {
      const toolbarCenter = toolbarBox.x + toolbarBox.width / 2;
      const tabsCenter = tabsBox.x + tabsBox.width / 2;
      const offset = Math.abs(toolbarCenter - tabsCenter);

      // Tabs center should be within 50px of toolbar center
      expect(offset).toBeLessThan(50);
    }
  });

  test('home page should not require scrolling on desktop viewport', async ({ page }) => {
    // Set a standard desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Wait for content to load
    await page.waitForSelector('h3:has-text("Ebay Expense Tracker")');

    // Check if page has vertical scrollbar by comparing scrollHeight to clientHeight
    const hasVerticalScroll = await page.evaluate(() => {
      return document.documentElement.scrollHeight > document.documentElement.clientHeight;
    });

    expect(hasVerticalScroll).toBe(false);
  });

  test('home page should not require scrolling on laptop viewport (1366x768)', async ({ page }) => {
    // Common laptop resolution
    await page.setViewportSize({ width: 1366, height: 768 });

    // Wait for content to load
    await page.waitForSelector('h3:has-text("Ebay Expense Tracker")');

    // Check if page has vertical scrollbar
    const hasVerticalScroll = await page.evaluate(() => {
      return document.documentElement.scrollHeight > document.documentElement.clientHeight;
    });

    expect(hasVerticalScroll).toBe(false);
  });

  test('all major home page elements should be visible without scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Wait for loading to complete
    await page.waitForSelector('h3:has-text("Ebay Expense Tracker")', { state: 'visible' });

    // Check all major elements are visible
    const title = page.locator('h3:has-text("Ebay Expense Tracker")');
    const totalExpensesCard = page.locator('text=Total Expenses').first();
    const profitCard = page.locator('text=Profit/Loss').first();
    const shippingCard = page.locator('text=Shipping Expenses').first();
    const sourcingCard = page.locator('text=Sourcing Expenses').first();
    const revenueCard = page.locator('text=Order Revenue').first();

    // All should be visible
    await expect(title).toBeVisible();
    await expect(totalExpensesCard).toBeVisible();
    await expect(profitCard).toBeVisible();
    await expect(shippingCard).toBeVisible();
    await expect(sourcingCard).toBeVisible();
    await expect(revenueCard).toBeVisible();

    // Check if all elements are in viewport
    const elementsInView = await page.evaluate(() => {
      const elements = [
        ...document.querySelectorAll('h3'),
        ...document.querySelectorAll('[class*="MuiCard"]'),
      ];

      return elements.every((el) => {
        const rect = el.getBoundingClientRect();
        return (
          rect.top >= 0 &&
          rect.bottom <= window.innerHeight
        );
      });
    });

    expect(elementsInView).toBe(true);
  });

  test('navigation tabs should switch between pages', async ({ page }) => {
    // Start on home page
    await page.waitForSelector('h3:has-text("Ebay Expense Tracker")');

    // Click on "Expenses/Revenue" tab
    await page.click('button:has-text("Expenses/Revenue")');

    // Should navigate to table page
    await expect(page.locator('h3:has-text("All Expenses & Revenue")')).toBeVisible();

    // Click on "Home" tab
    await page.click('button:has-text("Home")');

    // Should navigate back to home page
    await expect(page.locator('h3:has-text("Ebay Expense Tracker")')).toBeVisible();
  });

  test('layout should look professional with proper spacing', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Wait for content to load
    await page.waitForSelector('h3:has-text("Ebay Expense Tracker")');

    // Wait for cards to render
    await page.waitForSelector('[class*="MuiCard"]', { timeout: 5000 });
    await page.waitForTimeout(500);

    // Take a screenshot for manual review if needed
    await page.screenshot({
      path: 'tests/screenshots/home-page.png',
      fullPage: false
    });

    // Check that elements are properly spaced
    const cards = page.locator('[class*="MuiCard"]');
    const cardCount = await cards.count();

    // Should have multiple financial cards
    expect(cardCount).toBeGreaterThan(3);

    // All cards should be visible
    for (let i = 0; i < cardCount; i++) {
      await expect(cards.nth(i)).toBeVisible();
    }
  });
});
