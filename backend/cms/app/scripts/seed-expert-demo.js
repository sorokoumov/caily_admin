'use strict'

/**
 * Seeds a demo expert + client for end-to-end verification of the expert area.
 *
 *   yarn workspace @cms/app-entrypoint seed:expert
 *
 * Requires the CMS database (and, for a loginable expert, Kratos) to be up.
 * Creates a Kratos identity (when KRATOS_ADMIN_URL is reachable), an expert
 * bound to it with a fixed invite code, a client profile linked to the expert
 * with a nutrition plan, and 14 days of meals / water / weight / activity with
 * deterministic numbers. Prints login credentials and expected aggregates.
 */
const { compileStrapi, createStrapi } = require('@strapi/strapi')

const DEMO_USERNAME = 'demo-expert'
const DEMO_PASSWORD = 'DemoExpert123!'
const DEMO_INVITE_CODE = 'DEMO2026'
const SEED_DAYS = 14

const isoAt = (dayOffset, hour) => {
  const base = new Date()

  base.setUTCHours(hour, 0, 0, 0)
  base.setUTCDate(base.getUTCDate() - dayOffset)

  return base.toISOString()
}

const createKratosIdentity = async () => {
  const adminUrl = process.env.KRATOS_ADMIN_URL

  if (!adminUrl) {
    return null
  }

  try {
    const response = await fetch(`${adminUrl}/admin/identities`, {
      body: JSON.stringify({
        credentials: { password: { config: { password: DEMO_PASSWORD } } },
        schema_id: 'default',
        traits: { username: DEMO_USERNAME },
      }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })

    if (response.status === 409) {
      const list = await fetch(
        `${adminUrl}/admin/identities?credentials_identifier=${DEMO_USERNAME}`
      )
      const identities = await list.json()

      return Array.isArray(identities) && identities[0] ? identities[0].id : null
    }

    const identity = await response.json()

    return identity && identity.id ? identity.id : null
  } catch {
    return null
  }
}

const run = async () => {
  const appContext = await compileStrapi()
  const strapi = await createStrapi(appContext).load()

  try {
    const kratosIdentityId = (await createKratosIdentity()) || `demo-identity-${DEMO_USERNAME}`

    const expert =
      (await strapi.documents('api::expert.expert').findFirst({
        filters: { kratosIdentityId },
      })) ||
      (await strapi.documents('api::expert.expert').create({
        data: {
          displayName: 'Демо Эксперт',
          inviteCode: DEMO_INVITE_CODE,
          kratosIdentityId,
          referralCode: `REF${DEMO_INVITE_CODE}`,
        },
      }))

    const plan = await strapi.documents('api::macro.macro').create({
      data: { calories: 2000, carbohydrates: 200, fats: 60, fiber: 25, proteins: 120, sugar: 40 },
    })

    const profile = await strapi.documents('api::profile.profile').create({
      data: {
        expert: expert.documentId,
        gender: 'female',
        goal: 'lose-weight',
        name: `Демо Клиент ${Date.now()}`,
        numericId: String(Date.now()).slice(-10),
        nutrition_plan: plan.documentId,
        startWeightKg: 72,
        waterGoalMl: 2000,
      },
    })

    let totalCalories = 0

    for (let day = 0; day < SEED_DAYS; day++) {
      const dayCalories = 1700 + (day % 5) * 60

      totalCalories += dayCalories

      const macro = await strapi.documents('api::macro.macro').create({
        data: {
          calories: dayCalories,
          carbohydrates: 180,
          fats: 55,
          fiber: 20,
          proteins: 110,
          sugar: 35,
        },
      })

      await strapi.documents('api::meal.meal').create({
        data: {
          date: isoAt(day, 9),
          macro: macro.documentId,
          profile: profile.documentId,
          text: 'Демо приём пищи',
        },
      })

      await strapi.documents('api::water-record.water-record').create({
        data: { date: isoAt(day, 12), profile: profile.documentId, volume: 1600 },
      })

      await strapi.documents('api::weight-record.weight-record').create({
        data: { date: isoAt(day, 8), profile: profile.documentId, unit: 'kg', value: 72 - day * 0.1 },
      })

      if (day % 2 === 0) {
        await strapi.documents('api::activity-record.activity-record').create({
          data: {
            calories: 300,
            date: isoAt(day, 18),
            distance: 5,
            duration: 30,
            profile: profile.documentId,
            text: 'Демо тренировка',
          },
        })
      }
    }

    strapi.log.info('--- Expert demo seed complete ---')
    strapi.log.info(`Login (auth gateway): ${DEMO_USERNAME} / ${DEMO_PASSWORD}`)
    strapi.log.info(`Invite code: ${DEMO_INVITE_CODE}`)
    strapi.log.info(`Client profile: ${profile.name} (${profile.documentId})`)
    strapi.log.info(`Expected avg kcal ~ ${Math.round(totalCalories / SEED_DAYS)} of plan 2000`)

    if (!process.env.KRATOS_ADMIN_URL) {
      strapi.log.warn(
        'KRATOS_ADMIN_URL not set — expert has no loginable identity; set it to enable SPA login.'
      )
    }
  } finally {
    await strapi.destroy()
  }
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
