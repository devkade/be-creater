import assert from "node:assert/strict"
import test from "node:test"
import { getProtectedSurface, normalizeHost } from "../../src/domain/protected-sites.ts"

test("normalizes hostnames", () => {
  assert.equal(normalizeHost("WWW.YOUTUBE.COM."), "www.youtube.com")
})

test("detects YouTube", () => {
  assert.equal(getProtectedSurface("https://www.youtube.com/feed").id, "youtube")
})

test("detects X and legacy Twitter", () => {
  assert.equal(getProtectedSurface("https://x.com/home").id, "x")
  assert.equal(getProtectedSurface("https://twitter.com/home").id, "x")
})

test("detects LinkedIn and Threads", () => {
  assert.equal(getProtectedSurface("https://www.linkedin.com/feed/").id, "linkedin")
  assert.equal(getProtectedSurface("https://www.threads.net/").id, "threads")
})

test("ignores unknown domains", () => {
  assert.equal(getProtectedSurface("https://example.com/"), null)
})

test("maps fixture paths only when fixtures are enabled", () => {
  assert.equal(getProtectedSurface("http://127.0.0.1:3000/fixtures/youtube/feed.html"), null)
  assert.equal(
    getProtectedSurface("http://127.0.0.1:3000/fixtures/youtube/feed.html", { includeFixtures: true }).id,
    "youtube"
  )
})
