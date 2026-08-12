import type { LifecycleEvent } from './lifecycles.interfaces'

import { resolveNumericId }    from './lib/resolve-numeric-id'

export default {
  async beforeCreate(event: LifecycleEvent): Promise<void> {
    event.params.data.numericId = await resolveNumericId()
  },
  beforeUpdate(event: LifecycleEvent): void {
    delete event.params.data.numericId
  },
}
