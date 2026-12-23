'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MessageSquare, Shield, Clock } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: {
    sendErr: "Erreur lors de l'envoi",
    unexpected: "Erreur inattendue. Réessayez.",
    sentTitle: "Message envoyé !",
    sentDesc: "Nous vous répondrons sous 24h (jours ouvrés). Un email de confirmation vous a été envoyé.",
    backHome: "← Retour à l'accueil",
    dashboard: "Tableau de bord",
    title: "Contactez-nous",
    sub: "Notre équipe est là pour vous aider.",
    respTime: "Temps de réponse",
    respA: "Réponse sous",
    respB: "en jours ouvrés (lun-ven, 9h-18h CET)",
    direct: "Email direct",
    support: "Support",
    dpo: "DPO / RGPD",
    press: "Presse",
    dataTitle: "Données & RGPD",
    dataDesc: "Pour exercer vos droits (accès, suppression, portabilité), rendez-vous sur",
    gdprLink: "la page RGPD",
    links: "Liens utiles",
    legal: "Mentions légales",
    privacy: "Politique de confidentialité",
    terms: "CGU",
    formTitle: "Envoyer un message",
    name: "Nom complet",
    namePh: "Marie Dupont",
    email: "Adresse email",
    emailPh: "toi@exemple.com",
    subject: "Sujet",
    subjectPh: "Sélectionnez un sujet...",
    message: "Message",
    messagePh: "Décrivez votre demande en détail...",
    consentA: "J'accepte que RegenX traite mes données pour répondre à ma demande, conformément à la",
    consentLink: "politique de confidentialité",
    consentB: "(Obligatoire — RGPD)",
    sending: "Envoi en cours...",
    send: "Envoyer le message",
    errName: "Nom trop court",
    errEmail: "Email invalide",
    errSubject: "Choisissez un sujet",
    errMsgShort: "Message trop court (20 caractères minimum)",
    errMsgLong: "Message trop long",
    errGdpr: "Consentement requis",
    sSupport: "🛠️ Support technique",
    sBilling: "💳 Facturation / abonnement",
    sPrivacy: "🔒 Protection des données (RGPD)",
    sPartner: "🤝 Partenariat / presse",
    sOther: "💬 Autre",
  },
  en: {
    sendErr: "Error while sending",
    unexpected: "Unexpected error. Please try again.",
    sentTitle: "Message sent!",
    sentDesc: "We will reply within 24 hours (business days). A confirmation email has been sent to you.",
    backHome: "← Back to home",
    dashboard: "Dashboard",
    title: "Contact us",
    sub: "Our team is here to help.",
    respTime: "Response time",
    respA: "Reply within",
    respB: "on business days (Mon–Fri, 9am–6pm CET)",
    direct: "Direct email",
    support: "Support",
    dpo: "DPO / GDPR",
    press: "Press",
    dataTitle: "Data & GDPR",
    dataDesc: "To exercise your rights (access, deletion, portability), go to",
    gdprLink: "the GDPR page",
    links: "Useful links",
    legal: "Legal notice",
    privacy: "Privacy policy",
    terms: "Terms of use",
    formTitle: "Send a message",
    name: "Full name",
    namePh: "Jane Smith",
    email: "Email address",
    emailPh: "you@example.com",
    subject: "Subject",
    subjectPh: "Select a subject...",
    message: "Message",
    messagePh: "Describe your request in detail...",
    consentA: "I agree that RegenX may process my data to answer my request, in accordance with the",
    consentLink: "privacy policy",
    consentB: "(Required — GDPR)",
    sending: "Sending...",
    send: "Send message",
    errName: "Name too short",
    errEmail: "Invalid email",
    errSubject: "Choose a subject",
    errMsgShort: "Message too short (20 characters minimum)",
    errMsgLong: "Message too long",
    errGdpr: "Consent required",
    sSupport: "🛠️ Technical support",
    sBilling: "💳 Billing / subscription",
    sPrivacy: "🔒 Data protection (GDPR)",
    sPartner: "🤝 Partnership / press",
    sOther: "💬 Other",
  },
  it: {
    sendErr: "Errore durante l’invio",
    unexpected: "Errore imprevisto. Riprova.",
    sentTitle: "Messaggio inviato!",
    sentDesc: "Ti risponderemo entro 24 ore (giorni lavorativi). Ti è stata inviata un’email di conferma.",
    backHome: "← Torna alla home",
    dashboard: "Dashboard",
    title: "Contattaci",
    sub: "Il nostro team è qui per aiutarti.",
    respTime: "Tempi di risposta",
    respA: "Risposta entro",
    respB: "nei giorni lavorativi (lun-ven, 9-18 CET)",
    direct: "Email diretta",
    support: "Assistenza",
    dpo: "DPO / GDPR",
    press: "Stampa",
    dataTitle: "Dati e GDPR",
    dataDesc: "Per esercitare i tuoi diritti (accesso, cancellazione, portabilità), vai alla",
    gdprLink: "pagina GDPR",
    links: "Link utili",
    legal: "Note legali",
    privacy: "Informativa sulla privacy",
    terms: "Condizioni d’uso",
    formTitle: "Invia un messaggio",
    name: "Nome e cognome",
    namePh: "Maria Rossi",
    email: "Indirizzo email",
    emailPh: "tu@esempio.com",
    subject: "Oggetto",
    subjectPh: "Seleziona un oggetto...",
    message: "Messaggio",
    messagePh: "Descrivi la tua richiesta in dettaglio...",
    consentA: "Accetto che RegenX tratti i miei dati per rispondere alla mia richiesta, in conformità con la nostra",
    consentLink: "informativa sulla privacy",
    consentB: "(Obbligatorio — GDPR)",
    sending: "Invio in corso...",
    send: "Invia il messaggio",
    errName: "Nome troppo corto",
    errEmail: "Email non valida",
    errSubject: "Scegli un oggetto",
    errMsgShort: "Messaggio troppo corto (minimo 20 caratteri)",
    errMsgLong: "Messaggio troppo lungo",
    errGdpr: "Consenso obbligatorio",
    sSupport: "🛠️ Assistenza tecnica",
    sBilling: "💳 Fatturazione / abbonamento",
    sPrivacy: "🔒 Protezione dei dati (GDPR)",
    sPartner: "🤝 Partnership / stampa",
    sOther: "💬 Altro",
  },
};

