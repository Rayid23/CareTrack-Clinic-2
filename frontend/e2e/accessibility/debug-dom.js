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
  page.on('console', msg => console.log('PAGE LOG:', msg.type(), msg.text()))
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()))
  page.on('requestfailed', req => {
    console.log('REQUEST FAILED:', req.url(), req.failure() && req.failure().errorText)
  })
  page.on('response', res => {
    if (res.status() >= 400) console.log('RESPONSE ERROR:', res.status(), res.url())
  })
  await page.goto('http://localhost:5176/dashboard', { waitUntil: 'networkidle' })
  // Give the app a moment to hydrate and render
  await page.waitForTimeout(1200)

  const hasMain = await page.evaluate(() => !!document.querySelector('main'))
  console.log('hasMain (eval):', hasMain)

  const hasH1 = await page.evaluate(() => !!document.querySelector('h1'))
  console.log('hasH1 (eval):', hasH1)

  const title = await page.title()
  console.log('document.title:', title)

  // print a truncated main or body snapshot for inspection
  if (hasMain) {
    const mainHTML = await page.$eval('main', m => m.outerHTML.slice(0, 4000))
    console.log('main snapshot (truncated):\n', mainHTML)
  } else {
    const bodyHTML = await page.$eval('body', b => b.innerHTML.slice(0, 4000))
    console.log('body snapshot (truncated):\n', bodyHTML)
  }

  await browser.close()
})().catch(err => { console.error(err); process.exit(1) })
