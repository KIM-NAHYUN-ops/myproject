import { cp, mkdir, rm, access } from 'fs/promises'
import { constants } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const frontendRoot = path.resolve(scriptDir, '..')
const repoRoot = path.resolve(frontendRoot, '..')
const sourceDir = path.join(frontendRoot, 'dist')
const backendDistDir = path.join(repoRoot, 'backend', 'dist')

async function exists(targetPath) {
  try {
    await access(targetPath, constants.F_OK)
    return true
  } catch {
    return false
  }
}

if (!(await exists(sourceDir))) {
  throw new Error(`Build output not found at ${sourceDir}. Run vite build first.`)
}

await rm(backendDistDir, { recursive: true, force: true })
await mkdir(backendDistDir, { recursive: true })
await cp(sourceDir, backendDistDir, { recursive: true })

console.log(`Synced static build to ${backendDistDir}`)