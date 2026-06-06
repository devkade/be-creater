import { MISSION_LEVELS } from "./types.ts"

export function getMissionForLevel(level) {
  return MISSION_LEVELS.find((mission) => mission.id === level) ?? MISSION_LEVELS[0]
}

export function validateMissionText(level, value) {
  const mission = getMissionForLevel(level)
  const text = String(value ?? "").trim()

  if (!text) {
    return {
      valid: false,
      text,
      error: "Write something before unlocking."
    }
  }

  if (text.length < mission.minLength) {
    return {
      valid: false,
      text,
      error: `Write at least ${mission.minLength} characters for this mission.`
    }
  }

  return {
    valid: true,
    text,
    error: null
  }
}
