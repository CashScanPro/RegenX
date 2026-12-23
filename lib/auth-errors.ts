import type { Lang } from './i18n';

type Key = 'credentials' | 'confirm' | 'exists' | 'weak' | 'same' | 'rate' | 'session' | 'email' | 'send' | 'generic';

const MESSAGES: Record<Lang, Record<Key, string>> = {
  fr: {
    credentials: 'Email ou mot de passe incorrect.',
    confirm: 'Confirmez d’abord votre adresse email grâce au lien reçu.',
    exists: 'Un compte existe déjà avec cette adresse email.',
    weak: 'Mot de passe trop faible. Choisissez-en un plus long ou plus complexe.',
    same: 'Le nouveau mot de passe doit être différent de l’ancien.',
    rate: 'Trop de tentatives. Réessayez dans quelques minutes.',
    session: 'Lien expiré ou session terminée. Demandez un nouveau lien.',
    email: 'Adresse email invalide.',
    send: 'L’email n’a pas pu être envoyé. Réessayez plus tard ou contactez-nous.',
    generic: 'Une erreur est survenue. Réessayez.',
  },
  en: {
    credentials: 'Incorrect email or password.',
    confirm: 'Please confirm your email address first, using the link you received.',
    exists: 'An account already exists with this email address.',
    weak: 'Password too weak. Choose a longer or more complex one.',
    same: 'The new password must be different from the old one.',
    rate: 'Too many attempts. Please try again in a few minutes.',
    session: 'Link expired or session ended. Request a new link.',
    email: 'Invalid email address.',
    send: 'The email could not be sent. Please try again later or contact us.',
    generic: 'Something went wrong. Please try again.',
  },
  it: {
    credentials: 'Email o password errata.',
    confirm: 'Conferma prima il tuo indirizzo email tramite il link ricevuto.',
    exists: 'Esiste già un account con questo indirizzo email.',
    weak: 'Password troppo debole. Scegline una più lunga o più complessa.',
    same: 'La nuova password deve essere diversa da quella precedente.',
    rate: 'Troppi tentativi. Riprova tra qualche minuto.',
    session: 'Link scaduto o sessione terminata. Richiedi un nuovo link.',
    email: 'Indirizzo email non valido.',
    send: 'Non è stato possibile inviare l’email. Riprova più tardi o contattaci.',
    generic: 'Si è verificato un errore. Riprova.',
  },
};

/** Supabase auth errors come in English: show them in the client's language. */
export function authErrorMessage(message: string, lang: Lang): string {
  const m = message.toLowerCase();
  let key: Key = 'generic';
  if (m.includes('error sending')) key = 'send';
  else if (m.includes('invalid login credentials')) key = 'credentials';
  else if (m.includes('not confirmed')) key = 'confirm';
  else if (m.includes('already registered') || m.includes('already exists')) key = 'exists';
  else if (m.includes('should be different')) key = 'same';
  else if (m.includes('rate limit') || m.includes('security purposes') || m.includes('too many')) key = 'rate';
  else if (m.includes('session') || m.includes('expired')) key = 'session';
  else if (m.includes('password')) key = 'weak';
  else if (m.includes('email') && (m.includes('invalid') || m.includes('validate'))) key = 'email';
  return MESSAGES[lang][key];
}
