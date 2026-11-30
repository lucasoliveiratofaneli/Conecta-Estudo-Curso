import React, { useMemo, useState } from 'react';
import { Appointment, AppointmentCategory, StudyGroup } from '../types';

interface NewAppointmentScreenProps {
  groups: StudyGroup[];
  editingAppointment?: Appointment;
  onSave: (data: {
    id?: string;
    title: string;
    category: AppointmentCategory;
    dateIso: string;
    timeStart: string;
    durationMinutes: number;
    durationLabel: string;
    groupId?: string;
    description: string;
    reminderEnabled: boolean;
    reminderAdvance: string;
  }) => void;
  onBackToAgenda: () => void;
}

const TYPE_OPTIONS: {
  id: AppointmentCategory;
  label: string;
  emoji: string;
}[] = [
  { id: 'group', label: 'Encontro', emoji: '📚' },
  { id: 'exam', label: 'Prova', emoji: '📝' },
  { id: 'study', label: 'Estudo solo', emoji: '📖' },
  { id: 'assignment', label: 'Trabalho', emoji: '📌' },
  { id: 'other', label: 'Outro tipo de atividade', emoji: '✨' },
];

const DURATION_OPTIONS = [
  { label: '30 minutos', minutes: 30 },
  { label: '1 hora', minutes: 60 },
  { label: '1 hora e 30 minutos', minutes: 90 },
  { label: '2 horas', minutes: 120 },
  { label: 'Personalizado', minutes: -1 },
];

const REMINDER_OPTIONS = ['10 min antes', '30 min antes', '1 hora antes', '1 dia antes'];

