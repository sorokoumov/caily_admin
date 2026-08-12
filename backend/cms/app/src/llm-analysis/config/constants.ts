export const ipv4OctetDelimiter = '.'
export const ipv4OctetCount = 4
export const ipv4OctetMin = 0
export const ipv4OctetMax = 255

export const ipv4PrivateFirstOctets = [10, 127, 0] as const

export const ipv4LinkLocalRange = {
  firstOctet: 169,
  secondOctet: 254,
} as const

export const ipv4PrivateRange172 = {
  firstOctet: 172,
  secondOctetEnd: 31,
  secondOctetStart: 16,
} as const

export const ipv4PrivateRange192 = {
  firstOctet: 192,
  secondOctet: 168,
} as const

export const ipv6Loopback = '::1'
export const ipv6UniqueLocalPrefixes = ['fc', 'fd'] as const
export const ipv6LinkLocalPrefixes = ['fe8', 'fe9', 'fea', 'feb'] as const
