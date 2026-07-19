import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            ⚰️ QRCode Defunti
          </h1>
          <p className="text-xl text-slate-300 mb-8">
            Piattaforma digitale per servizi funebri
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* B2B Card */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
            <div className="bg-blue-600 px-6 py-4">
              <h2 className="text-2xl font-bold text-white">Per Case Funebri</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-6">
                Gestisci i tuoi defunti, genera QR code e monitora gli ordini
              </p>
              <ul className="space-y-2 mb-6 text-sm text-gray-600">
                <li>✅ Dashboard completa</li>
                <li>✅ Generazione QR automatica</li>
                <li>✅ Gestione ordini in tempo reale</li>
                <li>✅ Analytics e rapporti</li>
              </ul>
              <Link
                href="/b2b/login"
                className="block w-full bg-blue-600 text-white text-center py-2 rounded font-semibold hover:bg-blue-700 transition"
              >
                Accedi / Registrati
              </Link>
            </div>
          </div>

          {/* B2C Card */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
            <div className="bg-amber-600 px-6 py-4">
              <h2 className="text-2xl font-bold text-white">Per Familiari</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-6">
                Accedi con il QR code del caro defunto e ordina servizi
              </p>
              <ul className="space-y-2 mb-6 text-sm text-gray-600">
                <li>✅ Profilo del defunto</li>
                <li>✅ Catalogo servizi disponibili</li>
                <li>✅ Pagamento sicuro</li>
                <li>✅ Messaggi commemorativi</li>
              </ul>
              <p className="text-sm text-gray-500 text-center">
                Scansiona il QR code per iniziare
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center text-slate-400">
          <p>Modernizziamo i servizi funebri con semplicità e sensibilità</p>
        </div>
      </div>
    </main>
  )
}
