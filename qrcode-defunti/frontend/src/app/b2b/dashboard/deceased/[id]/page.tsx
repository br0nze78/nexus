'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'

interface Deceased {
  id: number
  first_name: string
  last_name: string
  birth_date: string
  death_date: string
  bio?: string
  location: string
  funeral_date?: string
  funeral_location?: string
  available_service_ids: number[]
  is_active: boolean
  unique_code: string
}

interface Service {
  id: number
  name: string
  category: string
  description?: string
  price: number
  image_url?: string
  is_available: boolean
}

export default function DeceasedDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [deceased, setDeceased] = useState<Deceased | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<Deceased>>({})

  useEffect(() => {
    fetchDeceased()
    fetchServices()
  }, [id])

  const fetchDeceased = async () => {
    try {
      const response = await api.get(`/api/b2b/deceased/${id}`)
      setDeceased(response.data)
      setFormData(response.data)
    } catch (error: any) {
      toast.error('Errore nel caricamento del defunto')
      router.push('/b2b/dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchServices = async () => {
    try {
      const response = await api.get('/api/b2b/services')
      setServices(response.data)
    } catch (error: any) {
      console.error('Errore nel caricamento dei servizi', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = async () => {
    try {
      await api.put(`/api/b2b/deceased/${id}`, formData)
      toast.success('Defunto aggiornato con successo!')
      setIsEditing(false)
      fetchDeceased()
    } catch (error: any) {
      toast.error('Errore nell\'aggiornamento del defunto')
    }
  }

  const handleDelete = async () => {
    if (confirm('Sei sicuro di voler disattivare questo defunto?')) {
      try {
        await api.delete(`/api/b2b/deceased/${id}`)
        toast.success('Defunto disattivato con successo!')
        router.push('/b2b/dashboard')
      } catch (error: any) {
        toast.error('Errore nella disattivazione del defunto')
      }
    }
  }

  const toggleService = (serviceId: number) => {
    const currentIds = formData.available_service_ids || []
    if (currentIds.includes(serviceId)) {
      setFormData(prev => ({
        ...prev,
        available_service_ids: currentIds.filter(id => id !== serviceId)
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        available_service_ids: [...currentIds, serviceId]
      }))
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div>Caricamento...</div>
      </main>
    )
  }

  if (!deceased) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div>Defunto non trovato</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">
              {deceased.first_name} {deceased.last_name}
            </h1>
            <p className="text-gray-600">Profilo defunto</p>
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Info Section */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Informazioni Personali</h2>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Modifica
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">{deceased.first_name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cognome
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">{deceased.last_name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data di Nascita
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="birth_date"
                  value={formData.birth_date || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">
                  {new Date(deceased.birth_date).toLocaleDateString('it-IT')}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data di Morte
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="death_date"
                  value={formData.death_date || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">
                  {new Date(deceased.death_date).toLocaleDateString('it-IT')}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ubicazione
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="location"
                  value={formData.location || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">{deceased.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Funerale
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="funeral_date"
                  value={formData.funeral_date || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">
                  {deceased.funeral_date
                    ? new Date(deceased.funeral_date).toLocaleDateString('it-IT')
                    : 'Non specificata'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ubicazione Funerale
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="funeral_location"
                  value={formData.funeral_location || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">
                  {deceased.funeral_location || 'Non specificata'}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Biografia
              </label>
              {isEditing ? (
                <textarea
                  name="bio"
                  value={formData.bio || ''}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-lg">{deceased.bio || 'Non specificata'}</p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleSave}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
              >
                Salva
              </button>
              <button
                onClick={() => {
                  setIsEditing(false)
                  setFormData(deceased)
                }}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition"
              >
                Annulla
              </button>
            </div>
          )}
        </div>

        {/* Services Section */}
        {services.length > 0 && (
          <div className="bg-white rounded-lg shadow p-8 mb-8">
            <h2 className="text-xl font-bold mb-6">Servizi Disponibili</h2>
            <p className="text-sm text-gray-600 mb-4">
              Seleziona i servizi che i familiari potranno ordinare per questo defunto.
            </p>
            <div className="space-y-4">
              {services.map(service => (
                <div key={service.id} className="flex items-start p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <input
                    type="checkbox"
                    id={`service-${service.id}`}
                    checked={(formData.available_service_ids || []).includes(service.id)}
                    onChange={() => toggleService(service.id)}
                    disabled={!isEditing}
                    className="mt-1 mr-4 w-4 h-4"
                  />
                  <label
                    htmlFor={`service-${service.id}`}
                    className="flex-1 cursor-pointer"
                  >
                    <div className="font-semibold">{service.name}</div>
                    {service.description && (
                      <p className="text-sm text-gray-600">{service.description}</p>
                    )}
                    <div className="text-lg font-bold text-blue-600 mt-1">
                      €{service.price.toFixed(2)}
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions Section */}
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-xl font-bold mb-6">Azioni</h2>
          <div className="flex gap-4 flex-wrap">
            <Link
              href={`/b2b/dashboard/deceased/${id}/qrcode`}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
            >
              Visualizza QR Code
            </Link>
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Disattiva
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
