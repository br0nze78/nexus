# 🚧 QRCode Defunti - Stato Progetto

## ✅ Completato
- ✅ **Backend FastAPI** - Struttura completa con SQLModel
- ✅ **Frontend Next.js** - Layout e pagine B2B/B2C
- ✅ **API routes** - B2B auth, deceased, services, orders; B2C public, orders, payments (mock)
- ✅ **Mock Stripe** - Sistema pagamenti simulato
- ✅ **Server running** - Backend part su http://localhost:8000/docs

## ⚠️ In Progress

### Database - Supabase
**Problema**: Connection string non raggiunge il server Supabase da Windows
- **Errore**: `failed to resolve host 'db.obnjaylppcihsfhtzwgs.supabase.co'`
- **Causa**: Probabilmente DNS/Network issue
- **Status**: Database mockato per adesso (session = {})

**Connection string nel backend/.env:**
```
DATABASE_URL=postgresql+psycopg://postgres:8RN2nTNEyd7qQUup@db.obnjaylppcihsfhtzwgs.supabase.co:5432/postgres
```

### Frontend - Non avviato
- npm install non fatto
- Serve per testare B2B/B2C flows

## 🔴 Problemi da risolvere

1. **Database connection** - Supabase non raggiungibile
   - Test: `ping db.obnjaylppcihsfhtzwgs.supabase.co`
   - Soluzione alternativa: SQLite locale oppure riprovare con VPN/proxy

2. **Backend API** - Endpoints richiedono session reale
   - Routes in `src/routes/` usano `session.exec()` che fallisce con mock dict
   - Serve o: mockare tutti gli endpoint OR abilitare il database

## 🚀 Next Steps (Domani)

1. **Risolvere Supabase**
   - Verificare connettività da Windows
   - Test: `python -c "import psycopg; psycopg.connect('postgresql+psycopg://...')"`
   - Se fallisce: usare SQLite locale o PostgreSQL locale

2. **Frontend setup**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. **Mock endpoints** (se Supabase non funziona)
   - Creare response mock in auth.py, deceased.py, etc.
   - Per testare il frontend senza DB

4. **Test integrazione**
   - B2B: registrazione → dashboard → crea defunto → vedi QR
   - B2C: accedi profilo via QR → ordina servizi → checkout → conferma

## 📝 File Importanti

- Backend: `backend/src/server.py` (main)
- Models: `backend/src/models/` (User, Deceased, Order, Service)
- Routes: `backend/src/routes/` (b2b_*, b2c_*)
- Frontend: `frontend/src/app/` (pages)
- Config: `backend/.env` (connection string)

## 💾 Comandi rapidi

**Avviare backend:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m uvicorn src.server:app --host 0.0.0.0 --port 8000
```

**Avviare frontend:**
```powershell
cd frontend
npm run dev
```

---
**Ultimo aggiornamento**: 2026-07-19  
**Stato**: Pausa - Riprenderemo domani
