import { createApp } from './app.js'
import { assertRequiredEnv, env } from './config/env.js'
import { sequelize } from './models/index.js'

async function startServer() {
  assertRequiredEnv(['db', 'jwt'])

  await sequelize.authenticate()
  console.log(`[db] Connected to MySQL database "${env.db.name}"`)

  const app = createApp()
  const server = app.listen(env.port, () => {
    console.log(`[server] Listening on http://localhost:${env.port}`)
  })

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}, shutting down...`)
    server.close(async () => {
      await sequelize.close()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

startServer().catch((err) => {
  console.error('[startup error]', err.message)
  process.exit(1)
})
