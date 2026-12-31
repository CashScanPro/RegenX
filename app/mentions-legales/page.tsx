import Link from 'next/link';
import type { Metadata } from 'next';
import { getServerLang } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Mentions Légales | RegenX',
  description: 'Mentions légales de RegenX — éditeur, hébergeur, propriété intellectuelle.',
};

export default async function MentionsLegalesPage() {
  const lang = await getServerLang();
  if (lang === 'en') return <LegalNoticeEn />;
  if (lang === 'it') return <LegalNoticeIt />;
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
        <h1 className="text-3xl font-bold text-white mb-2">Mentions Légales</h1>
        <p className="text-gray-400 text-sm mb-10">Conformément à la loi n° 2004-575 du 21 juin 2004 (LCEN)</p>

        {/* 1. Éditeur */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">1. Éditeur du site</h2>
          <div className="bg-gray-900 rounded-xl p-6 space-y-2 text-gray-300">
            <p><span className="text-gray-400">Nom commercial :</span> <strong className="text-white">RegenX</strong></p>
            <p><span className="text-gray-400">Responsable :</span> M. LAURO Jérôme, entrepreneur individuel (EI)</p>
            <p><span className="text-gray-400">Statut juridique :</span> Auto-entrepreneur (micro-entreprise)</p>
            <p><span className="text-gray-400">Entreprise :</span> JLShop06 — entreprise individuelle LAURO Jérôme</p>
            <p><span className="text-gray-400">Siège social :</span> 10 Avenue du Maréchal Foch, 06190 Roquebrune-Cap-Martin, France</p>
            <p><span className="text-gray-400">SIRET :</span> 848 732 137 00015</p>
            <p><span className="text-gray-400">Directeur de la publication :</span> M. LAURO Jérôme</p>
            <p><span className="text-gray-400">Contact :</span>{' '}
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a>
            </p>
          </div>
        </section>

        {/* 2. Hébergeur */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">2. Hébergeur</h2>
          <div className="bg-gray-900 rounded-xl p-6 space-y-2 text-gray-300">
            <p><span className="text-gray-400">Société :</span> <strong className="text-white">Vercel Inc.</strong></p>
            <p><span className="text-gray-400">Adresse :</span> 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis</p>
            <p><span className="text-gray-400">Site :</span>{' '}
              <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">vercel.com</a>
            </p>
            <p className="text-gray-400 text-sm mt-2">
              Les données utilisateurs sont stockées sur Supabase, dans l'Union européenne.
            </p>
          </div>
        </section>

        {/* 3. Propriété intellectuelle */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">3. Propriété intellectuelle</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              L'ensemble du contenu de ce site (textes, images, interfaces, code source, logo, marque RegenX) est la propriété exclusive de l'éditeur ou de ses ayants droit, et est protégé par les lois françaises et internationales relatives à la propriété intellectuelle.
            </p>
            <p>
              Toute reproduction, représentation, modification, publication ou adaptation, totale ou partielle, est strictement interdite sans l'accord écrit préalable de l'éditeur.
            </p>
          </div>
        </section>

        {/* 4. Données personnelles */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">4. Données personnelles (RGPD)</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              RegenX collecte et traite des données personnelles dans le cadre de la fourniture de ses services de coaching fitness IA. Ces traitements sont réalisés conformément au Règlement Général sur la Protection des Données (RGPD — UE 2016/679).
            </p>
            <p>
              Vous disposez d'un droit d'accès, de rectification, d'effacement, de portabilité et d'opposition à vos données. Pour exercer ces droits :{' '}
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a>
            </p>
            <p>
              Pour plus d'informations, consultez notre{' '}
              <Link href="/privacy" className="text-green-400 hover:underline">Politique de confidentialité</Link>
              {' '}et notre page{' '}
              <Link href="/gdpr" className="text-green-400 hover:underline">Droits RGPD</Link>.
            </p>
          </div>
        </section>

        {/* 5. Cookies */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">5. Cookies</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              Ce site utilise des cookies techniques nécessaires à son fonctionnement (authentification, session) et des cookies analytiques (PostHog) soumis à votre consentement préalable.
            </p>
            <p>
              Vous pouvez accepter ou refuser les cookies analytiques via la bannière de consentement affichée lors de votre première visite. Votre choix est mémorisé pour vos visites ultérieures.
            </p>
            <p>
              Conformément aux recommandations de la CNIL, aucune donnée analytique n'est collectée sans votre accord explicite.
            </p>
          </div>
        </section>

        {/* 6. Limitation de responsabilité */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">6. Limitation de responsabilité</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              Les informations fournies sur ce site le sont à titre indicatif. RegenX s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées, mais ne peut garantir l'exhaustivité ou l'absence d'erreurs.
            </p>
            <p>
              Les programmes d'entraînement générés par l'IA RegenX sont fournis à titre indicatif et ne remplacent pas l'avis d'un professionnel de santé ou d'un coach certifié. Consultez un médecin avant de commencer tout programme d'exercice physique.
            </p>
          </div>
        </section>

        {/* 7. Droit applicable */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">7. Droit applicable</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300">
            <p>
              Les présentes mentions légales sont régies par le droit français. En cas de litige, les tribunaux compétents seront ceux du ressort de Roquebrune-Cap-Martin (Alpes-Maritimes), sauf disposition légale contraire.
            </p>
          </div>
        </section>

        {/* 8. Contact */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">8. Contact</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-2">
            <p>Pour toute question relative aux présentes mentions légales :</p>
            <p>
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline font-medium">jlshop06190@gmail.com</a>
            </p>
            <p>
              Ou via le{' '}
              <Link href="/contact" className="text-green-400 hover:underline">formulaire de contact</Link>.
            </p>
          </div>
        </section>

        <p className="text-gray-500 text-sm text-center mt-12">
          © {new Date().getFullYear()} RegenX — Tous droits réservés
        </p>
      </main>
    </div>
  );
}

function LegalNoticeEn() {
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
        <h1 className="text-3xl font-bold text-white mb-2">Legal Notice</h1>
        <p className="text-gray-400 text-sm mb-10">In accordance with French Law No. 2004-575 of 21 June 2004 (LCEN)</p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">1. Site publisher</h2>
          <div className="bg-gray-900 rounded-xl p-6 space-y-2 text-gray-300">
            <p><span className="text-gray-400">Trade name:</span> <strong className="text-white">RegenX</strong></p>
            <p><span className="text-gray-400">Owner:</span> Mr LAURO Jérôme, sole trader (“entrepreneur individuel”, EI)</p>
            <p><span className="text-gray-400">Legal status:</span> French auto-entrepreneur (micro-enterprise)</p>
            <p><span className="text-gray-400">Business:</span> JLShop06 — sole proprietorship LAURO Jérôme</p>
            <p><span className="text-gray-400">Registered office:</span> 10 Avenue du Maréchal Foch, 06190 Roquebrune-Cap-Martin, France</p>
            <p><span className="text-gray-400">SIRET:</span> 848 732 137 00015</p>
            <p><span className="text-gray-400">Publication director:</span> Mr LAURO Jérôme</p>
            <p><span className="text-gray-400">Contact:</span>{' '}
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a>
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">2. Hosting provider</h2>
          <div className="bg-gray-900 rounded-xl p-6 space-y-2 text-gray-300">
            <p><span className="text-gray-400">Company:</span> <strong className="text-white">Vercel Inc.</strong></p>
            <p><span className="text-gray-400">Address:</span> 440 N Barranca Ave #4133, Covina, CA 91723, United States</p>
            <p><span className="text-gray-400">Website:</span>{' '}
              <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">vercel.com</a>
            </p>
            <p className="text-gray-400 text-sm mt-2">
              User data is stored on Supabase, in the European Union.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">3. Intellectual property</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              All content on this site (texts, images, interfaces, source code, logo, RegenX brand) is the exclusive property of the publisher or its rights holders, and is protected by French and international intellectual property laws.
            </p>
            <p>
              Any reproduction, representation, modification, publication or adaptation, in whole or in part, is strictly prohibited without the publisher&apos;s prior written consent.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">4. Personal data (GDPR)</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              RegenX collects and processes personal data to provide its AI fitness coaching services. This processing is carried out in accordance with the General Data Protection Regulation (GDPR — EU 2016/679).
            </p>
            <p>
              You have the right to access, rectify, erase, port and object to the processing of your data. To exercise these rights:{' '}
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a>
            </p>
            <p>
              For more information, see our{' '}
              <Link href="/privacy" className="text-green-400 hover:underline">Privacy Policy</Link>
              {' '}and our{' '}
              <Link href="/gdpr" className="text-green-400 hover:underline">GDPR Rights</Link> page.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">5. Cookies</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              This site uses technical cookies required for it to work (authentication, session) and analytics cookies (PostHog) that require your prior consent.
            </p>
            <p>
              You can accept or decline analytics cookies through the consent banner shown on your first visit. Your choice is remembered for future visits.
            </p>
            <p>
              In line with the recommendations of the CNIL (French data protection authority), no analytics data is collected without your explicit consent.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">6. Limitation of liability</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              The information on this site is provided for guidance only. RegenX strives to ensure that the information published is accurate and up to date, but cannot guarantee that it is complete or error-free.
            </p>
            <p>
              Training programs generated by the RegenX AI are provided for guidance only and do not replace the advice of a health professional or certified coach. Consult a doctor before starting any physical exercise program.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">7. Governing law</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300">
            <p>
              This legal notice is governed by French law. In the event of a dispute, the competent courts shall be those with jurisdiction over Roquebrune-Cap-Martin (Alpes-Maritimes, France), unless otherwise required by law.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">8. Contact</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-2">
            <p>For any question about this legal notice:</p>
            <p>
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline font-medium">jlshop06190@gmail.com</a>
            </p>
            <p>
              Or via the{' '}
              <Link href="/contact" className="text-green-400 hover:underline">contact form</Link>.
            </p>
          </div>
        </section>

        <p className="text-gray-500 text-sm text-center mt-12">
          © {new Date().getFullYear()} RegenX — All rights reserved
        </p>
      </main>
    </div>
  );
}

function LegalNoticeIt() {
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
        <h1 className="text-3xl font-bold text-white mb-2">Note legali</h1>
        <p className="text-gray-400 text-sm mb-10">In conformità con la legge francese n. 2004-575 del 21 giugno 2004 (LCEN)</p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">1. Editore del sito</h2>
          <div className="bg-gray-900 rounded-xl p-6 space-y-2 text-gray-300">
            <p><span className="text-gray-400">Nome commerciale:</span> <strong className="text-white">RegenX</strong></p>
            <p><span className="text-gray-400">Responsabile:</span> Sig. LAURO Jérôme, imprenditore individuale (“entrepreneur individuel”, EI)</p>
            <p><span className="text-gray-400">Forma giuridica:</span> Auto-entrepreneur di diritto francese (microimpresa)</p>
            <p><span className="text-gray-400">Impresa:</span> JLShop06 — impresa individuale LAURO Jérôme</p>
            <p><span className="text-gray-400">Sede legale:</span> 10 Avenue du Maréchal Foch, 06190 Roquebrune-Cap-Martin, Francia</p>
            <p><span className="text-gray-400">SIRET:</span> 848 732 137 00015</p>
            <p><span className="text-gray-400">Direttore della pubblicazione:</span> Sig. LAURO Jérôme</p>
            <p><span className="text-gray-400">Contatto:</span>{' '}
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a>
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">2. Fornitore di hosting</h2>
          <div className="bg-gray-900 rounded-xl p-6 space-y-2 text-gray-300">
            <p><span className="text-gray-400">Società:</span> <strong className="text-white">Vercel Inc.</strong></p>
            <p><span className="text-gray-400">Indirizzo:</span> 440 N Barranca Ave #4133, Covina, CA 91723, Stati Uniti</p>
            <p><span className="text-gray-400">Sito web:</span>{' '}
              <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">vercel.com</a>
            </p>
            <p className="text-gray-400 text-sm mt-2">
              I dati degli utenti sono archiviati su Supabase, nell’Unione europea.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">3. Proprietà intellettuale</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              Tutti i contenuti di questo sito (testi, immagini, interfacce, codice sorgente, logo, marchio RegenX) sono di proprietà esclusiva dell’editore o dei suoi aventi diritto e sono protetti dalle leggi francesi e internazionali sulla proprietà intellettuale.
            </p>
            <p>
              Qualsiasi riproduzione, rappresentazione, modifica, pubblicazione o adattamento, totale o parziale, è severamente vietato senza il previo consenso scritto dell’editore.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">4. Dati personali (GDPR)</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              RegenX raccoglie e tratta dati personali per fornire i propri servizi di coaching fitness basati sull’IA. Questo trattamento è effettuato in conformità con il Regolamento generale sulla protezione dei dati (GDPR — UE 2016/679).
            </p>
            <p>
              Hai diritto di accesso, rettifica, cancellazione, portabilità e opposizione al trattamento dei tuoi dati. Per esercitare questi diritti:{' '}
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline">jlshop06190@gmail.com</a>
            </p>
            <p>
              Per maggiori informazioni, consulta la nostra{' '}
              <Link href="/privacy" className="text-green-400 hover:underline">Informativa sulla privacy</Link>
              {' '}e la nostra pagina{' '}
              <Link href="/gdpr" className="text-green-400 hover:underline">Diritti GDPR</Link>.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">5. Cookies</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              Questo sito utilizza cookie tecnici necessari al suo funzionamento (autenticazione, sessione) e cookie analitici (PostHog) soggetti al tuo consenso preventivo.
            </p>
            <p>
              Puoi accettare o rifiutare i cookie analitici tramite il banner di consenso mostrato alla prima visita. La tua scelta viene memorizzata per le visite successive.
            </p>
            <p>
              In linea con le raccomandazioni della CNIL (autorità francese per la protezione dei dati), nessun dato analitico viene raccolto senza il tuo consenso esplicito.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">6. Limitazione di responsabilità</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-3">
            <p>
              Le informazioni presenti su questo sito sono fornite a titolo indicativo. RegenX si impegna a garantire l’esattezza e l’aggiornamento delle informazioni pubblicate, ma non può garantirne la completezza o l’assenza di errori.
            </p>
            <p>
              I programmi di allenamento generati dall’IA di RegenX sono forniti a titolo indicativo e non sostituiscono il parere di un professionista della salute o di un coach certificato. Consulta un medico prima di iniziare qualsiasi programma di esercizio fisico.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">7. Legge applicabile</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300">
            <p>
              Le presenti note legali sono disciplinate dal diritto francese. In caso di controversia, i tribunali competenti saranno quelli della giurisdizione di Roquebrune-Cap-Martin (Alpi Marittime, Francia), salvo diversa disposizione di legge.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-green-400 mb-4">8. Contatti</h2>
          <div className="bg-gray-900 rounded-xl p-6 text-gray-300 space-y-2">
            <p>Per qualsiasi domanda sulle presenti note legali:</p>
            <p>
              <a href="mailto:jlshop06190@gmail.com" className="text-green-400 hover:underline font-medium">jlshop06190@gmail.com</a>
            </p>
            <p>
              Oppure tramite il{' '}
              <Link href="/contact" className="text-green-400 hover:underline">modulo di contatto</Link>.
            </p>
          </div>
        </section>

        <p className="text-gray-500 text-sm text-center mt-12">
          © {new Date().getFullYear()} RegenX — Tutti i diritti riservati
        </p>
      </main>
    </div>
  );
}
