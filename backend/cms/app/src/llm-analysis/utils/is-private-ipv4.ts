import { ipv4LinkLocalRange }     from '../config/constants'
import { ipv4OctetCount }         from '../config/constants'
import { ipv4OctetDelimiter }     from '../config/constants'
import { ipv4OctetMax }           from '../config/constants'
import { ipv4OctetMin }           from '../config/constants'
import { ipv4PrivateFirstOctets } from '../config/constants'
import { ipv4PrivateRange172 }    from '../config/constants'
import { ipv4PrivateRange192 }    from '../config/constants'

export const isPrivateIpv4 = (value: string): boolean => {
  const parts = value.split(ipv4OctetDelimiter).map((part) => Number(part))

  if (
    parts.length !== ipv4OctetCount ||
    parts.some((part) => !Number.isInteger(part) || part < ipv4OctetMin || part > ipv4OctetMax)
  ) {
    return true
  }

  const [first, second] = parts

  if (ipv4PrivateFirstOctets.some((octet) => octet === first)) {
    return true
  }

  if (first === ipv4LinkLocalRange.firstOctet && second === ipv4LinkLocalRange.secondOctet) {
    return true
  }

  if (
    first === ipv4PrivateRange172.firstOctet &&
    second >= ipv4PrivateRange172.secondOctetStart &&
    second <= ipv4PrivateRange172.secondOctetEnd
  ) {
    return true
  }

  return first === ipv4PrivateRange192.firstOctet && second === ipv4PrivateRange192.secondOctet
}
