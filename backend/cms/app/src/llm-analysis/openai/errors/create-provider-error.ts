import { ProviderRequestError }   from '../../provider/errors'
import { readProviderMessage }    from './read-provider-error'
import { readProviderStatusCode } from './read-provider-error'

export const createProviderError = (value: unknown): ProviderRequestError =>
  new ProviderRequestError(readProviderMessage(value), readProviderStatusCode(value))
