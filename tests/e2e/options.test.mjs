import assert from "node:assert/strict"
import test from "node:test"
import { buildTestExtension, getExtensionId, launchExtension, runE2E } from "./extension-helpers.mjs"

test("renders protected surfaces in the extension options page", { skip: !runE2E }, async () => {
  const { chromium } = await import("playwright")
  buildTestExtension()

  const context = await launchExtension(chromium)

  try {
    const extensionId = await getExtensionId(context)
    const page = await context.newPage()

    await page.goto(`chrome-extension://${extensionId}/options/index.html`)
    await page.waitForSelector("#surface-list li")

    const surfaces = await page.locator("#surface-list li").allTextContents()
    assert.deepEqual(surfaces, [
      "YouTube is guarded",
      "X is guarded",
      "LinkedIn is guarded",
      "Threads is guarded"
    ])
    assert.equal(await page.locator("#empty-history").isVisible(), true)
  } finally {
    await context.close()
  }
})
