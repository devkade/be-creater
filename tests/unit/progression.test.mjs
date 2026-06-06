import assert from "node:assert/strict"
import test from "node:test"
import { normalizeProgression, recordMissionCompletion } from "../../src/domain/progression.ts"

test("normalizes empty progression to level one", () => {
  assert.deepEqual(normalizeProgression(), {
    level: 1,
    completions: 0
  })
})

test("advances after repeated completions", () => {
  let progression = normalizeProgression()
  progression = recordMissionCompletion(progression)
  progression = recordMissionCompletion(progression)
  progression = recordMissionCompletion(progression)

  assert.deepEqual(progression, {
    level: 2,
    completions: 3
  })
})

test("does not jump beyond the maximum level", () => {
  const progression = normalizeProgression({
    level: 99,
    completions: 99
  })

  assert.equal(progression.level, 4)
})
