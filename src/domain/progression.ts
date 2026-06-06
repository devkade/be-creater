import { DEFAULT_PROGRESSION, MISSION_LEVELS } from "./types.ts"

const COMPLETIONS_PER_LEVEL = 3

export function normalizeProgression(value) {
  const completions = Number.isInteger(value?.completions) && value.completions >= 0
    ? value.completions
    : DEFAULT_PROGRESSION.completions

  const maxLevel = MISSION_LEVELS.at(-1).id
  const computedLevel = Math.min(maxLevel, Math.floor(completions / COMPLETIONS_PER_LEVEL) + 1)
  const requestedLevel = Number.isInteger(value?.level) ? value.level : computedLevel

  return {
    completions,
    level: clampLevel(Math.max(requestedLevel, computedLevel))
  }
}

export function recordMissionCompletion(currentProgression) {
  return normalizeProgression({
    ...currentProgression,
    completions: normalizeProgression(currentProgression).completions + 1
  })
}

function clampLevel(level) {
  const maxLevel = MISSION_LEVELS.at(-1).id
  return Math.max(1, Math.min(maxLevel, level))
}
