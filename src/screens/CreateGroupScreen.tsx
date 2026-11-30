import React, { useState } from 'react';
import { SubjectKey } from '../types';

interface CreateGroupScreenProps {
  onCreate: (payload: {
    name: string;
    subject: SubjectKey;
    level: string;
    description: string;
    maxMembers: number | null;
    dayOfWeek: string;
    time: string;
    platform: string;
    objective: string;
  }) => void;
  onCancel: () => void;
}

const SUBJECTS: SubjectKey[] = [
  'Matemática',
  'Biologia',
  'História',
  'Português',
  'Física',
  'Química',
  'Outra',
];

const LEVELS = ['Fundamental', 'Ensino Médio', 'Ensino Técnico', 'Ensino Superior'];
const CAPACITIES: { label: string; value: number | null }[] = [
  { label: '5', value: 5 },
  { label: '10', value: 10 },
  { label: '15', value: 15 },
  { label: '20', value: 20 },
  { label: '30', value: 30 },
  { label: 'Livre', value: null },
];
const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const PLATFORMS = ['Google Meet', 'Sala Discord', 'Zoom Acadêmico', 'Presencial'];

export const CreateGroupScreen: React.FC<CreateGroupScreenProps> = ({ onCreate, onCancel }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('Matemática — Equações & Álgebra');
  const [subject, setSubject] = useState<SubjectKey>('Matemática');
  const [level, setLevel] = useState('Ensino Médio');
  const [description, setDescription] = useState(
    'Grupo para praticar equações, resolver exercícios e compartilhar conhecimentos com foco em vestibulares e ENEM.'
  );
  const [maxMembers, setMaxMembers] = useState<number | null>(15);
  const [dayOfWeek, setDayOfWeek] = useState('Qua');
  const [time, setTime] = useState('18:00');
  const [platform, setPlatform] = useState('Google Meet');
  const [objective, setObjective] = useState(
    'Revisar conteúdos essenciais e resolver listas semanais antes das provas.'
  );

  const isStep1Valid = name.trim().length >= 3 && description.trim().length >= 10;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (isStep1Valid) setStep(2);
      return;
    }
    onCreate({
      name: name.trim(),
      subject,
      level,
      description: description.trim(),
      maxMembers,
      dayOfWeek,
      time,
      platform,
      objective: objective.trim(),
    });
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col pb-8">
      {/* Progress Header */}
      <div className="pt-1 pb-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-secondary">
            Etapa {step} de 2: {step === 1 ? 'Informações básicas' : 'Encontros e publicação'}
          </span>
          <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
            {step === 1 ? '50% concluído' : '100% pronto'}
          </span>
        </div>
        <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden mb-5">
          <div
            className="h-full bg-secondary rounded-full transition-all duration-300"
            style={{ width: step === 1 ? '50%' : '100%' }}
          />
        </div>
        <h2 className="font-display font-bold text-2xl text-on-surface tracking-tight">
          {step === 1 ? 'Criar grupo' : 'Confirmar detalhes do grupo'}
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          {step === 1
            ? 'Crie um espaço para estudar e aprender com outros estudantes.'
            : 'Defina a plataforma dos encontros e revise as informações antes de publicar.'}
        </p>
      </div>

      <form className="flex flex-col gap-6 mt-2" onSubmit={handleSubmit}>
        {step === 1 ? (
          <>
            {/* Group Name */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="group-name" className="text-sm font-semibold text-on-surface">
                  Nome do grupo
                </label>
                <span className="text-[11px] font-semibold text-primary">Obrigatório</span>
              </div>
              <div className="relative">
                <input
                  id="group-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Matemática — Equações"
                  className="w-full h-12 px-4 pr-10 rounded-xl bg-surface-container-lowest text-on-surface text-sm placeholder:text-outline shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all"
                />
                {name.trim().length >= 3 && (
                  <span className="material-symbols-outlined material-symbols-filled absolute right-3.5 top-3 text-[20px] text-tertiary-container">
                    check_circle
                  </span>
                )}
              </div>
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-on-surface">Matéria</label>
                <span className="text-xs text-on-surface-variant">Selecione uma</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((subj) => {
                  const selected = subject === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setSubject(subj)}
                      className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        selected
                          ? 'bg-primary-container text-on-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      {selected && <span className="material-symbols-outlined text-[16px]">check</span>}
                      <span>{subj}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Level */}
            <div className="flex flex-col gap-2.5">
              <label className="text-sm font-semibold text-on-surface">Série ou nível</label>
              <div className="grid grid-cols-2 gap-2.5">
                {LEVELS.map((lvl) => {
                  const selected = level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`flex items-center justify-between p-3 rounded-xl text-left transition-all shadow-sm cursor-pointer ${
                        selected
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      <span className="text-xs font-semibold">{lvl}</span>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center ${
                          selected
                            ? 'bg-on-primary text-primary-container'
                            : 'bg-surface-container-high'
                        }`}
                      >
                        {selected && (
                          <span className="material-symbols-outlined text-[12px] font-bold">
                            check
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="group-desc" className="text-sm font-semibold text-on-surface">
                  Sobre o grupo
                </label>
                <span className="text-xs text-on-surface-variant font-medium tabular-nums">
                  {description.length}/300
                </span>
              </div>
              <textarea
                id="group-desc"
                maxLength={300}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva o propósito, metodologia e metas de estudo..."
                className="w-full p-3.5 rounded-xl bg-surface-container-lowest text-on-surface text-sm placeholder:text-outline shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all resize-none leading-relaxed"
              />
            </div>

            {/* Capacity */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-on-surface">
                  Limite de participantes
                </label>
                <span className="text-xs text-secondary font-medium">Ideal: 10 a 15 pessoas</span>
              </div>
              <div className="flex items-center justify-between gap-1.5 p-1.5 rounded-xl bg-surface-container-low">
                {CAPACITIES.map((cap) => {
                  const active = maxMembers === cap.value;
                  return (
                    <button
                      key={cap.label}
                      type="button"
                      onClick={() => setMaxMembers(cap.value)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                        active
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {cap.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meetings */}
            <div className="flex flex-col gap-3 p-4 rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[18px]">event_repeat</span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-on-surface">
                    Organize os encontros
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Defina quando o grupo costuma estudar
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-1">
                <span className="text-xs text-on-surface-variant font-medium">Dia prioritário</span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {DAYS.map((day) => {
                    const active = dayOfWeek === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setDayOfWeek(day)}
                        className={`shrink-0 w-10 h-10 rounded-full text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                          active
                            ? 'bg-primary-container text-on-primary shadow-sm'
                            : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-secondary">
                    schedule
                  </span>
                  <span className="text-sm font-medium text-on-surface">Horário previsto</span>
                </div>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-10 px-3.5 rounded-lg bg-surface-container text-primary font-display font-semibold text-base focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {isStep1Valid && (
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-tertiary-fixed/30 text-on-surface shadow-sm">
                <span className="material-symbols-outlined material-symbols-filled text-tertiary-container text-[22px] shrink-0">
                  verified
                </span>
                <p className="text-xs text-on-surface">
                  Todos os campos essenciais foram validados com sucesso.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="h-12 px-5 rounded-xl bg-surface-container-low text-on-surface-variant font-semibold text-sm hover:bg-surface-container transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!isStep1Valid}
                className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary disabled:opacity-50 transition-all cursor-pointer"
              >
                <span>Continuar</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2.5">
              <label className="text-sm font-semibold text-on-surface">
                Plataforma das chamadas
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {PLATFORMS.map((p) => {
                  const selected = platform === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatform(p)}
                      className={`p-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer shadow-sm ${
                        selected
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      <span>{p}</span>
                      {selected && (
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="group-obj" className="text-sm font-semibold text-on-surface">
                Objetivo principal do grupo
              </label>
              <textarea
                id="group-obj"
                rows={2}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-surface-container-lowest text-on-surface text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 resize-none"
              />
            </div>

            {/* Summary Preview */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm space-y-3 border border-outline-variant/25">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-secondary">
                  {subject} · {level}
                </span>
                <span className="text-xs font-semibold text-on-tertiary-container">
                  Você será o Criador
                </span>
              </div>
              <h3 className="font-display font-bold text-lg text-on-surface">{name}</h3>
              <p className="text-sm text-on-surface-variant">{description}</p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs text-on-surface-variant">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    groups
                  </span>
                  {maxMembers ? `Até ${maxMembers} participantes` : 'Vagas livres'}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    schedule
                  </span>
                  {dayOfWeek} às {time} · {platform}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-12 px-5 rounded-xl bg-surface-container-low text-on-surface-variant font-semibold text-sm hover:bg-surface-container transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">check_circle</span>
                <span>Criar e abrir grupo</span>
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};
