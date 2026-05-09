import type { VercelRequest, VercelResponse } from '@vercel/node'
import { put, list, del } from '@vercel/blob'

const CONFIG_PATH = 'profiles/config.json'

async function readConfig() {
  const { blobs } = await list({ prefix: CONFIG_PATH })
  if (!blobs.length) return null
  const res = await fetch(`${blobs[0].url}?t=${Date.now()}`)
  return res.json()
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-password')

  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    if (req.method === 'GET') {
      if (!process.env.BLOB_READ_WRITE_TOKEN) return res.json({ profiles: [] })
      const config = await readConfig()
      return res.json(config ?? { profiles: [] })
    }

    if (req.method === 'POST') {
      const pw = req.headers['x-admin-password']
      if (!pw || pw !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      // Auth-check only — validate password without touching Blob
      if (req.body?._check === true) {
        return res.json({ ok: true })
      }

      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        return res.status(500).json({ error: 'Blob storage not configured. Add BLOB_READ_WRITE_TOKEN.' })
      }

      // Delete old config then save new one
      const { blobs } = await list({ prefix: CONFIG_PATH })
      await Promise.all(blobs.map(b => del(b.url)))
      await put(CONFIG_PATH, JSON.stringify(req.body), {
        access: 'public',
        contentType: 'application/json',
        addRandomSuffix: false,
      })
      return res.json({ ok: true })
    }

    return res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    console.error('[profiles]', e)
    return res.status(500).json({ error: String(e) })
  }
}
