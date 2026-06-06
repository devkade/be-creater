import assert from "node:assert/strict"
import test from "node:test"
import {
  clearMissionHistory,
  createMemoryStorageAdapter,
  deleteMissionEntry,
  getMissionState,
  normalizeState,
  saveMissionCompletion
} from "../../src/domain/storage.ts"

function mission(overrides = {}) {
  return {
    id: "mission-1",
    surfaceId: "youtube",
    surfaceName: "YouTube",
    missionLevel: 1,
    text: "Write before consuming",
    releaseTarget: "https://www.youtube.com/feed",
    completedAt: "2026-06-05T00:00:00.000Z",
    ...overrides
  }
}

test("returns defaults for first run", async () => {
  const adapter = createMemoryStorageAdapter()
  const state = await getMissionState(adapter)

  assert.equal(state.progression.level, 1)
  assert.equal(state.missionHistory.length, 0)
})

test("saves mission completion and advances progression", async () => {
  const adapter = createMemoryStorageAdapter()
  const state = await saveMissionCompletion(adapter, mission())

  assert.equal(state.missionHistory.length, 1)
  assert.equal(state.missionHistory[0].text, "Write before consuming")
  assert.equal(state.progression.completions, 1)
})

test("deletes one mission entry without removing others", async () => {
  const adapter = createMemoryStorageAdapter()
  await saveMissionCompletion(adapter, mission({ id: "a", text: "A" }))
  await saveMissionCompletion(adapter, mission({ id: "b", text: "B" }))

  const state = await deleteMissionEntry(adapter, "a")

  assert.deepEqual(state.missionHistory.map((entry) => entry.id), ["b"])
})

test("clears mission history", async () => {
  const adapter = createMemoryStorageAdapter()
  await saveMissionCompletion(adapter, mission())

  const state = await clearMissionHistory(adapter)

  assert.equal(state.missionHistory.length, 0)
  assert.equal(state.progression.completions, 1)
})

test("recovers from corrupted stored state", () => {
  assert.deepEqual(normalizeState(null), {
    schemaVersion: 1,
    progression: {
      level: 1,
      completions: 0
    },
    missionHistory: []
  })

  const state = normalizeState({
    missionHistory: [null]
  })

  assert.equal(state.missionHistory.length, 1)
  assert.equal(state.missionHistory[0].surfaceId, "unknown")
})
