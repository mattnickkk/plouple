# 💖 Plouple — Progressive Web App (PWA) Calendario & Gestore Impegni di Coppia

> **Plouple** è una Web App Progressiva (PWA) mobile-first pensata per coordinare impegni personali e condivisi per una coppia (**Mattia e Alessia**). Funziona completamente offline, è installabile su smartphone (iOS e Android) e supporta la sincronizzazione in tempo reale via Cloud.

---

## ✨ Funzionalità Principali

### 1. 🏠 Home Page a 3 Sezioni Visive Distinte
- 🔵 **Attività di Mattia**: impegni personali di Mattia con badge e accento blu/indaco.
- 🌸 **Attività di Alessia**: impegni personali di Alessia con badge e accento rosa/corallo.
- 🟣 **Attività Comuni (Insieme)**: impegni condivisi (spesa, viaggi, bollette, cene fuori, appuntamenti).
- **Contatori dinamici**: totale attività, completate e percentuale di avanzamento per ciascuna sezione.
- **Pulsante rapido "+ Aggiungi"**: pre-imposta automaticamente l'assegnatario della sezione.
- **Filtro rapido**: possibilità di visualizzare tutte e 3 le sezioni contemporaneamente o filtrare su una singola sezione.

### 2. 📅 Calendario Multi-Visualizzazione
- Viste dinamiche: **Mese**, **Settimana** e **Giorno**.
- Indicatori visivi con punti e pill colorati per data in base a chi appartiene l'impegno (Blu: Mattia, Rosa: Alessia, Viola: Insieme).
- Selezione data: tocca qualsiasi giorno per vedere gli impegni associati o aggiungerne uno nuovo direttamente in quella data.
- Filtro rapido in testata: mostra tutti, solo Mattia, solo Alessia o solo Insieme.

### 3. 📝 Gestione Attività (CRUD Completo)
- **Campi**: Titolo, note/descrizione, data, orario inizio/fine (o "tutto il giorno").
- **Categorie con icone**: Lavoro, Salute & Sport, Casa & Manutenzione, Spesa & Acquisti, Tempo Libero & Cene, Viaggi & Weekend, Bollette & Finanze, Famiglia & Amici.
- **Ricorrenze**: Singola, Giornaliera, Settimanale, Mensile, Annuale.
- **Priorità**: Bassa, Media, Alta.
- **Checklist & Sotto-task**: aggiunta di voci spuntabili con barra di completamento progressiva.
- **Animazione di successo**: esplosione di coriandoli 🎉 al completamento di un impegno.

