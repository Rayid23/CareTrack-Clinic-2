const { chromium } = require('playwright')

;(async () => {
  const browser = await chromium.launch()
  const context = await browser.newContext()
  await context.addInitScript(() => {
    try {
      localStorage.setItem('ct_user', JSON.stringify({ id: 1, name: 'Audit User', role: 'admin' }))
      localStorage.setItem('ct_token', 'audit-token')
    } catch (e) {}
  })
  const page = await context.newPage()
  await page.goto('http://localhost:5176/dashboard', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1200)
  const seededUser = await page.evaluate(() => localStorage.getItem('ct_user'))
  console.log('seededLocalUser:', seededUser)
  let hasMain = false
  let hasH1 = false
  try {
    await page.waitForSelector('main', { timeout: 3000 })
    hasMain = true
  } catch (e) { hasMain = false }
  try {
    await page.waitForSelector('h1', { timeout: 3000 })
    hasH1 = true
  } catch (e) { hasH1 = false }
  const title = await page.title()
  console.log(JSON.stringify({ hasMain, hasH1, title }))
  await browser.close()
})().catch(err => { console.error(err); process.exit(1) })
