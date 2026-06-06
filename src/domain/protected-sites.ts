export const PROTECTED_SURFACES = Object.freeze([
  {
    id: "youtube",
    name: "YouTube",
    hosts: ["youtube.com", "www.youtube.com", "m.youtube.com"],
    matchPatterns: ["https://*.youtube.com/*"]
  },
  {
    id: "x",
    name: "X",
    hosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
    matchPatterns: ["https://x.com/*", "https://*.x.com/*", "https://twitter.com/*", "https://*.twitter.com/*"]
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    hosts: ["linkedin.com", "www.linkedin.com"],
    matchPatterns: ["https://*.linkedin.com/*"]
  },
  {
    id: "threads",
    name: "Threads",
    hosts: ["threads.net", "www.threads.net"],
    matchPatterns: ["https://*.threads.net/*"]
  }
])

const FIXTURE_PATHS = new Map([
  ["youtube", "/fixtures/youtube"],
  ["x", "/fixtures/x"],
  ["linkedin", "/fixtures/linkedin"],
  ["threads", "/fixtures/threads"]
])

export function getProtectedSurface(input, { includeFixtures = false } = {}) {
  let url
  try {
    url = input instanceof URL ? input : new URL(String(input))
  } catch {
    return null
  }

  const host = normalizeHost(url.hostname)
  const surface = PROTECTED_SURFACES.find((candidate) => candidate.hosts.includes(host))
  if (surface) {
    return surface
  }

  if (includeFixtures && isFixtureHost(host)) {
    for (const [id, pathPrefix] of FIXTURE_PATHS.entries()) {
      if (url.pathname.startsWith(pathPrefix)) {
        return PROTECTED_SURFACES.find((candidate) => candidate.id === id) ?? null
      }
    }
  }

  return null
}

export function normalizeHost(hostname) {
  return String(hostname ?? "").toLowerCase().replace(/\.$/, "")
}

function isFixtureHost(host) {
  return host === "127.0.0.1" || host === "localhost"
}
