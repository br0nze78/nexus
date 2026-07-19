'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'

interface Service {
  id: number
  name: string
  category: string
  description?: string
  price: number
  image_url?: string
  is_available: boolean
}

const CATEGORY_LABELS: Record<string, string> = {
  flowers: '🌹 Fiori',
  messages: '💌 Messaggi',
  candles: '🕯️ Candele',
  photo_video: '📸 Foto/Video',
  music: '🎵 Musica',
  guest_book: '📖 Libro Ospiti',
  donations: '🎁 Donazioni',
}

export default function ServicesPage() {
  const router = useRouter()
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const response = await api.get('/api/b2b/services')
      setServices(response.data)
    } catch (error: any) {
      toast.error('Errore nel caricamento dei servizi')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (serviceId: number) => {
    if (confirm('Sei sicuro di voler eliminare questo servizio?')) {
      try {
        await api.delete(`/api/b2b/services/${serviceId}`)
        toast.success('Servizio eliminato con successo!')
        fetchServices()
      } catch (error: any) {
        toast.error('Errore nell\'eliminazione del servizio')
      }
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div>Caricamento...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Gestione Servizi</h1>
            <p className="text-gray-600">I tuoi servizi personalizzati</p>
          </div>
          <Link
            href="/b2b/dashboard"
            className="text-blue-600 hover:underline"
          >
            ← Torna alla dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Add Service Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            {showForm ? '✕ Chiudi' : '+ Nuovo Servizio'}
          </button>
        </div>

        {/* Service Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-8 mb-8">
            <ServiceForm
              onSubmit={() => {
                setShowForm(false)
                fetchServices()
              }}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        {/* Services Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {services.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600 mb-4">Nessun servizio personalizzato</p>
              <button
                onClick={() => setShowForm(true)}
                className="text-blue-600 font-semibold hover:underline"
              >
                Crea il tuo primo servizio
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Nome</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Categoria</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Descrizione</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Prezzo</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Stato</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {services.map(service => (
                  <tr key={service.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold">{service.name}</td>
                    <td className="px-6 py-4">
                      {CATEGORY_LABELS[service.category] || service.category}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {service.description || '-'}
                    </td>
                    <td className="px-6 py-4 font-bold text-blue-600">
                      €{service.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        service.is_available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {service.is_available ? 'Disponibile' : 'Non disponibile'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(service.id)}
                        className="text-red-600 hover:text-red-800 font-semibold"
                      >
                        Elimina
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  )
}

function ServiceForm({ onSubmit, onCancel }: { onSubmit: () => void; onCancel: () => void }) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    category: 'flowers',
    description: '',
    price: '',
    is_available: true,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as any
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await api.post('/api/b2b/services', {
        ...formData,
        price: parseFloat(formData.price),
      })
      toast.success('Servizio creato con successo!')
      onSubmit()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Errore nella creazione del servizio')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome Servizio *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Es: Fiori Rossi"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoria *
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="flowers">🌹 Fiori</option>
            <option value="messages">💌 Messaggi</option>
            <option value="candles">🕯️ Candele</option>
            <option value="photo_video">📸 Foto/Video</option>
            <option value="music">🎵 Musica</option>
            <option value="guest_book">📖 Libro Ospiti</option>
            <option value="donations">🎁 Donazioni</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descrizione
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Descrizione del servizio"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Prezzo (€) *
          </label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="is_available"
            checked={formData.is_available}
            onChange={handleChange}
            className="w-4 h-4 rounded"
          />
          <label className="ml-2 text-sm font-medium text-gray-700">
            Disponibile
          </label>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isLoading}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
        >
          {isLoading ? 'Salvataggio...' : 'Crea Servizio'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition"
        >
          Annulla
        </button>
      </div>
    </form>
  )
}
