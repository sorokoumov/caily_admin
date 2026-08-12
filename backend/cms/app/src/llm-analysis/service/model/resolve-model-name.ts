import { normalizeString } from '../../utils'
import { defaultModel }    from '../config'

export const resolveModelName = (envVars: ReadonlyArray<string>): string => {
  for (const envVar of envVars) {
    const model = normalizeString(process.env[envVar])
    if (model) {
      return model
    }
  }

  return defaultModel
}
