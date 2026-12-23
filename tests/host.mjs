import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const home = await mkdtemp(join(tmpdir(), 'skill-hub-check-'))
process.env.DSH_HOME = home

const { apply } = await import('../index.js')
const GLOBAL_CHANNEL = '/dsh-skill-hub-global'
const SESSION_CHANNEL = '/dsh-session-skill-shelf'
const OWNER = { principal: { kind: 'owner' } }
const GUEST = { principal: { kind: 'guest' } }
const signal = new AbortController().signal

function summary(name, description) {
  return {
    name,
    description,
    source: 'bundled',
    provider: 'fake',
    invocation: { modelInvocable: true, userInvocable: true },
  }
}

class FakeSkills {
  constructor() {
    this.entries = [summary('alpha', 'Alpha description'), summary('beta', 'Beta description')]
    this.flags = []
  }

  async snapshot(options = {}) {
    this.flags.push(options)
    return {
      skills: this.entries.map(entry => ({ ...entry, invocation: { ...entry.invocation } })),
      complete: true,
    }
  }

  async list(options = {}) {
    return (await this.snapshot(options)).skills
  }

  async get(name, options = {}) {
    const found = this.entries.find(entry => entry.name === name)
    return found === undefined
      ? undefined
      : { ...found, invocation: { ...found.invocation }, content: 'body' }
  }
}

function createContext(skills) {
  const listeners = new Map()
  const handlers = new Map()
  const cleanups = []
  const logs = []
  const sessionCalls = []

  const ctx = {
    skills,
    logger: { warn: message => logs.push(String(message)) },
    on(event, listener) {
      const group = listeners.get(event) ?? new Set()
      group.add(listener)
      listeners.set(event, group)
      return () => { group.delete(listener) }
    },
    emit(event, ...args) {
      for (const listener of [...(listeners.get(event) ?? [])]) listener(...args)
    },
    effect(callback) {
      const result = callback()
      if (typeof result === 'function') cleanups.push(result)
      return () => {}
    },
    connection: {
      rpc: {
        handle(channel, handler) {
          handlers.set(channel, handler)
          return () => { handlers.delete(channel) }
        },
      },
    },
    sessionSkillCatalog: {
      async list(request, requestSignal) {
        sessionCalls.push({ request, hasSignal: requestSignal !== undefined })
        const snapshot = await skills.snapshot({ signal: requestSignal })
        return {
          skills: snapshot.skills.map(skill => ({
            name: skill.name,
            description: skill.description,
            modelInvocable: skill.invocation.modelInvocable,
          })),
        }
      },
    },
  }

  apply(ctx)
  assert.equal(typeof handlers.get(GLOBAL_CHANNEL), 'function')
  assert.equal(typeof handlers.get(SESSION_CHANNEL), 'function')

  return {
    callGlobal(endpoint, payload, caller = OWNER, requestSignal = signal) {
      return handlers.get(GLOBAL_CHANNEL)(endpoint, payload, requestSignal, caller)
    },
    callSession(payload, caller = OWNER, requestSignal = signal) {
      return handlers.get(SESSION_CHANNEL)('list', payload, requestSignal, caller)
    },
    logs,
    sessionCalls,
    async dispose() {
      for (let index = cleanups.length - 1; index >= 0; index -= 1) await cleanups[index]()
    },
  }
}

const skills = new FakeSkills()
const first = createContext(skills)

let result = await first.callGlobal('read', {})
assert.equal(result.ok, true)
assert.equal(result.value.complete, true)
assert.deepEqual(result.value.skills.map(skill => skill.name), ['alpha', 'beta'])
assert.deepEqual(result.value.skills.map(skill => skill.enabled), [true, true])
const originalRevision = result.value.revision

let sessionResult = await first.callSession({ sessionId: 'session-a' })
assert.equal(sessionResult.ok, true)
assert.deepEqual(sessionResult.value.skills.map(skill => skill.name), ['alpha', 'beta'])
assert.equal(sessionResult.value.skills[0].description, 'Alpha description')

