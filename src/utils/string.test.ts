import { describe, expect, it } from 'vitest'
import { routeWithParams } from './string'

describe('routeWithParams', () => {
  it('omits an empty optional route parameter', () => {
    expect(routeWithParams('/create/:appName?', { appName: '' })).toBe('/create')
  })

  it('encodes a supplied optional route parameter', () => {
    expect(routeWithParams('/create/:appName?', { appName: 'my app' })).toBe('/create/my%20app')
  })

  it('appends search parameters after an omitted optional route parameter', () => {
    expect(routeWithParams('/create/:appName?', { appName: '' }, { step: 2 })).toBe('/create?step=2')
  })
})