const contactSchema = z.object({
  name: z.string().min(2, 'Nom trop court'),
  email: z.string().email('Email invalide'),
  subject: z.enum(['support', 'billing', 'privacy', 'partnership', 'other'], {
    errorMap: () => ({ message: 'Choisissez un sujet' }),
  }),
  message: z.string().min(20, 'Message trop court (20 caractères minimum)').max(2000, 'Message trop long'),
  gdpr: z.boolean().refine((v) => v === true, { message: 'Consentement requis' }),
});

type ContactFormData = z.infer<typeof contactSchema>;

const SUBJECT_VALUES = ['support', 'billing', 'privacy', 'partnership', 'other'] as const;

export default function ContactPage() {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const errMap: Record<string, string> = { 'Nom trop court': c.errName, 'Email invalide': c.errEmail, 'Choisissez un sujet': c.errSubject, 'Message trop court (20 caractères minimum)': c.errMsgShort, 'Message trop long': c.errMsgLong, 'Consentement requis': c.errGdpr };
  const tr = (m?: string) => (m ? errMap[m] ?? m : m);
  const SUBJECTS = SUBJECT_VALUES.map((value, i) => ({ value, label: [c.sSupport, c.sBilling, c.sPrivacy, c.sPartner, c.sOther][i] }));
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setServerError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error((lang === 'fr' && json?.error) || c.sendErr);
      }
      setSent(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : c.unexpected);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">✅</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">{c.sentTitle}</h1>
          <p className="text-gray-400 mb-8">
            {c.sentDesc}
          </p>
          <Link href="/" className="text-green-400 hover:underline">
            {c.backHome}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-white flex items-center gap-2">
            <span className="bg-green-500 text-white rounded-lg w-8 h-8 flex items-center justify-center font-black">R</span>
            RegenX
          </Link>
          <Link href="/dashboard" className="text-gray-400 hover:text-white text-sm transition-colors">
            {c.dashboard}
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-3">{c.title}</h1>
          <p className="text-gray-400 text-lg">{c.sub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Info cards */}
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="font-semibold text-white">{c.respTime}</h3>
              </div>
              <p className="text-gray-400 text-sm">
                {c.respA} <strong className="text-white">24h</strong> {c.respB}
              </p>
            </div>

            <div className="bg-gray-900 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="font-semibold text-white">{c.direct}</h3>
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-gray-400">{c.support} : <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a></p>
                <p className="text-gray-400">{c.dpo} : <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a></p>
                <p className="text-gray-400">{c.press} : <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a></p>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="font-semibold text-white">{c.dataTitle}</h3>
              </div>
              <p className="text-gray-400 text-sm">
                {c.dataDesc}{' '}
                <Link href="/gdpr" className="text-green-400 hover:underline">{c.gdprLink}</Link>.
              </p>
            </div>

            <div className="bg-gray-900 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="font-semibold text-white">{c.links}</h3>
              </div>
              <div className="space-y-1 text-sm">
                <Link href="/mentions-legales" className="block text-gray-400 hover:text-green-400 transition-colors">{c.legal}</Link>
                <Link href="/privacy" className="block text-gray-400 hover:text-green-400 transition-colors">{c.privacy}</Link>
                <Link href="/terms" className="block text-gray-400 hover:text-green-400 transition-colors">{c.terms}</Link>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl p-8">
              <h2 className="text-xl font-bold text-white mb-6">{c.formTitle}</h2>

              {serverError && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm">{serverError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">{c.name}</label>
                    <input
                      {...register('name')}
                      type="text"
                      placeholder={c.namePh}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    />
                    {errors.name && <p className="text-red-400 text-xs mt-1">{tr(errors.name.message)}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">{c.email}</label>
                    <input
                      {...register('email')}
                      type="email"
                      placeholder={c.emailPh}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1">{tr(errors.email.message)}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">{c.subject}</label>
                  <select
                    {...register('subject')}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
                  >
                    <option value="">{c.subjectPh}</option>
                    {SUBJECTS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  {errors.subject && <p className="text-red-400 text-xs mt-1">{tr(errors.subject.message)}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">{c.message}</label>
                  <textarea
                    {...register('message')}
                    rows={6}
                    placeholder={c.messagePh}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors resize-none"
                  />
                  {errors.message && <p className="text-red-400 text-xs mt-1">{tr(errors.message.message)}</p>}
                </div>

                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      {...register('gdpr')}
                      type="checkbox"
                      className="mt-1 w-4 h-4 rounded border-gray-600 text-green-500 focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-400">
                      {c.consentA}{' '}
                      <Link href="/privacy" className="text-green-400 hover:underline">{c.consentLink}</Link>.
                      {' '}{c.consentB}
                    </span>
                  </label>
                  {errors.gdpr && <p className="text-red-400 text-xs mt-1">{tr(errors.gdpr.message)}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  {isSubmitting ? c.sending : c.send}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
                  }
