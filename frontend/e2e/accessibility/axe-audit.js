const { chromium } = require('playwright')
const AxeBuilder = require('@axe-core/playwright').default
const fs = require('fs')
const path = require('path')

;(async () => {
  const browser = await chromium.launch()
  const context = await browser.newContext()
  // Obtain a real JWT from the backend to avoid 401-driven redirects
  try {
    const req = await chromium.request.newContext({ baseURL: 'http://localhost:4000' })
    const resp = await req.post('/api/auth/login', { data: { username: 'admin', password: 'adminpass' } })
    if (resp.ok()) {
      const body = await resp.json()
      const { token, user } = body
      await context.addInitScript(({ user, token }) => {
        try {
          localStorage.setItem('ct_user', JSON.stringify(user))
          localStorage.setItem('ct_token', token)
        } catch (e) {}
      }, { user, token })
    } else {
      console.warn('Could not obtain audit token, status:', resp.status())
    }
    await req.dispose()
  } catch (e) {
    console.warn('Audit login failed', e && e.message)
  }

  const page = await context.newPage()
  await page.goto('http://localhost:5176/dashboard', { waitUntil: 'load' })
  const accessibilityScanResults = await new AxeBuilder({ page }).analyze()

  const outPath = path.resolve(__dirname, 'axe-report.json')
  try {
    fs.writeFileSync(outPath, JSON.stringify(accessibilityScanResults, null, 2))
    console.log('Wrote axe report to', outPath)
  } catch (e) {
    console.warn('Failed to write axe report', e && e.message)
  }

  // Summarize violations by impact
  const counts = (accessibilityScanResults.violations || []).reduce((acc, v) => {
    const k = v.impact || 'none'
    acc[k] = (acc[k] || 0) + 1
    return acc
  }, {})
  console.log('Violation counts:', counts)

  if (process.env.FAIL_ON_A11Y === '1') {
    const critical = counts.critical || 0
    const serious = counts.serious || 0
    if (critical > 0 || serious > 0) {
      console.error('Failing due to accessibility violations (critical/serious).')
      await browser.close()
      process.exit(2)
    }
  }

  await browser.close()
})().catch(err => { console.error(err); process.exit(1) })
