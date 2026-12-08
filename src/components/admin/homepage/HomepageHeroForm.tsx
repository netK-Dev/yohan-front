'use client';

import { useState } from 'react';
import type { HeroContent } from '@/lib/types/page-content';
import { COLOR_COMBINATIONS } from '@/lib/colors';

interface HomepageHeroFormProps {
  initialContent: HeroContent;
  onSave: (content: HeroContent) => Promise<boolean>;
  onReset: () => Promise<boolean>;
  saveStatus: 'idle' | 'saving' | 'success' | 'error';
}

export default function HomepageHeroForm({
  initialContent,
  onSave,
  onReset,
  saveStatus,
}: HomepageHeroFormProps) {
  const [form, setForm] = useState<HeroContent>(initialContent);
  const [hasChanges, setHasChanges] = useState(false);

  function updateField<K extends keyof HeroContent>(
    key: K,
    value: HeroContent[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const success = await onSave(form);
    if (success) setHasChanges(false);
  }

  async function handleReset() {
    if (!confirm('Rétablir les valeurs par défaut pour la section Hero ?'))
      return;
    const success = await onReset();
    if (success) setHasChanges(false);
  }

  const isSaving = saveStatus === 'saving';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Badge */}
      <FieldGroup label="Légende du showreel" hint="Texte affiché sous le film">
        <input
          type="text"
          value={form.badge}
          onChange={(e) => updateField('badge', e.target.value)}
          className="admin-input"
          maxLength={50}
          disabled={isSaving}
        />
      </FieldGroup>

      {/* Titres */}
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldGroup label="Titre" hint="Première partie du titre">
          <input
            type="text"
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="admin-input"
            maxLength={50}
            disabled={isSaving}
          />
        </FieldGroup>
        <FieldGroup label="Titre accentué" hint="Partie en rouge/gradient">
          <input
            type="text"
            value={form.titleHighlight}
            onChange={(e) => updateField('titleHighlight', e.target.value)}
            className="admin-input"
            maxLength={50}
            disabled={isSaving}
          />
        </FieldGroup>
      </div>

      {/* Sous-titre */}
      <FieldGroup label="Sous-titre" hint="Ligne de spécialités">
        <input
          type="text"
          value={form.subtitle}
          onChange={(e) => updateField('subtitle', e.target.value)}
          className="admin-input"
          maxLength={200}
          disabled={isSaving}
        />
      </FieldGroup>

      {/* Boutons CTA */}
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldGroup label="Lien vers les projets">
          <input
            type="text"
            value={form.ctaPrimaryText}
            onChange={(e) => updateField('ctaPrimaryText', e.target.value)}
            className="admin-input"
            maxLength={40}
            disabled={isSaving}
          />
        </FieldGroup>
        <FieldGroup label="Lien de contact">
          <input
            type="text"
            value={form.ctaSecondaryText}
            onChange={(e) => updateField('ctaSecondaryText', e.target.value)}
            className="admin-input"
            maxLength={40}
            disabled={isSaving}
          />
        </FieldGroup>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleReset}
          disabled={isSaving}
          className="rounded-md border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/10 disabled:opacity-50"
        >
          Réinitialiser par défaut
        </button>
        <button
          type="submit"
          disabled={isSaving || !hasChanges}
          className={`rounded-md px-6 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${COLOR_COMBINATIONS.primaryButton.background} ${COLOR_COMBINATIONS.primaryButton.text} ${COLOR_COMBINATIONS.primaryButton.hover} ${COLOR_COMBINATIONS.primaryButton.shadow}`}
        >
          {isSaving ? 'Sauvegarde...' : 'Enregistrer la section Hero'}
        </button>
      </div>
    </form>
  );
}

/** Champ avec label et indice */
function FieldGroup({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-white/90">{label}</label>
      {hint && <p className="text-xs text-white/40">{hint}</p>}
      {children}
    </div>
  );
}
