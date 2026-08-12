import type { Core }           from '@strapi/strapi'

import { NUMERIC_ID_BASE }     from '../config/constants'
import { NUMERIC_ID_LENGTH }   from '../config/constants'
import { NUMERIC_ID_PAD_CHAR } from '../config/constants'
import { PROFILE_UID }         from '../config/constants'

declare const strapi: Core.Strapi

const profileNumericIdSequenceName = `${PROFILE_UID.replace(/[:.]/g, '_')}_numeric_id_seq`
const maxNumericIdValue = NUMERIC_ID_BASE ** NUMERIC_ID_LENGTH - 1

let ensureSequencePromise: Promise<void> | null = null

type NumericIdRow = {
  numericId: string
}

type NumericIdRawResult = {
  rows: Array<NumericIdRow>
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object'

const isNumericIdRow = (value: unknown): value is NumericIdRow =>
  isRecord(value) && typeof value.numericId === 'string'

const isNumericIdRawResult = (value: unknown): value is NumericIdRawResult =>
  isRecord(value) && Array.isArray(value.rows) && value.rows.every(isNumericIdRow)

const ensureNumericIdSequence = async (): Promise<void> => {
  if (!ensureSequencePromise) {
    ensureSequencePromise = (async () => {
      await strapi.db.connection.raw(`
      CREATE SEQUENCE IF NOT EXISTS ${profileNumericIdSequenceName}
      AS bigint
      MINVALUE 0
      START WITH 0
      MAXVALUE ${maxNumericIdValue}
      NO CYCLE
    `)

      await strapi.db.connection.raw(`
      SELECT setval(
        '${profileNumericIdSequenceName}',
        COALESCE((SELECT MAX("numeric_id")::bigint + 1 FROM "profiles"), 0),
        false
      )
    `)
    })()
  }

  try {
    await ensureSequencePromise
  } catch (error) {
    ensureSequencePromise = null

    throw error
  }
}

const readNumericIdFromRawResult = (result: unknown): string | null => {
  if (!isNumericIdRawResult(result) || result.rows.length === 0) {
    return null
  }

  return result.rows[0].numericId
}

export async function resolveNumericId(): Promise<string> {
  await ensureNumericIdSequence()

  const rawResult = await strapi.db.connection.raw(`
    SELECT LPAD(nextval('${profileNumericIdSequenceName}')::text, ${NUMERIC_ID_LENGTH}, '${NUMERIC_ID_PAD_CHAR}') AS "numericId"
  `)
  const numericId = readNumericIdFromRawResult(rawResult)

  if (numericId) {
    return numericId
  }

  throw new Error('Failed to resolve profile numericId from database sequence')
}
