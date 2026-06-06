import { execFileSync } from "node:child_process"
import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import { createServer } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const runE2E = process.env.RUN_E2E === "1"
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
export const extensionPath = path.join(root, "dist")

export function buildTestExtension() {
  execFileSync(process.execPath, ["scripts/build.mjs", "--test"], {
    cwd: root,
    stdio: "inherit"
  })
}

export async function launchExtension(chromium) {
  return chromium.launchPersistentContext("", {
    headless: false,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`
    ]
  })
}

export async function getExtensionId(context) {
  let [worker] = context.serviceWorkers()
  if (!worker) {
    worker = await context.waitForEvent("serviceworker")
  }

  return new URL(worker.url()).hostname
}

export async function startFixtureServer() {
  const fixtureRoot = path.join(root, "tests/fixtures/protected-pages")

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1")
    const pathname = normalizeFixturePath(url.pathname)
    const filePath = path.normalize(path.join(fixtureRoot, pathname))

    if (!filePath.startsWith(fixtureRoot)) {
      response.writeHead(403)
      response.end("Forbidden")
      return
    }

    try {
      const file = await stat(filePath)
      if (!file.isFile()) {
        throw new Error("Not a file")
      }
    } catch {
      response.writeHead(404)
      response.end("Not found")
      return
    }

    response.setHeader("content-type", contentType(filePath))
    createReadStream(filePath).pipe(response)
  })

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address()
      resolve({
        origin: `http://127.0.0.1:${address.port}`,
        close: () => new Promise((closeResolve) => server.close(closeResolve))
      })
    })
  })
}

function normalizeFixturePath(pathname) {
  const decoded = decodeURIComponent(pathname)
  if (decoded === "/") {
    return "index.html"
  }

  if (decoded.startsWith("/fixtures/")) {
    return decoded.replace("/fixtures/", "")
  }

  return decoded.replace(/^\/+/, "")
}

function contentType(filePath) {
  if (filePath.endsWith(".html")) {
    return "text/html; charset=utf-8"
  }

  if (filePath.endsWith(".css")) {
    return "text/css; charset=utf-8"
  }

  return "text/plain; charset=utf-8"
}
