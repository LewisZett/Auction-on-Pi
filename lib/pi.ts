let session: { accessToken: string; uid: string; username: string } | null = null
let initialised = false

export async function api<T = any>(path: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export async function signIn() {
  if (session) return session
  if (!window.Pi) throw new Error('Open this app in the Pi Browser to sign in')
  if (!initialised) {
    window.Pi.init({ version: '2.0', sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX === 'true' })
    initialised = true
  }
  const auth = await window.Pi.authenticate(['username', 'payments'], (payment) => {
    if (payment.transaction) {
      api('/api/payments/complete', {
        paymentId: payment.identifier,
        txid: payment.transaction.txid,
      }).catch(console.error)
    }
  })
  session = { accessToken: auth.accessToken, uid: auth.user.uid, username: auth.user.username }
  return session
}

export async function payForAuction(auction: { id: string; title: string; current_price: number }) {
  const { accessToken } = await signIn()
  return new Promise<void>((resolve, reject) => {
    window.Pi!.createPayment(
      {
        amount: Number(auction.current_price),
        memo: `Auction: ${auction.title}`.slice(0, 100),
        metadata: { auctionId: auction.id },
      },
      {
        onReadyForServerApproval: (paymentId) => {
          api('/api/payments/approve', { paymentId }, accessToken).catch(reject)
        },
        onReadyForServerCompletion: (paymentId, txid) => {
          api('/api/payments/complete', { paymentId, txid }).then(() => resolve(), reject)
        },
        onCancel: () => reject(new Error('Payment cancelled')),
        onError: reject,
      }
    )
  })
}
