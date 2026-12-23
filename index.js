/**
 * Host half of Session skills.
 *
 * The browser cannot infer the live composition of a session on its own:
 * workspace-scoped skill providers, the selected preset, and the running
 * installation all decide which skills are available.  This small RPC reads
 * the session-aware catalog for the owner and keeps reads open until the host
 * announces a skills change, so the open view stays current without polling
 * every skill provider.
 */

const CHANNEL = '/dsh-session-skill-shelf'
const ENDPOINT = 'list'
const WAIT_MS = 12000
const MAX_SESSION_ID_LENGTH = 512

export const inject = ['connection', 'sessionSkillCatalog']

function failure(code, message) {
  return { ok: false, error: { code, message } }
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function parseListRequest(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, message: 'Expected a JSON object payload.' }
  }
  for (const key of Object.keys(payload)) {
    if (key !== 'sessionId' && key !== 'since') {
      return { ok: false, message: `Unexpected request field: ${key}` }
    }
  }
  if (typeof payload.sessionId !== 'string'
    || payload.sessionId.length === 0
    || payload.sessionId.length > MAX_SESSION_ID_LENGTH) {
    return { ok: false, message: 'Expected a non-empty sessionId.' }
  }
  if (payload.since !== undefined
    && (!Number.isSafeInteger(payload.since) || payload.since < 0)) {
    return { ok: false, message: 'The since field must be a non-negative integer.' }
  }
  return { ok: true, sessionId: payload.sessionId, since: payload.since }
}

/** Keep only the fields the view needs; the browser never receives a local path or skill body. */
function publicSkills(skills) {
  const list = Array.isArray(skills) ? skills : []
  const result = []
  for (const skill of list) {
    if (skill === null || typeof skill !== 'object') continue
    if (typeof skill.name !== 'string' || skill.name.length === 0) continue
    result.push({
      name: skill.name,
      description: typeof skill.description === 'string' ? skill.description : '',
      whenToUse: typeof skill.whenToUse === 'string' ? skill.whenToUse : '',
      modelInvocable: skill.modelInvocable === true,
    })
  }
  return result
}

export function apply(ctx) {
  let revision = 0
  let disposed = false
  const waiters = new Set()

  const wakeAll = () => {
    const pending = [...waiters]
    waiters.clear()
    for (const wake of pending) wake()
  }

  const invalidateCatalog = () => {
    revision += 1
    wakeAll()
  }

  // Skill discovery may depend on the install, the preset a Session runs, or
  // the workspace root that Session resolves project skills against. DSH's
  // own `/` source clears its cache on these inputs; mirror that here so a
  // long-poll never serves a stale preset or project view.
  ctx.on('skills/change', invalidateCatalog)
  ctx.on('agent-preset/selected', invalidateCatalog)
  ctx.on('session/event', (_session, event) => {
    if (event?.type === 'workspace-root/change') invalidateCatalog()
  })

  ctx.effect(() => () => {
    disposed = true
    wakeAll()
  }, 'session-skill-shelf: release pending catalog reads')

  const waitForChange = (since, signal) => {
    if (since === undefined || since !== revision || signal.aborted) return Promise.resolve()
    return new Promise((resolve) => {
      let settled = false
      const done = () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        waiters.delete(done)
        signal.removeEventListener('abort', done)
        resolve()
      }
      const timer = setTimeout(done, WAIT_MS)
      waiters.add(done)
      signal.addEventListener('abort', done, { once: true })
    })
  }

  const handler = async (endpoint, payload, signal, peer) => {
    if (peer?.principal?.kind !== 'owner') {
      return failure('session-skill-shelf/forbidden', 'Only the DSH owner can read this catalog.')
    }
    if (endpoint !== ENDPOINT) {
      return failure('session-skill-shelf/not-found', 'Unknown endpoint.')
    }

    const request = parseListRequest(payload)
    if (!request.ok) return failure('session-skill-shelf/bad-request', request.message)

    await waitForChange(request.since, signal)
    if (signal.aborted || disposed) {
      return failure('session-skill-shelf/aborted', 'The catalog read was cancelled.')
    }

    // If discovery itself triggers an invalidation, the returned revision is
    // older than the live one; the next long-poll then re-reads immediately.
    const startedAt = revision
    try {
      const value = await ctx.sessionSkillCatalog.list({ sessionId: request.sessionId }, signal)
      if (signal.aborted || disposed) {
        return failure('session-skill-shelf/aborted', 'The catalog read was cancelled.')
      }
      return {
        ok: true,
        value: {
          revision: startedAt,
          skills: publicSkills(value?.skills),
        },
      }
    } catch (error) {
      if (signal.aborted || disposed) {
        return failure('session-skill-shelf/aborted', 'The catalog read was cancelled.')
      }
      ctx.logger?.warn?.(`session-skill-shelf: catalog read failed: ${errorMessage(error)}`)
      return failure('session-skill-shelf/read-failed', 'The session skill catalog could not be read.')
    }
  }

  ctx.effect(
    () => ctx.connection.rpc.handle(CHANNEL, handler),
    'session-skill-shelf: catalog RPC channel',
  )
}
