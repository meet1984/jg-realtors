import { assertRequiredEnv, env } from '../config/env.js'
import { sequelize } from '../models/index.js'

async function syncDatabase() {
  assertRequiredEnv(['db'])

  await sequelize.authenticate()
  await sequelize.sync({ alter: false })
  console.log(`[db:sync] Schema synced for "${env.db.name}"`)
}

syncDatabase()
  .catch((err) => {
    console.error('[db:sync error]', err.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await sequelize.close()
  })
