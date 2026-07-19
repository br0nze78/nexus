'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'

interface User {
  id: number
  email: string
  company_name: string
  full_name: string
}

interface Deceased {
  id: number
  first_name: string
  last_name: string
  death_date: string
  is_active: boolean
  unique_code: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [deceased, setDeceased] = useState<Deceased[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    console.log('storedUser in localStorage:', storedUser)
    if (!storedUser) {
      router.push('/b2b/login')
      return
    }

    const parsedUser = JSON.parse(storedUser)
    setUser(parsedUser)
    fetchDeceased()
  }, [router])

  const fetchDeceased = async () => {
    try {
      console.log('token in localStorage:', localStorage.getItem('token'))
      const response = await api.get('/api/b2b/deceased/')
      setDeceased(response.data)
    } catch (error: any) {
      toast.error('Errore nel caricamento dei defunti')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/b2b/login')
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
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-gray-600">{user?.company_name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Esci
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">I Tuoi Defunti</h2>
          <div className="flex gap-4">
            <Link
              href="/b2b/dashboard/services"
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
            >
              ⚙️ Gestione Servizi
            </Link>
            <Link
              href="/b2b/dashboard/deceased/new"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              + Aggiungi Defunto
            </Link>
          </div>
        </div>

        {deceased.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">Nessun defunto registrato</p>
            <Link
              href="/b2b/dashboard/deceased/new"
              className="text-blue-600 font-semibold hover:underline"
            >
              Registra il primo defunto
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deceased.map(d => (
              <div key={d.id} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-2">
                  {d.first_name} {d.last_name}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {new Date(d.death_date).toLocaleDateString('it-IT')}
                </p>
                <div className="flex gap-2">
                  <Link
                    href={`/b2b/dashboard/deceased/${d.id}`}
                    className="flex-1 bg-blue-600 text-white text-center py-2 rounded text-sm hover:bg-blue-700 transition"
                  >
                    Gestisci
                  </Link>
                  <Link
                    href={`/b2b/dashboard/deceased/${d.id}/qrcode`}
                    className="flex-1 bg-green-600 text-white text-center py-2 rounded text-sm hover:bg-green-700 transition"
                  >
                    QR Code
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
