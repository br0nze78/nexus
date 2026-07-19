'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'

interface SessionStatus {
  status: string
  payment_status: string
  order_id?: number
  amount?: number
}

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.sessionId as string
  const [isLoading, setIsLoading] = useState(false)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null)

  useEffect(() => {
    checkSessionStatus()
  }, [sessionId])

  const checkSessionStatus = async () => {
    try {
      const response = await api.get(`/api/b2c/payments/session-status/${sessionId}`)
      setSessionStatus(response.data)
    } catch (error) {
      toast.error('Sessione non trovata')
    }
  }

  const handleConfirmPayment = async () => {
    setIsLoading(true)
    try {
      const response = await api.post(`/api/b2c/payments/confirm-payment/${sessionId}`)
      toast.success('Pagamento completato!')
      setTimeout(() => {
        router.push(`/order-confirmation/${response.data.order_id}`)
      }, 1000)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Errore nel pagamento')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-center mb-2">Pagamento</h1>
          <p className="text-center text-gray-600 mb-8">Simula il pagamento con Stripe</p>

          {sessionStatus && (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h2 className="font-semibold mb-3">Riepilogo Ordine</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID Ordine:</span>
                    <span className="font-mono">#{sessionStatus.order_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Importo:</span>
                    <span className="font-bold">€{sessionStatus.amount?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Valuta:</span>
                    <span>EUR</span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-blue-900">Metodo di Pagamento</h3>
                <div className="space-y-2 text-sm">
                  <p className="text-blue-800">
                    💳 <strong>Carta di Credito</strong>
                  </p>
                  <p className="text-gray-600">
                    Numero Carta: 4242 4242 4242 4242
                  </p>
                  <p className="text-gray-600">
                    Scadenza: 12/26
                  </p>
                  <p className="text-gray-600">
                    CVC: 123
                  </p>
                </div>
              </div>

              {/* Mock Payment Info */}
              <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>⚠️ Nota:</strong> Questo è un checkout simulato. In produzione sarà integrato con Stripe.
                </p>
              </div>

              {/* Payment Status */}
              {sessionStatus.payment_status === 'paid' ? (
                <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                  <p className="text-sm text-green-800 text-center">
                    ✅ <strong>Pagamento Completato</strong>
                  </p>
                </div>
              ) : (
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 text-center">
                    ⏳ <strong>In attesa di pagamento</strong>
                  </p>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleConfirmPayment}
                disabled={isLoading || sessionStatus.payment_status === 'paid'}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {isLoading ? 'Elaborazione...' : 'Completa Pagamento'}
              </button>

              {/* Info Text */}
              <p className="text-xs text-gray-500 text-center">
                ID Sessione: <span className="font-mono">{sessionId}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
