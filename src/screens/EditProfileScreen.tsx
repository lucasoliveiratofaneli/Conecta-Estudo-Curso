import React, { useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { AVATARS } from '../data/seedData';
import { UserProfile } from '../types';

interface EditProfileScreenProps {
  user: UserProfile;
  onSave: (updated: Partial<UserProfile>) => void;
  onCancel: () => void;
}

const LEVEL_OPTIONS = [
  '1º Ano Ensino Médio',
  '2º Ano Ensino Médio',
  '3º Ano Ensino Médio',
  'Pré-Vestibular / ENEM',
  'Ensino Superior — Graduação',
];

const FOCUS_CHIPS = ['ENEM', 'Exatas', 'Redação', 'Natureza', 'Humanas', 'Linguagens'];

const PRESET_AVATARS = [AVATARS.lucas, AVATARS.ana, AVATARS.pedro, AVATARS.mariana];

export const EditProfileScreen: React.FC<EditProfileScreenProps> = ({
  user,
  onSave,
  onCancel,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [level, setLevel] = useState(user.level);
  const [bio, setBio] = useState(user.bio);
  const [avatar, setAvatar] = useState(user.avatar);
  const [focusAreas, setFocusAreas] = useState<string[]>(user.focusAreas);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 64, 64);
        const compressed = canvas.toDataURL('image/jpeg', 0.65);
        if (compressed.length <= 2048) {
          setAvatar(compressed);
        } else {
          setError('A imagem selecionada excede o limite permitido. Escolha um avatar rápido.');
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const toggleFocus = (chip: string) => {
    setFocusAreas((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Nome e e-mail são obrigatórios.');
      return;
    }
    setError('');
    onSave({
      name: name.trim(),
      email: email.trim(),
      level,
      bio: bio.trim(),
      avatar,
      focusAreas,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8">
      <div>
        <h2 className="font-display font-bold text-2xl text-on-surface">Editar perfil</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Personalize sua apresentação para os grupos de estudo.
        </p>
      </div>

      {savedToast && (
        <div className="rounded-2xl bg-tertiary-container text-on-tertiary-container p-4 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined material-symbols-filled text-[20px]">
              check_circle
            </span>
            <span className="text-sm font-semibold">Perfil atualizado com sucesso!</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Voltar ao perfil
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 sm:p-6 shadow-xs space-y-5"
      >
        {error && (
          <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Avatar Upload + Quick Presets */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-outline-variant/20">
          <Avatar
            src={avatar}
            name={name || user.name}
            sizeClass="w-20 h-20"
            className="ring-4 ring-primary-fixed mx-auto sm:mx-0"
          />

          <div className="space-y-2.5 flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 px-3.5 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                <span>Alterar foto</span>
              </button>

              <div className="flex items-center gap-1.5 pl-1">
                {PRESET_AVATARS.map((presetUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatar(presetUrl)}
                    aria-label={`Selecionar avatar ${idx + 1}`}
                    className={`rounded-full p-0.5 cursor-pointer ${
                      avatar === presetUrl ? 'ring-2 ring-primary' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Avatar src={presetUrl} name={`Avatar ${idx + 1}`} sizeClass="w-7 h-7" />
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Envie uma foto do seu dispositivo ou escolha um retrato rápido.
            </p>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1.5">
              Nome completo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1.5">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-on-surface mb-1.5">
            Série ou curso
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {LEVEL_OPTIONS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        {/* Focus Areas */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-on-surface">
            Áreas de foco rápido
          </label>
          <div className="flex flex-wrap gap-2">
            {FOCUS_CHIPS.map((chip) => {
              const active = focusAreas.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => toggleFocus(chip)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-container text-on-primary shadow-xs'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bio with counter */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-on-surface">
              Biografia / Interesses
            </label>
            <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
              {bio.length}/180
            </span>
          </div>
          <textarea
            rows={3}
            maxLength={180}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Conte um pouco sobre seus objetivos de estudo..."
            className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors cursor-pointer"
          >
            Salvar alterações
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="h-12 px-5 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Voltar
          </button>
        </div>
      </form>
    </div>
  );
};
