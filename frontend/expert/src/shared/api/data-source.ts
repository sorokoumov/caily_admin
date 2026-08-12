import type { ClientListItem } from './types'
import type { ClientRawData }  from './types'
import type { ExpertMe }       from './types'

import { fetchClientRawData }  from './expert-api'
import { fetchClientsRawData } from './expert-api'
import { fetchExpertMe }       from './expert-api'
import { fetchDemoClientRawData } from './demo-api'
import { fetchDemoClients }    from './demo-api'
import { fetchDemoExpertMe }   from './demo-api'

// Demo mode renders the cabinet against real stage data with no local backend
// (see demo-api.ts). Real mode uses the deployed expert-area endpoints.
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'stage'

export const loadExpertMe = (): Promise<ExpertMe | null> =>
  isDemoMode ? fetchDemoExpertMe() : fetchExpertMe()

export const loadClients = (from: string, to: string): Promise<ClientListItem[]> =>
  isDemoMode ? fetchDemoClients() : fetchClientsRawData(from, to)

export const loadClientRawData = (
  profileDocumentId: string,
  from: string,
  to: string
): Promise<ClientRawData> =>
  isDemoMode
    ? fetchDemoClientRawData(profileDocumentId)
    : fetchClientRawData(profileDocumentId, from, to)
