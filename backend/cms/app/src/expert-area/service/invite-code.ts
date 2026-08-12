import { randomInt }          from 'node:crypto'

import { inviteCodeAlphabet } from '../config/constants'
import { inviteCodeLength }   from '../config/constants'

export const generateInviteCode = (): string => {
  let code = ''

  for (let index = 0; index < inviteCodeLength; index++) {
    code += inviteCodeAlphabet[randomInt(inviteCodeAlphabet.length)]
  }

  return code
}

export const normalizeInviteCode = (raw: string): string => raw.trim().toUpperCase()