function addMinutesToTime(timeStr: string, minutesToAdd: number): string {
  const [hRaw, mRaw] = timeStr.split(':').map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return '19:00';
  const total = (hRaw * 60 + mRaw + minutesToAdd) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const NewAppointmentScreen: React.FC<NewAppointmentScreenProps> = ({
  groups,
  editingAppointment,
  onSave,
  onBackToAgenda,
}) => {
  const isEditing = Boolean(editingAppointment);

  const [title, setTitle] = useState(editingAppointment?.title ?? '');
  const [category, setCategory] = useState<AppointmentCategory>(
    editingAppointment?.category ?? 'group',
  );
  const [dateIso, setDateIso] = useState(editingAppointment?.dateIso ?? '2026-10-08');
  const [timeStart, setTimeStart] = useState(editingAppointment?.timeStart ?? '18:00');
  const [selectedDuration, setSelectedDuration] = useState<string>(
    editingAppointment?.durationLabel ?? '1 hora',
  );
  const [customMinutes, setCustomMinutes] = useState(45);
  const [groupId, setGroupId] = useState(editingAppointment?.groupId ?? '');
  const [description, setDescription] = useState(editingAppointment?.description ?? '');
  const [reminderEnabled, setReminderEnabled] = useState(
    editingAppointment?.reminderEnabled ?? true,
  );
  const [reminderAdvance, setReminderAdvance] = useState(
    editingAppointment?.reminderAdvance ?? '30 min antes',
  );
  const [error, setError] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const durationMinutes = useMemo(() => {
    const found = DURATION_OPTIONS.find((d) => d.label === selectedDuration);
    if (!found || found.minutes === -1) return Math.max(15, customMinutes);
    return found.minutes;
  }, [selectedDuration, customMinutes]);

  const predictedEndTime = useMemo(
    () => addMinutesToTime(timeStart, durationMinutes),
    [timeStart, durationMinutes],
  );

  const selectedGroup = groups.find((g) => g.id === groupId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Informe o título do compromisso.');
      return;
    }
    setError('');

    const durationText =
      selectedDuration === 'Personalizado' ? `${durationMinutes} minutos` : selectedDuration;

    onSave({
      id: editingAppointment?.id,
      title: title.trim(),
      category,
      dateIso,
      timeStart,
      durationMinutes,
      durationLabel: durationText,
      groupId: groupId || undefined,
      description:
        description.trim() || 'Sessão planejada para organização e revisão dos conteúdos.',
      reminderEnabled,
      reminderAdvance,
    });
    setSavedToast(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8">
      <div>
        <h2 className="font-display font-bold text-2xl text-on-surface">
          {isEditing ? 'Editar compromisso' : 'Novo compromisso'}
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          {isEditing
            ? 'Atualize os detalhes, horário ou lembretes desta atividade.'
            : 'Agende revisões, provas ou encontros de estudo na sua agenda.'}
        </p>
      </div>

      {savedToast && (
        <div className="rounded-2xl bg-tertiary-container text-on-tertiary-container p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined material-symbols-filled text-[22px]">
              check_circle
            </span>
            <span className="text-sm font-semibold">
              {isEditing ? 'Compromisso atualizado! ✓' : 'Compromisso adicionado! ✓'}
            </span>
          </div>
          <button
            type="button"
            onClick={onBackToAgenda}
            className="h-9 px-4 rounded-xl bg-white text-tertiary font-semibold text-xs hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
          >
            Voltar para agenda
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 sm:p-6 shadow-xs space-y-5"
      >
        {error && (
          <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-on-surface mb-1.5">
            Título do compromisso <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Simulado de Física — Termodinâmica"
            className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {/* Category Grid */}
        <div>
          <label className="block text-xs font-semibold text-on-surface mb-2">
            Tipo de compromisso
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {TYPE_OPTIONS.map((opt) => {
              const active = category === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCategory(opt.id)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 text-left transition-colors cursor-pointer ${
                    opt.id === 'other' ? 'col-span-2' : ''
                  } ${
                    active
                      ? 'bg-primary-fixed border-primary text-on-primary-fixed shadow-xs'
                      : 'bg-surface-container-low border-outline-variant/30 text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1.5">Data</label>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1.5">
              Horário de início
            </label>
            <input
              type="time"
              value={timeStart}
              onChange={(e) => setTimeStart(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 tabular-nums"
            />
          </div>
        </div>

        {/* Duration Chips + Predicted End */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-on-surface">Duração</label>
            <span className="text-xs font-semibold text-secondary tabular-nums">
              Término previsto: {predictedEndTime}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {DURATION_OPTIONS.map((opt) => {
              const active = selectedDuration === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedDuration(opt.label)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-primary-container text-on-primary shadow-xs'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {selectedDuration === 'Personalizado' && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="number"
                min={15}
                max={360}
                step={15}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Number(e.target.value) || 30)}
                className="w-28 h-10 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface tabular-nums"
              />
              <span className="text-xs text-on-surface-variant">minutos</span>
            </div>
          )}
        </div>

        {/* Group Link */}
        <div>
          <label className="block text-xs font-semibold text-on-surface mb-1.5">
            Vincular a um Grupo de Estudos
          </label>
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Sem vínculo (compromisso pessoal)</option>
            {groups.map((grp) => (
              <option key={grp.id} value={grp.id}>
                {grp.name} ({grp.memberCount} membros)
              </option>
            ))}
          </select>
          {selectedGroup && (
            <p className="text-xs text-secondary mt-1.5 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">sync</span>
              <span>
                Sincronizado com {selectedGroup.memberCount} estudantes de {selectedGroup.name}.
              </span>
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-on-surface mb-1.5">
            Descrição / Observação
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Anote tópicos, capítulos ou links importantes para este horário..."
            className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
        </div>

        {/* Reminder Switch */}
        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/25 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-primary text-[22px]">
                notifications_active
              </span>
              <div>
                <p className="text-sm font-semibold text-on-surface">Ativar lembrete</p>
                <p className="text-xs text-on-surface-variant">
                  Receba um aviso antes do horário programado
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={reminderEnabled}
              onClick={() => setReminderEnabled((prev) => !prev)}
              className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                reminderEnabled ? 'bg-primary-container' : 'bg-outline-variant/60'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  reminderEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {reminderEnabled && (
            <div className="flex flex-wrap gap-2 pt-1">
              {REMINDER_OPTIONS.map((adv) => (
                <button
                  key={adv}
                  type="button"
                  onClick={() => setReminderAdvance(adv)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    reminderAdvance === adv
                      ? 'bg-primary-container text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30'
                  }`}
                >
                  {adv}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">event_available</span>
            <span>{isEditing ? 'Salvar alterações' : 'Adicionar à agenda'}</span>
          </button>

          <button
            type="button"
            onClick={onBackToAgenda}
            className="h-12 px-5 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};
