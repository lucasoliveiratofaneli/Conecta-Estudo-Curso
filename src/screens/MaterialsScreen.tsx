import React, { useMemo, useState } from 'react';
import { MediaThumb } from '../components/Avatar';
import { MaterialCategory, StudyGroup, StudyMaterial, SubjectKey } from '../types';

interface MaterialsScreenProps {
  materials: StudyMaterial[];
  groups: StudyGroup[];
  onOpenMaterial: (materialId: string) => void;
  onToggleBookmark: (materialId: string) => void;
  onShareMaterial: (input: {
    title: string;
    subject: SubjectKey;
    category: MaterialCategory;
    fileType: 'PDF' | 'DOCX' | 'Vídeo' | 'Link';
    groupId: string;
    description: string;
    fileSizeOrDuration: string;
    externalUrl?: string;
  }) => void;
}

const CATEGORIES: ('Todos' | MaterialCategory)[] = [
  'Todos',
  'Resumos',
  'Exercícios',
  'Apostilas',
  'Vídeos',
  'Links',
  'Provas',
];

const SUBJECT_OPTIONS: SubjectKey[] = [
  'Matemática',
  'Biologia',
  'História',
  'Português',
  'Física',
  'Química',
  'Outra',
];

export const MaterialsScreen: React.FC<MaterialsScreenProps> = ({
  materials,
  groups,
  onOpenMaterial,
  onToggleBookmark,
  onShareMaterial,
}) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'Todos' | MaterialCategory>('Todos');
  const [demoEmpty, setDemoEmpty] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formSubject, setFormSubject] = useState<SubjectKey>('Matemática');
  const [formCategory, setFormCategory] = useState<MaterialCategory>('Resumos');
  const [formFileType, setFormFileType] = useState<'PDF' | 'DOCX' | 'Vídeo' | 'Link'>('PDF');
  const [formGroupId, setFormGroupId] = useState<string>(groups[0]?.id ?? '');
  const [formDescription, setFormDescription] = useState('');
  const [formSizeOrDuration, setFormSizeOrDuration] = useState('1.4 MB');
  const [formExternalUrl, setFormExternalUrl] = useState('');
  const [formError, setFormError] = useState('');

  const filteredMaterials = useMemo(() => {
    if (demoEmpty) return [];
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      const matchesCat = activeCategory === 'Todos' || m.category === activeCategory;
      const matchesQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.author.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [materials, search, activeCategory, demoEmpty]);

  const syncedGroup = groups.find((g) => g.isJoined) ?? groups[0];

  const handleOpenShareModal = () => {
    setFormError('');
    setShareModalOpen(true);
  };

  const handleSubmitShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setFormError('Informe o título do material.');
      return;
    }
    if (!formDescription.trim()) {
      setFormError('Adicione uma breve descrição para ajudar outros estudantes.');
      return;
    }

    onShareMaterial({
      title: formTitle.trim(),
      subject: formSubject,
      category: formCategory,
      fileType: formFileType,
      groupId: formGroupId || groups[0]?.id || '',
      description: formDescription.trim(),
      fileSizeOrDuration:
        formFileType === 'Link'
          ? 'Link externo'
          : formSizeOrDuration.trim() || (formFileType === 'Vídeo' ? '18 min' : '1.4 MB'),
      externalUrl: formFileType === 'Link' ? formExternalUrl.trim() || 'https://conecta.estudo/recurso' : undefined,
    });

    setShareModalOpen(false);
    setFormTitle('');
    setFormDescription('');
    setFormExternalUrl('');
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div>
          <h2 className="font-display font-bold text-2xl lg:text-3xl tracking-tight text-on-surface">
            Materiais de estudo
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Encontre conteúdos para complementar seus estudos.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenShareModal}
          className="h-11 px-4 rounded-xl bg-primary-container text-on-primary text-sm font-semibold flex items-center justify-center gap-2 shadow-sm hover:bg-primary transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>Compartilhar</span>
        </button>
      </section>

      {/* Search & Filter Row */}
      <section className="space-y-3">
        <div className="relative flex items-center bg-surface-container-lowest rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.05)] border border-outline-variant/25 focus-within:ring-2 focus-within:ring-primary/25 transition-all">
          <span className="material-symbols-outlined text-on-surface-variant pl-3.5 pr-2 text-[22px]">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (demoEmpty) setDemoEmpty(false);
            }}
            placeholder="Pesquisar materiais..."
            className="w-full h-12 bg-transparent border-none text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none pr-3"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpar busca"
              className="w-10 h-10 mr-1 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          )}
        </div>
        <p className="text-xs text-on-surface-variant px-0.5">
          Busque por nome do material, matéria ou tipo de conteúdo
        </p>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setActiveCategory(category);
                  if (demoEmpty) setDemoEmpty(false);
                }}
                className={`h-9 px-4 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Sync Card */}
      {syncedGroup && (
        <section className="rounded-2xl bg-gradient-to-r from-primary-fixed/70 to-secondary-fixed/60 dark:from-primary-fixed/40 dark:to-secondary-fixed/30 p-4 border border-primary/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-surface-container-lowest text-primary-container flex items-center justify-center shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-[22px]">sync</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-container dark:text-primary">
                Sincronização Ativa
              </p>
              <p className="text-sm font-medium text-on-surface truncate">
                Materiais de &ldquo;{syncedGroup.name}&rdquo; inclusos
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary bg-tertiary-fixed/70 px-3 py-1.5 rounded-lg shrink-0 whitespace-nowrap">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            Atualizado
          </span>
        </section>
      )}

      {/* Section Header */}
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display font-bold text-lg text-on-surface">
          Materiais recentes{' '}
          <span className="text-sm font-medium text-on-surface-variant tabular-nums">
            ({filteredMaterials.length}{' '}
            {filteredMaterials.length === 1 ? 'disponível' : 'disponíveis'})
          </span>
        </h3>

        <button
          type="button"
          onClick={() => setDemoEmpty((prev) => !prev)}
          className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
          <span>{demoEmpty ? 'Restaurar lista' : 'Alternar visão'}</span>
        </button>
      </div>

      {/* Materials Grid or Empty State */}
      {filteredMaterials.length === 0 ? (
        <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-8 text-center shadow-xs max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-surface-container-low text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">folder_open</span>
          </div>
          <h4 className="font-display font-bold text-lg text-on-surface">
            Nenhum material encontrado
          </h4>
          <p className="text-sm text-on-surface-variant mt-1.5 mb-5">
            Tente ajustar os filtros de busca ou compartilhe um novo resumo ou lista com os grupos.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCategory('Todos');
                setDemoEmpty(false);
              }}
              className="h-10 px-4 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Limpar filtros
            </button>
            <button
              type="button"
              onClick={handleOpenShareModal}
              className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors cursor-pointer"
            >
              Compartilhar material
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMaterials.map((item) => {
            const isVideo = item.fileType === 'Vídeo';
            return (
              <article
                key={item.id}
                onClick={() => onOpenMaterial(item.id)}
                className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md hover:border-primary/30 transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative shrink-0">
                    <MediaThumb
                      src={item.thumbnail}
                      alt={item.title}
                      icon={isVideo ? 'play_circle' : 'description'}
                      className="w-20 h-20 rounded-xl"
                    />
                    {isVideo && (
                      <div className="absolute inset-0 rounded-xl bg-slate-900/35 flex items-center justify-center">
                        <span className="material-symbols-outlined material-symbols-filled text-white text-[28px]">
                          play_circle
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-secondary truncate">
                        {item.subject} • {item.badgeLabel}
                      </span>
                      <button
                        type="button"
                        aria-label={item.isBookmarked ? 'Remover dos salvos' : 'Salvar material'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(item.id);
                        }}
                        className={`w-8 h-8 -mr-1.5 -mt-1 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                          item.isBookmarked
                            ? 'text-primary bg-primary-fixed/50'
                            : 'text-on-surface-variant hover:bg-surface-container'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            item.isBookmarked ? 'material-symbols-filled' : ''
                          }`}
                        >
                          bookmark
                        </span>
                      </button>
                    </div>

                    <h4 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors line-clamp-1 mt-0.5">
                      {item.title}
                    </h4>

                    <p className="text-xs text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-on-surface truncate">
                      Por {item.author} • <span className="tabular-nums">{item.date}</span>
                    </p>
                    <p className="text-[11px] font-mono text-on-surface-variant tabular-nums mt-0.5">
                      {item.formatLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenMaterial(item.id);
                    }}
                    className="h-9 px-3.5 rounded-xl bg-surface-container-low text-primary-container dark:text-primary text-xs font-semibold hover:bg-primary-container hover:text-on-primary transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isVideo ? 'play_arrow' : 'open_in_new'}
                    </span>
                    <span>{isVideo ? 'Assistir' : 'Abrir'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Share Material Modal */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-material-title"
        >
          <div className="w-full sm:max-w-lg bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl shadow-2xl border border-outline-variant/30 max-h-[90vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-outline-variant/25 flex items-center justify-between sticky top-0 bg-surface-container-lowest z-10">
              <div>
                <h3
                  id="share-material-title"
                  className="font-display font-bold text-lg text-on-surface"
                >
                  Compartilhar material
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Envie resumos, listas ou videoaulas para a comunidade.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmitShare} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Título do material *
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex.: Mapa Mental — Ligações Químicas"
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Matéria
                  </label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value as SubjectKey)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {SUBJECT_OPTIONS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => {
                      const cat = e.target.value as MaterialCategory;
                      setFormCategory(cat);
                      if (cat === 'Vídeos') setFormFileType('Vídeo');
                      else if (cat === 'Links') setFormFileType('Link');
                      else setFormFileType('PDF');
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {CATEGORIES.filter((c) => c !== 'Todos').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Formato
                  </label>
                  <select
                    value={formFileType}
                    onChange={(e) =>
                      setFormFileType(e.target.value as 'PDF' | 'DOCX' | 'Vídeo' | 'Link')
                    }
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="Vídeo">Vídeo Aula</option>
                    <option value="Link">Link Externo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    {formFileType === 'Link'
                      ? 'URL do recurso'
                      : formFileType === 'Vídeo'
                        ? 'Duração estimada'
                        : 'Tamanho do arquivo'}
                  </label>
                  {formFileType === 'Link' ? (
                    <input
                      type="url"
                      value={formExternalUrl}
                      onChange={(e) => setFormExternalUrl(e.target.value)}
                      placeholder="https://geogebra.org/..."
                      className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  ) : (
                    <input
                      type="text"
                      value={formSizeOrDuration}
                      onChange={(e) => setFormSizeOrDuration(e.target.value)}
                      placeholder={formFileType === 'Vídeo' ? '18 min' : '1.4 MB'}
                      className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Vincular ao grupo
                </label>
                <select
                  value={formGroupId}
                  onChange={(e) => setFormGroupId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {groups.map((grp) => (
                    <option key={grp.id} value={grp.id}>
                      {grp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Sobre este material *
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Explique o conteúdo, páginas ou dicas de uso para os colegas..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShareModalOpen(false)}
                  className="h-11 px-4 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">upload</span>
                  <span>Publicar (+50 pts)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
