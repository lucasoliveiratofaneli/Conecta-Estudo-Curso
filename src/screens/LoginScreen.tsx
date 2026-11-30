import React, { useState } from 'react';
import { BrandLogo } from '../components/Avatar';

interface LoginScreenProps {
  onGoogleLogin: () => Promise<void>;
  onGoToRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onGoogleLogin, onGoToRegister }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await onGoogleLogin();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('A janela de login foi fechada antes da conclusão. Tente novamente.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('O navegador bloqueou o pop-up do Google. Permita pop-ups e tente novamente.');
      } else {
        setErrorMsg('Não foi possível autenticar com o Google. Verifique sua conexão e tente novamente.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-center px-5 py-6 lg:py-12">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        {/* Left Hero Card */}
        <div className="lg:col-span-6 relative overflow-hidden rounded-2xl bg-surface-container-low p-6 lg:p-10 shadow-sm flex flex-col justify-between">
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-secondary-fixed opacity-40 blur-2xl pointer-events-none" />
          <div className="absolute -left-6 -bottom-6 w-32 h-32 rounded-full bg-primary-fixed opacity-30 blur-xl pointer-events-none" />

          <div className="relative flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="flex items-center gap-2 bg-surface-container-lowest px-4 py-1.5 rounded-full shadow-sm mb-5">
              <BrandLogo className="w-7 h-7" />
              <span className="font-display font-bold text-lg text-primary tracking-tight">
                Conecta Estudo
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant mb-4">
              <span className="material-symbols-outlined material-symbols-filled text-[15px]">
                local_library
              </span>
              <span className="text-[11px] font-semibold tracking-wide">
                Ambiente Acadêmico Colaborativo
              </span>
            </div>

            <h1 className="font-display font-bold text-[28px] lg:text-[38px] leading-[1.2] tracking-tight text-on-surface mb-3 text-balance">
              Aprenda junto. <br />
              <span className="text-primary-container">Conecte-se. Evolua.</span>
            </h1>
            <p className="text-sm lg:text-base text-on-surface-variant max-w-sm leading-relaxed">
              Encontre estudantes, participe de grupos e torne seus estudos mais colaborativos e
              produtivos.
            </p>
          </div>

          {/* Community Metrics */}
          <div className="relative mt-6 lg:mt-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 h-px bg-surface-container-highest" />
              <span className="text-[11px] font-semibold text-outline uppercase tracking-wider">
                Comunidade Ativa
              </span>
              <div className="flex-1 h-px bg-surface-container-highest" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-surface-container-lowest/80 flex items-center gap-2.5 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                    groups
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-display font-bold text-lg text-on-surface leading-tight tabular-nums">
                    +1.2k
                  </span>
                  <span className="text-xs text-on-surface-variant truncate">Grupos de estudo</span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container-lowest/80 flex items-center gap-2.5 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-secondary shrink-0">
                  <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                    menu_book
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-display font-bold text-lg text-on-surface leading-tight tabular-nums">
                    85+
                  </span>
                  <span className="text-xs text-on-surface-variant truncate">Disciplinas</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Login Card Column */}
        <div className="lg:col-span-6 flex flex-col justify-center gap-4">
          <div className="w-full bg-surface-container-lowest rounded-2xl p-6 lg:p-8 shadow-md flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2 className="font-display font-semibold text-xl text-on-surface">
                  Acesse sua conta
                </h2>
                <span className="text-xs text-on-surface-variant mt-0.5">
                  Entre com sua conta Google para sincronizar grupos, materiais e agenda
                </span>
              </div>
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                <span className="material-symbols-outlined text-[20px]">school</span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4 space-y-2.5 border border-outline-variant/25">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-on-surface">
                <span className="material-symbols-outlined text-[18px] text-tertiary">
                  verified_user
                </span>
                <span>Acesso seguro e sincronizado na nuvem</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Seus grupos de estudo, materiais salvos, mensagens em tempo real e compromissos da
                agenda ficam disponíveis em qualquer dispositivo.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
              className="w-full h-12 rounded-xl bg-primary-container text-on-primary font-semibold text-sm shadow-sm hover:bg-primary active:scale-[0.99] transition-all flex items-center justify-center gap-3 disabled:opacity-75 cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
              </span>
              <span>{isSubmitting ? 'Conectando com o Google...' : 'Continuar com Google'}</span>
            </button>
          </div>

          {/* Register CTA Box */}
          <div className="w-full bg-surface-container rounded-2xl p-5 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-on-surface">Primeiro acesso como estudante?</p>
            <button
              type="button"
              onClick={onGoToRegister}
              className="w-full h-11 rounded-xl bg-surface-container-lowest text-primary font-semibold text-sm shadow-xs hover:bg-surface-bright active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>Configurar perfil de estudante</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
