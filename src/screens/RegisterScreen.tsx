import React, { useState } from 'react';
import { BrandLogo } from '../components/Avatar';

interface RegisterScreenProps {
  onGoogleRegister: (preferredLevel: string) => Promise<void>;
  onGoToLogin: () => void;
}

const LEVELS = [
  '1º Ano Ensino Médio',
  '2º Ano Ensino Médio',
  '3º Ano Ensino Médio',
  'Pré-Vestibular / ENEM',
  'Ensino Superior — Graduação',
];

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onGoogleRegister,
  onGoToLogin,
}) => {
  const [course, setCourse] = useState('3º Ano Ensino Médio');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!acceptedTerms) {
      setErrorMsg('Aceite os Termos de Uso para continuar.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onGoogleRegister(course.trim() || '3º Ano Ensino Médio');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('A janela do Google foi fechada antes de finalizar o cadastro.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('Permita pop-ups no navegador para entrar com o Google.');
      } else {
        setErrorMsg('Não foi possível criar sua conta agora. Tente novamente.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 w-full z-40 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] pt-safe">
        <div className="h-16 px-5 max-w-4xl mx-auto w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onGoToLogin}
              aria-label="Voltar"
              className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
            <BrandLogo className="h-8 w-8" />
            <span className="font-display font-semibold text-lg text-on-surface">Cadastro</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto px-5 py-6 pb-12">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative mb-3 flex items-center justify-center">
            <div className="absolute w-20 h-20 rounded-full bg-secondary-fixed/50 blur-xl" />
            <div className="relative w-16 h-16 rounded-xl bg-surface-container-lowest shadow-md flex items-center justify-center p-2.5">
              <BrandLogo className="w-full h-full" />
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary mb-2">
            <span className="material-symbols-outlined text-[16px]">groups</span>
            <span className="text-[11px] font-semibold">Comunidade Acadêmica</span>
          </div>
          <h1 className="font-display font-bold text-[28px] leading-tight text-primary tracking-tight">
            Crie sua conta
          </h1>
          <p className="text-sm text-on-surface-variant max-w-xs mt-1">
            Escolha sua série ou curso e conecte-se com segurança usando sua conta Google.
          </p>
        </div>

        <form
          className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 sm:p-6 shadow-sm flex flex-col gap-4"
          onSubmit={handleGoogleContinue}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-course" className="text-xs font-semibold text-on-surface">
              Série ou curso
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
                school
              </span>
              <select
                id="reg-course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-surface-container-low text-on-surface text-sm transition-all outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 mt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-secondary cursor-pointer"
            />
            <span className="text-xs text-on-surface-variant leading-relaxed">
              Concordo com os{' '}
              <span className="text-secondary font-semibold underline">Termos de Uso</span> e{' '}
              <span className="text-secondary font-semibold underline">
                Políticas de Privacidade
              </span>{' '}
              da comunidade.
            </span>
          </label>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 mt-1 rounded-xl bg-secondary text-on-secondary font-semibold text-sm shadow-md flex items-center justify-center gap-3 hover:bg-on-secondary-container active:scale-[0.99] transition-all disabled:opacity-75 cursor-pointer"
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
            <span>{isSubmitting ? 'Criando sua conta...' : 'Criar conta com Google'}</span>
          </button>
        </form>

        <div className="mt-8 text-center bg-surface-container-low p-4 rounded-xl flex flex-col items-center gap-1.5">
          <p className="text-sm text-on-surface-variant">Já tem uma conta no Conecta Estudo?</p>
          <button
            type="button"
            onClick={onGoToLogin}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-secondary transition-colors py-1 px-3 rounded-lg hover:bg-surface-container cursor-pointer"
          >
            <span>Fazer login</span>
            <span className="material-symbols-outlined text-[18px]">login</span>
          </button>
        </div>
      </main>
    </div>
  );
};
