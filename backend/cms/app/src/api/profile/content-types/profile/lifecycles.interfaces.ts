import type { Data } from '@strapi/types'

export type Profile = Partial<Data.ContentType<'api::profile.profile'>>

export type LifecycleEvent = {
  params: {
    data: Profile
  }
}
