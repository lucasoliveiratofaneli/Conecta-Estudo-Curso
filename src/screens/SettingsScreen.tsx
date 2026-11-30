import React, { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { ThemeMode, UserProfile, UserSettings } from '../types';

interface SettingsScreenProps {
  user: UserProfile;
  settings: UserSettings;
  onEditProfile: () => void;
  onUpdateSettings: (updated: UserSettings) => void;
  onLogout: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  user,
  settings,
  onEditProfile,
  onUpdateSettings,
  onLogout,
}) => {
  const [modalView, setModalView] = useState<'security' | 'faq' | 'about' | 'logout' | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const toggleNotification = (key: keyof UserSettings['notifications']) => {
    onUpdateSettings({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
  };

  const togglePrivacy = (key: keyof UserSettings['privacy']) => {
    onUpdateSettings({
      ...settings,
      privacy: {
        ...settings.privacy,
        [key]: !settings.privacy[key],
      },
    });
  };

  const setTheme = (theme: ThemeMode) => {
    onUpdateSettings({
      ...settings,
      theme,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8">
      <div>
        <h2 className="font-display font-bold text-2xl text-on-surface">Configurações</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Gerencie suas preferências, privacidade e aparência do Conecta Estudo.
        </p>
      </div>

      {/* User Summary Card */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar src={user.avatar} name={user.name} sizeClass="w-12 h-12" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-display font-bold text-base text-on-surface truncate">
                {user.name}
              </p>
              <span className="material-symbols-outlined material-symbols-filled text-secondary text-[17px]">
                verified
              </span>
            </div>
            <p className="text-xs text-on-surface-variant truncate">
              {user.email} • {user.level}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditProfile}
          className="h-9 px-3.5 rounded-xl bg-surface-container-low text-primary-container dark:text-primary text-xs font-semibold hover:bg-surface-container transition-colors shrink-0 cursor-pointer whitespace-nowrap"
        >
          Editar
        </button>
      </section>

      {/* Conta e Perfil */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-outline-variant/20">
          <h3 className="font-display font-bold text-sm uppercase tracking-wider text-on-surface-variant">
            Conta e Perfil
          </h3>
        </div>
        <div className="divide-y divide-outline-variant/20">
          <button
            type="button"
            onClick={onEditProfile}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                person
              </span>
              <span className="text-sm font-medium text-on-surface">Informações pessoais</span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPasswordSaved(false);
              setModalView('security');
            }}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                shield
              </span>
              <span className="text-sm font-medium text-on-surface">Segurança</span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              chevron_right
            </span>
          </button>
        </div>
      </section>

      {/* Preferências */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-outline-variant/20">
          <h3 className="font-display font-bold text-sm uppercase tracking-wider text-on-surface-variant">
            Preferências
          </h3>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-3">
            {(
              [
                { key: 'groupMessages', label: 'Grupos e mensagens' },
                { key: 'newMaterials', label: 'Novos materiais acadêmicos' },
                { key: 'meetingReminders', label: 'Lembretes de encontros' },
                { key: 'groupInvites', label: 'Convites para turmas' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="text-sm font-medium text-on-surface">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings.notifications[item.key]}
                  onChange={() => toggleNotification(item.key)}
                  className="w-5 h-5 rounded accent-primary-container cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-outline-variant/20 space-y-2.5">
            <p className="text-sm font-semibold text-on-surface">Aparência do aplicativo</p>
            <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-1 rounded-xl border border-outline-variant/25">
              {(
                [
                  { id: 'light', label: 'Claro', icon: 'light_mode' },
                  { id: 'dark', label: 'Escuro', icon: 'dark_mode' },
                  { id: 'auto', label: 'Auto', icon: 'brightness_auto' },
                ] as const
              ).map((opt) => {
                const active = settings.theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`h-10 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-surface-container-lowest text-primary-container shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Privacidade */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-outline-variant/20">
          <h3 className="font-display font-bold text-sm uppercase tracking-wider text-on-surface-variant">
            Privacidade
          </h3>
        </div>
        <div className="p-5 space-y-4">
          {(
            [
              { key: 'visibleOnCampus', label: 'Perfil visível no campus' },
              { key: 'showGroupsOnProfile', label: 'Exibir meus grupos no perfil' },
              { key: 'allowDirectInvites', label: 'Permitir convites diretos' },
            ] as const
          ).map((item) => {
            const enabled = settings.privacy[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-on-surface">{item.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => togglePrivacy(item.key)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    enabled ? 'bg-primary-container' : 'bg-outline-variant/60'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Suporte e Informações */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-outline-variant/20">
          <h3 className="font-display font-bold text-sm uppercase tracking-wider text-on-surface-variant">
            Suporte e Informações
          </h3>
        </div>
        <div className="divide-y divide-outline-variant/20">
          <button
            type="button"
            onClick={() => setModalView('faq')}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                help
              </span>
              <span className="text-sm font-medium text-on-surface">Ajuda e suporte</span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => setModalView('about')}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                info
              </span>
              <span className="text-sm font-medium text-on-surface">
                Sobre o Conecta Estudo v1.0.0
              </span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              chevron_right
            </span>
          </button>
        </div>
      </section>

      {/* Logout Button */}
      <button
        type="button"
        onClick={() => setModalView('logout')}
        className="w-full h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 font-semibold text-sm hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors flex items-center justify-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[20px]">logout</span>
        <span>Sair da conta</span>
      </button>

      {/* Modals */}
      {modalView && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 shadow-2xl space-y-4">
            {modalView === 'security' && (
              <>
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-lg text-on-surface">
                    Segurança da conta
                  </h4>
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>

                {passwordSaved ? (
                  <div className="p-3 rounded-xl bg-tertiary-fixed/70 text-tertiary text-xs font-semibold">
                    Senha atualizada com sucesso! Suas sessões ativas foram preservadas.
                  </div>
                ) : null}

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface mb-1">
                      Nova senha
                    </label>
                    <input
                      type="password"
                      defaultValue="********"
                      className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low text-xs text-on-surface-variant">
                    Sessão ativa neste navegador • Conectado como {user.email}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="h-10 px-4 rounded-xl bg-surface-container text-on-surface text-xs font-semibold cursor-pointer"
                  >
                    Fechar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPasswordSaved(true)}
                    className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-xs font-semibold cursor-pointer"
                  >
                    Atualizar senha
                  </button>
                </div>
              </>
            )}

            {modalView === 'faq' && (
              <>
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-lg text-on-surface">
                    Ajuda e suporte
                  </h4>
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>
                <div className="space-y-3 text-xs text-on-surface-variant leading-relaxed">
                  <div className="p-3 rounded-xl bg-surface-container-low">
                    <p className="font-semibold text-on-surface mb-1">
                      Como entrar ou criar um grupo?
                    </p>
                    <p>
                      Na aba Grupos, clique em &ldquo;Entrar no grupo&rdquo; ou use o botão
                      &ldquo;Criar grupo&rdquo; para montar sua própria turma com horários e
                      materiais.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low">
                    <p className="font-semibold text-on-surface mb-1">
                      Como funcionam os pontos acadêmicos?
                    </p>
                    <p>
                      Você ganha +50 pontos ao compartilhar resumos, exercícios ou videoaulas com
                      os colegas.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-xs font-semibold cursor-pointer"
                  >
                    Entendi
                  </button>
                </div>
              </>
            )}

            {modalView === 'about' && (
              <>
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-lg text-on-surface">
                    Sobre o Conecta Estudo
                  </h4>
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Plataforma colaborativa de estudos para conectar estudantes do Ensino Médio,
                  Pré-Vestibular e Graduação em grupos organizados, biblioteca de materiais e agenda
                  sincronizada.
                </p>
                <p className="text-xs font-mono text-on-surface-variant">Versão 1.0.0</p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-xs font-semibold cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </>
            )}

            {modalView === 'logout' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">logout</span>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-on-surface">
                      Sair da conta?
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Você voltará para a tela de login e poderá entrar novamente quando quiser.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    className="h-10 px-4 rounded-xl bg-surface-container text-on-surface text-xs font-semibold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalView(null);
                      onLogout();
                    }}
                    className="h-10 px-4 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirmar saída
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
