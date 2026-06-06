import { mkdir, rm, readdir, readFile, writeFile, copyFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const srcDir = path.join(root, "src")
const distDir = path.join(root, "dist")
const testBuild = process.argv.includes("--test")

await rm(distDir, { recursive: true, force: true })
await mkdir(distDir, { recursive: true })

const { createManifest } = await import(pathToFileURL(path.join(srcDir, "manifest.ts")))
await writeFile(
  path.join(distDir, "manifest.json"),
  `${JSON.stringify(createManifest({ testBuild }), null, 2)}\n`
)

await copyTree(srcDir, distDir)

async function copyTree(from, to) {
  await mkdir(to, { recursive: true })
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name)
    const target = path.join(to, entry.name.replace(/\.ts$/, ".js"))

    if (entry.isDirectory()) {
      await copyTree(source, path.join(to, entry.name))
      continue
    }

    if (entry.name === "manifest.ts") {
      continue
    }

    if (entry.name.endsWith(".ts")) {
      const sourceText = await readFile(source, "utf8")
      await writeFile(target, sourceText.replaceAll(".ts\"", ".js\"").replaceAll(".ts'", ".js'"))
      continue
    }

    await copyFile(source, target)
  }
}
