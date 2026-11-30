import React, { useState } from 'react';
import { SUBJECT_CARDS } from '../data/seedData';
import { StudyGroup, SubjectKey, UserProfile } from '../types';
import { Avatar } from '../components/Avatar';

interface HomeScreenProps {
  user: UserProfile;
  groups: StudyGroup[];
  onSelectSubject: (subject: SubjectKey | 'all') => void;
  onOpenGroup: (groupId: string) => void;
  onGoToGroups: () => void;
  onCreateGroup: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  groups,
  onSelectSubject,
  onOpenGroup,
  onGoToGroups,
  onCreateGroup,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const firstName = user.name.split(' ')[0] || 'estudante';
  const joinedGroups = groups.filter((g) => g.isJoined);
  const query = searchQuery.trim().toLowerCase();

  const filteredSubjects = SUBJECT_CARDS.filter(
    (s) =>
      !query ||
      s.subject.toLowerCase().includes(query) ||
      s.description.toLowerCase().includes(query)
  );

  const filteredJoined = joinedGroups.filter(
    (g) =>
      !query ||
      g.name.toLowerCase().includes(query) ||
      g.subject.toLowerCase().includes(query) ||
      g.description.toLowerCase().includes(query)
  );

  const displayedActiveGroups = previewEmpty ? [] : filteredJoined;

  const getGroupIcon = (subject: SubjectKey) => {
    switch (subject) {
      case 'Matemática':
        return 'functions';
      case 'Biologia':
        return 'eco';
      case 'História':
        return 'account_balance';
      case 'Português':
        return 'edit_note';
      case 'Física':
        return 'bolt';
      case 'Química':
        return 'science';
      default:
        return 'groups';
    }
  };

  return (
    <div className="flex flex-col space-y-6 pb-4">
      {/* Greeting */}
      <section className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-xl lg:text-2xl text-on-surface tracking-tight">
              Olá, {firstName}!
            </h2>
            <span className="text-xl select-none" aria-hidden="true">
              👋
            </span>
          </div>
          <p className="text-sm text-on-surface-variant font-medium mt-0.5">
            O que você quer estudar hoje?
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateGroup}
          className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-secondary text-on-secondary text-xs font-semibold shadow-sm hover:opacity-95 transition-all cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">group_add</span>
          <span>Criar grupo</span>
        </button>
      </section>

      {/* Search Bar */}
      <section className="relative w-full">
        <div className="relative flex items-center w-full">
          <div className="absolute left-3.5 text-primary pointer-events-none flex items-center">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Pesquisar matéria ou grupo"
            placeholder="Pesquisar matéria ou grupo..."
            className="w-full h-12 pl-11 pr-10 rounded-xl bg-surface-container-low text-sm text-on-surface placeholder:text-outline outline-none transition-all shadow-sm focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-3 w-7 h-7 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </section>

