import React, { useState } from 'react';
import { StudyMaterial } from '../types';

interface MaterialSuccessScreenProps {
  material: StudyMaterial;
  onViewMaterial: (materialId: string) => void;
  onBackToMaterials: () => void;
}

export const MaterialSuccessScreen: React.FC<MaterialSuccessScreenProps> = ({
  material,
  onViewMaterial,
  onBackToMaterials,
}) => {
  const [copied, setCopied] = useState(false);

  const fullUrl = `https://${material.shareSlug}`;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="max-w-xl mx-auto py-4 space-y-6">
      {/* Success Hero */}
      <section className="text-center space-y-3">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-tertiary-fixed text-tertiary flex items-center justify-center shadow-sm">
          <span className="material-symbols-outlined material-symbols-filled text-[44px]">
            check_circle
          </span>
        </div>

        <span className="inline-block px-3 py-1 rounded-lg bg-tertiary-fixed/70 text-tertiary text-[11px] font-bold uppercase tracking-widest">
          COMPARTILHADO
        </span>

        <h2 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
          Material compartilhado com sucesso! 🎉
        </h2>
        <p className="text-sm text-on-surface-variant max-w-md mx-auto">
          Seu conteúdo já está disponível para consulta, download e debate com os colegas do grupo.
        </p>
      </section>

      {/* Reward Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border border-amber-200/70 dark:border-amber-800/50 p-4 flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined material-symbols-filled text-[24px]">
            stars
          </span>
        </div>
        <div>
          <p className="font-display font-bold text-sm text-on-surface">
            +50 pontos acadêmicos! 🌟
          </p>
          <p className="text-xs text-on-surface-variant">
            Obrigado por fortalecer a biblioteca colaborativa da turma.
          </p>
        </div>
      </section>

      {/* Summary Card */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-secondary">
              {material.subject} • {material.badgeLabel}
            </p>
            <h3 className="font-display font-bold text-lg text-on-surface mt-0.5">
              {material.title}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-tertiary-fixed/60 text-tertiary text-xs font-semibold shrink-0">
            Disponível para download
          </span>
        </div>

        <div className="divide-y divide-outline-variant/20 text-sm">
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-on-surface-variant">Autor</span>
            <span className="font-semibold text-on-surface">Você ({material.author})</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-on-surface-variant">Formato</span>
            <span className="font-semibold text-on-surface tabular-nums">
              {material.formatLabel}
            </span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-on-surface-variant">Disponibilidade</span>
            <span className="font-semibold text-on-surface text-right">
              Público para todos os estudantes
            </span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-on-surface-variant">Grupo sincronizado</span>
            <span className="font-semibold text-primary-container dark:text-primary text-right">
              {material.groupName}
            </span>
          </div>
        </div>
      </section>

      {/* Copy Link Box */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-on-surface-variant">
          Link direto para enviar no chat ou WhatsApp
        </p>
        <div className="flex items-center gap-2 p-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span className="text-xs font-mono text-on-surface truncate flex-1 px-2">
            {material.shareSlug}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="h-9 px-3.5 rounded-lg bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => onViewMaterial(material.id)}
          className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">visibility</span>
          <span>Ver material</span>
        </button>

        <button
          type="button"
          onClick={onBackToMaterials}
          className="flex-1 h-12 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm font-semibold hover:bg-surface-container transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span>Voltar para materiais</span>
        </button>
      </div>
    </div>
  );
};
