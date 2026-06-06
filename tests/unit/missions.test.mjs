import assert from "node:assert/strict"
import test from "node:test"
import { getMissionForLevel, validateMissionText } from "../../src/domain/missions.ts"

test("returns the first mission for first-time users", () => {
  assert.equal(getMissionForLevel(1).name, "Idea")
})

test("accepts meaningful idea text", () => {
  const result = validateMissionText(1, "Post about creator-first browsing")
  assert.equal(result.valid, true)
  assert.equal(result.text, "Post about creator-first browsing")
})

test("rejects blank mission text", () => {
  const result = validateMissionText(1, "   ")
  assert.equal(result.valid, false)
})

test("keeps html-like text as inert text", () => {
  const result = validateMissionText(1, "<script>alert('x')</script>")
  assert.equal(result.valid, true)
  assert.equal(result.text, "<script>alert('x')</script>")
})
