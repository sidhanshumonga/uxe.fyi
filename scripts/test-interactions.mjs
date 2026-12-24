import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const baseURL = process.env.TEST_ORIGIN || 'http://127.0.0.1:38127'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    baseURL, viewport: { width: 320, height: 720 }, isMobile: true,
    hasTouch: true, reducedMotion: 'reduce'
  })
  page.setDefaultTimeout(8000)
  const find = selector => page.locator(selector).first()
  const focused = selector => page.waitForSelector(selector + ':focus')
  const menu = find('.mobile-menu-toggle')
  const drawer = find('.mobile-drawer')
  await page.addInitScript(() => {
    window.loops = []
    document.addEventListener('animationstart', event => {
      if (getComputedStyle(event.target).animationIterationCount === 'infinite')
        window.loops.push(event.animationName)
    })
  })
  for (const path of ['/', '/explore', '/learning', '/resources', '/roadmaps', '/thinking',
    '/skills', '/agent-skills', '/community', '/breakdowns']) {
    await page.goto(path)
    await menu.tap()
    await focused('.mobile-drawer-close')
    await page.keyboard.press('Shift+Tab')
    await focused('.mobile-drawer-gh')
    await page.keyboard.press('Tab')
    await focused('.mobile-drawer-close')
    await page.keyboard.press('Escape')
    await focused('.mobile-menu-toggle')
    await menu.tap()
    await drawer.locator(`a[href="${path}"]`).tap()
    await drawer.waitFor({ state: 'hidden' })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, path)
    if (path === '/') {
      const role = find('.role-node[aria-pressed=false]')
      const node = await role.elementHandle()
      await node.tap()
      assert.equal(await node.getAttribute('aria-pressed'), 'true')
      const toggle = find('button[aria-controls^=roadmap-panel]')
      const panel = find('#' + await toggle.getAttribute('aria-controls'))
      for (let i = 0; i < 2; i++) {
        const open = await panel.isVisible()
        await toggle.tap()
        await panel.waitFor({ state: open ? 'hidden' : 'visible' })
        assert.equal(await toggle.getAttribute('aria-expanded'), String(!open))
      }
    }
    if (['/skills', '/resources', '/learning'].includes(path)) {
      const filter = await find('main button[aria-pressed=false]').elementHandle()
      await filter.tap()
      assert.equal(await filter.getAttribute('aria-pressed'), 'true')
    }
    if (path === '/skills') {
      const search = find('input[type=search]')
      await search.fill('no-such-animation')
      await page.getByRole('status').filter({ hasText: 'Nothing matches' }).waitFor()
    }
    for (const field of await page.locator('input:visible:not([type=checkbox]):not([type=range]),textarea:visible').all()) {
      assert.ok(await field.evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16 &&
        (el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby'))), path)
    }
    assert.deepEqual(await page.evaluate(() => window.loops), [], path)
    console.log('Passed', path)
  }
  await menu.tap()
  await drawer.locator('a[href="/explore"]').tap()
  await page.waitForURL('**/explore')
  await drawer.waitFor({ state: 'hidden' })
} finally {
  await browser.close()
}

const analyticsBrowser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await analyticsBrowser.newPage({ baseURL, permissions: ['clipboard-write'] })
  const events = []
  page.on('request', req => {
    if (req.url().endsWith('/api/distribution')) events.push(req.headers())
  })
  const response = () => page.waitForResponse(r => r.url().endsWith('/api/distribution'), { timeout: 6000 })
  const visit = response()
  await page.goto('/agent-skills?utm_source=agensi&unused=private')
  assert.equal((await visit).status(), 204)
  const copy = response()
  await page.locator('.as-install .as-code button').click()
  assert.equal((await copy).status(), 204)
  assert.deepEqual(events.map(e => e['x-event']), ['visit', 'copy-plugin'])
  for (const headers of events) {
    assert.equal(headers['x-source'], 'agensi')
    assert.ok(!headers.referer)
  }
  const privacy = page.getByRole('link', { name: 'Read the privacy policy' })
  assert.equal(await privacy.getAttribute('href'), '/agent-skills/privacy')
  await privacy.click()
  await page.waitForURL('**/agent-skills/privacy')
  await page.getByRole('heading', { name: 'UXE Skills privacy policy' }).waitFor()
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://www.uxe.fyi/agent-skills/privacy')
  const policy = await page.locator('article').innerText()
  for (const name of ['motion', 'feel', 'haptics', 'copy', 'forms', 'states', 'a11y', 'optimistic']) {
    assert.ok(policy.includes('ui-' + name), name)
  }
  await page.setViewportSize({ width: 320, height: 720 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  assert.ok((await (await page.request.get('/sitemap.xml')).text()).includes('/agent-skills/privacy'))
  assert.equal(events.length, 2)
  await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }))
  await page.goto('/agent-skills?utm_source=agensi')
  await page.locator('.as-install .as-code button').click()
  await page.getByText('Copied', { exact: true }).first().waitFor()
  assert.equal(events.length, 2)
} finally {
  await analyticsBrowser.close()
}
