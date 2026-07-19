# 🚀 Quick Start - QRCode Defunti

Avvia il progetto in 5 minuti.

## 1. Setup Iniziale

```bash
cd qrcode-defunti
cp .env.example .env

# Avviare PostgreSQL con Docker
docker-compose up -d

# Verificare che il DB è su
docker-compose ps
```

## 2. Backend (Python/FastAPI)

```bash
cd backend

# Creare ambiente Python
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Installare dipendenze
pip install -e "."

# Avviare server (http://localhost:8000)
python src/server.py
```

Verifica API: http://localhost:8000/docs (Swagger UI)

## 3. Frontend (Node.js/Next.js)

```bash
cd frontend

# Installare dipendenze
npm install

# Creare .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Avviare dev server (http://localhost:3000)
npm run dev
```

## 4. Test dell'App

### B2B - Registrazione Case Funebre
1. Vai a http://localhost:3000
2. Clicca "Per Case Funebri" → "Accedi/Registrati"
3. Registrati con dati test:
   - Email: test@funebre.it
   - Password: Password123!
   - Company: Casa Funebre Test
   - VAT: 12345678901

### B2B - Crea Defunto
1. Login effettuato, sei nella dashboard
2. Clicca "+ Aggiungi Defunto"
3. Compila dati e salva
4. Nota il `unique_code` generato

### B2C - Accedi con QR Code
1. Prendi il `unique_code` del defunto
2. Vai a http://localhost:3000/d/{unique_code}
3. Vedi il profilo del defunto
4. Seleziona servizi e crea ordine

## 📊 Database

Il database PostgreSQL è creato automaticamente dalle tabelle SQLModel.

Accedere al DB direttamente:
```bash
docker-compose exec postgres psql -U qrcode_user -d qrcode_defunti
```

Query utili:
```sql
SELECT * FROM users;
SELECT * FROM deceased;
SELECT * FROM services;
SELECT * FROM orders;
```

## 🔑 API Endpoints Principali

**B2B (Case Funebri)**
- POST `/api/b2b/auth/register` - Registrazione
- POST `/api/b2b/auth/login` - Login
- POST `/api/b2b/deceased/` - Crea defunto
- GET `/api/b2b/deceased/` - Lista defunti
- GET `/api/b2b/deceased/{id}/qrcode` - Genera QR code

**B2C (Familiari)**
- GET `/api/b2c/deceased/{unique_code}` - Profilo pubblico
- GET `/api/b2c/deceased/{unique_code}/services` - Servizi
- POST `/api/b2c/orders/` - Crea ordine

## 🛠️ Troubleshooting

**Backend non si avvia:**
```bash
# Verifica che PostgreSQL è in esecuzione
docker-compose ps

# Se non è up, riavvialo
docker-compose down
docker-compose up -d
```

**CORS errors nel frontend:**
- Verifica che `CORS_ORIGINS` include `http://localhost:3000` nel `.env`
- Riavvia il backend

**Database vuoto:**
- SQLModel crea le tabelle automaticamente al primo avvio
- Se vuoi azzerare tutto: `docker-compose down -v` (cancella i dati)

## 📝 Prossimi Step

1. **Pagamenti Stripe** - Implementare checkout
2. **Email Notifiche** - Conferme ordini via email
3. **Admin Dashboard** - Analytics e reporting
4. **Mobile Scanner** - QR code scanner PWA

## 💬 Domande?

Vedi README.md per documentazione completa.
