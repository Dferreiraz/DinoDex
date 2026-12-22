import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './mocks/server'

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })

  // Em jsdom, o AbortSignal do jsdom não é aceito pelo fetch do Node usado pelo
  // MSW. Removemos apenas o signal nos testes de DOM; o timeout continua coberto
  // pela implementação e pelos testes do client em ambiente Node.
  if (typeof window !== 'undefined') {
    const mswFetch = globalThis.fetch
    globalThis.fetch = (input, init) =>
      mswFetch(input, init ? { ...init, signal: undefined } : init)
  }
})

afterEach(() => server.resetHandlers())
afterAll(() => server.close())
