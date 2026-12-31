import Link from 'next/link';
import { Zap } from 'lucide-react';
import { getServerLang } from '@/lib/i18n-server';

export const metadata = {
  title: 'Politique de Confidentialité | RegenX',
  description: 'Politique de confidentialité et protection des données personnelles de RegenX, conforme au RGPD.',
};

const LAST_UPDATED = '31 décembre 2026';
const COMPANY = 'RegenX, entreprise individuelle (auto-entrepreneur)';
const DPO_EMAIL = 'jlshop06190@gmail.com';
const LEGAL_EMAIL = 'jlshop06190@gmail.com';

export default async function PrivacyPage() {
  const lang = await getServerLang();
  if (lang === 'en') return <PrivacyEn />;
  if (lang === 'it') return <PrivacyIt />;
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-white/5 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg">RegenX</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-black mb-2">Politique de Confidentialité</h1>
        <p className="text-slate-400 mb-4">Dernière mise à jour : {LAST_UPDATED}</p>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-emerald-300 text-sm mb-12">
          Chez RegenX, la protection de vos données personnelles est une priorité.
          Cette politique est conforme au <strong>Règlement Général sur la Protection des Données (RGPD) — Règlement UE 2016/679</strong>.
        </div>

        <div className="space-y-10 text-slate-300 leading-relaxed">

          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Responsable du traitement</h2>
            <p>
              Le responsable du traitement est <strong>{COMPANY}</strong>, immatriculée en France.
              Pour toute question relative à vos données personnelles, contactez notre Délégué à la Protection des Données (DPO) :{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. Données collectées</h2>
            <p className="mb-3">Nous collectons uniquement les données nécessaires au fonctionnement du service :</p>

            <div className="space-y-4">
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Données de compte</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Nom et prénom</li>
                  <li>Adresse email</li>
                  <li>Mot de passe (hashé, jamais stocké en clair)</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Données de profil fitness</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Âge, poids, taille, sexe biologique (pour le calcul des macros)</li>
                  <li>Objectifs fitness, niveau sportif, restrictions alimentaires</li>
                  <li>Historique des entraînements et suivi de progression</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Données techniques</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Adresse IP (anonymisée après 30 jours)</li>
                  <li>Type de navigateur et système exploitation</li>
                  <li>Pages visitées et durée des sessions (analytics anonymes)</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Données de paiement</h3>
                <p className="text-slate-400 text-sm">
                  Nous ne stockons <strong className="text-white">aucune donnée de carte bancaire</strong>.
                  Les paiements sont traités exclusivement par Stripe (certifié PCI-DSS niveau 1).
                  Seul un identifiant Stripe anonymisé est conservé.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. Bases légales et finalités</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-2 pr-4 text-white font-semibold">Finalité</th>
                    <th className="text-left py-2 pr-4 text-white font-semibold">Base légale</th>
                  </tr>
                </thead>
                <tbody className="text-slate-400">
                  {[
                    ['Fourniture du service RegenX', "Exécution du contrat (Art. 6.1.b)"],
                    ['Personnalisation des programmes IA', "Exécution du contrat (Art. 6.1.b)"],
                    ['Envoi d\'emails transactionnels', "Exécution du contrat (Art. 6.1.b)"],
                    ['Informations de santé (facultatives)', "Consentement explicite (Art. 9.2.a)"],
                    ['Analytics anonymes (PostHog)', "Consentement (Art. 6.1.a)"],
                    ['Newsletter marketing (optionnel)', "Consentement (Art. 6.1.a)"],
                    ['Obligations légales et comptables', "Obligation légale (Art. 6.1.c)"],
                  ].map(([fin, base]) => (
                    <tr key={fin} className="border-b border-white/5">
                      <td className="py-2 pr-4">{fin}</td>
                      <td className="py-2">{base}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Hébergement et transferts de données</h2>
            <p className="mb-3">
              Votre base de données est hébergée <strong className="text-white">dans l'Union européenne</strong>. Prestataires utilisés :
            </p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><strong className="text-white">Supabase EU</strong> — base de données et authentification</li>
              <li><strong className="text-white">Vercel</strong> (société américaine) — hébergement de l'application web</li>
              <li><strong className="text-white">PostHog EU</strong> — analytics anonymes, sans cookies tiers</li>
              <li><strong className="text-white">Stripe</strong> — paiements sécurisés, certifié PCI-DSS</li>
              <li><strong className="text-white">Anthropic</strong> (société américaine) — intelligence artificielle, voir le point 9</li>
              <li><strong className="text-white">Google (Gmail)</strong> (société américaine) — envoi et réception des emails</li>
            </ul>
            <p className="mt-3">
              Certaines données peuvent donc être traitées hors de l'UE/EEE, avec des garanties appropriées (clauses contractuelles types).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Durée de conservation</h2>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>Données de compte actif : conservées pendant toute la durée de l'abonnement + 3 ans</li>
              <li>Données après suppression du compte : effacement sous 30 jours</li>
              <li>Données de facturation : 10 ans (obligation légale comptable)</li>
              <li>Logs techniques : 12 mois maximum</li>
              <li>Données analytics anonymisées : 24 mois</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">6. Vos droits RGPD</h2>
            <p className="mb-3">Conformément au RGPD, vous disposez des droits suivants :</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['Droit d\'accès', 'Obtenir une copie de toutes vos données'],
                ['Droit de rectification', 'Corriger des données inexactes'],
                ['Droit à l\'effacement', 'Supprimer votre compte et données'],
                ['Droit à la portabilité', 'Exporter vos données en JSON/CSV'],
                ['Droit d\'opposition', 'S\'opposer au traitement marketing'],
                ['Droit à la limitation', 'Geler le traitement de vos données'],
              ].map(([droit, desc]) => (
                <div key={droit} className="bg-white/3 border border-white/8 rounded-lg p-3">
                  <div className="font-semibold text-white text-sm">{droit}</div>
                  <div className="text-slate-400 text-xs mt-1">{desc}</div>
                </div>
              ))}
            </div>
            <p className="mt-4">
              Pour exercer vos droits :{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>.
              Réponse sous 30 jours maximum.
            </p>
            <p className="mt-2">
              Vous pouvez également introduire une réclamation auprès de la{' '}
              <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 underline">CNIL</a>
              {' '}(Commission Nationale de l'Informatique et des Libertés).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">7. Cookies et traceurs</h2>
            <p className="mb-3">Nous utilisons uniquement :</p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><strong className="text-white">Cookies de session</strong> — indispensables à l'authentification (durée : session)</li>
              <li><strong className="text-white">Analytics PostHog</strong> — sans cookie tiers, données anonymisées, hébergées en EU</li>
            </ul>
            <p className="mt-3 text-slate-400">
              Nous n'utilisons <strong className="text-white">aucun cookie publicitaire ou de suivi inter-sites</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">8. Sécurité des données</h2>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>Chiffrement TLS 1.3 pour toutes les communications</li>
              <li>Chiffrement AES-256 au repos pour les données sensibles</li>
              <li>Accès aux données restreint au personnel autorisé</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">9. Intelligence artificielle</h2>
            <p>
              RegenX utilise des modèles d'IA (Claude, d'Anthropic) pour générer des programmes personnalisés.
              Vos données de profil fitness (y compris les informations de santé que vous avez choisi de renseigner) sont transmises à l'API Anthropic de manière pseudonymisée, sans nom ni email,
              pour la génération de contenu uniquement. Anthropic est contractuellement lié par des
              obligations de confidentialité et n'utilise pas ces données pour entraîner ses modèles.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">10. Modifications</h2>
            <p>
              Nous pouvons modifier cette politique à tout moment. En cas de modification substantielle,
              vous serez notifié par email 30 jours avant l'entrée en vigueur. La version en vigueur
              est toujours disponible sur cette page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">11. Contact DPO</h2>
            <p>
              Délégué à la Protection des Données :{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>
              <br />
              Questions générales :{' '}
              <a href={`mailto:${LEGAL_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{LEGAL_EMAIL}</a>
            </p>
          </section>

        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-wrap gap-4 text-sm text-slate-500">
          <Link href="/terms" className="hover:text-white transition">CGU</Link>
          <Link href="/contact" className="hover:text-white transition">Contact</Link>
          <Link href="/" className="hover:text-white transition">{"Retour à l'accueil"}</Link>
        </div>
      </div>
    </main>
  );
              }

function PrivacyEn() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-white/5 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg">RegenX</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-black mb-2">Privacy Policy</h1>
        <p className="text-slate-400 mb-4">Last updated: 31 December 2026</p>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-emerald-300 text-sm mb-12">
          At RegenX, protecting your personal data is a priority.
          This policy complies with the <strong>General Data Protection Regulation (GDPR) — Regulation (EU) 2016/679</strong>.
        </div>

        <div className="space-y-10 text-slate-300 leading-relaxed">

          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Data controller</h2>
            <p>
              The data controller is <strong>RegenX, sole proprietorship (French auto-entrepreneur)</strong>, registered in France.
              For any question about your personal data, contact our Data Protection Officer (DPO):{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. Data we collect</h2>
            <p className="mb-3">We only collect the data needed for the service to work:</p>

            <div className="space-y-4">
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Account data</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>First and last name</li>
                  <li>Email address</li>
                  <li>Password (hashed, never stored in plain text)</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Fitness profile data</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Age, weight, height, biological sex (to calculate macros)</li>
                  <li>Fitness goals, fitness level, dietary restrictions</li>
                  <li>Workout history and progress tracking</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Technical data</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>IP address (anonymized after 30 days)</li>
                  <li>Browser type and operating system</li>
                  <li>Pages visited and session length (anonymous analytics)</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Payment data</h3>
                <p className="text-slate-400 text-sm">
                  We store <strong className="text-white">no bank card data</strong>.
                  Payments are processed exclusively by Stripe (PCI-DSS Level 1 certified).
                  Only an anonymized Stripe identifier is kept.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. Legal bases and purposes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-2 pr-4 text-white font-semibold">Purpose</th>
                    <th className="text-left py-2 pr-4 text-white font-semibold">Legal basis</th>
                  </tr>
                </thead>
                <tbody className="text-slate-400">
                  {[
                    ['Providing the RegenX service', 'Performance of a contract (Art. 6.1.b)'],
                    ['Personalizing AI programs', 'Performance of a contract (Art. 6.1.b)'],
                    ['Sending transactional emails', 'Performance of a contract (Art. 6.1.b)'],
                    ['Health information (optional)', 'Explicit consent (Art. 9.2.a)'],
                    ['Anonymous analytics (PostHog)', 'Consent (Art. 6.1.a)'],
                    ['Marketing newsletter (optional)', 'Consent (Art. 6.1.a)'],
                    ['Legal and accounting obligations', 'Legal obligation (Art. 6.1.c)'],
                  ].map(([fin, base]) => (
                    <tr key={fin} className="border-b border-white/5">
                      <td className="py-2 pr-4">{fin}</td>
                      <td className="py-2">{base}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Hosting and data transfers</h2>
            <p className="mb-3">
              Your database is hosted <strong className="text-white">in the European Union</strong>. Providers we use:
            </p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><strong className="text-white">Supabase EU</strong> — database and authentication</li>
              <li><strong className="text-white">Vercel</strong> (US company) — web app hosting</li>
              <li><strong className="text-white">PostHog EU</strong> — anonymous analytics, no third-party cookies</li>
              <li><strong className="text-white">Stripe</strong> — secure payments, PCI-DSS certified</li>
              <li><strong className="text-white">Anthropic</strong> (US company) — artificial intelligence, see section 9</li>
              <li><strong className="text-white">Google (Gmail)</strong> (US company) — sending and receiving emails</li>
            </ul>
            <p className="mt-3">
              Some data may therefore be processed outside the EU/EEA, with appropriate safeguards (standard contractual clauses).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Retention periods</h2>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>Active account data: kept for the whole subscription period + 3 years</li>
              <li>Data after account deletion: erased within 30 days</li>
              <li>Billing data: 10 years (legal accounting obligation)</li>
              <li>Technical logs: 12 months maximum</li>
              <li>Anonymized analytics data: 24 months</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">6. Your GDPR rights</h2>
            <p className="mb-3">Under the GDPR, you have the following rights:</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['Right of access', 'Get a copy of all your data'],
                ['Right to rectification', 'Correct inaccurate data'],
                ['Right to erasure', 'Delete your account and data'],
                ['Right to data portability', 'Export your data as JSON/CSV'],
                ['Right to object', 'Object to marketing processing'],
                ['Right to restriction', 'Freeze the processing of your data'],
              ].map(([droit, desc]) => (
                <div key={droit} className="bg-white/3 border border-white/8 rounded-lg p-3">
                  <div className="font-semibold text-white text-sm">{droit}</div>
                  <div className="text-slate-400 text-xs mt-1">{desc}</div>
                </div>
              ))}
            </div>
            <p className="mt-4">
              To exercise your rights:{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>.
              We reply within 30 days at most.
            </p>
            <p className="mt-2">
              You can also lodge a complaint with the{' '}
              <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 underline">CNIL</a>
              {' '}(the French data protection authority).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">7. Cookies and trackers</h2>
            <p className="mb-3">We only use:</p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><strong className="text-white">Session cookies</strong> — essential for authentication (duration: session)</li>
              <li><strong className="text-white">PostHog analytics</strong> — no third-party cookies, anonymized data, hosted in the EU</li>
            </ul>
            <p className="mt-3 text-slate-400">
              We use <strong className="text-white">no advertising or cross-site tracking cookies</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">8. Data security</h2>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>TLS 1.3 encryption for all communications</li>
              <li>AES-256 encryption at rest for sensitive data</li>
              <li>Data access restricted to authorized personnel</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">9. Artificial intelligence</h2>
            <p>
              RegenX uses AI models (Claude, by Anthropic) to generate personalized programs.
              Your fitness profile data (including any health information you chose to provide) is sent to the Anthropic API in pseudonymized form, without your name or email,
              solely to generate content. Anthropic is contractually bound by confidentiality
              obligations and does not use this data to train its models.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">10. Changes</h2>
            <p>
              We may change this policy at any time. If there is a substantial change,
              you will be notified by email 30 days before it takes effect. The current version
              is always available on this page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">11. DPO contact</h2>
            <p>
              Data Protection Officer:{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>
              <br />
              General questions:{' '}
              <a href={`mailto:${LEGAL_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{LEGAL_EMAIL}</a>
            </p>
          </section>

        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-wrap gap-4 text-sm text-slate-500">
          <Link href="/terms" className="hover:text-white transition">Terms of use</Link>
          <Link href="/contact" className="hover:text-white transition">Contact</Link>
          <Link href="/" className="hover:text-white transition">{"Back to home"}</Link>
        </div>
      </div>
    </main>
  );
}

function PrivacyIt() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-white/5 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg">RegenX</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-black mb-2">Informativa sulla privacy</h1>
        <p className="text-slate-400 mb-4">Ultimo aggiornamento: 31 dicembre 2026</p>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-emerald-300 text-sm mb-12">
          Per RegenX, la protezione dei tuoi dati personali è una priorità.
          La presente informativa è conforme al <strong>Regolamento generale sulla protezione dei dati (GDPR) — Regolamento (UE) 2016/679</strong>.
        </div>

        <div className="space-y-10 text-slate-300 leading-relaxed">

          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Titolare del trattamento</h2>
            <p>
              Il titolare del trattamento è <strong>RegenX, impresa individuale (auto-entrepreneur di diritto francese)</strong>, registrata in Francia.
              Per qualsiasi domanda sui tuoi dati personali, contatta il nostro Responsabile della protezione dei dati (DPO):{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. Dati raccolti</h2>
            <p className="mb-3">Raccogliamo solo i dati necessari al funzionamento del servizio:</p>

            <div className="space-y-4">
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Dati dell’account</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Nome e cognome</li>
                  <li>Indirizzo email</li>
                  <li>Password (cifrata tramite hash, mai conservata in chiaro)</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Dati del profilo fitness</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Età, peso, altezza, sesso biologico (per il calcolo dei macronutrienti)</li>
                  <li>Obiettivi sportivi, livello di forma fisica, restrizioni alimentari</li>
                  <li>Storico degli allenamenti e monitoraggio dei progressi</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Dati tecnici</h3>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-1">
                  <li>Indirizzo IP (anonimizzato dopo 30 giorni)</li>
                  <li>Tipo di browser e sistema operativo</li>
                  <li>Pagine visitate e durata della sessione (statistiche anonime)</li>
                </ul>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Dati di pagamento</h3>
                <p className="text-slate-400 text-sm">
                  Non conserviamo <strong className="text-white">alcun dato della carta di pagamento</strong>.
                  I pagamenti sono gestiti esclusivamente da Stripe (certificato PCI-DSS livello 1).
                  Viene conservato solo un identificativo Stripe anonimizzato.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. Basi giuridiche e finalità</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-2 pr-4 text-white font-semibold">Finalità</th>
                    <th className="text-left py-2 pr-4 text-white font-semibold">Base giuridica</th>
                  </tr>
                </thead>
                <tbody className="text-slate-400">
                  {[
                    ['Fornitura del servizio RegenX', 'Esecuzione del contratto (Art. 6.1.b)'],
                    ['Personalizzazione dei programmi IA', 'Esecuzione del contratto (Art. 6.1.b)'],
                    ['Invio di email transazionali', 'Esecuzione del contratto (Art. 6.1.b)'],
                    ['Informazioni sulla salute (facoltative)', 'Consenso esplicito (Art. 9.2.a)'],
                    ['Statistiche anonime (PostHog)', 'Consenso (Art. 6.1.a)'],
                    ['Newsletter di marketing (facoltativa)', 'Consenso (Art. 6.1.a)'],
                    ['Obblighi legali e contabili', 'Obbligo legale (Art. 6.1.c)'],
                  ].map(([fin, base]) => (
                    <tr key={fin} className="border-b border-white/5">
                      <td className="py-2 pr-4">{fin}</td>
                      <td className="py-2">{base}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Hosting e trasferimento dei dati</h2>
            <p className="mb-3">
              Il tuo database è ospitato <strong className="text-white">nell’Unione europea</strong>. Fornitori utilizzati:
            </p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><strong className="text-white">Supabase EU</strong> — database e autenticazione</li>
              <li><strong className="text-white">Vercel</strong> (società statunitense) — hosting dell’applicazione web</li>
              <li><strong className="text-white">PostHog EU</strong> — statistiche anonime, senza cookie di terze parti</li>
              <li><strong className="text-white">Stripe</strong> — pagamenti sicuri, certificato PCI-DSS</li>
              <li><strong className="text-white">Anthropic</strong> (società statunitense) — intelligenza artificiale, vedi il punto 9</li>
              <li><strong className="text-white">Google (Gmail)</strong> (società statunitense) — invio e ricezione delle email</li>
            </ul>
            <p className="mt-3">
              Alcuni dati possono quindi essere trattati fuori dall’UE/SEE, con garanzie adeguate (clausole contrattuali tipo).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Periodi di conservazione</h2>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>Dati dell’account attivo: conservati per tutta la durata dell’abbonamento + 3 anni</li>
              <li>Dati dopo l’eliminazione dell’account: cancellati entro 30 giorni</li>
              <li>Dati di fatturazione: 10 anni (obbligo contabile di legge)</li>
              <li>Log tecnici: massimo 12 mesi</li>
              <li>Dati statistici anonimizzati: 24 mesi</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">6. I tuoi diritti GDPR</h2>
            <p className="mb-3">In base al GDPR, disponi dei seguenti diritti:</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['Diritto di accesso', 'Ottenere una copia di tutti i tuoi dati'],
                ['Diritto di rettifica', 'Correggere i dati inesatti'],
                ['Diritto alla cancellazione', 'Eliminare il tuo account e i tuoi dati'],
                ['Diritto alla portabilità', 'Esportare i tuoi dati in formato JSON/CSV'],
                ['Diritto di opposizione', 'Opporti ai trattamenti di marketing'],
                ['Diritto di limitazione', 'Limitare il trattamento dei tuoi dati'],
              ].map(([droit, desc]) => (
                <div key={droit} className="bg-white/3 border border-white/8 rounded-lg p-3">
                  <div className="font-semibold text-white text-sm">{droit}</div>
                  <div className="text-slate-400 text-xs mt-1">{desc}</div>
                </div>
              ))}
            </div>
            <p className="mt-4">
              Per esercitare i tuoi diritti:{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>.
              Rispondiamo entro un massimo di 30 giorni.
            </p>
            <p className="mt-2">
              Puoi anche presentare un reclamo alla{' '}
              <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 underline">CNIL</a>
              {' '}(l’autorità francese per la protezione dei dati).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">7. Cookie e tracker</h2>
            <p className="mb-3">Utilizziamo unicamente:</p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><strong className="text-white">Cookie di sessione</strong> — essenziali per l’autenticazione (durata: sessione)</li>
              <li><strong className="text-white">Statistiche PostHog</strong> — senza cookie di terze parti, dati anonimizzati, ospitati nell’UE</li>
            </ul>
            <p className="mt-3 text-slate-400">
              Non utilizziamo <strong className="text-white">alcun cookie pubblicitario o di tracciamento tra siti</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">8. Sicurezza dei dati</h2>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li>Crittografia TLS 1.3 per tutte le comunicazioni</li>
              <li>Crittografia AES-256 a riposo per i dati sensibili</li>
              <li>Accesso ai dati limitato al personale autorizzato</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">9. Intelligenza artificiale</h2>
            <p>
              RegenX utilizza modelli di IA (Claude, di Anthropic) per generare programmi personalizzati.
              I dati del tuo profilo fitness (comprese le eventuali informazioni sanitarie che hai scelto di fornire) vengono trasmessi all’API di Anthropic in forma pseudonimizzata, senza il tuo nome né la tua email,
              unicamente per la generazione dei contenuti. Anthropic è vincolata contrattualmente da obblighi di riservatezza e non utilizza questi dati per addestrare i propri modelli.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">10. Modifiche</h2>
            <p>
              Possiamo modificare la presente informativa in qualsiasi momento. In caso di modifica sostanziale, sarai avvisato via email 30 giorni prima della sua entrata in vigore. La versione vigente è sempre disponibile su questa pagina.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">11. Contatto DPO</h2>
            <p>
              Responsabile della protezione dei dati:{' '}
              <a href={`mailto:${DPO_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{DPO_EMAIL}</a>
              <br />
              Domande generali:{' '}
              <a href={`mailto:${LEGAL_EMAIL}`} className="text-emerald-400 hover:text-emerald-300 underline">{LEGAL_EMAIL}</a>
            </p>
          </section>

        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-wrap gap-4 text-sm text-slate-500">
          <Link href="/terms" className="hover:text-white transition">Condizioni d’uso</Link>
          <Link href="/contact" className="hover:text-white transition">Contatti</Link>
          <Link href="/" className="hover:text-white transition">{"Torna alla home"}</Link>
        </div>
      </div>
    </main>
  );
}
