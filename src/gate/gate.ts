import { getMissionForLevel, validateMissionText } from "../domain/missions.ts"
import { createChromeStorageAdapter, getMissionState, saveMissionCompletion } from "../domain/storage.ts"

const params = new URLSearchParams(globalThis.location.search)
const surfaceId = params.get("surfaceId") ?? "unknown"
const surfaceName = params.get("surfaceName") ?? "Protected feed"
const releaseTarget = params.get("releaseTarget") ?? ""
const adapter = createChromeStorageAdapter()

const heading = document.getElementById("surface-heading") as HTMLElement
const prompt = document.getElementById("mission-prompt") as HTMLElement
const form = document.getElementById("mission-form") as HTMLFormElement
const textarea = document.getElementById("mission-text") as HTMLTextAreaElement
const error = document.getElementById("mission-error") as HTMLElement

let mission = getMissionForLevel(1)

void initialize()

async function initialize() {
  heading.textContent = `Before opening ${surfaceName}`

  try {
    const state = await getMissionState(adapter)
    mission = getMissionForLevel(state.progression.level)
    prompt.textContent = mission.prompt
  } catch (storageError) {
    prompt.textContent = "Mission state could not load. Reload this page to retry."
    error.textContent = storageError instanceof Error ? storageError.message : String(storageError)
    form.querySelector("button")?.setAttribute("disabled", "true")
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault()
  error.textContent = ""

  const result = validateMissionText(mission.id, textarea.value)
  if (!result.valid) {
    error.textContent = result.error
    return
  }

  try {
    await saveMissionCompletion(adapter, {
      surfaceId,
      surfaceName,
      missionLevel: mission.id,
      text: result.text,
      releaseTarget
    })

    parent.postMessage({
      source: "be-creator-gate",
      type: "MISSION_COMPLETED"
    }, "*")
  } catch (storageError) {
    error.textContent = storageError instanceof Error ? storageError.message : "Could not save mission. Try again."
  }
})
