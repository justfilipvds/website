import mysql from 'mysql2/promise'

function normalizeEnvValue(value) {
  if (typeof value !== 'string') return value

  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function requiredEnv(name) {
  const value = normalizeEnvValue(process.env[name])
  if (!value) {
    throw new Error(`Missing required env var: ${name}`)
  }
  return value
}

export function createPoolFromEnv() {
  const host = requiredEnv('DB_HOST')
  const port = Number.parseInt(normalizeEnvValue(process.env.DB_PORT) ?? '3306', 10)
  const user = requiredEnv('DB_USER')
  const password = normalizeEnvValue(process.env.DB_PASSWORD) ?? ''
  const database = requiredEnv('DB_NAME')

  return mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  })
}
