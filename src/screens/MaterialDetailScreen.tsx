import React, { useState } from 'react';
import { Avatar, MediaThumb } from '../components/Avatar';
import { StudyMaterial } from '../types';

interface MaterialDetailScreenProps {
  material: StudyMaterial;
  onOpenGroup: (groupId: string, initialTab?: 'overview' | 'chat') => void;
  onToggleBookmark: (materialId: string) => void;
  onToggleLike: (materialId: string) => void;
  onDownload: (materialId: string) => void;
}

type PreviewTab = 'pdf' | 'video' | 'link';

export const MaterialDetailScreen: React.FC<MaterialDetailScreenProps> = ({
  material,
  onOpenGroup,
  onToggleBookmark,
  onToggleLike,
  onDownload,
}) => {
  const initialTab: PreviewTab =
    material.fileType === 'Vídeo' ? 'video' : material.fileType === 'Link' ? 'link' : 'pdf';
  const [previewTab, setPreviewTab] = useState<PreviewTab>(initialTab);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState('');

  const totalPages = material.pages ?? 6;

  const handleCopyShareLink = () => {
    const url = `https://${material.shareSlug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleDownloadClick = () => {
    onDownload(material.id);
    setDownloadFeedback(`Download de "${material.title}" iniciado!`);
    setTimeout(() => setDownloadFeedback(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {downloadFeedback && (
        <div className="rounded-xl bg-tertiary-container text-on-tertiary-container px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">download_done</span>
            <span>{downloadFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setDownloadFeedback('')}
            className="text-xs underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Header Metadata */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed">
              Documento {material.fileType}
            </span>
            <span className="text-on-surface-variant">
              {material.subject} • {material.level}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleLike(material.id)}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              material.isLiked
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-300'
                : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] ${
                material.isLiked ? 'material-symbols-filled' : ''
              }`}
            >
              favorite
            </span>
            <span>{material.isLiked ? 'Curtido' : 'Curtir'}</span>
          </button>
        </div>

        <h2 className="font-display font-bold text-2xl lg:text-3xl text-on-surface leading-tight">
          {material.title}
        </h2>

        {/* Author + Linked Group */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-surface-container-low flex items-center gap-3">
            <Avatar src={material.authorAvatar} name={material.author} sizeClass="w-10 h-10" />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-sm font-semibold text-on-surface truncate">{material.author}</p>
                <span className="material-symbols-outlined material-symbols-filled text-secondary text-[16px]">
                  verified
                </span>
              </div>
              <p className="text-xs text-on-surface-variant tabular-nums">
                Publicado em {material.date}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenGroup(material.groupId, 'overview')}
            className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Grupo vinculado
              </p>
              <p className="text-sm font-semibold text-primary-container dark:text-primary truncate">
                {material.groupName}
              </p>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">
              chevron_right
            </span>
          </button>
        </div>

        {/* 2-col Specs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-surface-container-low/70 border border-outline-variant/20">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Formato
            </p>
            <p className="text-sm font-semibold text-on-surface mt-0.5 tabular-nums">
              {material.formatLabel}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-surface-container-low/70 border border-outline-variant/20">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Impacto
            </p>
            <p className="text-sm font-semibold text-on-surface mt-0.5 tabular-nums">
              {material.downloads} baixas • {material.completions} feitos
            </p>
          </div>
        </div>

        {/* Description & Tags */}
        <div className="space-y-2.5 pt-1">
          <h3 className="font-display font-semibold text-sm text-on-surface">
            Sobre este material
          </h3>
          <p className="text-sm text-on-surface-variant leading-relaxed">{material.description}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {material.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-surface-container text-xs font-medium text-on-surface-variant"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Preview Switcher */}
      <section
        className={`rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-xs overflow-hidden ${
          isFullscreen ? 'fixed inset-4 z-50 flex flex-col' : ''
        }`}
      >
        <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-surface-container rounded-xl p-1">
            {(
              [
                { id: 'pdf', label: 'PDF', icon: 'description' },
                { id: 'video', label: 'Vídeo', icon: 'play_circle' },
                { id: 'link', label: 'Link', icon: 'link' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPreviewTab(tab.id)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  previewTab === tab.id
                    ? 'bg-surface-container-lowest text-primary-container shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {previewTab === 'pdf' && (
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1 bg-surface-container rounded-lg px-2 py-1">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Página anterior"
                  className="w-6 h-6 rounded flex items-center justify-center disabled:opacity-40 hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                </button>
                <span className="px-1.5 font-medium text-on-surface tabular-nums whitespace-nowrap">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Próxima página"
                  className="w-6 h-6 rounded flex items-center justify-center disabled:opacity-40 hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>

              <div className="flex items-center gap-1 bg-surface-container rounded-lg px-2 py-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(85, z - 10))}
                  aria-label="Diminuir zoom"
                  className="w-6 h-6 rounded flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">remove</span>
                </button>
                <span className="px-1 font-mono text-on-surface tabular-nums">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(130, z + 10))}
                  aria-label="Aumentar zoom"
                  className="w-6 h-6 rounded flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Preview Body */}
        <div className="p-4 sm:p-6 bg-surface-container-low/50 flex-1 overflow-y-auto">
          {previewTab === 'pdf' && (
            <div
              className="mx-auto bg-white text-slate-900 rounded-xl shadow-md border border-slate-200 p-5 sm:p-8 max-w-2xl transition-transform origin-top"
              style={{ fontSize: `${zoom}%` }}
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                    Conecta Estudo • {material.subject}
                  </p>
                  <h4 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    {material.title}
                  </h4>
                </div>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Pág. {currentPage}/{totalPages}
                </span>
              </div>

              {currentPage === 1 ? (
                <div className="space-y-6">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Exercício 01
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      Resolva a equação do 2º grau no conjunto dos números reais e identifique a
                      soma e o produto de suas raízes:
                    </p>
                    <p className="font-mono font-bold text-base text-blue-900 mt-2">
                      2x² − 8x + 6 = 0
                    </p>
                    <p className="text-xs text-slate-600 mt-2">
                      Dica: simplifique todos os coeficientes por 2 antes de aplicar Bhaskara.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Exercício 02 — Análise Gráfica da Parábola
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      Observe a representação cartesiana de f(x) = x² − 4x + 3 e determine as
                      coordenadas do vértice V(xᵥ, yᵥ) e as raízes reais x₁ e x₂:
                    </p>

                    <div className="bg-white rounded-lg border border-slate-200 p-3 flex justify-center">
                      <svg
                        viewBox="0 0 280 170"
                        className="w-full max-w-xs h-40"
                        role="img"
                        aria-label="Gráfico de parábola com vértice V(xv, yv) e raízes x1 e x2"
                      >
                        <line x1="20" y1="115" x2="260" y2="115" stroke="#94a3b8" strokeWidth="1.5" />
                        <line x1="70" y1="15" x2="70" y2="155" stroke="#94a3b8" strokeWidth="1.5" />
                        <path
                          d="M 80 25 Q 140 205 200 25"
                          fill="none"
                          stroke="#1e3a8a"
                          strokeWidth="2.5"
                        />
                        <circle cx="106" cy="115" r="4" fill="#006398" />
                        <text x="95" y="106" fontSize="11" fill="#0f172a" fontWeight="600">
                          x₁
                        </text>
                        <circle cx="174" cy="115" r="4" fill="#006398" />
                        <text x="176" y="106" fontSize="11" fill="#0f172a" fontWeight="600">
                          x₂
                        </text>
                        <circle cx="140" cy="138" r="4.5" fill="#004a31" />
                        <text x="120" y="154" fontSize="11" fill="#004a31" fontWeight="700">
                          V(xᵥ, yᵥ)
                        </text>
                      </svg>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Página {currentPage} — Prática Complementar &amp; Gabarito
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      • Questão {currentPage * 2 - 1}: Determine os valores de k para que x² − 6x +
                      k = 0 possua duas raízes reais e distintas (Δ &gt; 0).
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed mt-2">
                      • Gabarito rápido da página anterior: Ex. 01 → S = &#123;1, 3&#125; (Soma =
                      4, Produto = 3). Ex. 02 → x₁ = 1, x₂ = 3, V(2, −1).
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {previewTab === 'video' && (
            <div className="max-w-2xl mx-auto space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-md">
                <MediaThumb
                  src={material.videoThumbnail || material.thumbnail}
                  alt={material.title}
                  icon="play_circle"
                  className="w-full h-full opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent flex flex-col justify-between p-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950/70 text-white text-xs font-semibold">
                      Videoaula Complementar
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950/70 text-white text-xs font-mono tabular-nums">
                      24:15 min
                    </span>
                  </div>

                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pausar videoaula' : 'Reproduzir videoaula'}
                      className="w-16 h-16 rounded-full bg-white/95 text-primary-container flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                    >
                      <span className="material-symbols-outlined material-symbols-filled text-[36px]">
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-white text-xs">
                    <span className="font-medium">
                      {isPlaying ? 'Reproduzindo explicação passo a passo...' : 'Clique para assistir à resolução comentada'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {isPlaying ? '04:12 / 24:15' : 'HD 1080p'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {previewTab === 'link' && (
            <div className="max-w-xl mx-auto rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]">public</span>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Recurso Interativo Verificado
                  </p>
                  <h4 className="font-display font-bold text-base text-on-surface mt-0.5">
                    Simulador GeoGebra — Gráficos e Raízes
                  </h4>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    Manipule coeficientes a, b e c em tempo real para visualizar o comportamento da
                    parábola e conferir suas resoluções.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30">
                <span className="text-xs font-mono text-on-surface truncate flex-1 px-1">
                  {material.externalUrl || `https://${material.shareSlug}`}
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="h-8 px-3 rounded-lg bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? 'Copiado!' : 'Copiar link'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Discussion Box */}
      <section className="rounded-2xl bg-secondary-fixed/50 dark:bg-secondary-fixed/25 border border-secondary/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-container-lowest text-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">forum</span>
          </div>
          <div>
            <h4 className="font-display font-bold text-sm text-on-surface">
              Dúvidas na questão 2?
            </h4>
            <p className="text-xs text-on-surface-variant">
              Troque resoluções com os colegas no chat do grupo {material.groupName}.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenGroup(material.groupId, 'chat')}
          className="h-10 px-4 rounded-xl bg-secondary text-on-secondary text-xs font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">chat</span>
          <span>Debater</span>
        </button>
      </section>

      {/* Bottom Action Bar */}
      <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-4">
        <button
          type="button"
          onClick={handleDownloadClick}
          className="flex-1 h-12 px-5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">download</span>
          <span>Acessar material completo ({material.fileType})</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark(material.id)}
          className={`h-12 px-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            material.isBookmarked
              ? 'bg-primary-fixed/60 border-primary/30 text-primary-container dark:text-primary'
              : 'bg-surface-container-lowest border-outline-variant/40 text-on-surface hover:bg-surface-container'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              material.isBookmarked ? 'material-symbols-filled' : ''
            }`}
          >
            bookmark
          </span>
          <span>{material.isBookmarked ? 'Salvo na Biblioteca' : 'Salvar material'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyShareLink}
          className="h-12 px-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm font-semibold hover:bg-surface-container transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">share</span>
          <span>{copiedLink ? 'Link copiado!' : 'Compartilhar'}</span>
        </button>
      </section>
    </div>
  );
};
