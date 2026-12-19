export type PlanId = 'starter' | 'growth' | 'scale';

export interface ServicePlan {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPriceEur: number;
  platformsLabel: string;
  recommended?: boolean;
  ctaLabel: string;
  features: string[];
  activationTime: string;
  minAdBudgetHint: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface LegalDocument {
  id: 'termini' | 'privacy' | 'cookie';
  title: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

export const STUDIO_CONTACT = {
  brandName: 'QuotaAds',
  legalName: 'QuotaAds S.r.l.',
  vatNumber: 'IT 12847590964',
  address: 'Via Tortona 37, 20144 Milano (MI)',
  email: 'ciao@quotaads.it',
  whatsappDisplay: '+39 02 9475 8310',
  whatsappHref: 'https://wa.me/390294758310',
};

export const SERVICE_PLANS: ServicePlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Ideale per attività locali e prime campagne strutturate.',
    monthlyPriceEur: 299,
    platformsLabel: '1 piattaforma · Instagram o Facebook',
    ctaLabel: 'Scegli Starter',
    activationTime: '24/48 ore',
    minAdBudgetHint: 'Consigliato da €300/mese',
    features: [
      'Gestione campagne su 1 piattaforma (Instagram o Facebook)',
      'Creazione di 4 grafiche base al mese',
      'Setup pubblico target e pixel di tracciamento',
      'Report mensile con metriche essenziali',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'Pensato per scalare richieste, contatti e vendite online.',
    monthlyPriceEur: 599,
    platformsLabel: 'Meta Ads + TikTok Ads',
    recommended: true,
    ctaLabel: 'Scegli Growth',
    activationTime: '24/48 ore',
    minAdBudgetHint: 'Consigliato da €800/mese',
    features: [
      'Gestione completa su Meta Ads e TikTok Ads',
      'Ottimizzazione settimanale di budget e pubblici',
      'Copywriting persuasivo per annunci e inserzioni',
      'Creazione di 8 asset creativi al mese',
      'Report bisettimanale con analisi costi/risultati',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    tagline: 'Per e-commerce e brand che puntano a volumi elevati.',
    monthlyPriceEur: 999,
    platformsLabel: 'Multi-canale · Meta, TikTok e Remarketing',
    ctaLabel: 'Scegli Scale',
    activationTime: '24 ore prioritarie',
    minAdBudgetHint: 'Consigliato da €2.000/mese',
    features: [
      'Strategia multi-canale full-funnel su Meta e TikTok',
      'Test A/B continui su creatività, formati e landing',
      'Ottimizzazione attiva 3 volte a settimana',
      'Supporto prioritario diretto su WhatsApp',
      'Report dettagliato settimanale e call di revisione',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Scegli il pacchetto',
    description:
      'Seleziona Starter, Growth o Scale in base alle piattaforme e al ritmo di crescita della tua attività. Prezzi fissi e trasparenti.',
  },
  {
    number: '02',
    title: 'Inserisci i dati e paga in sicurezza',
    description:
      'Compila il breve modulo con i tuoi profili social e completa il pagamento protetto con Carta, Apple Pay o Google Pay.',
  },
  {
    number: '03',
    title: 'Attiviamo le campagne in 24/48 ore',
    description:
      'Il nostro team prepara creatività, testi e tracciamenti, poi ti invia la conferma di messa online pronta a generare clienti.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'budget',
    question: 'Il budget pubblicitario è incluso nel prezzo mensile?',
    answer:
      'No, il canone indicato copre esclusivamente la nostra gestione professionale (strategia, creatività, copywriting, ottimizzazione e report). Il budget pubblicitario viene versato direttamente da te alle piattaforme (Meta Ads o TikTok Ads) dal tuo account pubblicitario, così mantieni il pieno controllo su spesa e fatture.',
  },
  {
    id: 'durata',
    question: 'Ci sono vincoli di durata o costi di disdetta?',
    answer:
      'Nessun vincolo annuale. Tutti i pacchetti hanno durata mensile e puoi disdire o cambiare piano in qualsiasi momento scrivendo a ciao@quotaads.it o su WhatsApp almeno 5 giorni prima del rinnovo successivo, senza alcuna penale.',
  },
  {
    id: 'fatturazione',
    question: 'Come funziona la fatturazione per aziende e partite IVA?',
    answer:
      'Ogni pagamento genera regolare fattura elettronica italiana inviata tramite Sistema di Interscambio (SDI) e copia di cortesia via email. I prezzi esposti dei pacchetti sono da intendersi IVA esclusa (22%), calcolata in modo chiaro nel riepilogo di checkout.',
  },
  {
    id: 'attivazione',
    question: 'Cosa succede subito dopo il pagamento?',
    answer:
      'Ricevi immediatamente la ricevuta d’ordine via email e le istruzioni rapide per condividere l’accesso al tuo Business Manager (o crearlo insieme se non lo hai ancora). Entro 24/48 ore lavorative le prime campagne sono pronte per andare online.',
  },
];

export const LEGAL_DOCUMENTS: Record<LegalDocument['id'], LegalDocument> = {
  termini: {
    id: 'termini',
    title: 'Termini di servizio',
    updatedAt: 'Dicembre 2026',
    sections: [
      {
        heading: '1. Oggetto del servizio',
        body: 'QuotaAds S.r.l. fornisce servizi di gestione campagne pubblicitarie online su piattaforme social (Meta Ads, Instagram e TikTok Ads) secondo il pacchetto mensile selezionato dal cliente al checkout.',
      },
      {
        heading: '2. Budget pubblicitario escluso',
        body: 'Il corrispettivo mensile del pacchetto remunera unicamente l’attività di gestione, strategia, creatività e reportistica. Il budget media da corrispondere a Meta o TikTok resta integralmente a carico del cliente.',
      },
      {
        heading: '3. Rinnovo e disdetta',
        body: 'L’abbonamento è mensile senza vincoli plurimensili. Il cliente può richiedere la disdetta o il cambio piano entro 5 giorni lavorativi dalla data di rinnovo successivo tramite email o WhatsApp.',
      },
      {
        heading: '4. Ambiente di pagamento',
        body: 'Il checkout presente su questa pagina utilizza un’integrazione simulata predisposta per Stripe in modalità dimostrativa: nessun addebito reale viene effettuato sulla carta o sul wallet digitale.',
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    updatedAt: 'Dicembre 2026',
    sections: [
      {
        heading: '1. Titolare del trattamento',
        body: 'Titolare del trattamento dei dati è QuotaAds S.r.l., Via Tortona 37, 20144 Milano (MI), P.IVA IT 12847590964, contattabile all’indirizzo ciao@quotaads.it.',
      },
      {
        heading: '2. Dati raccolti',
        body: 'Raccogliamo unicamente i dati forniti volontariamente nel modulo d’ordine: nome o ragione sociale, email, telefono/WhatsApp, link ai profili social o sito web e descrizione dell’attività.',
      },
      {
        heading: '3. Finalità e conservazione',
        body: 'I dati sono utilizzati per l’attivazione del pacchetto richiesto, l’assistenza tecnica e gli adempimenti fiscali connessi alla fatturazione. In questa demo dimostrativa la ricevuta viene salvata solo in locale sul browser.',
      },
      {
        heading: '4. Diritti dell’interessato',
        body: 'In conformità al GDPR (Reg. UE 2016/679), puoi richiedere in qualsiasi momento accesso, rettifica o cancellazione dei tuoi dati scrivendo a ciao@quotaads.it.',
      },
    ],
  },
  cookie: {
    id: 'cookie',
    title: 'Cookie Policy',
    updatedAt: 'Dicembre 2026',
    sections: [
      {
        heading: '1. Cookie tecnici necessari',
        body: 'Utilizziamo esclusivamente strumenti di archiviazione tecnica necessari al funzionamento della pagina e alla conservazione locale della ricevuta d’ordine nel browser.',
      },
      {
        heading: '2. Cookie di profilazione',
        body: 'Non attiviamo cookie di profilazione pubblicitaria di terze parti su questa pagina di checkout, garantendo un’esperienza pulita, rapida e senza tracciamenti superflui.',
      },
    ],
  },
};
