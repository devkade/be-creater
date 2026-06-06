import { PROTECTED_SURFACES } from "./domain/protected-sites.ts"

const productionMatches = PROTECTED_SURFACES.flatMap((surface) => surface.matchPatterns)
const testMatches = ["http://127.0.0.1:*/*", "http://localhost:*/*"]

export function createManifest({ testBuild = false } = {}) {
  const matches = testBuild ? [...productionMatches, ...testMatches] : productionMatches

  return {
    manifest_version: 3,
    name: "Be Creator",
    description: "Create before consuming. Gate social feeds with a saved creation mission.",
    version: "0.1.0",
    action: {
      default_title: "Be Creator"
    },
    permissions: ["storage"],
    host_permissions: matches,
    background: {
      service_worker: "background/service-worker.js",
      type: "module"
    },
    content_scripts: [
      {
        matches,
        js: ["content/blocker.js"],
        css: ["content/blocker.css"],
        run_at: "document_start"
      }
    ],
    options_page: "options/index.html",
    web_accessible_resources: [
      {
        resources: ["gate/gate.html", "gate/gate.js", "gate/gate.css", "domain/*.js"],
        matches
      }
    ]
  }
}
