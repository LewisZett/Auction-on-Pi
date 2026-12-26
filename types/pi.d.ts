export interface PiPayment {
  identifier: string
  transaction: null | { txid: string }
}

declare global {
  interface Window {
    Pi?: {
      init(options: { version: '2.0'; sandbox?: boolean }): void
      authenticate(
        scopes: string[],
        onIncompletePaymentFound: (payment: PiPayment) => void
      ): Promise<{ accessToken: string; user: { uid: string; username: string } }>
      createPayment(
        data: { amount: number; memo: string; metadata: Record<string, unknown> },
        callbacks: {
          onReadyForServerApproval(paymentId: string): void
          onReadyForServerCompletion(paymentId: string, txid: string): void
          onCancel(paymentId: string): void
          onError(error: Error): void
        }
      ): void
    }
  }
}
