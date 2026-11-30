import React, { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { StudyGroup, UserProfile } from '../types';

interface ProfileScreenProps {
  user: UserProfile;
  groups: StudyGroup[];
  sharedMaterialsCount: number;
  upcomingAppointmentsCount: number;
  onEditProfile: () => void;
  onOpenGroup: (groupId: string) => void;
  onSeeAllGroups: () => void;
  onOpenSettings: () => void;
  onAddFavoriteSubject: (subject: string) => void;
  onRemoveFavoriteSubject: (subject: string) => void;
  onLogout: () => void;
}

const EXTRA_SUBJECTS = [
  'Matemática',
  'Biologia',
  'História',
  'Português',
  'Física',
  'Química',
  'Geografia',
  'Filosofia',
  'Sociologia',
  'Inglês',
  'Redação',
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  groups,
  sharedMaterialsCount,
  upcomingAppointmentsCount,
  onEditProfile,
  onOpenGroup,
  onSeeAllGroups,
  onOpenSettings,
  onAddFavoriteSubject,
  onRemoveFavoriteSubject,
  onLogout,
}) => {
  const [copiedProfile, setCopiedProfile] = useState(false);
  const [subjectPickerOpen, setSubjectPickerOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const joinedGroups = groups.filter((g) => g.isJoined);

  const handleShareProfile = () => {
    const url = `https://conecta.estudo/u/${user.name.toLowerCase().replace(/\s+/g, '-')}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedProfile(true);
    setTimeout(() => setCopiedProfile(false), 2200);
  };

  const availableSubjects = EXTRA_SUBJECTS.filter((s) => !user.favoriteSubjects.includes(s));

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Profile Hero */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-center sm:text-left">
          <div className="relative mx-auto sm:mx-0">
            <Avatar
              src={user.avatar}
              name={user.name}
              sizeClass="w-20 h-20"
              className="ring-4 ring-primary-fixed"
            />
            <span
              title="Perfil verificado"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center ring-2 ring-surface-container-lowest"
            >
              <span className="material-symbols-outlined material-symbols-filled text-[16px]">
                verified
              </span>
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl text-on-surface">{user.name}</h2>
            <p className="text-sm font-medium text-secondary">Estudante — {user.level}</p>
            <p className="text-xs text-on-surface-variant">{user.email}</p>
            {user.bio && (
              <p className="text-xs text-on-surface-variant pt-1 max-w-md">{user.bio}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onEditProfile}
            className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            <span>Editar perfil</span>
          </button>

          <button
            type="button"
            onClick={handleShareProfile}
            aria-label="Compartilhar perfil"
            className="h-10 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs font-semibold hover:bg-surface-container transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">share</span>
            <span>{copiedProfile ? 'Link copiado!' : 'Compartilhar'}</span>
          </button>
        </div>
      </section>

      {/* Bento Activity Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-on-surface">Minha atividade</h3>
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2.5 py-1 rounded-lg tabular-nums">
            {user.academicPoints} pontos acadêmicos
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-xs space-y-1.5">
            <div className="w-9 h-9 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">groups</span>
            </div>
            <p className="font-display font-bold text-2xl text-on-surface tabular-nums">
              {joinedGroups.length}
            </p>
            <p className="text-xs text-on-surface-variant">Grupos ativos</p>
          </div>

          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-xs space-y-1.5">
            <div className="w-9 h-9 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">menu_book</span>
            </div>
            <p className="font-display font-bold text-2xl text-on-surface tabular-nums">
              {sharedMaterialsCount}
            </p>
            <p className="text-xs text-on-surface-variant">Materiais partilhados</p>
          </div>

          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-xs space-y-1.5">
            <div className="w-9 h-9 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">event</span>
            </div>
            <p className="font-display font-bold text-2xl text-on-surface tabular-nums">
              {upcomingAppointmentsCount}
            </p>
            <p className="text-xs text-on-surface-variant">Próximos encontros</p>
          </div>

          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-xs space-y-1.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">local_fire_department</span>
            </div>
            <p className="font-display font-bold text-2xl text-on-surface">Ativo</p>
            <p className="text-xs text-on-surface-variant">Nível de presença</p>
          </div>
        </div>
      </section>

      {/* Two Column Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* My Groups Preview */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-on-surface">Meus grupos</h3>
            <button
              type="button"
              onClick={onSeeAllGroups}
              className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
            >
              Ver todos
            </button>
          </div>

          {joinedGroups.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-on-surface-variant">
                Você ainda não participa de nenhum grupo.
              </p>
              <button
                type="button"
                onClick={onSeeAllGroups}
                className="h-9 px-4 rounded-xl bg-primary-container text-on-primary text-xs font-semibold cursor-pointer"
              >
                Explorar grupos
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {joinedGroups.slice(0, 3).map((grp) => (
                <div
                  key={grp.id}
                  onClick={() => onOpenGroup(grp.id)}
                  className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 hover:border-primary/35 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-secondary">{grp.subject}</span>
                      {grp.isCreator && (
                        <span className="px-2 py-0.5 rounded-md bg-primary-fixed text-on-primary-fixed text-[10px] font-bold">
                          Criador
                        </span>
                      )}
                    </div>
                    <h4 className="font-display font-bold text-sm text-on-surface truncate mt-0.5">
                      {grp.name}
                    </h4>
                    <p className="text-xs text-on-surface-variant tabular-nums mt-0.5">
                      {grp.memberCount} membros • {grp.scheduleLabel}
                    </p>
                  </div>

                  <span className="h-9 px-3 rounded-xl bg-surface-container-low text-primary-container dark:text-primary text-xs font-semibold flex items-center shrink-0 whitespace-nowrap">
                    Acessar sala
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Favorite Subjects + Account Settings */}
        <section className="lg:col-span-5 space-y-5">
          {/* Favorite Subjects */}
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base text-on-surface">
                Matérias favoritas
              </h3>
              <button
                type="button"
                onClick={() => setSubjectPickerOpen((prev) => !prev)}
                className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {subjectPickerOpen ? 'close' : 'add'}
                </span>
                <span>{subjectPickerOpen ? 'Fechar' : '+ Adicionar matéria'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {user.favoriteSubjects.map((subj) => (
                <span
                  key={subj}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-fixed/60 text-on-primary-fixed text-xs font-semibold"
                >
                  <span>{subj}</span>
                  <button
                    type="button"
                    aria-label={`Remover ${subj}`}
                    onClick={() => onRemoveFavoriteSubject(subj)}
                    className="hover:text-rose-600 cursor-pointer flex items-center"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </span>
              ))}
            </div>

            {subjectPickerOpen && (
              <div className="pt-2 border-t border-outline-variant/20 space-y-2">
                <p className="text-[11px] font-semibold text-on-surface-variant">
                  Selecione para adicionar:
                </p>
                {availableSubjects.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">
                    Todas as matérias disponíveis já foram adicionadas.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {availableSubjects.map((subj) => (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => onAddFavoriteSubject(subj)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-medium text-on-surface cursor-pointer"
                      >
                        + {subj}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Account Settings Links */}
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 border-b border-outline-variant/20">
              <h3 className="font-display font-bold text-base text-on-surface">
                Configurações da conta
              </h3>
            </div>

            <div className="divide-y divide-outline-variant/20">
              {[
                { icon: 'notifications', label: 'Notificações e lembretes' },
                { icon: 'lock', label: 'Privacidade e visibilidade' },
                { icon: 'palette', label: 'Aparência do aplicativo' },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={onOpenSettings}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                      {item.icon}
                    </span>
                    <span className="text-sm font-medium text-on-surface">{item.label}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    chevron_right
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                className="w-full px-5 py-3.5 flex items-center gap-3 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-left cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
                <span className="text-sm font-semibold">Sair da conta</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">logout</span>
              </div>
              <div>
                <h4 className="font-display font-bold text-base text-on-surface">
                  Sair da sua conta?
                </h4>
                <p className="text-xs text-on-surface-variant mt-1">
                  Seus grupos, materiais salvos e compromissos continuarão guardados para o próximo
                  acesso.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="h-10 px-4 rounded-xl bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutConfirmOpen(false);
                  onLogout();
                }}
                className="h-10 px-4 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Sair agora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
