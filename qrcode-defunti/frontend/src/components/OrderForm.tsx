'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'

interface Service {
  id: number
  name: string
  price: number
}

interface OrderFormProps {
  deceasedId: number
  services: Service[]
  onSuccess: () => void
}

interface OrderItem {
  service_id: number
  quantity: number
  custom_message?: string
}

export default function OrderForm({ deceasedId, services, onSuccess }: OrderFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [items, setItems] = useState<OrderItem[]>([])
  const [formData, setFormData] = useState({
    customer_email: '',
    customer_name: '',
  })

  const handleAddService = (serviceId: number) => {
    const existing = items.find(item => item.service_id === serviceId)
    if (existing) {
      setItems(items.map(item =>
        item.service_id === serviceId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setItems([...items, { service_id: serviceId, quantity: 1 }])
    }
  }

  const handleRemoveService = (serviceId: number) => {
    setItems(items.filter(item => item.service_id !== serviceId))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      toast.error('Seleziona almeno un servizio')
      return
    }

    setIsLoading(true)
    try {
      // Crea l'ordine
      const orderRes = await api.post('/api/b2c/orders/', {
        deceased_id: deceasedId,
        customer_email: formData.customer_email,
        customer_name: formData.customer_name,
        items: items,
      })

      const orderId = orderRes.data.id

      // Crea la sessione di pagamento (mock)
      const paymentRes = await api.post(
        `/api/b2c/payments/create-checkout-session/${orderId}`
      )

      // Reindirizza al checkout
      router.push(`/checkout/${paymentRes.data.session_id}`)
      onSuccess()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Errore nella creazione dell\'ordine')
    } finally {
      setIsLoading(false)
    }
  }

  const totalPrice = items.reduce((total, item) => {
    const service = services.find(s => s.id === item.service_id)
    return total + (service?.price ?? 0) * item.quantity
  }, 0)

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
      <h3 className="text-xl font-bold">Seleziona Servizi</h3>

      <div className="space-y-3">
        {services.map(service => (
          <div key={service.id} className="flex items-center justify-between border-b pb-3">
            <div>
              <p className="font-semibold">{service.name}</p>
              <p className="text-green-600">€{service.price.toFixed(2)}</p>
            </div>
            <button
              type="button"
              onClick={() => handleAddService(service.id)}
              className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition"
            >
              Aggiungi
            </button>
          </div>
        ))}
      </div>

      {items.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-semibold mb-3">Riepilogo Ordine</h4>
          <div className="space-y-2 mb-3">
            {items.map(item => {
              const service = services.find(s => s.id === item.service_id)
              return (
                <div key={item.service_id} className="flex justify-between items-center text-sm">
                  <span>
                    {service?.name} x{item.quantity}
                  </span>
                  <div className="flex gap-2 items-center">
                    <span>€{((service?.price ?? 0) * item.quantity).toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(item.service_id)}
                      className="text-red-600 hover:text-red-800 text-lg"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="border-t pt-2 font-bold text-lg">
            Totale: €{totalPrice.toFixed(2)}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome
          </label>
          <input
            type="text"
            value={formData.customer_name}
            onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={formData.customer_email}
            onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isLoading || items.length === 0}
          className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
        >
          {isLoading ? 'Elaborazione...' : 'Procedi al Pagamento'}
        </button>
      </div>
    </form>
  )
}
