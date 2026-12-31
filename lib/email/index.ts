import nodemailer from 'nodemailer';
import type { Lang } from '@/lib/i18n';

// ─── Texts (fr / en / it) ─────────────────────────────────────────────────────

const COPY = {
  fr: {
    rights: 'RegenX · Hébergé en EU · Conforme RGPD', privacy: 'Confidentialité', terms: 'CGU', contact: 'Contact',
    why: 'Vous recevez cet email car vous avez créé un compte RegenX.', prefs: 'Gérer mes préférences email',
    welcomeTitle: (n: string) => `Bienvenue sur RegenX${n} ! 🎉`,
    welcomeIntro: 'Ton compte est activé. Il est temps de construire le physique dont tu rêves.',
    steps: [['Génère ton programme', 'Notre IA crée un plan sur mesure selon tes objectifs et ton niveau.'], ['Planifie ta nutrition', 'Menus hebdomadaires avec macros calculés pour toi.'], ['Suis ta progression', 'Visualise tes gains semaine après semaine.']],
    start: 'Commencer mon programme →', question: 'Une question ? Réponds à cet email ou écris-nous à',
    welcomeSubject: (n: string) => `Bienvenue sur RegenX${n} ! Ton coach IA t'attend 🚀`,
    subjects: { support: 'Support technique', billing: 'Facturation / abonnement', privacy: 'Protection des données (RGPD)', partnership: 'Partenariat / presse', other: 'Autre' },
    received: (n: string) => `Message reçu, ${n} ✅`, receivedIntro: 'Nous avons bien reçu votre message et vous répondrons sous 24h (jours ouvrés).',
    subject: 'Sujet', yourMessage: 'Votre message', review: "Notre équipe examinera votre demande et vous contactera à l'adresse",
    meanwhile: 'En attendant, consultez notre', member: 'espace membre', orOur: 'ou notre', contactPage: 'page de contact', urgent: 'pour toute urgence.',
    contactSubject: 'Nous avons bien reçu votre message — RegenX',
    resetTitle: 'Réinitialiser ton mot de passe', hello: (n: string) => `Bonjour${n}`,
    resetA: 'Tu as demandé la réinitialisation de ton mot de passe RegenX.', resetB: 'Clique sur le bouton ci-dessous dans les', minutes: '60 minutes', colon: ' :',
    resetButton: 'Réinitialiser mon mot de passe', resetLink: 'Si le bouton ne fonctionne pas, copie ce lien dans ton navigateur :',
    resetIgnoreA: "Si tu n'as pas demandé cette réinitialisation, ignore cet email.", resetIgnoreB: 'Ton mot de passe restera inchangé.',
    resetSubject: 'Réinitialisation de ton mot de passe RegenX',
    basic: 'Basique', subTitle: (p: string) => `Abonnement ${p} activé`, thanks: (n: string) => `Merci${n} ! Ton abonnement`,
    subIntro: 'est maintenant actif. Profite de toutes les fonctionnalités sans limite.',
    rows: ['Plan', 'Montant', 'Prochaine facturation', 'Paiement'], perMonth: ' / mois TTC', secure: 'Stripe · Sécurisé PCI-DSS',
    dashboard: 'Accéder au tableau de bord →', createAccount: 'Créer mon compte →', manage: 'Gérez votre abonnement depuis', settings: 'Paramètres → Abonnement', noFee: 'Annulation sans frais, sans engagement.',
    subSubject: (p: string) => `Ton abonnement RegenX ${p} est actif !`,
    cancelTitle: 'Abonnement annulé', cancelA: 'ton abonnement a bien été annulé.', cancelB: "Tu garderas accès à toutes les fonctionnalités Pro jusqu'au",
    reactivateA: 'Tu peux réactiver ton abonnement à tout moment', reactivateB: 'depuis ton espace compte, sans perdre tes données de progression.', reactivate: 'Réactiver mon abonnement',
    questions: 'Des questions ? Écris-nous à', cancelSubject: 'Ton abonnement RegenX a été annulé',
  },
  en: {
    rights: 'RegenX · Hosted in the EU · GDPR compliant', privacy: 'Privacy', terms: 'Terms', contact: 'Contact',
    why: 'You are receiving this email because you created a RegenX account.', prefs: 'Manage my email preferences',
    welcomeTitle: (n: string) => `Welcome to RegenX${n}! 🎉`,
    welcomeIntro: 'Your account is active. Time to build the physique you dream of.',
    steps: [['Generate your program', 'Our AI builds a custom plan based on your goals and level.'], ['Plan your nutrition', 'Weekly menus with macros calculated for you.'], ['Track your progress', 'See your gains week after week.']],
    start: 'Start my program →', question: 'Any questions? Reply to this email or write to us at',
    welcomeSubject: (n: string) => `Welcome to RegenX${n}! Your AI coach is waiting 🚀`,
    subjects: { support: 'Technical support', billing: 'Billing / subscription', privacy: 'Data protection (GDPR)', partnership: 'Partnership / press', other: 'Other' },
    received: (n: string) => `Message received, ${n} ✅`, receivedIntro: 'We have received your message and will reply within 24 hours (business days).',
    subject: 'Subject', yourMessage: 'Your message', review: 'Our team will review your request and contact you at',
    meanwhile: 'In the meantime, visit our', member: 'member area', orOur: 'or our', contactPage: 'contact page', urgent: 'for anything urgent.',
    contactSubject: 'We have received your message — RegenX',
    resetTitle: 'Reset your password', hello: (n: string) => `Hello${n}`,
    resetA: 'You asked to reset your RegenX password.', resetB: 'Click the button below within', minutes: '60 minutes', colon: ':',
    resetButton: 'Reset my password', resetLink: 'If the button does not work, copy this link into your browser:',
    resetIgnoreA: 'If you did not request this reset, ignore this email.', resetIgnoreB: 'Your password will stay the same.',
    resetSubject: 'Reset your RegenX password',
    basic: 'Basic', subTitle: (p: string) => `${p} subscription activated`, thanks: (n: string) => `Thank you${n}! Your subscription`,
    subIntro: 'is now active. Enjoy all its features.',
    rows: ['Plan', 'Amount', 'Next billing date', 'Payment'], perMonth: ' / month, taxes included', secure: 'Stripe · PCI-DSS secured',
    dashboard: 'Go to dashboard →', createAccount: 'Create my account →', manage: 'Manage your subscription from', settings: 'My account → Subscription', noFee: 'Free cancellation, no commitment.',
    subSubject: (p: string) => `Your RegenX ${p} subscription is active!`,
    cancelTitle: 'Subscription cancelled', cancelA: 'your subscription has been cancelled.', cancelB: 'You will keep access to all your plan’s features until',
    reactivateA: 'You can reactivate your subscription at any time', reactivateB: 'from your account area, without losing your progress data.', reactivate: 'Reactivate my subscription',
    questions: 'Any questions? Write to us at', cancelSubject: 'Your RegenX subscription has been cancelled',
  },
  it: {
    rights: 'RegenX · Ospitato nell’UE · Conforme al GDPR', privacy: 'Privacy', terms: 'Condizioni d’uso', contact: 'Contatti',
    why: 'Ricevi questa email perché hai creato un account RegenX.', prefs: 'Gestisci le mie preferenze email',
    welcomeTitle: (n: string) => `Benvenuto in RegenX${n}! 🎉`,
    welcomeIntro: 'Il tuo account è attivo. È il momento di costruire il fisico che sogni.',
    steps: [['Genera il tuo programma', 'La nostra IA crea un piano su misura in base ai tuoi obiettivi e al tuo livello.'], ['Pianifica la tua nutrizione', 'Menu settimanali con macro calcolati per te.'], ['Segui i tuoi progressi', 'Visualizza i tuoi risultati settimana dopo settimana.']],
    start: 'Inizia il mio programma →', question: 'Hai una domanda? Rispondi a questa email o scrivici a',
    welcomeSubject: (n: string) => `Benvenuto in RegenX${n}! Il tuo coach IA ti aspetta 🚀`,
    subjects: { support: 'Assistenza tecnica', billing: 'Fatturazione / abbonamento', privacy: 'Protezione dei dati (GDPR)', partnership: 'Partnership / stampa', other: 'Altro' },
    received: (n: string) => `Messaggio ricevuto, ${n} ✅`, receivedIntro: 'Abbiamo ricevuto il tuo messaggio e ti risponderemo entro 24 ore (giorni lavorativi).',
    subject: 'Oggetto', yourMessage: 'Il tuo messaggio', review: 'Il nostro team esaminerà la tua richiesta e ti contatterà all’indirizzo',
    meanwhile: 'Nel frattempo, visita la nostra', member: 'area membri', orOur: 'o la nostra', contactPage: 'pagina dei contatti', urgent: 'per qualsiasi urgenza.',
    contactSubject: 'Abbiamo ricevuto il tuo messaggio — RegenX',
    resetTitle: 'Reimposta la tua password', hello: (n: string) => `Ciao${n}`,
    resetA: 'Hai richiesto la reimpostazione della tua password RegenX.', resetB: 'Clicca sul pulsante qui sotto entro', minutes: '60 minuti', colon: ':',
    resetButton: 'Reimposta la mia password', resetLink: 'Se il pulsante non funziona, copia questo link nel tuo browser:',
    resetIgnoreA: 'Se non hai richiesto questa reimpostazione, ignora questa email.', resetIgnoreB: 'La tua password resterà invariata.',
    resetSubject: 'Reimpostazione della tua password RegenX',
    basic: 'Base', subTitle: (p: string) => `Abbonamento ${p} attivato`, thanks: (n: string) => `Grazie${n}! Il tuo abbonamento`,
    subIntro: 'è ora attivo. Approfitta di tutte le sue funzionalità.',
    rows: ['Piano', 'Importo', 'Prossima fatturazione', 'Pagamento'], perMonth: ' / mese, tasse incluse', secure: 'Stripe · Sicurezza PCI-DSS',
    dashboard: 'Vai alla dashboard →', createAccount: 'Crea il mio account →', manage: 'Gestisci il tuo abbonamento da', settings: 'Il mio account → Abbonamento', noFee: 'Disdetta gratuita, senza impegno.',
    subSubject: (p: string) => `Il tuo abbonamento RegenX ${p} è attivo!`,
    cancelTitle: 'Abbonamento annullato', cancelA: 'il tuo abbonamento è stato annullato.', cancelB: 'Manterrai l’accesso a tutte le funzionalità del tuo piano fino al giorno',
    reactivateA: 'Puoi riattivare il tuo abbonamento in qualsiasi momento', reactivateB: 'dalla tua area personale, senza perdere i dati sui tuoi progressi.', reactivate: 'Riattiva il mio abbonamento',
    questions: 'Hai domande? Scrivici a', cancelSubject: 'Il tuo abbonamento RegenX è stato annullato',
  },
};

