import React, { useState } from 'react';
import { AppNotification, MainTabId, ScreenId, UserProfile } from '../types';
import { Avatar, BrandLogo } from './Avatar';

interface AppShellProps {
  currentScreen: ScreenId;
  activeTab: MainTabId;
  pageTitle: string;
  isStackScreen: boolean;
  user: UserProfile;
  notifications: AppNotification[];
  onNavigate: (screen: ScreenId, id?: string) => void;
  onBack: () => void;
  onMarkAllRead: () => void;
  children: React.ReactNode;
}

const TAB_ITEMS: { id: MainTabId; label: string; icon: string }[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'grupos', label: 'Grupos', icon: 'groups' },
  { id: 'materiais', label: 'Materiais', icon: 'menu_book' },
  { id: 'agenda', label: 'Agenda', icon: 'calendar_today' },
  { id: 'perfil', label: 'Perfil', icon: 'person' },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentScreen,
  activeTab,
  pageTitle,
  isStackScreen,
  user,
  notifications,
  onNavigate,
  onBack,
  onMarkAllRead,
  children,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface-container-low/70 border-r border-outline-variant/40 z-40">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-outline-variant/30">
          <BrandLogo className="h-8 w-8" />
          <span className="font-display font-bold text-lg text-primary-container tracking-tight whitespace-nowrap">
            Conecta Estudo
          </span>
        </div>

        <div className="p-4 flex flex-col gap-1.5 flex-1">
          <button
            type="button"
            onClick={() => onNavigate('criar-grupo')}
            className="w-full h-11 mb-3 rounded-xl bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>Criar grupo</span>
          </button>

          <nav className="flex flex-col gap-1" aria-label="Navegação principal">
            {TAB_ITEMS.map((item) => {
              const isActive = activeTab === item.id && currentScreen !== 'configuracoes';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-surface-container-lowest text-primary-container font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}

            <div className="my-2 h-px bg-outline-variant/30" />

            <button
              type="button"
              onClick={() => onNavigate('configuracoes')}
              className={`w-full h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                currentScreen === 'configuracoes'
                  ? 'bg-surface-container-lowest text-primary-container font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${
                  currentScreen === 'configuracoes' ? 'material-symbols-filled' : ''
                }`}
              >
                settings
              </span>
              <span className="whitespace-nowrap">Configurações</span>
            </button>
          </nav>
        </div>

        {/* User summary card at bottom of sidebar */}
        <div className="p-4 border-t border-outline-variant/30">
          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            className="w-full p-2.5 rounded-xl bg-surface-container-lowest shadow-sm flex items-center gap-3 hover:bg-surface-container transition-colors text-left cursor-pointer"
          >
            <Avatar src={user.avatar} name={user.name} sizeClass="w-9 h-9" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-on-surface truncate">{user.name}</p>
              <p className="text-xs text-on-surface-variant truncate">{user.level}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-h-screen">
        {/* Top Header */}
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-outline-variant/20 pt-safe">
          <div className="h-16 px-5 lg:px-8 flex items-center justify-between gap-4 max-w-6xl mx-auto w-full">
            <div className="flex items-center gap-2.5 min-w-0">
              {isStackScreen ? (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Voltar"
                  className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]">arrow_back</span>
                </button>
              ) : null}

              <div className="flex items-center gap-2.5 lg:hidden">
                <BrandLogo className="h-8 w-8" />
                <div className="flex flex-col min-w-0">
                  <span className="font-display font-bold text-base text-primary-container leading-tight truncate">
                    Conecta Estudo
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant truncate">
                    {pageTitle}
                  </span>
                </div>
              </div>

              <div className="hidden lg:flex items-center gap-2 min-w-0">
                <h1 className="font-display font-semibold text-lg text-on-surface truncate">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 relative">
              <button
                type="button"
                aria-label="Notificações"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[24px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-secondary ring-2 ring-surface" />
                )}
              </button>

              <button
                type="button"
                aria-label="Abrir perfil"
                onClick={() => onNavigate('perfil')}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Avatar
                  src={user.avatar}
                  name={user.name}
                  sizeClass="w-8 h-8"
                  className="ring-2 ring-primary-container/20"
                />
              </button>

              {/* Notifications Popover */}
              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-14 w-80 sm:w-96 rounded-2xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 z-50 overflow-hidden">
                    <div className="px-4 py-3 flex items-center justify-between border-b border-outline-variant/25">
                      <span className="font-display font-semibold text-sm text-on-surface">
                        Notificações ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                        >
                          Marcar todas como lidas
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant/20">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.targetScreen) {
                              onNavigate(n.targetScreen, n.targetId);
                            }
                          }}
                          className={`w-full p-3.5 text-left flex items-start gap-3 hover:bg-surface-container-low transition-colors cursor-pointer ${
                            n.unread ? 'bg-surface-container-low/60' : ''
                          }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-[18px]">{n.icon}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-on-surface truncate">
                                {n.title}
                              </p>
                              <span className="text-[11px] text-on-surface-variant shrink-0 tabular-nums">
                                {n.time}
                              </span>
                            </div>
                            <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-2">
                              {n.body}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main
          className={`flex-1 w-full pt-16 ${
            isStackScreen ? 'pb-10' : 'pb-24 lg:pb-10'
          } bg-surface`}
        >
          <div className="max-w-6xl mx-auto w-full px-5 lg:px-8 py-4 lg:py-6">{children}</div>
        </main>

        {/* Mobile Bottom Tab Navigation (Hidden on stack screens & desktop) */}
        {!isStackScreen && (
          <nav
            aria-label="Navegação inferior"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(15,23,42,0.06)] border-t border-outline-variant/20"
          >
            <div className="flex justify-around items-center h-16 px-1">
              {TAB_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.id)}
                    className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] h-12 gap-0.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-primary-container font-semibold'
                        : 'text-on-surface-variant hover:text-primary-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[24px] ${
                        isActive ? 'material-symbols-filled' : ''
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="text-[11px] leading-[14px] tracking-[0.02em]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
