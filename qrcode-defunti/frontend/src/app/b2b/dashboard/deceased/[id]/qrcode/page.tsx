'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'

interface QRResponse {
  deceased_id: number
  unique_code: string
  qr_url: string
  qr_code: string
}

export default function QRCodePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [qr, setQR] = useState<QRResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchQRCode()
  }, [id])

  const fetchQRCode = async () => {
    try {
      const response = await api.get(`/api/b2b/deceased/${id}/qrcode`)
      setQR(response.data)
    } catch (error: any) {
      toast.error('Errore nel caricamento del QR code')
      router.push('/b2b/dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = () => {
    if (!qr) return
    const link = document.createElement('a')
    link.href = qr.qr_code
    link.download = `qrcode-${qr.unique_code}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handlePrint = () => {
    if (!qr) return
    const printWindow = window.open('', '', 'width=600,height=700')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code ${qr.unique_code}</title>
            <style>
              body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
              .container { text-align: center; }
              img { max-width: 400px; height: auto; }
              p { font-family: Arial, sans-serif; font-size: 14px; color: #666; }
            </style>
          </head>
          <body>
            <div class="container">
              <img src="${qr.qr_code}" alt="QR Code" />
              <p>Codice: ${qr.unique_code}</p>
              <p>URL: ${qr.qr_url}</p>
            </div>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div>Caricamento QR code...</div>
      </main>
    )
  }

  if (!qr) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div>QR code non trovato</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">QR Code</h1>
            <p className="text-gray-600">Codice: {qr.unique_code}</p>
          </div>
          <Link
            href={`/b2b/dashboard/deceased/${id}`}
            className="text-blue-600 hover:underline"
          >
            ← Torna al profilo
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <div className="flex justify-center mb-8">
            <img
              src={qr.qr_code}
              alt="QR Code"
              className="w-64 h-64 border-2 border-gray-300 p-4"
            />
          </div>

          <div className="bg-gray-100 p-4 rounded-lg mb-8">
            <p className="text-sm text-gray-600 mb-2">URL del profilo:</p>
            <p className="text-lg font-mono break-all">{qr.qr_url}</p>
          </div>

          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={handleDownload}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              📥 Scarica
            </button>
            <button
              onClick={handlePrint}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
            >
              🖨️ Stampa
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(qr.qr_url)
                toast.success('URL copiato!')
              }}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
            >
              📋 Copia URL
            </button>
          </div>

          <p className="text-sm text-gray-600 text-center mt-8">
            Condividi questo QR code con i familiari del defunto.
            <br />
            Una volta scansionato, accederanno al profilo del defunto.
          </p>
        </div>
      </div>
    </main>
  )
}
