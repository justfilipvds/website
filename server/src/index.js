import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'

import { createPoolFromEnv } from './db.js'
import { createDvdsRouter } from './dvds.js'

dotenv.config({ override: true })

const app = express()
app.use(express.json())

const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173'
app.use(cors({ origin: corsOrigin }))

const pool = createPoolFromEnv()

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

app.use('/api/dvds', createDvdsRouter({ pool }))

// Basic error handler
app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error(err)

  const isProd = process.env.NODE_ENV === 'production'
  if (isProd) {
    return res.status(500).json({ error: 'Internal server error' })
  }

  return res.status(500).json({
    error: err?.message || 'Internal server error',
    stack: err?.stack,
  })
})

const port = Number.parseInt(process.env.PORT ?? '3001', 10)
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`)
})
