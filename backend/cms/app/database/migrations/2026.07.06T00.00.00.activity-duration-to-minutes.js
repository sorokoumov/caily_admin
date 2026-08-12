'use strict'

/**
 * activity_records.duration was mistakenly modelled as `time` (time of day),
 * so a 10-minute workout rendered as "12:10 AM" in the admin. Convert the
 * column to integer minutes. Runs inside a transaction before Strapi syncs
 * the content-type schema (which now declares duration as integer), so the
 * schema sync finds the column already matching and does nothing destructive.
 *
 * Idempotent: only converts when the column is still a time type.
 */
module.exports = {
  async up(knex) {
    const columnInfo = await knex('information_schema.columns')
      .select('data_type')
      .where({
        column_name: 'duration',
        table_name: 'activity_records',
      })
      .first()

    if (!columnInfo || !columnInfo.data_type.startsWith('time')) {
      return
    }

    await knex.raw(`
      ALTER TABLE activity_records
        ALTER COLUMN duration TYPE integer
        USING (COALESCE(ROUND(EXTRACT(EPOCH FROM duration) / 60), 0))::integer
    `)
  },
}
