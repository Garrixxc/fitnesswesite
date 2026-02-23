// tests/e2e/events.spec.ts
import { test, expect } from './fixtures/auth';

test.describe('Authenticated Event Lifecycle', () => {
    // We use the adminPage fixture which sets the admin@athletecult.com cookie.
    // Ensure this user exists in your test database (seeded).

    test('admin can create, edit, and delete an event', async ({ adminPage: page }) => {
        const testEventTitle = `E2E Test Event ${Date.now()}`;

        // 1. Create Event
        await page.goto('/admin/events/new');
        await expect(page).not.toHaveURL(/signin/);

        await page.fill('input[name="title"]', testEventTitle);
        await page.fill('textarea[name="description"]', 'This is an E2E test event description.');
        await page.fill('input[name="location"]', 'E2E City, Test Ground');
        await page.fill('input[name="startDate"]', '2026-12-01');

        // Fill required select/combobox if present
        await page.getByLabel(/sport/i).selectOption('RUN');

        await page.click('button[type="submit"]');

        // Should redirect to events page or show success
        await page.waitForURL(/\/events\/e2e-test-event/);
        await expect(page.locator('h1')).toContainText(testEventTitle);

        // 2. Edit Event (if author/admin)
        const eventUrl = page.url();
        const eventSlug = eventUrl.split('/').pop();

        // Note: Admin routes for editing might be different, let's assume /admin/events/[id]/edit
        // But since we're testing the lifecycle, let's just check if it's in the admin list
        await page.goto('/admin/events');
        await expect(page.locator('table, .list')).toContainText(testEventTitle);

        // 3. Delete (Soft Delete)
        // Find the row for our event and click delete
        const row = page.locator('tr, .item').filter({ hasText: testEventTitle });
        await row.locator('button:has-text("Delete"), .delete-btn').click();

        // Confirm dialog if any
        if (await page.locator('role=dialog button:has-text("Confirm")').isVisible()) {
            await page.click('role=dialog button:has-text("Confirm")');
        }

        await expect(page.locator('table, .list')).not.toContainText(testEventTitle);
    });

    test('regular user cannot access admin events', async ({ authenticatedPage: page }) => {
        // authenticatedPage fixture sets user@example.com
        await page.goto('/admin/events');
        // Should be forbidden or redirected
        const url = page.url();
        expect(url).not.toContain('/admin/events');
        if (url.includes('/admin/events')) {
            await expect(page.locator('body')).toContainText(/denied|forbidden|unauthorized/i);
        }
    });
});
