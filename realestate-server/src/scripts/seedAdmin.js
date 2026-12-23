import bcrypt from 'bcryptjs'
import { assertRequiredEnv, env } from '../config/env.js'
import { Admin, sequelize } from '../models/index.js'

async function seedAdmin() {
  assertRequiredEnv(['db', 'admin'])

  const normalizedEmail = env.admin.email.trim().toLowerCase()

  await sequelize.authenticate()
  await sequelize.sync({ alter: false })

  const existing = await Admin.findOne({ where: { email: normalizedEmail } })
  if (existing) {
    console.log(
      `[seed:admin] Admin account "${normalizedEmail}" already exists. Skipping.`,
    )
    return
  }

  const passwordHash = await bcrypt.hash(env.admin.password, 12)
  await Admin.create({
    name: env.admin.name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
  })

  console.log(`[seed:admin] Created admin account "${normalizedEmail}".`)
}

seedAdmin()
  .catch((err) => {
    console.error('[seed:admin error]', err.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await sequelize.close()
  })
