# ⚰️ QRCode Funebre - Piattaforma Digitale per Servizi Funebri

## 📋 Descrizione

**QRCode Funebre** è una piattaforma digital-first che connette case funebri e famiglie, permettendo ai familiari di accedere a una gamma di servizi per il defunto attraverso un semplice QR code.

Le case funebri generano un QR code personalizzato per ogni defunto, che viene distribuito ai parenti. Tramite il QR code, i familiari accedono a una pagina web dove possono ordinare servizi dedicati (fiori, messaggi commemorativi, etc.) in modo facile e organizzato.

---

## 🎯 Obiettivi Principali

- ✅ **Semplificare l'accesso ai servizi funebri** per le famiglie in un momento delicato
- ✅ **Automatizzare il processo** per le case funebri (generazione QR, gestione ordini)
- ✅ **Aumentare i ricavi** attraverso la vendita di servizi aggiuntivi (fiori, messaggi, etc.)
- ✅ **Migliorare l'esperienza digitale** nel settore funebre, tradizionalmente offline

---

## 🏗️ Architettura Generale

### Due Applicazioni Web

#### 1️⃣ **App B2B - Case Funebri** (Admin Dashboard)
Piattaforma per agenzie funebri per:
- Creare e gestire profili dei defunti
- Generare QR code personalizzati
- Monitorare ordini e pagamenti
- Gestire catalogo servizi disponibili
- Visualizzare analitiche e rapporti

#### 2️⃣ **App B2C - Familiari** (Pagina Pubblica)
Pagina web accessibile via QR code dove i familiari:
- Visualizzano i dettagli del defunto
- Selezionano servizi (fiori, messaggi, etc.)
- Procedono al pagamento
- Ricevono conferma dell'ordine

---

## 🔐 Sistema di Login B2B (Case Funebri)

### Flusso di Registrazione e Login

```
┌─────────────────────────────────────────────────────┐
│ NUOVO CLIENTE (Case Funebre)                        │
├─────────────────────────────────────────────────────┤
│ 1. Visita sito www.qrcodedefunti.it                 │
│ 2. Clicca "Registrati"                              │
│ 3. Inserisce dati azienda                           │
│    - Nome agenzia funebre                           │
│    - Email aziendale                                │
│    - Telefono                                       │
│    - Indirizzo sede                                 │
│    - P.IVA                                          │
│ 4. Imposta password                                 │
│ 5. Verifica email (link di conferma)                │
│ 6. Accede alla dashboard                            │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ LOGIN ESISTENTE                                     │
├─────────────────────────────────────────────────────┤
│ 1. Email aziendale                                  │
│ 2. Password                                         │
│ 3. [Opzionale] Verifica 2FA (SMS/Authenticator)     │
│ 4. Token JWT generato (24-48h validità)             │
│ 5. Accesso dashboard B2B                            │
└─────────────────────────────────────────────────────┘
```

### Autenticazione

- **Metodo**: JWT (JSON Web Token)
- **Durata sessione**: 24 ore (con refresh token 30 giorni)
- **Password**: Hash SHA-256 + Salt
- **2FA opzionale**: SMS o Google Authenticator (per account premium)
- **Reset password**: Email con link temporaneo (24h)

### Ruoli e Permessi

| Ruolo | Funzioni | Autorizzazioni |
|-------|----------|-----------------|
| **Admin** | Accesso completo | Gestire utenti, impostazioni azienda, fatturazione |
| **Operatore** | Gestione defunti | Creare/editare defunti, generare QR, visualizzare ordini |
| **Visualizzatore** | Sola lettura | Visualizzare dashboard, rapporti, ordini (no modifiche) |
| **Contabile** | Gestione pagamenti | Visualizzare fatture, incassi, rapporti finanziari |

### Sicurezza

- ✅ HTTPS obbligatorio
- ✅ Rate limiting (max 5 tentativi login in 15 min)
- ✅ CSRF protection
- ✅ Password requirement: min 8 caratteri, maiuscole, numeri, caratteri speciali
- ✅ Sessioni scadono automaticamente dopo inattività (30 min)
- ✅ Log di accesso e azioni critiche

---

## 📦 Servizi Disponibili

### Fascia Base
- 🌹 **Fiori** - Diversi tagli e prezzi (mini, standard, premium)
- 💌 **Messaggi Commemorativi** - Possibilità di lasciare un messaggio testuale

### Possibili Espansioni Future
- 🕯️ Candele commemorative
- 📸 Servizio di foto/video tributo
- 🎵 Sottofondo musicale personalizzato
- 📝 Libro degli ospiti digitale
- 🎁 Donazioni in memoria

---

## 👥 Target Utenti

### Utenti B2B
- Case funebri (piccole, medie, grandi)
- Agenzie di pompe funebri
- Crematori

