import { test, expect } from '@playwright/test'

test.describe('RBAC UI gating', () => {
  test('admin sees Manage doctors quick action', async ({ page, request }) => {
    const loginResp = await request.post('http://localhost:4000/api/auth/login', { data: { username: 'admin', password: 'adminpass' } })
    const data = await loginResp.json()
    await page.addInitScript(token => localStorage.setItem('ct_token', token), data.token)
    await page.addInitScript(user => localStorage.setItem('ct_user', user), JSON.stringify(data.user))
    await page.goto('http://localhost:5176/dashboard')
    await page.waitForSelector('text=Manage Users', { timeout: 10000 })
    await expect(page.locator('text=Manage Users')).toBeVisible()
  })

  test('doctor should not see Manage doctors', async ({ page, request }) => {
    const loginResp = await request.post('http://localhost:4000/api/auth/login', { data: { username: 'dr_sarah', password: 'doctorpass' } })
    const data = await loginResp.json()
    await page.addInitScript(token => localStorage.setItem('ct_token', token), data.token)
    await page.addInitScript(user => localStorage.setItem('ct_user', user), JSON.stringify(data.user))
    await page.goto('http://localhost:5176/dashboard')
    await expect(page.locator('text=Manage Users')).toHaveCount(0)
  })
})