### 4. 🔔 Notifiche & Promemoria
- Supporto alla **Web Notification API** e Service Worker.
- Promemoria programmabili (all'orario, 15 min prima, 1 ora prima, 1 giorno prima).
- Pulsante di test nelle impostazioni per verificare il funzionamento dei push.

### 5. 📊 Statistiche & Sinergia di Coppia
- Attività completate questa settimana e questo mese per persona (Mattia, Alessia, Insieme).
- Tasso percentuale globale di completamento.
- Ripartizione visiva per categoria.
- Badge motivazionale di coppia ("Sintonia di Coppia al Top").

### 6. 📱 PWA & Funzionamento Offline
- **Offline-First**: funziona sempre, anche senza rete, grazie al salvataggio locale e caching del Service Worker (Workbox).
- **Installabile**: banner dedicato per Android ("Installa") e guida passo-passo per iOS Safari ("Aggiungi a schermata Home").
- **Dark Mode**: tema scuro e chiaro commutabile con persistenza.

### 7. ☁️ Sincronizzazione Realtime (Firebase Cloud)
- Condivisione dati in tempo reale tra due smartphone diversi.
- È sufficiente incollare la configurazione di un progetto Firebase Firestore nella scheda *Impostazioni* e utilizzare lo stesso *Codice Coppia* (es. `mattia-alessia-2026`).
- Funzione di **Esportazione & Importazione Backup JSON**.

---

## 🛠️ Stack Tecnologico

- **Frontend**: React 19 + TypeScript + Vite 8
- **Styling**: Tailwind CSS v3 con palette tematiche dedicate
- **Icone**: Lucide React
- **PWA & Service Worker**: `vite-plugin-pwa` + Workbox
- **Date**: `date-fns` con localizzazione italiana (`it`)
- **Feedback visivo**: `canvas-confetti`
- **Realtime DB**: Firebase Firestore SDK

---

## 🚀 Avvio Locale

```bash
# Installa le dipendenze
npm install

# Avvia il server di sviluppo
npm run dev

# Compila la build di produzione (con Service Worker e Manifest PWA)
npm run build

# Anteprima locale della build
npm run preview
```

---

## 🌐 Istruzioni per il Deploy

### Opzione 1: Vercel (Consigliato — Gratuito e Istantaneo)
1. Crea un account su [Vercel](https://vercel.com).
2. Collega il repository GitHub del progetto oppure usa la CLI di Vercel:
   ```bash
   npx vercel
   ```
3. Vercel rileverà automaticamente Vite:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. L'URL HTTPS generato consentirà immediatamente l'installazione PWA e il funzionamento del Service Worker!

### Opzione 2: Netlify
1. Accedi a [Netlify](https://www.netlify.com).
2. Seleziona **"Add new site"** > **"Import an existing project"**.
3. Impostazioni di compilazione:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Clicca su **Deploy site**.

### Opzione 3: Firebase Hosting
1. Installa i tools di Firebase:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   ```
   - Scegli la cartella pubblica: `dist`
   - Configura come Single Page App: `Yes`
   - Non sovrascrivere `index.html`.
2. Compila e rilascia:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

---

## 📂 Struttura del Progetto

```
plouple/
├── index.html                   # Entry HTML con meta PWA e safe-area
├── vite.config.ts               # Configurazione Vite e VitePWA (Workbox, manifest)
├── tailwind.config.js           # Palette personalizzate Mattia, Alessia, Insieme
├── postcss.config.js
├── package.json
├── public/
│   ├── favicon.svg              # Logo vettoriale di coppia
│   ├── pwa-192x192.png          # Icona PWA 192x192
│   ├── pwa-512x512.png          # Icona PWA 512x512 (maskable)
│   └── apple-touch-icon.png     # Icona iOS Apple Touch
└── src/
    ├── main.tsx                 # Entrypoint React
    ├── App.tsx                  # App root, navigazione e layout
    ├── index.css                # Direttive Tailwind, safe areas e glassmorphism
    ├── types/
    │   └── index.ts             # Tipi TypeScript (Activity, Assignee, Category, Settings)
    ├── services/
    │   ├── storageService.ts    # Storage locale offline-first con backup JSON
    │   ├── firebaseService.ts   # Sync Realtime con Firestore
    │   └── notificationService.ts # Gestione Web Notification API
    ├── hooks/
    │   ├── useActivities.ts     # Hook CRUD, filtri, statistiche e confetti
    │   └── usePWAInstall.ts     # Hook rilevamento installazione PWA (iOS/Android)
    ├── components/
    │   ├── Navbar.tsx           # Header con switch utente attivo e Dark Mode
    │   ├── BottomNav.tsx        # Barra di navigazione inferiore con tasto '+'
    │   ├── HomeSections.tsx     # Le 3 sezioni distinte (Mattia, Alessia, Insieme)
    │   ├── ActivityCard.tsx     # Card impegno con checklist interattiva
    │   ├── ActivityModal.tsx    # Modale creazione/modifica attività
    │   ├── CalendarView.tsx     # Calendario Mese/Settimana/Giorno
    │   ├── StatsView.tsx        # Statistiche e report settimanale/mensile
    │   ├── SettingsView.tsx     # Codice coppia, Firebase sync e notifiche
    │   ├── FiltersModal.tsx     # Modale ricerca e filtri
    │   └── PWAInstallBanner.tsx # Banner installazione PWA smartphone
    └── utils/
        ├── constants.ts         # Palette colori e categorie
        ├── dateUtils.ts         # Formattazione date in italiano con date-fns
        └── initialData.ts       # Dati dimostrativi realistici
```
