import { describe }            from 'vitest'
import { expect }              from 'vitest'
import { it }                  from 'vitest'

import { inviteCodeAlphabet }  from '../config/constants'
import { inviteCodeLength }    from '../config/constants'
import { generateInviteCode }  from './invite-code'
import { normalizeInviteCode } from './invite-code'

describe('generateInviteCode', () => {
  it('produces codes of the configured length', () => {
    expect(generateInviteCode()).toHaveLength(inviteCodeLength)
  })

  it('uses only alphabet characters', () => {
    for (let index = 0; index < 50; index++) {
      const code = generateInviteCode()

      for (const char of code) {
        expect(inviteCodeAlphabet).toContain(char)
      }
    }
  })

  it('produces distinct codes across invocations', () => {
    const codes = new Set(Array.from({ length: 100 }, () => generateInviteCode()))

    expect(codes.size).toBeGreaterThan(90)
  })
})

describe('normalizeInviteCode', () => {
  it('trims and uppercases input', () => {
    expect(normalizeInviteCode('  ab2c3d4e ')).toBe('AB2C3D4E')
  })

  it('returns empty string for whitespace-only input', () => {
    expect(normalizeInviteCode('   ')).toBe('')
  })
})
