import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Reconstruct a Web API Request so handleUpload can read it
    const url = `https://${req.headers.host ?? 'localhost'}${req.url ?? '/api/upload'}`
    const webRequest = new Request(url, {
      method: 'POST',
      headers: req.headers as Record<string, string>,
      body: JSON.stringify(req.body),
    })

    const body = await handleUpload({
      body: req.body as HandleUploadBody,
      request: webRequest,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const payload: { password?: string } = JSON.parse(clientPayload ?? '{}')
        if (payload.password !== process.env.ADMIN_PASSWORD) {
          throw new Error('Unauthorized')
        }
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
          maximumSizeInBytes: 30 * 1024 * 1024, // 30 MB
        }
      },
      onUploadCompleted: async ({ blob }) => {
        console.log('Upload completed:', blob.url)
      },
    })

    return res.json(body)
  } catch (e) {
    return res.status(400).json({ error: String(e) })
  }
}
