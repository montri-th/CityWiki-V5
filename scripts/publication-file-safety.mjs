import { constants } from 'node:fs'
import {
  lstat,
  mkdir,
  open,
  realpath,
  rename,
  unlink,
} from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
import path from 'node:path'

const noFollow = constants.O_NOFOLLOW || 0

const pathExists = async (target) => {
  try {
    return await lstat(target)
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

export const assertNoSymlinkAncestors = async (target, label) => {
  const absolute = path.resolve(target)
  const parsed = path.parse(absolute)
  const segments = absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)
  let current = parsed.root
  let deepestExisting = parsed.root
  for (const segment of segments) {
    current = path.join(current, segment)
    const stats = await pathExists(current)
    if (!stats) break
    if (stats.isSymbolicLink()) throw new Error(`${label}: symlink path component is forbidden: ${current}`)
    deepestExisting = current
  }
  return { absolute, deepestExisting }
}

export const assertSafeDirectory = async (directory, label, { mustExist = true } = {}) => {
  const { absolute } = await assertNoSymlinkAncestors(directory, label)
  const stats = await pathExists(absolute)
  if (!stats) {
    if (mustExist) throw new Error(`${label}: directory does not exist`)
    return absolute
  }
  if (!stats.isDirectory()) throw new Error(`${label}: expected a directory`)
  await realpath(absolute)
  return absolute
}

export const assertCanonicalContained = async (root, candidate, label, { allowRoot = false } = {}) => {
  const rootAbsolute = await assertSafeDirectory(root, `${label} root`)
  const candidateWalk = await assertNoSymlinkAncestors(candidate, label)
  const canonicalRoot = await realpath(rootAbsolute)
  const canonicalAncestor = await realpath(candidateWalk.deepestExisting)
  const unresolvedSuffix = path.relative(candidateWalk.deepestExisting, candidateWalk.absolute)
  const canonicalCandidate = path.resolve(canonicalAncestor, unresolvedSuffix)
  const relative = path.relative(canonicalRoot, canonicalCandidate)
  if ((!allowRoot && !relative) || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`${label}: path escapes its governed root`)
  }
  return candidateWalk.absolute
}

export const assertDisjointTrees = async (left, right, label) => {
  const leftWalk = await assertNoSymlinkAncestors(left, `${label} left`)
  const rightWalk = await assertNoSymlinkAncestors(right, `${label} right`)
  const leftCanonical = path.resolve(
    await realpath(leftWalk.deepestExisting),
    path.relative(leftWalk.deepestExisting, leftWalk.absolute),
  )
  const rightCanonical = path.resolve(
    await realpath(rightWalk.deepestExisting),
    path.relative(rightWalk.deepestExisting, rightWalk.absolute),
  )
  const leftToRight = path.relative(leftCanonical, rightCanonical)
  const rightToLeft = path.relative(rightCanonical, leftCanonical)
  const overlaps = !leftToRight || !rightToLeft
    || (!leftToRight.startsWith('..') && !path.isAbsolute(leftToRight))
    || (!rightToLeft.startsWith('..') && !path.isAbsolute(rightToLeft))
  if (overlaps) throw new Error(`${label}: governed trees must not overlap`)
}

export const readRegularBytes = async (file, label) => {
  const { absolute } = await assertNoSymlinkAncestors(file, label)
  const handle = await open(absolute, constants.O_RDONLY | noFollow)
  try {
    const stats = await handle.stat()
    if (!stats.isFile()) throw new Error(`${label}: expected a regular non-symlink file`)
    return await handle.readFile()
  } finally {
    await handle.close()
  }
}

export const writeExclusive = async (file, bytes, label) => {
  const absolute = path.resolve(file)
  await assertNoSymlinkAncestors(path.dirname(absolute), `${label} existing parent`)
  await mkdir(path.dirname(absolute), { recursive: true })
  await assertNoSymlinkAncestors(path.dirname(absolute), `${label} parent`)
  const handle = await open(
    absolute,
    constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | noFollow,
    0o600,
  )
  try {
    await handle.writeFile(bytes)
    await handle.sync()
  } finally {
    await handle.close()
  }
  return absolute
}

export const writeAtomicUnique = async (file, bytes, label) => {
  const absolute = path.resolve(file)
  await assertNoSymlinkAncestors(path.dirname(absolute), `${label} existing parent`)
  await mkdir(path.dirname(absolute), { recursive: true })
  await assertNoSymlinkAncestors(path.dirname(absolute), `${label} parent`)
  await assertNoSymlinkAncestors(absolute, label)
  const temporary = path.join(path.dirname(absolute), `.${path.basename(absolute)}.${randomUUID()}.tmp`)
  try {
    await writeExclusive(temporary, bytes, `${label} temporary file`)
    await rename(temporary, absolute)
  } finally {
    await unlink(temporary).catch((error) => {
      if (error.code !== 'ENOENT') throw error
    })
  }
}

export const copyApprovedFile = async ({
  source,
  target,
  expectedBytes,
  expectedSha256,
  label,
}) => {
  if (!Number.isSafeInteger(expectedBytes) || expectedBytes < 1 || !/^[a-f0-9]{64}$/u.test(expectedSha256 || '')) {
    throw new Error(`${label}: invalid approved hash/size contract`)
  }
  const bytes = await readRegularBytes(source, `${label} source`)
  const sourceSha256 = createHash('sha256').update(bytes).digest('hex')
  if (bytes.length !== expectedBytes || sourceSha256 !== expectedSha256) {
    throw new Error(`${label}: apply-time source hash/size mismatch`)
  }
  await writeExclusive(target, bytes, `${label} target`)
  const written = await readRegularBytes(target, `${label} target`)
  const writtenSha256 = createHash('sha256').update(written).digest('hex')
  if (written.length !== expectedBytes || writtenSha256 !== expectedSha256) {
    throw new Error(`${label}: written hash/size mismatch`)
  }
  return written
}

export const assertAbsent = async (target, label) => {
  await assertNoSymlinkAncestors(path.dirname(path.resolve(target)), `${label} parent`)
  const stats = await pathExists(path.resolve(target))
  if (stats) throw new Error(`${label}: target already exists and will not be overwritten`)
}
