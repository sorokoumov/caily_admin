import type { EnvFnType }   from './env-fn'
import type { UtilsFnType } from './env-fn'

export interface ConfigProps {
  env: EnvFnType & UtilsFnType
}
