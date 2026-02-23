import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
    plugins: [tsconfigPaths()],
    test: {
        environment: 'node',
        globals: true,
        // Include all test files under src/lib/__tests__ and tests/unit
        include: ['src/**/__tests__/**/*.test.ts', 'tests/unit/**/*.test.ts'],
        exclude: ['tests/e2e/**', 'node_modules/**'],
        // Report in verbose mode so every test name is shown
        reporters: 'verbose',
        // Clear mocks between tests
        clearMocks: true,
        restoreMocks: true,
    },
});
