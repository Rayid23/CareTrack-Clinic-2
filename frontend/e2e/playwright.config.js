const { defineConfig } = require('@playwright/test')
const path = require('path')

module.exports = defineConfig({
  testDir: path.join(__dirname, 'tests'),
  timeout: 30 * 1000,
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:5175',
    headless: true,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    actionTimeout: 5000,
    navigationTimeout: 30 * 1000,
  },
  webServer: {
    command: 'npm run dev --prefix frontend',
    url: 'http://localhost:5175',
    port: 5175,
    timeout: 120000,
    reuseExistingServer: true,
  },
})
