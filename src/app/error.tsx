'use client';

import Link from 'next/link';
import { COLOR_COMBINATIONS } from '@/lib/colors';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#000002] px-6 text-white">
      <div className="max-w-md space-y-5 text-center">
        <h1 className="text-2xl font-bold">
          Cette page est momentanément indisponible
        </h1>
        <p className="text-white/70">
          Le chargement a échoué. Vous pouvez réessayer ou revenir à l’accueil.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={reset}
            className={`rounded-lg px-5 py-3 font-medium ${COLOR_COMBINATIONS.primaryButton.background} ${COLOR_COMBINATIONS.primaryButton.hover}`}
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="rounded-lg border border-white/20 px-5 py-3"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
