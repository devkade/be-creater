const chromeRuntime = (globalThis as any).chrome.runtime

(async function mountBeCreatorBlocker() {
  if (globalThis.__beCreatorUnlocked || document.getElementById("be-creator-blocker")) {
    return
  }

  const blocker = mountBlockingShell()

  try {
    const { getProtectedSurface } = await import(chromeRuntime.getURL("domain/protected-sites.js"))
    const surface = getProtectedSurface(globalThis.location.href, {
      includeFixtures: isTestBuild()
    })

    if (!surface) {
      release(blocker)
      return
    }

    renderGateFrame(blocker, surface)
  } catch (error) {
    renderFallback(blocker, error)
  }
})()

function mountBlockingShell() {
  document.documentElement.classList.add("be-creator-locked")

  const blocker = document.createElement("div")
  blocker.id = "be-creator-blocker"
  blocker.setAttribute("role", "dialog")
  blocker.setAttribute("aria-modal", "true")
  blocker.textContent = "Loading Be Creator..."

  const attach = () => {
    if (!document.body) {
      requestAnimationFrame(attach)
      return
    }
    document.body.prepend(blocker)
  }

  attach()
  return blocker
}

function renderGateFrame(blocker, surface) {
  blocker.textContent = ""

  const iframe = document.createElement("iframe")
  const url = new URL(chromeRuntime.getURL("gate/gate.html"))
  url.searchParams.set("surfaceId", surface.id)
  url.searchParams.set("surfaceName", surface.name)
  url.searchParams.set("releaseTarget", globalThis.location.href)
  iframe.src = url.toString()
  iframe.title = `Create before opening ${surface.name}`

  const handleMissionCompleted = (event) => {
    if (event.source !== iframe.contentWindow) {
      return
    }

    if (event.data?.source !== "be-creator-gate" || event.data?.type !== "MISSION_COMPLETED") {
      return
    }

    globalThis.__beCreatorUnlocked = true
    globalThis.removeEventListener("message", handleMissionCompleted)
    release(blocker)
  }

  globalThis.addEventListener("message", handleMissionCompleted)

  blocker.append(iframe)
}

function renderFallback(blocker, error) {
  blocker.textContent = ""

  const fallback = document.createElement("section")
  fallback.className = "be-creator-fallback"

  const title = document.createElement("h1")
  title.textContent = "Be Creator could not load"

  const body = document.createElement("p")
  body.textContent = "The page remains blocked because the creation gate failed to initialize. Reload the page to retry."

  const detail = document.createElement("p")
  detail.textContent = error instanceof Error ? error.message : String(error)

  fallback.append(title, body, detail)
  blocker.append(fallback)
}

function release(blocker) {
  blocker.remove()
  document.documentElement.classList.remove("be-creator-locked")
}

function isTestBuild() {
  return chromeRuntime.getURL("").includes("test") || globalThis.location.hostname === "127.0.0.1" || globalThis.location.hostname === "localhost"
}
