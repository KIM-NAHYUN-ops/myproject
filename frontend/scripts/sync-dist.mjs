import { cp, mkdir, rm } from "fs/promises"
import { dirname, join, resolve } from "path"
import { fileURLToPath } from "url"

const frontendRoot = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(frontendRoot, "..")
const sourceDistPath = join(projectRoot, "out")
const frontendDistPath = join(projectRoot, "dist")
const backendDistPath = resolve(projectRoot, "..", "backend", "dist")

async function syncDirectory(targetPath) {
  await rm(targetPath, { recursive: true, force: true })
  await mkdir(dirname(targetPath), { recursive: true })
  await cp(sourceDistPath, targetPath, { recursive: true })
}

await syncDirectory(frontendDistPath)
await syncDirectory(backendDistPath)