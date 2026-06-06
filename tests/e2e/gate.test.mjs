import assert from "node:assert/strict"
import test from "node:test"
import { buildTestExtension, launchExtension, runE2E, startFixtureServer } from "./extension-helpers.mjs"

test("gates protected fixture pages and hides mission text from the host DOM", { skip: !runE2E }, async () => {
  const { chromium } = await import("playwright")
  buildTestExtension()

  const fixtureServer = await startFixtureServer()
  const context = await launchExtension(chromium)

  try {
    const page = await context.newPage()
    await page.goto(`${fixtureServer.origin}/fixtures/youtube/feed.html`)
    await page.waitForSelector("#be-creator-blocker iframe")

    const frameHandle = await page.waitForSelector("#be-creator-blocker iframe")
    const frame = await frameHandle.contentFrame()
    assert.ok(frame)

    await frame.fill("#mission-text", "A creator-first post idea")
    await page.waitForTimeout(120)

    assert.equal(await page.evaluate(() => window.__hostPageObservedMissionText), null)

    await frame.click("button[type='submit']")
    await page.waitForFunction(() => !document.getElementById("be-creator-blocker"))

    assert.equal(await page.locator("#feed").isVisible(), true)
  } finally {
    await context.close()
    await fixtureServer.close()
  }
})
