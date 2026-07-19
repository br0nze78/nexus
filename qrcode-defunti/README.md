# ⚰️ QRCode Defunti

Piattaforma digitale per servizi funebri che connette case funebri e familiari tramite QR code.

## 🏗️ Architettura

### Backend (FastAPI + SQLModel)
- **Framework**: FastAPI
- **ORM**: SQLModel (SQLAlchemy + Pydantic)
- **Database**: PostgreSQL (Supabase in produzione)
- **Auth**: JWT
- **Pagamenti**: Stripe (da implementare)

### Frontend (React/Next.js)
- **Framework**: Next.js 14+
- **UI**: Tailwind CSS
- **State**: Zustand
- **HTTP Client**: Axios

## 📦 Struttura Progetto

```
qrcode-defunti/
├── backend/               # FastAPI backend
│   ├── src/
│   │   ├── models/       # SQLModel schemas
│   │   ├── routes/       # API routes (b2b, b2c)
│   │   ├── config.py     # Configuration
│   │   ├── database.py   # Database connection
│   │   ├── auth.py       # Authentication
│   │   └── server.py     # Main app
│   └── pyproject.toml    # Dependencies
│
├── frontend/              # Next.js frontend
│   ├── src/
│   │   ├── app/          # App routes
│   │   │   ├── b2b/      # Business routes
│   │   │   ├── b2c/      # Public routes
│   │   │   └── d/        # Dynamic deceased profiles
│   │   ├── components/   # React components
│   │   ├── lib/          # Utilities (API client, etc)
│   │   └── app/
│   │       └── globals.css
│   └── package.json      # Dependencies
│
├── docker-compose.yml    # Local PostgreSQL
├── .env.example         # Environment variables
└── README.md            # This file
```

## 🚀 Installazione & Setup

### Prerequisiti
- Python 3.10+
- Node.js 18+
- Docker (optional, per PostgreSQL locale)
- Git

### 1. Clonare e Setup Ambiente

```bash
git clone <repo>
cd qrcode-defunti
cp .env.example .env
```

### 2. Backend Setup

```bash
cd backend

# Creare virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# oppure
venv\Scripts\activate  # Windows

# Installare dipendenze
pip install -e ".[dev]"

# Avviare PostgreSQL (con Docker)
docker-compose up -d

# Eseguire migrazioni (quando implementate)
# python -m alembic upgrade head

# Avviare server
python src/server.py
```

Il backend è disponibile a `http://localhost:8000`
Swagger UI: `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

# Installare dipendenze
npm install

# Creare .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Avviare dev server
npm run dev
```

Il frontend è disponibile a `http://localhost:3000`

## 🔐 Rotte API

### B2B (Case Funebri)

#### Autenticazione
- `POST /api/b2b/auth/register` - Registra nuova agenzia
- `POST /api/b2b/auth/login` - Login con email/password

#### Defunti
- `POST /api/b2b/deceased/` - Crea defunto
- `GET /api/b2b/deceased/` - Lista defunti utente
- `GET /api/b2b/deceased/{id}` - Dettagli defunto
- `PUT /api/b2b/deceased/{id}` - Modifica defunto
- `DELETE /api/b2b/deceased/{id}` - Disattiva defunto
- `GET /api/b2b/deceased/{id}/qrcode` - Genera QR code

#### Servizi
- `POST /api/b2b/services/` - Crea servizio custom
- `GET /api/b2b/services/` - Lista servizi disponibili
- `PUT /api/b2b/services/{id}` - Modifica servizio
- `DELETE /api/b2b/services/{id}` - Elimina servizio

#### Ordini
- `GET /api/b2b/orders/` - Lista ordini ricevuti
- `GET /api/b2b/orders/{id}` - Dettagli ordine
- `PUT /api/b2b/orders/{id}` - Aggiorna stato ordine

### B2C (Familiari - Pubbliche)

#### Profili
- `GET /api/b2c/deceased/{unique_code}` - Profilo pubblico defunto
- `GET /api/b2c/deceased/{unique_code}/services` - Servizi disponibili

#### Ordini
- `POST /api/b2c/orders/` - Crea ordine
- `GET /api/b2c/orders/{id}` - Dettagli ordine

#### Pagamenti (Mock Stripe)
- `POST /api/b2c/payments/create-checkout-session/{order_id}` - Crea sessione pagamento
- `POST /api/b2c/payments/confirm-payment/{session_id}` - Conferma pagamento
- `GET /api/b2c/payments/session-status/{session_id}` - Status sessione

## 📊 Schema Database

### Users (Case Funebri)
```sql
- id (pk)
- email (unique)
- password_hash
- full_name
- company_name
- phone
- address
- vat_number
- role (admin, operator, viewer, accountant)
- is_active
- email_verified
- created_at
- updated_at
```

### Deceased (Profili Defunti)
```sql
- id (pk)
- unique_code (unique) - Identificativo QR code
- user_id (fk)
- first_name
- last_name
- birth_date
- death_date
- bio
- photo_url
- location
- funeral_date
- funeral_location
- is_active
- created_at
- updated_at
```

### Services (Catalogo Servizi)
```sql
- id (pk)
- user_id (fk, nullable) - NULL = servizio globale
- name
- category (flowers, messages, candles, etc)
- description
- price
- image_url
- is_available
- created_at
- updated_at
```

### Orders (Ordini)
```sql
- id (pk)
- deceased_id (fk)
- customer_email
- customer_name
- status (pending, paid, processing, completed, cancelled)
- total_amount
- payment_method (stripe, paypal, bank_transfer)
- stripe_payment_id
- notes
- created_at
- updated_at
- paid_at
```

### OrderItems (Articoli Ordini)
```sql
- id (pk)
- order_id (fk)
- service_id (fk)
- quantity
- unit_price
- custom_message
- created_at
```

## 🔑 Variabili Ambiente

```env
# Database - Supabase
DATABASE_URL=postgresql://user:password@host/db

# Server
PORT=8000
API_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000

# JWT
JWT_SECRET=your_secret_key_min_32_chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Stripe (da implementare)
STRIPE_PUBLIC_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm run test
```

## 📝 Roadmap MVP

- [x] Schema database SQLModel
- [x] API B2B base (auth, deceased, services, orders)
- [x] API B2C base (profili pubblici, ordini)
- [x] Frontend home
- [x] B2B login/register
- [x] B2B dashboard
- [x] B2C profilo defunto
- [x] Mock Stripe payments (pronto per integrazione reale)
- [ ] Email notifiche
- [ ] Admin dashboard analytics
- [ ] QR code scanner mobile
- [ ] Messaggi commemorativi
- [ ] Integrazione Stripe reale (sostituire mock)

## 📄 Licenza

MIT

## 🤝 Contatti

Giovanni Martone - giovanni.martone@gmail.com