      {/* Subject Cards Grid */}
      <section className="flex flex-col space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-semibold text-lg text-on-surface">
              Encontre seu grupo de estudos
            </h3>
            <p className="text-xs text-on-surface-variant">
              Explore as principais áreas do conhecimento
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToGroups}
            className="text-xs font-semibold text-secondary hover:underline cursor-pointer whitespace-nowrap"
          >
            Ver todos
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 lg:gap-4">
          {filteredSubjects.map((item) => (
            <article
              key={item.subject}
              className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col justify-between transition-all hover:shadow-md hover:-translate-y-0.5 border border-outline-variant/20"
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${item.bgClass} ${item.textClass}`}
                >
                  <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                </div>
                <h4 className="font-display font-semibold text-base text-on-surface line-clamp-1">
                  {item.subject}
                </h4>
                <p className="text-xs text-on-surface-variant mt-1 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectSubject(item.subject)}
                className="mt-4 w-full h-9 rounded-lg bg-secondary text-on-secondary text-xs font-semibold flex items-center justify-center gap-1 hover:opacity-95 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
              >
                <span>Ver grupo</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Meus Grupos */}
      <section className="flex flex-col space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display font-semibold text-lg text-on-surface">Meus grupos</h3>
            <span className="text-xs font-semibold text-secondary tabular-nums">
              {displayedActiveGroups.length}{' '}
              {displayedActiveGroups.length === 1 ? 'ativo' : 'ativos'}
            </span>
          </div>

          <div className="flex items-center bg-surface-container-low p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setPreviewEmpty(false)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !previewEmpty
                  ? 'bg-surface-container-lowest text-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Inscritos
            </button>
            <button
              type="button"
              onClick={() => setPreviewEmpty(true)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                previewEmpty
                  ? 'bg-surface-container-lowest text-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sem grupos
            </button>
          </div>
        </div>

        {displayedActiveGroups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
            {displayedActiveGroups.map((group) => (
              <article
                key={group.id}
                onClick={() => onOpenGroup(group.id)}
                className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3 transition-all hover:shadow-md border border-outline-variant/20 cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                      group.subject === 'Biologia'
                        ? 'bg-[#e0f8ee] text-[#047857]'
                        : 'bg-surface-container-high text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {getGroupIcon(group.subject)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display font-semibold text-base text-on-surface truncate">
                        {group.name}
                      </h4>
                      {group.isCreator && (
                        <span className="text-[11px] font-semibold text-primary shrink-0">
                          Criador
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1.5 tabular-nums">
                      <span>{group.memberCount} participantes</span>
                      <span aria-hidden="true">·</span>
                      <span>{group.scheduleLabel}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex -space-x-2 overflow-hidden items-center">
                    {group.memberAvatars.slice(0, 3).map((av, idx) => (
                      <Avatar
                        key={idx}
                        src={av}
                        name={`Membro ${idx + 1}`}
                        sizeClass="h-6 w-6"
                        className="ring-2 ring-surface-container-lowest"
                      />
                    ))}
                    {group.memberCount > 3 && (
                      <div className="h-6 w-6 rounded-full bg-surface-container-high text-on-surface-variant text-[10px] flex items-center justify-center font-semibold ring-2 ring-surface-container-lowest tabular-nums">
                        +{group.memberCount - 3}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGroup(group.id);
                    }}
                    className="h-9 px-4 rounded-lg bg-primary-container text-on-primary text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:bg-primary transition-colors cursor-pointer"
                  >
                    <span>Abrir grupo</span>
                    <span className="material-symbols-outlined text-[16px]">login</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm text-center flex flex-col items-center justify-center space-y-4 border border-outline-variant/20">
            <div className="w-16 h-16 rounded-full bg-surface-container-low text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[34px]">diversity_3</span>
            </div>
            <div className="space-y-1 max-w-xs">
              <h4 className="font-display font-semibold text-base text-on-surface">
                Você ainda não participa de nenhum grupo.
              </h4>
              <p className="text-sm text-on-surface-variant">
                Encontre um grupo e comece a estudar com outros estudantes.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToGroups}
              className="h-11 px-6 rounded-xl bg-secondary text-on-secondary text-sm font-semibold flex items-center gap-2 shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">search</span>
              <span>Encontrar grupos</span>
            </button>
          </div>
        )}
      </section>

      {/* Motivational Banner */}
      <section className="bg-gradient-to-r from-primary-container to-primary text-on-primary rounded-2xl p-5 lg:p-6 flex items-center justify-between gap-4 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-secondary-fixed font-bold">
            Foco em dobro
          </span>
          <h4 className="font-display font-semibold text-base lg:text-lg text-on-primary leading-tight">
            Estudar em conjunto eleva seu aprendizado
          </h4>
          <p className="text-xs lg:text-sm text-primary-fixed-dim">
            Crie sua própria rotina e troque ideias diariamente.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCreateGroup}
            className="hidden md:inline-flex h-10 px-4 rounded-xl bg-surface-container-lowest text-primary font-semibold text-xs items-center gap-1.5 shadow-sm hover:bg-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Novo grupo</span>
          </button>
          <span className="material-symbols-outlined text-[42px] text-secondary-fixed opacity-90">
            rocket_launch
          </span>
        </div>
        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
      </section>
    </div>
  );
};
