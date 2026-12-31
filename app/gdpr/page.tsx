'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Download, Trash2, AlertTriangle } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: {
    file: "regenx-mes-donnees.json",
    confirm: "Êtes-vous sûr de vouloir supprimer définitivement votre compte ? Votre abonnement s’arrête tout de suite et cette action est irréversible.",
    failed: "La suppression n’a pas abouti. Votre compte existe toujours : réessayez dans un instant ou écrivez-nous.",
    title: "Mes droits RGPD",
    sub: "Gérez vos données personnelles",
    export: "Exporter mes données",
    done: "Téléchargé !",
    dl: "Télécharger",
    delete: "Supprimer mon compte",
    deleting: "Suppression...",
  },
  en: {
    file: "regenx-my-data.json",
    confirm: "Are you sure you want to permanently delete your account? Your subscription stops at once and this action cannot be undone.",
    failed: "The deletion did not go through. Your account still exists: please try again in a moment or write to us.",
    title: "My GDPR rights",
    sub: "Manage your personal data",
    export: "Export my data",
    done: "Downloaded!",
    dl: "Download",
    delete: "Delete my account",
    deleting: "Deleting...",
  },
  it: {
    file: "regenx-i-miei-dati.json",
    confirm: "Vuoi davvero eliminare definitivamente il tuo account? Il tuo abbonamento si interrompe subito e questa azione è irreversibile.",
    failed: "L’eliminazione non è riuscita. Il tuo account esiste ancora: riprova tra un istante o scrivici.",
    title: "I miei diritti GDPR",
    sub: "Gestisci i tuoi dati personali",
    export: "Esporta i miei dati",
    done: "Scaricato!",
    dl: "Scarica",
    delete: "Elimina il mio account",
    deleting: "Eliminazione...",
  },
};

export default function GDPRPage() {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [exported, setExported] = useState(false);

  const handleExport = async () => {
    const res = await fetch('/api/gdpr');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = c.file;
    a.click();
    setExported(true);
  };

  const handleDelete = async () => {
    if (!confirm(c.confirm)) return;
    setDeleting(true);
    setFailed(false);
    const res = await fetch('/api/gdpr', { method: 'DELETE' }).catch(() => null);
    if (res?.ok) { window.location.href = '/'; return; }
    setDeleting(false);
    setFailed(true);
  };

  return (
    <div className="min-h-screen bg-gray-950 py-24 px-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard" className="text-green-400 hover:text-green-300 mb-8 inline-block">
          Dashboard
        </Link>
        <h1 className="text-4xl font-bold mb-4">{c.title}</h1>
        <p className="text-gray-400 mb-10">{c.sub}</p>
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <Download className="w-6 h-6 text-green-400" />
              <h2 className="font-semibold text-lg">{c.export}</h2>
            </div>
            <button onClick={handleExport} className="bg-green-500 text-white px-6 py-2.5 rounded-lg">
              {exported ? c.done : c.dl}
            </button>
          </div>
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <Trash2 className="w-6 h-6 text-red-400" />
              <h2 className="font-semibold text-lg text-red-400">{c.delete}</h2>
            </div>
            <button onClick={handleDelete} disabled={deleting} className="bg-red-500 text-white px-6 py-2.5 rounded-lg">
              {deleting ? c.deleting : c.delete}
            </button>
            {failed && <p role="alert" className="mt-4 text-red-300">{c.failed}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
