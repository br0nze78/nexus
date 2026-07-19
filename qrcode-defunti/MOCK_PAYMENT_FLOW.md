# 💳 Mock Stripe Payment Flow

Questo documento spiega come funziona il sistema di pagamento simulato (mock) per sviluppo e testing.

## 🔄 Flusso Ordine → Pagamento

### 1. Creazione Ordine (B2C)
```
POST /api/b2c/orders/
{
  "deceased_id": 1,
  "customer_name": "Giovanni Rossi",
  "customer_email": "giovanni@example.com",
  "items": [
    {"service_id": 1, "quantity": 1},
    {"service_id": 2, "quantity": 2}
  ]
}

↓ Risposta:
{
  "id": 123,
  "status": "pending",
  "total_amount": 150.00,
  "items": [...]
}
```

### 2. Creazione Sessione Pagamento (Mock Stripe)
```
POST /api/b2c/payments/create-checkout-session/{order_id}

↓ Risposta:
{
  "session_id": "stripe_mock_abc123def456",
  "order_id": 123,
  "amount": 150.00,
  "currency": "EUR",
  "redirect_url": "http://localhost:3000/checkout/stripe_mock_abc123def456"
}
```

### 3. Checkout Page (Simulazione Stripe)
User è reindirizzato a: `/checkout/{session_id}`

Mostra:
- Riepilogo ordine
- Dati della carta (mock)
- Bottone "Completa Pagamento"

Dati test (precompilati):
```
Numero: 4242 4242 4242 4242
Scadenza: 12/26
CVC: 123
```

### 4. Conferma Pagamento
```
POST /api/b2c/payments/confirm-payment/{session_id}

↓ Backend:
- Aggiorna Order.status = "paid"
- Imposta Order.paid_at = now()
- Aggiunge mock payment_id

↓ Risposta:
{
  "status": "success",
  "order_id": 123,
  "payment_id": "stripe_mock_abc123def456",
  "amount": 150.00,
  "message": "Pagamento completato con successo (mock)"
}
```

### 5. Confirmation Page
User è reindirizzato a: `/order-confirmation/{order_id}`

Mostra:
- ✅ Ordine confermato
- Dettagli ordine
- Numero ordine
- Totale pagato
- Data/ora pagamento

## 🧪 Testing Locale

### Flusso Completo (5 min)

1. **Home page**
   ```
   http://localhost:3000
   ```
   Clicca "Per Familiari" o accedi direttamente con QR code

2. **Profilo Defunto**
   ```
   http://localhost:3000/d/{unique_code}
   ```
   (Usa il `unique_code` generato durante la creazione del defunto)

3. **Ordina Servizi**
   - Seleziona "Fiori Premium" (€100)
   - Clicca "Aggiungi"
   - Riempi nome e email
   - Clicca "Procedi al Pagamento"

4. **Checkout (Mock)**
   ```
   http://localhost:3000/checkout/{session_id}
   ```
   - Vedi il riepilogo ordine
   - Clicca "Completa Pagamento"

5. **Conferma**
   ```
   http://localhost:3000/order-confirmation/{order_id}
   ```
   - ✅ Ordine confermato
   - Stampa ricevuta

## 📊 Database States

### Order Status Changes

```
PENDING (creazione) 
  ↓
  [Crea sessione pagamento]
  ↓
PAID (conferma pagamento)
  ↓
  [Opzionale: passa a PROCESSING/COMPLETED quando il negozio elabora]
```

### Struttura Mock Payment ID

```
stripe_mock_{12-char-uuid}
Es: stripe_mock_a1b2c3d4e5f6
```

Questo formato permette facile ricerca nel database per testing.

## 🔄 Migrazione a Stripe Vero

Quando sarà il momento di integrarsi con Stripe reale:

1. **Cambio endpoint POST `/payments/create-checkout-session/`:**
   ```python
   # Prima (Mock)
   mock_payment_id = f"stripe_mock_{uuid.uuid4().hex[:12]}"
   
   # Dopo (Stripe vero)
   session = stripe.checkout.Session.create(
       payment_method_types=["card"],
       line_items=[...],
       mode="payment",
       success_url="...",
       cancel_url="...",
   )
   payment_id = session.id
   ```

2. **Webhook Stripe per confermare pagamenti:**
   ```python
   # Invece di endpoint manuale /confirm-payment/
   # Stripe invierà webhook quando pagamento è confermato
   @app.post("/api/b2c/webhooks/stripe")
   def handle_stripe_webhook(request):
       # Verifica firma webhook
       # Aggiorna Order.status = "paid"
   ```

3. **Frontend non cambia:**
   - Stesso flusso UX
   - Redirect a checkout automatico
   - Confirmation page identica

## 📝 Note per Sviluppo

### Disabilitare Mock
Per testare con Stripe vero in futuro, aggiungi env var:
```env
USE_MOCK_PAYMENTS=false
STRIPE_SECRET_KEY=sk_live_xxx
```

Poi nel backend:
```python
if settings.USE_MOCK_PAYMENTS:
    # Usa mock
else:
    # Usa Stripe vero
```

### Logging Pagamenti
Tutti i pagamenti mock sono loggati nel database con timestamp:
```sql
SELECT id, status, paid_at, stripe_payment_id 
FROM orders 
WHERE status = 'paid';
```

## 🧪 Comandi Utili

**Creare un ordine via API:**
```bash
curl -X POST http://localhost:8000/api/b2c/orders/ \
  -H "Content-Type: application/json" \
  -d '{
    "deceased_id": 1,
    "customer_name": "Test User",
    "customer_email": "test@example.com",
    "items": [{"service_id": 1, "quantity": 1}]
  }'
```

**Verificare ordine pagato:**
```bash
curl http://localhost:8000/api/b2c/orders/1
```

**Database:**
```bash
# Entrare nel PostgreSQL
docker-compose exec postgres psql -U qrcode_user -d qrcode_defunti

# Query ordini
SELECT id, customer_name, status, total_amount, paid_at FROM orders;
```

## ✅ Checklist Testing Mock Payments

- [ ] Creare defunto in B2B
- [ ] Ottenere QR code/unique_code
- [ ] Accedere a profilo B2C
- [ ] Aggiungere 2-3 servizi all'ordine
- [ ] Procedere al checkout
- [ ] Completare pagamento mock
- [ ] Verificare ordine in stato "paid"
- [ ] Ricevere conferma email (quando implementato)
- [ ] Verificare nel B2B che ordine è visibile in lista ordini
