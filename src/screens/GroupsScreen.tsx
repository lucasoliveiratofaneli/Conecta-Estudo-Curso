import React, { useState } from 'react';
import { StudyGroup, SubjectKey } from '../types';
import { Avatar } from '../components/Avatar';

interface GroupsScreenProps {
  groups: StudyGroup[];
  selectedSubject: SubjectKey | 'all';
  onChangeSubject: (subject: SubjectKey | 'all') => void;
  onOpenGroup: (groupId: string) => void;
  onCreateGroup: () => void;
}

const FILTER_SUBJECTS: { key: SubjectKey | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'Todos', icon: 'apps' },
  { key: 'Matemática', label: 'Matemática', icon: 'calculate' },
  { key: 'Biologia', label: 'Biologia', icon: 'eco' },
  { key: 'História', label: 'História', icon: 'menu_book' },
  { key: 'Português', label: 'Português', icon: 'stylus_note' },
  { key: 'Física', label: 'Física', icon: 'bolt' },
  { key: 'Química', label: 'Química', icon: 'science' },
];

export const GroupsScreen: React.FC<GroupsScreenProps> = ({
  groups,
  selectedSubject,
  onChangeSubject,
  onOpenGroup,
  onCreateGroup,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'members' | 'name'>('default');

  const query = searchQuery.trim().toLowerCase();

  const filtered = groups
    .filter((g) => {
      const matchesSubject = selectedSubject === 'all' || g.subject === selectedSubject;
      const matchesQuery =
        !query ||
        g.name.toLowerCase().includes(query) ||
        g.subject.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query) ||
        g.tags.some((t) => t.toLowerCase().includes(query));
      return matchesSubject && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === 'members') return b.memberCount - a.memberCount;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

  const cycleSort = () => {
    setSortBy((prev) => (prev === 'default' ? 'members' : prev === 'members' ? 'name' : 'default'));
  };

  const getSubjectIcon = (subject: SubjectKey) => {
    return FILTER_SUBJECTS.find((f) => f.key === subject)?.icon ?? 'groups';
  };

  return (
    <div className="flex flex-col space-y-5 pb-12">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1.5 self-start text-secondary text-xs font-semibold">
            <span className="material-symbols-outlined material-symbols-filled text-[16px]">
              diversity_3
            </span>
            <span>Comunidade Ativa</span>
          </div>
          <h2 className="font-display font-bold text-[26px] lg:text-3xl text-primary tracking-tight leading-tight">
            Grupos de estudo
          </h2>
          <p className="text-sm text-on-surface-variant">
            Encontre estudantes que querem aprender junto com você.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateGroup}
          className="w-full sm:w-auto h-11 px-5 rounded-xl bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">group_add</span>
          <span>+ Criar grupo</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col gap-1.5">
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-4 text-outline text-[22px] pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar grupos..."
            className="w-full h-12 pl-12 pr-10 rounded-xl bg-surface-container-low text-on-surface text-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-sm transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-3 w-7 h-7 flex items-center justify-center rounded-full bg-surface-container-highest text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>
        <p className="text-xs text-on-surface-variant px-1 flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px] text-secondary">info</span>
          <span>Busque por nome do grupo, matéria ou tema de estudo</span>
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTER_SUBJECTS.map((chip) => {
          const active = selectedSubject === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => onChangeSubject(chip.key)}
              className={`shrink-0 px-4 h-9 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{chip.icon}</span>
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Counter & Sort Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h3 className="font-display font-semibold text-base text-on-surface">
            Grupos disponíveis
          </h3>
          <span className="text-xs font-semibold text-on-primary-fixed-variant tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'grupo encontrado' : 'grupos encontrados'}
          </span>
        </div>

        <button
          type="button"
          onClick={cycleSort}
          className="h-8 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">sort</span>
          <span className="hidden sm:inline">
            {sortBy === 'default'
              ? 'Ordenar'
              : sortBy === 'members'
                ? 'Mais participantes'
                : 'A-Z'}
          </span>
        </button>
      </div>

      {/* Groups Grid / List */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((group) => (
            <article
              key={group.id}
              onClick={() => onOpenGroup(group.id)}
              className="w-full rounded-2xl bg-surface-container-lowest p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-3 border border-outline-variant/20 cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-primary">
                    <span className="material-symbols-outlined text-[16px]">
                      {getSubjectIcon(group.subject)}
                    </span>
                    <span>{group.subject}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-on-surface-variant font-medium">
                    <span className="text-on-tertiary-container font-semibold">
                      {group.isJoined ? 'Inscrito' : 'Inscrições abertas'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <h4 className="font-display font-semibold text-base text-on-surface">
                    {group.name}
                  </h4>
                  <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                    {group.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden">
                      {group.memberAvatars.slice(0, 3).map((av, i) => (
                        <Avatar
                          key={i}
                          src={av}
                          name={`Participante ${i + 1}`}
                          sizeClass="h-6 w-6"
                          className="ring-2 ring-surface-container-lowest"
                        />
                      ))}
                    </div>
                    <span className="font-semibold text-on-surface tabular-nums">
                      {group.memberCount} participantes
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      school
                    </span>
                    <span>{group.level}</span>
                  </div>

                  <div className="flex items-center gap-1 text-secondary font-medium">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    <span>{group.scheduleLabel}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-medium">
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    {group.featureIcon}
                  </span>
                  <span>{group.featureLabel}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenGroup(group.id);
                  }}
                  className="h-10 px-4 rounded-xl bg-secondary text-on-secondary text-xs font-semibold flex items-center gap-1 shadow-sm hover:bg-on-secondary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Ver grupo</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="py-12 flex flex-col items-center justify-center text-center gap-3 bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[32px]">manage_search</span>
          </div>
          <div className="flex flex-col gap-1 max-w-xs">
            <h4 className="font-display font-semibold text-base text-on-surface">
              Nenhum grupo encontrado
            </h4>
            <p className="text-sm text-on-surface-variant">
              Tente pesquisar outro nome ou escolher uma matéria diferente.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onChangeSubject('all');
            }}
            className="mt-2 h-10 px-5 rounded-xl bg-secondary-fixed text-on-secondary-fixed text-sm font-semibold flex items-center gap-2 hover:bg-secondary-fixed-dim transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">restart_alt</span>
            <span>Limpar filtros</span>
          </button>
        </div>
      )}

      {/* Mobile Floating Action Button */}
      <div className="lg:hidden fixed right-5 bottom-20 z-40">
        <button
          type="button"
          onClick={onCreateGroup}
          aria-label="Criar novo grupo de estudo"
          className="h-12 px-4 rounded-full bg-primary-container text-on-primary font-semibold text-sm flex items-center gap-1.5 shadow-xl hover:bg-primary active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span className="hidden sm:inline">Criar grupo</span>
        </button>
      </div>
    </div>
  );
};