/** ", Mario" / " Mario", or nothing when the first name is unknown (French keeps its "là" fallback). */
function named(lang: Lang, firstName: string, sep: string): string {
  return !firstName || (firstName === 'là' && lang !== 'fr') ? '' : sep + firstName;
}

// ─── Client ──────────────────────────────────────────────────────────────────

// RegenX has no domain name yet: emails leave from the owner's Gmail account, shown as "RegenX".
const GMAIL_USER = process.env.GMAIL_USER || 'jlshop06190@gmail.com';
const SUPPORT_EMAIL = GMAIL_USER;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://regenx-phi.vercel.app';

/** Sends one email. Throws when Gmail is not configured or refuses the message. */
async function sendMail(mail: { to: string; subject: string; html: string; replyTo?: string }): Promise<void> {
  // Google shows app passwords in groups of four letters: spaces are not part of the password
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!pass) throw new Error('GMAIL_APP_PASSWORD is not configured');
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass } });
  await transport.sendMail({ from: { name: 'RegenX', address: GMAIL_USER }, replyTo: SUPPORT_EMAIL, ...mail });
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SendEmailResult {
  success: boolean;
  error?: string;
}

// ─── Base HTML template ───────────────────────────────────────────────────────

function baseTemplate(content: string, lang: Lang): string {
  const c = COPY[lang];
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RegenX</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;min-height:100vh;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="padding-bottom:32px;text-align:center;">
              <table cellpadding="0" cellspacing="0" style="display:inline-table;">
                <tr>
                  <td style="background:#10b981;border-radius:12px;width:40px;height:40px;text-align:center;vertical-align:middle;">
                    <span style="color:white;font-weight:900;font-size:20px;">R</span>
                  </td>
                  <td style="padding-left:10px;color:white;font-size:22px;font-weight:900;vertical-align:middle;">RegenX</td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Card -->
          <tr>
            <td style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:40px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding-top:32px;text-align:center;color:#475569;font-size:12px;line-height:1.6;">
              <p style="margin:0 0 8px;">© ${new Date().getFullYear()} ${c.rights}</p>
              <p style="margin:0;">
                <a href="${APP_URL}/privacy" style="color:#10b981;text-decoration:none;">${c.privacy}</a>
                &nbsp;·&nbsp;
                <a href="${APP_URL}/terms" style="color:#10b981;text-decoration:none;">${c.terms}</a>
                &nbsp;·&nbsp;
                <a href="${APP_URL}/contact" style="color:#10b981;text-decoration:none;">${c.contact}</a>
              </p>
              <p style="margin:8px 0 0;color:#334155;font-size:11px;">
                ${c.why}
                <a href="${APP_URL}/account" style="color:#64748b;text-decoration:underline;">
                  ${c.prefs}
                </a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Email: Bienvenue ─────────────────────────────────────────────────────────

export async function sendWelcomeEmail(params: {
  to: string;
  firstName: string;
  lang?: Lang;
}): Promise<SendEmailResult> {
  const { to, firstName, lang = 'fr' } = params;
  const c = COPY[lang];

  const html = baseTemplate(`
    <h1 style="color:white;font-size:26px;font-weight:900;margin:0 0 8px;">
      ${c.welcomeTitle(named(lang, firstName, ', '))}
    </h1>
    <p style="color:#94a3b8;font-size:16px;margin:0 0 24px;line-height:1.6;">
      ${c.welcomeIntro}
    </p>

    <table cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:28px;">
      ${[
        ['🏋️', ...c.steps[0]],
        ['🥗', ...c.steps[1]],
        ['📈', ...c.steps[2]],
      ].map(([icon, title, desc]) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:24px;width:44px;vertical-align:top;">${icon}</td>
                <td style="padding-left:12px;vertical-align:top;">
                  <p style="color:white;font-weight:700;font-size:15px;margin:0 0 2px;">${title}</p>
                  <p style="color:#94a3b8;font-size:13px;margin:0;">${desc}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `).join('')}
    </table>

    <table cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:28px;">
      <tr>
        <td align="center">
          <a href="${APP_URL}/dashboard"
            style="display:inline-block;background:#10b981;color:white;font-weight:700;font-size:16px;
            text-decoration:none;padding:14px 36px;border-radius:10px;">
            ${c.start}
          </a>
        </td>
      </tr>
    </table>

    <p style="color:#475569;font-size:13px;margin:0;line-height:1.6;text-align:center;">
      ${c.question}
      <a href="mailto:${SUPPORT_EMAIL}" style="color:#10b981;">${SUPPORT_EMAIL}</a>
    </p>
  `, lang);

  try {
    await sendMail({
      to,
      subject: c.welcomeSubject(named(lang, firstName, ', ')),
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('[Email:Welcome]', error);
    return { success: false, error: String(error) };
  }
}

// ─── Email: Confirmation de contact ───────────────────────────────────────────

export async function sendContactConfirmation(params: {
  to: string;
  name: string;
  subject: string;
  message: string;
  lang?: Lang;
}): Promise<SendEmailResult> {
  const { to, subject, lang = 'fr' } = params;
  // Typed by anyone on the public form: never let it act as HTML in an email sent from this account
  const name = escapeHtml(params.name);
  const message = escapeHtml(params.message);
  const c = COPY[lang];

  // The internal notification stays in French; the client's copy uses their language
  const subjectLabels: Record<string, string> = COPY.fr.subjects;
  const clientLabels: Record<string, string> = c.subjects;

  const html = baseTemplate(`
    <h1 style="color:white;font-size:24px;font-weight:900;margin:0 0 8px;">
      ${c.received(name)}
    </h1>
    <p style="color:#94a3b8;font-size:15px;margin:0 0 24px;line-height:1.6;">
      ${c.receivedIntro}
    </p>

    <table cellpadding="0" cellspacing="0" style="width:100%;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);border-radius:10px;padding:16px;margin-bottom:24px;">
      <tr>
        <td>
          <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;text-transform:uppercase;letter-spacing:0.05em;">${c.subject}</p>
          <p style="color:white;font-weight:600;font-size:14px;margin:0 0 12px;">${clientLabels[subject] ?? subject}</p>
          <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;text-transform:uppercase;letter-spacing:0.05em;">${c.yourMessage}</p>
          <p style="color:#cbd5e1;font-size:14px;margin:0;line-height:1.6;">${message.substring(0, 300)}${message.length > 300 ? '...' : ''}</p>
        </td>
      </tr>
    </table>

    <p style="color:#475569;font-size:13px;margin:0 0 16px;line-height:1.6;">
      ${c.review} <strong style="color:#94a3b8;">${to}</strong>.
    </p>
    <p style="color:#475569;font-size:13px;margin:0;line-height:1.6;">
      ${c.meanwhile}
      <a href="${APP_URL}/dashboard" style="color:#10b981;">${c.member}</a>
      ${c.orOur}
      <a href="${APP_URL}/contact" style="color:#10b981;">${c.contactPage}</a>
      ${c.urgent}
    </p>
  `, lang);

  // Also send internal notification to support team
  try {
    await sendMail({
      to: SUPPORT_EMAIL,
      replyTo: to,
      subject: `[Contact RegenX] ${subjectLabels[subject] ?? subject} - ${params.name}`,
      html: `<p><strong>De:</strong> ${name} (${to})</p>
             <p><strong>Sujet:</strong> ${subjectLabels[subject] ?? subject}</p>
             <p><strong>Message:</strong></p>
             <blockquote>${message}</blockquote>`,
    });

    await sendMail({
      to,
      subject: c.contactSubject,
      html,
    });

    return { success: true };
  } catch (error) {
    console.error('[Email:Contact]', error);
    return { success: false, error: String(error) };
  }
}

// ─── Email: Réinitialisation mot de passe ─────────────────────────────────────

export async function sendPasswordResetEmail(params: {
  to: string;
  firstName: string;
  resetUrl: string;
  lang?: Lang;
}): Promise<SendEmailResult> {
  const { to, firstName, resetUrl, lang = 'fr' } = params;
  const c = COPY[lang];

  const html = baseTemplate(`
    <h1 style="color:white;font-size:24px;font-weight:900;margin:0 0 8px;">
      ${c.resetTitle}
    </h1>
    <p style="color:#94a3b8;font-size:15px;margin:0 0 24px;line-height:1.6;">
      ${c.hello(named(lang, firstName, ' '))},<br/>
      ${c.resetA}
      ${c.resetB} <strong style="color:white;">${c.minutes}</strong>${c.colon}
    </p>

    <table cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:24px;">
      <tr>
        <td align="center">
          <a href="${resetUrl}"
            style="display:inline-block;background:#10b981;color:white;font-weight:700;font-size:16px;
            text-decoration:none;padding:14px 36px;border-radius:10px;">
            ${c.resetButton}
          </a>
        </td>
      </tr>
    </table>

    <p style="color:#475569;font-size:13px;margin:0 0 12px;line-height:1.6;">
      ${c.resetLink}<br/>
      <a href="${resetUrl}" style="color:#10b981;word-break:break-all;">${resetUrl}</a>
    </p>
    <p style="color:#475569;font-size:13px;margin:0;line-height:1.6;">
      ${c.resetIgnoreA}
      ${c.resetIgnoreB}
    </p>
  `, lang);

  try {
    await sendMail({
      to,
      subject: c.resetSubject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('[Email:PasswordReset]', error);
    return { success: false, error: String(error) };
  }
}

// ─── Email: Confirmation d'abonnement ─────────────────────────────────────────

export async function sendSubscriptionEmail(params: {
  to: string;
  firstName: string;
  plan: 'starter' | 'pro';
  nextBillingDate: string;
  amount: string;
  lang?: Lang;
  /** Set when the client paid before having an account. */
  createAccountUrl?: string;
}): Promise<SendEmailResult> {
  const { to, firstName, plan, nextBillingDate, amount, lang = 'fr', createAccountUrl } = params;
  const c = COPY[lang];

  const planLabel = plan === 'starter' ? c.basic : 'Pro';
  const planEmoji = '⚡';

  const html = baseTemplate(`
    <h1 style="color:white;font-size:24px;font-weight:900;margin:0 0 8px;">
      ${c.subTitle(planLabel)} ${planEmoji}
    </h1>
    <p style="color:#94a3b8;font-size:15px;margin:0 0 24px;line-height:1.6;">
      ${c.thanks(named(lang, firstName, ' '))} <strong style="color:white;">${planLabel}</strong>
      ${c.subIntro}
    </p>

    <table cellpadding="0" cellspacing="0" style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:10px;margin-bottom:24px;">
      <tr>
        <td style="padding:20px;">
          ${[
            [c.rows[0], planLabel],
            [c.rows[1], amount + c.perMonth],
            [c.rows[2], nextBillingDate],
            [c.rows[3], c.secure],
          ].map(([label, value]) => `
            <table cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:12px;">
              <tr>
                <td style="color:#64748b;font-size:13px;width:50%;">${label}</td>
                <td style="color:white;font-size:13px;font-weight:600;text-align:right;">${value}</td>
              </tr>
            </table>
          `).join('')}
        </td>
      </tr>
    </table>

    <table cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:24px;">
      <tr>
        <td align="center">
          <a href="${createAccountUrl ?? `${APP_URL}/dashboard`}"
            style="display:inline-block;background:#10b981;color:white;font-weight:700;font-size:16px;
            text-decoration:none;padding:14px 36px;border-radius:10px;">
            ${createAccountUrl ? c.createAccount : c.dashboard}
          </a>
        </td>
      </tr>
    </table>

    <p style="color:#475569;font-size:12px;margin:0;line-height:1.6;text-align:center;">
      ${c.manage}
      <a href="${APP_URL}/account" style="color:#10b981;">${c.settings}</a>.
      ${c.noFee}
    </p>
  `, lang);

  try {
    await sendMail({
      to,
      subject: `${planEmoji} ${c.subSubject(planLabel)}`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('[Email:Subscription]', error);
    return { success: false, error: String(error) };
  }
}

// ─── Email: Annulation d'abonnement ───────────────────────────────────────────

export async function sendCancellationEmail(params: {
  to: string;
  firstName: string;
  endDate: string;
  lang?: Lang;
}): Promise<SendEmailResult> {
  const { to, firstName, endDate, lang = 'fr' } = params;
  const c = COPY[lang];

  const html = baseTemplate(`
    <h1 style="color:white;font-size:24px;font-weight:900;margin:0 0 8px;">
      ${c.cancelTitle}
    </h1>
    <p style="color:#94a3b8;font-size:15px;margin:0 0 24px;line-height:1.6;">
      ${c.hello(named(lang, firstName, ' '))}, ${c.cancelA}
      ${c.cancelB}
      <strong style="color:white;">${endDate}</strong>.
    </p>

    <table cellpadding="0" cellspacing="0" style="width:100%;background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.2);border-radius:10px;padding:16px;margin-bottom:24px;">
      <tr>
        <td>
          <p style="color:#fbbf24;font-size:14px;margin:0;line-height:1.6;">
            💡 <strong>${c.reactivateA}</strong>
            ${c.reactivateB}
          </p>
        </td>
      </tr>
    </table>

    <table cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:24px;">
      <tr>
        <td align="center">
          <a href="${APP_URL}/account"
            style="display:inline-block;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);
            color:white;font-weight:600;font-size:15px;text-decoration:none;padding:12px 28px;border-radius:10px;">
            ${c.reactivate}
          </a>
        </td>
      </tr>
    </table>

    <p style="color:#475569;font-size:13px;margin:0;line-height:1.6;text-align:center;">
      ${c.questions}
      <a href="mailto:${SUPPORT_EMAIL}" style="color:#10b981;">${SUPPORT_EMAIL}</a>
    </p>
  `, lang);

  try {
    await sendMail({
      to,
      subject: c.cancelSubject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('[Email:Cancellation]', error);
    return { success: false, error: String(error) };
  }
}
