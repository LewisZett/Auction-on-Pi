import { createClient } from '@supabase/supabase-js'
import type { NextApiRequest, NextApiResponse } from 'next'

export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
)

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

/** Calls the Pi Platform API. */
export async function pi(path: string, authorization: string, body?: unknown, method = 'GET') {
  const res = await fetch(`https://api.minepi.com/v2${path}`, {
    method,
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new HttpError(502, `Pi API error (${res.status})`)
  return res.json()
}

export const serverKey = () => `Key ${process.env.PI_API_KEY}`

/** Identifies the caller from their Pi access token. Never trust ids sent by the browser. */
export async function requireUser(req: NextApiRequest) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Sign in with Pi first')
  const me = await pi('/me', header)
  const { data, error } = await db
    .from('users')
    .upsert({ pi_uid: me.uid, pi_username: me.username }, { onConflict: 'pi_uid' })
    .select()
    .single()
  if (error) throw error
  return data as { id: string; pi_uid: string; pi_username: string }
}

export function post(handler: (req: NextApiRequest) => Promise<unknown>) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
    try {
      res.status(200).json((await handler(req)) ?? { ok: true })
    } catch (error) {
      if (error instanceof HttpError) return res.status(error.status).json({ error: error.message })
      console.error(error)
      res.status(500).json({ error: 'Something went wrong' })
    }
  }
}
