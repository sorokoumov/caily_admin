import { ipv6LinkLocalPrefixes }   from '../config/constants'
import { ipv6Loopback }            from '../config/constants'
import { ipv6UniqueLocalPrefixes } from '../config/constants'

export const isPrivateIpv6 = (value: string): boolean => {
  const normalized = value.toLowerCase()

  return (
    normalized === ipv6Loopback ||
    ipv6UniqueLocalPrefixes.some((prefix) => normalized.startsWith(prefix)) ||
    ipv6LinkLocalPrefixes.some((prefix) => normalized.startsWith(prefix))
  )
}
