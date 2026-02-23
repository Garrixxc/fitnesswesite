// tests/e2e/fixtures/auth.ts
import { test as base, expect, type Page } from '@playwright/test';

/**
 * Playwright fixture for authenticated tests.
 * In a real-world scenario, this would use the /api/_test-auth route
 * to set a session cookie.
 * 
 * Since mocking NextAuth session cookies is complex without access to the
 * AUTH_SECRET, we'll implement a "Test Auth" mode in the app that 
 * accepts a specific header or cookie for E2E tests when NEXT_PUBLIC_E2E_TEST_MODE=true.
 */

export const test = base.extend<{
    authenticatedPage: Page;
    adminPage: Page;
}>({
    authenticatedPage: async ({ page }, use) => {
        // Navigate to a page first to set context
        await page.goto('/');

        // Mocking session via window object or cookie if the app supports it in test mode
        // For now, we'll assume the app has a way to identify test users via cookie/header
        // if NEXT_PUBLIC_E2E_TEST_MODE is enabled.

        // Setup authenticated state (e.g. via localStorage or cookies)
        await page.context().addCookies([
            {
                name: 'next-auth.session-token',
                value: 'e2e-test-token',
                domain: 'localhost',
                path: '/',
            },
            {
                name: 'e2e-test-user',
                value: 'user@example.com',
                domain: 'localhost',
                path: '/',
            }
        ]);

        await use(page);
    },

    adminPage: async ({ page }, use) => {
        await page.goto('/');
        await page.context().addCookies([
            {
                name: 'next-auth.session-token',
                value: 'e2e-admin-token',
                domain: 'localhost',
                path: '/',
            },
            {
                name: 'e2e-test-user',
                value: 'admin@athletecult.com',
                domain: 'localhost',
                path: '/',
            }
        ]);

        await use(page);
    },
});

export { expect };