### Utenti B2C
- Familiari del defunto
- Amici e conoscenti
- Chiunque desideri mandare un tributo

---

## 🔄 Flusso Utente

```
┌─────────────────────────────────────────────────────────────┐
│ CASE FUNEBRE (B2B)                                          │
├─────────────────────────────────────────────────────────────┤
│ 1. Registra il defunto nel sistema                          │
│ 2. Genera QR code personalizzato                            │
│ 3. Stampa e distribuisce QR ai familiari                    │
│ 4. Monitora ordini e pagamenti                              │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ├─► QR Code (stampato, via email, SMS)
                   │
┌──────────────────▼──────────────────────────────────────────┐
│ FAMILIARE (B2C)                                             │
├─────────────────────────────────────────────────────────────┤
│ 1. Scansiona QR code con smartphone                         │
│ 2. Accede alla pagina web del defunto                       │
│ 3. Visualizza profilo e servizi disponibili                 │
│ 4. Seleziona servizi (es: fiori premium)                    │
│ 5. Completa pagamento (carta, PayPal, etc.)                 │
│ 6. Riceve conferma ordine via email                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 💡 Differenziatori Competitivi

1. **Semplicità d'uso** - Un QR code, accesso immediato, niente app da scaricare
2. **Accessibilità** - Funziona su qualsiasi smartphone
3. **Automazione** - Riduce il lavoro manuale per le case funebri
4. **Monetizzazione** - Nuova fonte di ricavo per le agenzie
5. **Umanizzazione digitale** - Rende il digitale adatto a un momento delicato

---

## 🛠️ Stack Tecnologico (Suggerito)

### Frontend
- **React/Vue/Next.js** - Responsive web app
- **Mobile-first design** - Ottimizzato per smartphone
- **QR code scanner** - Libreria JS per lettura QR

### Backend
- **Node.js/Python/Go** - API REST
- **Database** - PostgreSQL o MongoDB
- **Autenticazione** - JWT, OAuth per B2B

### Pagamenti
- **Stripe** / **PayPal** / **Nexi** - Gateway di pagamento italiano
- **IVA gestita** automaticamente

### Hosting
- **AWS/Azure/DigitalOcean**
- **HTTPS obbligatorio** - Sensibilità dei dati

---

## 📊 Modello di Business

### Revenue Streams

1. **Commissione su ogni ordine** (es: 10-15% del valore)
2. **Subscription mensile** per case funebri (fascia base, pro, enterprise)
3. **Setup fee** per onboarding nuove agenzie
4. **Servizi aggiuntivi** (branding personalizzato, analytics avanzate)

### Costi
- Hosting e infrastruttura
- Pagamento gateway (Stripe 2.9% + €0.30)
- Support clienti
- Marketing e acquisizione clienti

---

## 🗺️ Roadmap

### Fase 1️⃣ - MVP (1-2 mesi)
- [ ] App B2B base (autenticazione, creazione defunti, generazione QR)
- [ ] App B2C base (pagina profilo, catalogo fiori, checkout)
- [ ] Integrazione Stripe
- [ ] Dashboard analytics base

### Fase 2️⃣ - Validazione (1 mese)
- [ ] Beta test con 3-5 case funebri
- [ ] Raccogliere feedback
- [ ] Ottimizzazioni UX

### Fase 3️⃣ - Scalabilità (2-3 mesi)
- [ ] Espandere catalogo servizi
- [ ] Sistema di notifiche (email, SMS)
- [ ] CRM integrato
- [ ] API per integrazioni terze

### Fase 4️⃣ - Crescita
- [ ] Marketing B2B (SEO, outreach)
- [ ] Espansione geografica
- [ ] Mobile app nativa (iOS/Android)
- [ ] Funzionalità avanzate (libro ospiti, tributi video)

---

## ⚠️ Considerazioni Importanti

- **Sensibilità dati** - GDPR compliance, dati personali sensibili
- **Pagamenti** - PCI-DSS compliance per transazioni monetarie
- **Localizzazione** - Adattare a normative funebre italiane
- **Trust** - Costruire credibilità con il settore funebre
- **Accessibilità** - Utenti di diverse fasce d'età

---

## 🚀 Next Steps

1. **Validazione mercato** - Interviste con case funebri locali
2. **Prototipo rapido** - Landing page + mockup UI
3. **MVP development** - Sviluppare versione minima funzionante
4. **Beta testing** - Pilota con 5-10 agenzie
5. **Lancio pubblico** - Go-to-market strategy

---

## 📝 Note Finali

Questa idea risolve un problema reale nel settore funebre: modernizzare un processo tradizionalmente offline, offrendo una soluzione semplice, sicura e redditizia per case funebri e familiari.

**La chiave del successo**: mantenere semplicità e sensibilità nel design, rispettando la natura delicata del servizio.
