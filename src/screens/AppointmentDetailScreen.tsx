import React, { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Appointment, StudyMaterial } from '../types';

interface AppointmentDetailScreenProps {
  appointment: Appointment;
  linkedMaterial?: StudyMaterial;
  onOpenGroup: (groupId: string) => void;
  onOpenMaterial: (materialId: string) => void;
  onEdit: (appointmentId: string) => void;
  onDelete: (appointmentId: string) => void;
}

export const AppointmentDetailScreen: React.FC<AppointmentDetailScreenProps> = ({
  appointment,
  linkedMaterial,
  onOpenGroup,
  onOpenMaterial,
  onEdit,
  onDelete,
}) => {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-8">
      {/* Header Badges & Title */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed">
            {appointment.categoryEmoji} {appointment.categoryLabel}
          </span>
          {appointment.addedByGroup && (
            <span className="px-2.5 py-1 rounded-lg bg-secondary-fixed text-on-secondary-fixed">
              Adicionado pelo grupo
            </span>
          )}
          <span className="px-2.5 py-1 rounded-lg bg-tertiary-fixed/70 text-tertiary">
            Confirmado
          </span>
        </div>

        <div>
          <h2 className="font-display font-bold text-2xl text-on-surface">{appointment.title}</h2>
          <p className="text-sm text-on-surface-variant mt-1">{appointment.subtitle}</p>
        </div>
      </section>

      {/* Main Info Grid */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Data</p>
              <p className="text-sm font-semibold text-on-surface mt-0.5">
                {appointment.fullDateDisplay}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">schedule</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Horário</p>
              <p className="text-sm font-semibold text-on-surface mt-0.5 tabular-nums">
                {appointment.timeStart} – {appointment.timeEnd} ({appointment.durationLabel})
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">videocam</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Plataforma</p>
              <p className="text-sm font-semibold text-on-surface mt-0.5">{appointment.platform}</p>
              <p className="text-[11px] text-on-surface-variant">Link disponível 10 min antes</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low text-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">group</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">Participantes</p>
              <div className="flex items-center gap-2 mt-1">
                {appointment.participantAvatars.length > 0 && (
                  <div className="flex -space-x-2">
                    {appointment.participantAvatars.slice(0, 3).map((av, idx) => (
                      <Avatar
                        key={idx}
                        src={av}
                        name={appointment.title}
                        sizeClass="w-6 h-6"
                        className="ring-2 ring-surface-container-lowest"
                      />
                    ))}
                  </div>
                )}
                <span className="text-sm font-semibold text-on-surface tabular-nums">
                  {appointment.participantCount}{' '}
                  {appointment.participantCount === 1 ? 'estudante' : 'estudantes'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-2">
        <h3 className="font-display font-bold text-sm text-on-surface">
          Sobre este compromisso
        </h3>
        <p className="text-sm text-on-surface-variant leading-relaxed">{appointment.description}</p>
      </section>

      {/* Linked Material */}
      {linkedMaterial && (
        <section className="space-y-2">
          <h3 className="font-display font-bold text-sm text-on-surface px-0.5">
            Materiais vinculados
          </h3>
          <button
            type="button"
            onClick={() => onOpenMaterial(linkedMaterial.id)}
            className="w-full rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 hover:border-primary/40 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">description</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-on-surface truncate">
                  {linkedMaterial.title}
                </p>
                <p className="text-xs text-on-surface-variant tabular-nums">
                  {linkedMaterial.formatLabel} • {linkedMaterial.subject}
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              chevron_right
            </span>
          </button>
        </section>
      )}

      {/* Reminder Status */}
      <section className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-container-lowest text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">
              {appointment.reminderEnabled ? 'notifications_active' : 'notifications_off'}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-on-surface">
              {appointment.reminderEnabled ? 'Lembrete ativado' : 'Lembrete desativado'}
            </p>
            <p className="text-xs text-on-surface-variant">
              {appointment.reminderEnabled
                ? `Notificação configurada para ${appointment.reminderAdvance}`
                : 'Você pode ativar alertas editando este compromisso'}
            </p>
          </div>
        </div>
      </section>

      {/* Action Stack */}
      <section className="flex flex-col sm:flex-row gap-3 pt-1">
        {appointment.groupId && (
          <button
            type="button"
            onClick={() => onOpenGroup(appointment.groupId!)}
            className="flex-1 h-12 px-4 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]">groups</span>
            <span>Ver grupo</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onEdit(appointment.id)}
          className="flex-1 h-12 px-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm font-semibold hover:bg-surface-container transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">edit</span>
          <span>Editar compromisso</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmDeleteOpen(true)}
          className="h-12 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-sm font-semibold hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">delete</span>
          <span>Excluir compromisso</span>
        </button>
      </section>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">warning</span>
              </div>
              <div>
                <h4 className="font-display font-bold text-base text-on-surface">
                  Excluir compromisso?
                </h4>
                <p className="text-xs text-on-surface-variant mt-1">
                  Tem certeza que deseja remover &ldquo;{appointment.title}&rdquo; da sua agenda?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="h-10 px-4 rounded-xl bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  onDelete(appointment.id);
                }}
                className="h-10 px-4 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
