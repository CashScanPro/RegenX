'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: {
    subjectMail: "Demande de rétractation - RegenX",
    hello: "Bonjour,",
    body1: "Conformément à mon droit de rétractation de 14 jours, je souhaite renoncer à mon contrat / abonnement RegenX.",
    lName: "Nom",
    lEmail: "Email du compte",
    lPlan: "Forfait concerné",
    lDate: "Date de souscription",
    lReason: "Motif (facultatif)",
    body2: "Je vous remercie de procéder à l’annulation de mon abonnement et au remboursement éventuel, puis de m’envoyer une confirmation d’annulation.",
    regards: "Cordialement,",
    title: "Droit de rétractation",
    sub: "Renoncer à votre contrat - Article L221-18 du Code de la consommation",
    p1: "Conformément à la loi, vous disposez d’un délai de quatorze (14) jours à compter de la souscription de votre abonnement pour exercer votre droit de rétractation, sans avoir à justifier de motif ni à payer de pénalité.",
    p2: "Pour exercer ce droit, remplissez le formulaire ci-dessous. Votre logiciel de messagerie s’ouvrira avec une demande pré-remplie adressée à notre service. Dès réception de votre demande, nous procédons à l’annulation de votre abonnement et, le cas échéant, au remboursement, puis nous vous adressons une confirmation d annulation.",
    p3: "Vous pouvez également nous écrire directement à l’adresse",
    fName: "Nom et prénom",
    select: "Sélectionner...",
    perMonth: "EUR/mois",
    team: "Équipe",
    submit: "Envoyer ma demande de rétractation",
    note: "En cliquant sur le bouton, votre messagerie s’ouvre avec un e-mail pré-rempli à destination de notre service. Aucune donnée n’est transmise automatiquement.",
  },
  en: {
    subjectMail: "Withdrawal request - RegenX",
    hello: "Hello,",
    body1: "In accordance with my 14-day right of withdrawal, I wish to cancel my RegenX contract / subscription.",
    lName: "Name",
    lEmail: "Account email",
    lPlan: "Plan",
    lDate: "Subscription date",
    lReason: "Reason (optional)",
    body2: "Please cancel my subscription, issue any refund due, and send me a cancellation confirmation.",
    regards: "Kind regards,",
    title: "Right of withdrawal",
    sub: "Cancel your contract - Article L221-18 of the French Consumer Code",
    p1: "By law, you have fourteen (14) days from the date you subscribe to exercise your right of withdrawal, without giving any reason or paying any penalty.",
    p2: "To exercise this right, fill in the form below. Your email software will open with a pre-filled request addressed to our team. As soon as we receive your request, we cancel your subscription and, where applicable, issue a refund, then send you a cancellation confirmation.",
    p3: "You can also write to us directly at",
    fName: "Full name",
    select: "Select...",
    perMonth: "EUR/month",
    team: "Team",
    submit: "Send my withdrawal request",
    note: "When you click the button, your email software opens with a pre-filled email addressed to our team. No data is sent automatically.",
  },
  it: {
    subjectMail: "Richiesta di recesso - RegenX",
    hello: "Buongiorno,",
    body1: "In conformità con il mio diritto di recesso di 14 giorni, desidero recedere dal mio contratto / abbonamento RegenX.",
    lName: "Nome",
    lEmail: "Email dell’account",
    lPlan: "Piano interessato",
    lDate: "Data di sottoscrizione",
    lReason: "Motivo (facoltativo)",
    body2: "Vi prego di annullare il mio abbonamento, di effettuare l’eventuale rimborso dovuto e di inviarmi una conferma dell’annullamento.",
    regards: "Cordiali saluti,",
    title: "Diritto di recesso",
    sub: "Recesso dal contratto - Articolo L221-18 del Codice del consumo francese",
    p1: "Per legge, hai quattordici (14) giorni dalla data di sottoscrizione per esercitare il tuo diritto di recesso, senza dover fornire motivazioni né pagare penali.",
    p2: "Per esercitare questo diritto, compila il modulo qui sotto. Il tuo programma di posta si aprirà con una richiesta precompilata indirizzata al nostro team. Appena ricevuta la richiesta, annulliamo il tuo abbonamento e, se previsto, effettuiamo il rimborso, poi ti inviamo una conferma dell’annullamento.",
    p3: "Puoi anche scriverci direttamente a",
    fName: "Nome e cognome",
    select: "Seleziona...",
    perMonth: "EUR/mese",
    team: "Team",
    submit: "Invia la mia richiesta di recesso",
    note: "Cliccando sul pulsante, il tuo programma di posta si apre con un’email precompilata indirizzata al nostro team. Nessun dato viene inviato automaticamente.",
  },
};

const CONTACT_EMAIL = 'jlshop06190@gmail.com';

export default function RetractationPage() {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [forfait, setForfait] = useState('');
  const [dateSouscription, setDateSouscription] = useState('');
  const [motif, setMotif] = useState('');

  function buildMailto() {
    const sujet = c.subjectMail;
    const corps =
      c.hello + '\n\n' +
      c.body1 + '\n\n' +
      c.lName + ' : ' + nom + '\n' +
      c.lEmail + ' : ' + email + '\n' +
      c.lPlan + ' : ' + forfait + '\n' +
      c.lDate + ' : ' + dateSouscription + '\n' +
      c.lReason + ' : ' + motif + '\n\n' +
      c.body2 + '\n\n' +
      c.regards + '\n' + nom;
    return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    window.location.href = buildMailto();
  }

  const inputClass =
    'w-full rounded-md bg-gray-900 border border-gray-700 px-3 py-2 text-gray-100 focus:outline-none focus:border-green-400';

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 bg-gray-950">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-green-400 font-bold text-xl">RegenX</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-white mb-2">{c.title}</h1>
        <p className="text-gray-400 text-sm mb-10">
          {c.sub}
        </p>

        <section className="mb-10 space-y-4 text-gray-300 leading-relaxed">
          <p>
            {c.p1}
          </p>
          <p>
            {c.p2}
          </p>
          <p>
            {c.p3}{' '}
            <a href={'mailto:' + CONTACT_EMAIL} className="text-green-400 underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
          <div>
            <label className="block text-sm mb-1 text-gray-300">{c.fName}</label>
            <input
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-300">{c.lEmail}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-300">{c.lPlan}</label>
            <select
              value={forfait}
              onChange={(e) => setForfait(e.target.value)}
              className={inputClass}
            >
              <option value="">{c.select}</option>
              <option value="Starter (29 EUR/mois)">Starter (29 {c.perMonth})</option>
              <option value="Pro (99 EUR/mois)">Pro (99 {c.perMonth})</option>
              <option value="Équipe (149 EUR/mois)">{c.team} (149 {c.perMonth})</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-300">{c.lDate}</label>
            <input
              type="date"
              value={dateSouscription}
              onChange={(e) => setDateSouscription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-300">{c.lReason}</label>
            <textarea
              rows={3}
              value={motif}
              onChange={(e) => setMotif(e.target.value)}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-6 py-3 rounded-md transition-colors"
          >
            {c.submit}
          </button>
        </form>

        <p className="text-gray-500 text-xs mt-8">
          {c.note}
        </p>
      </main>
    </div>
  );
}
