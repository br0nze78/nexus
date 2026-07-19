'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import OrderForm from '@/components/OrderForm'

interface Deceased {
  id: number
  first_name: string
  last_name: string
  birth_date: string
  death_date: string
  bio?: string
  photo_url?: string
  location: string
  funeral_date?: string
  funeral_location?: string
}

interface Service {
  id: number
  name: string
  category: string
  description?: string
  price: number
  image_url?: string
}

export default function DeceasedPublicPage() {
  const params = useParams()
  const code = params.code as string
  const [deceased, setDeceased] = useState<Deceased | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showOrderForm, setShowOrderForm] = useState(false)

  useEffect(() => {
    fetchDeceasedData()
  }, [code])

  const fetchDeceasedData = async () => {
    try {
      const deceasedRes = await api.get(`/api/b2c/deceased/${code}`)
      setDeceased(deceasedRes.data)

      const servicesRes = await api.get(`/api/b2c/deceased/${code}/services`)
      setServices(servicesRes.data)
    } catch (error: any) {
      toast.error('Defunto non trovato')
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

  if (!deceased) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Profilo non trovato</h1>
          <p className="text-gray-600">Verifica il codice QR</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Deceased Profile */}
      <div className="bg-white shadow">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {deceased.photo_url && (
            <img
              src={deceased.photo_url}
              alt={deceased.first_name}
              className="w-32 h-32 rounded-full mx-auto mb-6 object-cover"
            />
          )}
          <h1 className="text-4xl font-bold text-center mb-2">
            {deceased.first_name} {deceased.last_name}
          </h1>
          <p className="text-center text-gray-600 mb-4">
            {new Date(deceased.birth_date).toLocaleDateString('it-IT')} -{' '}
            {new Date(deceased.death_date).toLocaleDateString('it-IT')}
          </p>
          {deceased.bio && (
            <p className="text-center text-gray-700 mb-4 max-w-lg mx-auto">
              {deceased.bio}
            </p>
          )}
          {deceased.funeral_date && (
            <p className="text-center text-sm text-gray-600">
              <strong>Funerale:</strong> {new Date(deceased.funeral_date).toLocaleDateString('it-IT')}
              {deceased.funeral_location && ` - ${deceased.funeral_location}`}
            </p>
          )}
        </div>
      </div>

      {/* Services */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">Servizi Disponibili</h2>

        {services.length === 0 ? (
          <p className="text-center text-gray-600">Nessun servizio disponibile</p>
        ) : (
          <div className="space-y-4 mb-8">
            {services.map(service => (
              <div key={service.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{service.name}</h3>
                  {service.description && (
                    <p className="text-sm text-gray-600">{service.description}</p>
                  )}
                  <p className="text-lg font-bold text-green-600">€{service.price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {!showOrderForm ? (
          <div className="text-center">
            <button
              onClick={() => setShowOrderForm(true)}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Ordina Servizi
            </button>
          </div>
        ) : (
          <OrderForm
            deceasedId={deceased.id}
            services={services}
            onSuccess={() => {
              setShowOrderForm(false)
              toast.success('Ordine creato con successo!')
            }}
          />
        )}
      </div>
    </main>
  )
}
