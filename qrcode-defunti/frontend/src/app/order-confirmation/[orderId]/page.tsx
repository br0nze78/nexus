'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api'

interface OrderItem {
  id: number
  service_id: number
  quantity: number
  unit_price: number
  custom_message?: string
}

interface Order {
  id: number
  customer_name: string
  customer_email: string
  total_amount: number
  status: string
  created_at: string
  paid_at?: string
  items: OrderItem[]
}

export default function OrderConfirmationPage() {
  const params = useParams()
  const orderId = params.orderId as string
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchOrder()
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/api/b2c/orders/${orderId}`)
      setOrder(response.data)
    } catch (error) {
      console.error('Errore nel caricamento dell\'ordine')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Caricamento...</p>
        </div>
      </main>
    )
  }

  if (!order) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Ordine non trovato</h1>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-16">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="inline-block bg-green-100 rounded-full p-4 mb-4">
            <svg className="w-16 h-16 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Ordine Confermato!
          </h1>
          <p className="text-xl text-gray-600">
            Grazie per il tuo tributo
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold mb-6">Dettagli Ordine</h2>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">Numero Ordine:</span>
              <span className="font-bold text-lg">#{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Data:</span>
              <span>{new Date(order.created_at).toLocaleDateString('it-IT')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Nome:</span>
              <span>{order.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-mono text-sm">{order.customer_email}</span>
            </div>
          </div>

          {/* Items */}
          <div className="border-t pt-6 mb-6">
            <h3 className="font-bold mb-3">Articoli Ordinati</h3>
            <div className="space-y-2">
              {order.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">Servizio #{item.service_id}</span>
                  <span>
                    {item.quantity}x € {item.unit_price.toFixed(2)} = €{(item.quantity * item.unit_price).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="border-t pt-6 mb-6">
            <div className="flex justify-between text-2xl font-bold">
              <span>Totale:</span>
              <span className="text-green-600">€{order.total_amount.toFixed(2)}</span>
            </div>
          </div>

          {/* Status */}
          <div className="bg-green-50 border-l-4 border-green-500 p-4">
            <p className="text-green-800">
              <strong>✅ Pagamento Completato</strong> il{' '}
              {order.paid_at
                ? new Date(order.paid_at).toLocaleDateString('it-IT')
                : new Date(order.created_at).toLocaleDateString('it-IT')}
            </p>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-blue-50 rounded-lg p-6 mb-8">
          <h3 className="font-bold text-blue-900 mb-3">Prossimi Passi</h3>
          <ul className="space-y-2 text-blue-800 text-sm">
            <li>✓ Riceverai una conferma via email</li>
            <li>✓ Il servizio sarà consegnato come programmato</li>
            <li>✓ Grazie per il tuo tributo al defunto</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Link
            href="/"
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold text-center hover:bg-blue-700 transition"
          >
            Torna alla Home
          </Link>
          <button
            onClick={() => window.print()}
            className="flex-1 bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
          >
            Stampa Ricevuta
          </button>
        </div>
      </div>
    </main>
  )
}
