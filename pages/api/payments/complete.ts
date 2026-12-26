import { db, HttpError, pi, post, serverKey } from '../../../lib/server'

// No user token here: this also recovers interrupted payments during sign-in.
// Everything is checked against Pi's own record and the payment we approved.
export default post(async (req) => {
  const paymentId = String(req.body.paymentId ?? '')
  const txid = String(req.body.txid ?? '')
  const { data: auction } = await db.from('auctions').select('id, paid_at').eq('payment_id', paymentId).single()
  if (!auction) throw new HttpError(404, 'Unknown payment')
  if (auction.paid_at) return

  const path = `/payments/${encodeURIComponent(paymentId)}`
  const payment = await pi(path, serverKey())
  if (!payment.transaction?.verified || payment.transaction.txid !== txid)
    throw new HttpError(400, 'Transaction not verified')

  if (!payment.status.developer_completed) await pi(`${path}/complete`, serverKey(), { txid }, 'POST')

  const { error } = await db.from('auctions').update({ txid, paid_at: new Date().toISOString() }).eq('id', auction.id)
  if (error) throw error
})
