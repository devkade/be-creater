import { DEFAULT_PROGRESSION } from "./types.ts"
import { normalizeProgression, recordMissionCompletion } from "./progression.ts"

const defaultChromeStorageArea = () => (globalThis as any).chrome?.storage?.local

const STATE_KEY = "beCreatorState"

export function createChromeStorageAdapter(area = defaultChromeStorageArea()) {
  if (!area) {
    throw new Error("Chrome storage is unavailable.")
  }

  return {
    async getState() {
      const result = await area.get(STATE_KEY)
      return normalizeState(result[STATE_KEY])
    },
    async setState(state) {
      await area.set({ [STATE_KEY]: normalizeState(state) })
    }
  }
}

export function createMemoryStorageAdapter(initialState = {}) {
  let state = normalizeState(initialState)

  return {
    async getState() {
      return structuredClone(state)
    },
    async setState(nextState) {
      state = normalizeState(nextState)
    }
  }
}

export async function getMissionState(adapter) {
  return normalizeState(await adapter.getState())
}

export async function saveMissionCompletion(adapter, entry) {
  const state = await getMissionState(adapter)
  const mission = normalizeMissionEntry(entry)
  const progression = recordMissionCompletion(state.progression)

  const nextState = {
    ...state,
    progression,
    missionHistory: [...state.missionHistory, mission]
  }

  await adapter.setState(nextState)
  return nextState
}

export async function deleteMissionEntry(adapter, id) {
  const state = await getMissionState(adapter)
  const nextState = {
    ...state,
    missionHistory: state.missionHistory.filter((entry) => entry.id !== id)
  }

  await adapter.setState(nextState)
  return nextState
}

export async function clearMissionHistory(adapter) {
  const state = await getMissionState(adapter)
  const nextState = {
    ...state,
    missionHistory: []
  }

  await adapter.setState(nextState)
  return nextState
}

export function normalizeState(value = {}) {
  const state = (value && typeof value === "object" ? value : {}) as any

  return {
    schemaVersion: 1,
    progression: normalizeProgression(state.progression ?? DEFAULT_PROGRESSION),
    missionHistory: Array.isArray(state.missionHistory)
      ? state.missionHistory.map(normalizeMissionEntry)
      : []
  }
}

function normalizeMissionEntry(entry = {}) {
  const mission = (entry && typeof entry === "object" ? entry : {}) as any

  return {
    id: String(mission.id ?? crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`),
    surfaceId: String(mission.surfaceId ?? "unknown"),
    surfaceName: String(mission.surfaceName ?? "Unknown"),
    missionLevel: Number.isInteger(mission.missionLevel) ? mission.missionLevel : 1,
    text: String(mission.text ?? ""),
    releaseTarget: String(mission.releaseTarget ?? ""),
    completedAt: String(mission.completedAt ?? new Date().toISOString())
  }
}