// Both views share one revision and one change wake-up from the enable gate.
const waitingGlobal = first.callGlobal('read', { since: originalRevision })
const waitingSession = first.callSession({ sessionId: 'session-a', since: originalRevision })
const setting = await first.callGlobal('set', { name: 'alpha', enabled: false })
assert.equal(setting.ok, true)
assert.deepEqual(setting.value, { name: 'alpha', enabled: false })
assert.equal(await skills.get('alpha'), undefined)
assert.equal((await skills.get('beta')).name, 'beta')
assert.deepEqual((await skills.list()).map(skill => skill.name), ['beta'])
assert.deepEqual((await skills.snapshot()).skills.map(skill => skill.name), ['beta'])

result = await waitingGlobal
assert.equal(result.ok, true)
assert.ok(result.value.revision > originalRevision)
assert.equal(result.value.skills.find(skill => skill.name === 'alpha').enabled, false)
assert.equal(result.value.skills.find(skill => skill.name === 'beta').enabled, true)

sessionResult = await waitingSession
assert.equal(sessionResult.ok, true)
assert.deepEqual(sessionResult.value.skills.map(skill => skill.name), ['beta'])

result = await first.callGlobal('read', {})
assert.equal(result.ok, true)
assert.deepEqual(result.value.skills.map(skill => skill.name), ['alpha', 'beta'])
assert.equal(result.value.skills.find(skill => skill.name === 'alpha').enabled, false)

const stateFile = join(
  home,
  'data',
  'dsh-local-view-686f02c5-827f-428a-b5cb-c3034800b053',
  'disabled-skills.json',
)
assert.deepEqual(JSON.parse(await readFile(stateFile, 'utf8')), { version: 1, disabled: ['alpha'] })

assert.equal((await first.callGlobal('read', {}, GUEST)).error.code, 'available-skills/forbidden')
assert.equal((await first.callGlobal('set', { name: 'alpha', enabled: true }, GUEST)).error.code, 'available-skills/forbidden')
assert.equal((await first.callGlobal('set', { name: 'missing', enabled: false })).error.code, 'available-skills/not-found')
assert.equal((await first.callGlobal('set', { name: 'Bad Name', enabled: false })).error.code, 'available-skills/bad-request')
assert.equal((await first.callGlobal('unknown', {})).error.code, 'available-skills/not-found')
assert.equal((await first.callSession({ sessionId: '' })).error.code, 'session-skill-shelf/bad-request')
assert.equal((await first.callSession({ sessionId: 'session-a' }, GUEST)).error.code, 'session-skill-shelf/forbidden')

await first.dispose()
assert.equal(Object.hasOwn(skills, 'snapshot'), false)
assert.equal(Object.hasOwn(skills, 'get'), false)
assert.deepEqual((await skills.snapshot()).skills.map(skill => skill.name), ['alpha', 'beta'])
assert.equal((await skills.get('alpha')).name, 'alpha')

const second = createContext(skills)
result = await second.callGlobal('read', {})
assert.equal(result.value.skills.find(skill => skill.name === 'alpha').enabled, false)
assert.deepEqual((await skills.snapshot()).skills.map(skill => skill.name), ['beta'])

// A second copy joining the gate must not remove the filter when the first unloads.
const third = createContext(skills)
await second.dispose()
assert.deepEqual((await skills.snapshot()).skills.map(skill => skill.name), ['beta'])
result = await third.callGlobal('set', { name: 'alpha', enabled: true })
assert.equal(result.ok, true)
assert.deepEqual((await skills.snapshot()).skills.map(skill => skill.name), ['alpha', 'beta'])
sessionResult = await third.callSession({ sessionId: 'session-a' })
assert.deepEqual(sessionResult.value.skills.map(skill => skill.name), ['alpha', 'beta'])
assert.deepEqual(JSON.parse(await readFile(stateFile, 'utf8')), { version: 1, disabled: [] })
await third.dispose()
assert.equal(Object.hasOwn(skills, 'snapshot'), false)
assert(third.logs.every(line => !line.includes('failed')))

await rm(home, { recursive: true, force: true })
console.log('host tests: global gate, persistent switches, shared revision, session RPC and cleanup OK')
