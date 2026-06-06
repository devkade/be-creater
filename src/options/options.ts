import { PROTECTED_SURFACES } from "../domain/protected-sites.ts"
import { getMissionForLevel } from "../domain/missions.ts"
import { clearMissionHistory, createChromeStorageAdapter, deleteMissionEntry, getMissionState } from "../domain/storage.ts"

const adapter = createChromeStorageAdapter()

void render()

async function render() {
  renderProtectedSurfaces()

  const state = await getMissionState(adapter)
  renderProgression(state)
  renderHistory(state)
}

function renderProtectedSurfaces() {
  const list = document.getElementById("surface-list") as HTMLElement
  list.textContent = ""

  for (const surface of PROTECTED_SURFACES) {
    const item = document.createElement("li")
    item.textContent = `${surface.name} is guarded`
    list.append(item)
  }
}

function renderProgression(state) {
  const summary = document.getElementById("progression-summary") as HTMLElement
  const mission = getMissionForLevel(state.progression.level)
  summary.textContent = `Level ${mission.id}: ${mission.name}. ${state.progression.completions} missions completed.`
}

function renderHistory(state) {
  const list = document.getElementById("history-list") as HTMLElement
  const empty = document.getElementById("empty-history") as HTMLElement
  const clear = document.getElementById("clear-history") as HTMLButtonElement

  list.textContent = ""
  empty.hidden = state.missionHistory.length > 0
  clear.disabled = state.missionHistory.length === 0

  for (const entry of [...state.missionHistory].reverse()) {
    const item = document.createElement("li")
    item.className = "history-entry"

    const meta = document.createElement("strong")
    meta.textContent = `${entry.surfaceName} · Level ${entry.missionLevel} · ${new Date(entry.completedAt).toLocaleString()}`

    const text = document.createElement("p")
    text.textContent = entry.text

    const deleteButton = document.createElement("button")
    deleteButton.type = "button"
    deleteButton.textContent = "Delete"
    deleteButton.addEventListener("click", async () => {
      await deleteMissionEntry(adapter, entry.id)
      await render()
    })

    item.append(meta, text, deleteButton)
    list.append(item)
  }

  clear.onclick = async () => {
    await clearMissionHistory(adapter)
    await render()
  }
}
