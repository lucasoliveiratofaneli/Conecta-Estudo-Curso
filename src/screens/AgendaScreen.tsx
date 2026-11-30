import React, { useMemo, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Appointment, AppointmentCategory } from '../types';

interface AgendaScreenProps {
  appointments: Appointment[];
  onNewAppointment: () => void;
  onOpenAppointment: (appointmentId: string) => void;
  onOpenGroup: (groupId: string) => void;
  onExploreGroups: () => void;
}

const CATEGORY_FILTERS: { id: 'all' | AppointmentCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'group', label: '📚 Encontros de grupo' },
  { id: 'exam', label: '📝 Provas' },
  { id: 'study', label: '📖 Sessões de estudo' },
  { id: 'assignment', label: '📌 Trabalhos' },
];

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const AgendaScreen: React.FC<AgendaScreenProps> = ({
  appointments,
  onNewAppointment,
  onOpenAppointment,
  onOpenGroup,
  onExploreGroups,
}) => {
  const [viewMode, setViewMode] = useState<'calendar-list' | 'list'>('calendar-list');
  const [activeFilter, setActiveFilter] = useState<'all' | AppointmentCategory>('all');
  const [selectedDayIso, setSelectedDayIso] = useState<string | null>(null);
  const [calendarYear, setCalendarYear] = useState(2026);
  const [calendarMonth, setCalendarMonth] = useState(9); // October (0-indexed)
  const [demoEmpty, setDemoEmpty] = useState(false);

  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(calendarYear, calendarMonth, 1).getDay();
    const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    return cells;
  }, [calendarYear, calendarMonth]);

  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const apt of appointments) {
      const list = map.get(apt.dateIso) ?? [];
      list.push(apt);
      map.set(apt.dateIso, list);
    }
    return map;
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (demoEmpty) return [];
    return appointments
      .filter((apt) => {
        const matchesCat = activeFilter === 'all' || apt.category === activeFilter;
        const matchesDate = !selectedDayIso || apt.dateIso === selectedDayIso;
        return matchesCat && matchesDate;
      })
      .sort((a, b) => `${a.dateIso} ${a.timeStart}`.localeCompare(`${b.dateIso} ${b.timeStart}`));
  }, [appointments, activeFilter, selectedDayIso, demoEmpty]);

  const groupedByDate = useMemo(() => {
    const groups: { dateIso: string; dateDisplay: string; items: Appointment[] }[] = [];
    for (const apt of filteredAppointments) {
      const existing = groups.find((g) => g.dateIso === apt.dateIso);
      if (existing) {
        existing.items.push(apt);
      } else {
        groups.push({
          dateIso: apt.dateIso,
          dateDisplay: apt.dateDisplay,
          items: [apt],
        });
      }
    }
    return groups;
  }, [filteredAppointments]);

  const nextAppointment = useMemo(() => {
    const sorted = [...appointments].sort((a, b) =>
      `${a.dateIso} ${a.timeStart}`.localeCompare(`${b.dateIso} ${b.timeStart}`),
    );
    return sorted[0];
  }, [appointments]);

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const formatIso = (day: number) => {
    const mm = String(calendarMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${calendarYear}-${mm}-${dd}`;
  };

  const categoryColorDot = (cat: AppointmentCategory) => {
    if (cat === 'group') return 'bg-primary';
    if (cat === 'exam') return 'bg-rose-500';
    if (cat === 'assignment') return 'bg-amber-500';
    return 'bg-tertiary';
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div>
          <h2 className="font-display font-bold text-2xl lg:text-3xl tracking-tight text-on-surface">
            Minha agenda
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Organize seus estudos e não perca nenhum compromisso.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-surface-container-low rounded-xl p-1 flex items-center border border-outline-variant/25">
            <button
              type="button"
              onClick={() => setViewMode('calendar-list')}
              className={`h-9 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'calendar-list'
                  ? 'bg-surface-container-lowest text-primary-container shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              <span>Calendário</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`h-9 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-surface-container-lowest text-primary-container shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">view_agenda</span>
              <span>Lista</span>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-primary-container to-secondary p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80 tabular-nums">
            {appointments.length}{' '}
            {appointments.length === 1 ? 'atividade esta semana' : 'atividades esta semana'}
          </p>
          <h3 className="font-display font-bold text-lg sm:text-xl">
            {nextAppointment
              ? `Próximo: ${nextAppointment.title} (${nextAppointment.timeStart})`
              : 'Nenhum compromisso agendado'}
          </h3>
          {nextAppointment && (
            <p className="text-xs text-white/85">
              {nextAppointment.dateDisplay} • {nextAppointment.platform}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onNewAppointment}
          className="h-11 px-4 rounded-xl bg-white text-primary-container text-sm font-semibold hover:bg-white/95 transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>Adicionar</span>
        </button>
      </section>

      {/* Main Content Layout: Calendar + Appointments */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          viewMode === 'calendar-list' ? 'lg:grid-cols-12' : ''
        }`}
      >
        {/* Interactive Monthly Calendar */}
        {viewMode === 'calendar-list' && (
          <section className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-on-surface">
                  {MONTH_NAMES[calendarMonth]} {calendarYear}
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Mês anterior"
                    className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Próximo mês"
                    className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((wd) => (
                  <div
                    key={wd}
                    className="py-1.5 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
                  >
                    {wd}
                  </div>
                ))}

                {calendarDays.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="h-11" />;
                  }
                  const iso = formatIso(day);
                  const dayEvents = appointmentsByDate.get(iso) ?? [];
                  const isToday = iso === '2026-10-05';
                  const isSelected = selectedDayIso === iso;

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDayIso((prev) => (prev === iso ? null : iso))}
                      className={`h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        isSelected
                          ? 'bg-primary-container text-on-primary shadow-sm'
                          : isToday
                            ? 'bg-primary-fixed text-on-primary-fixed ring-1 ring-primary/40'
                            : 'text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span>{day}</span>
                      <div className="flex items-center gap-0.5 h-1.5">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-white' : categoryColorDot(ev.category)
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Legend + Clear Day */}
              <div className="pt-3 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Grupos
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Provas
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-tertiary" />
                    Estudos
                  </span>
                </div>

                {selectedDayIso && (
                  <button
                    type="button"
                    onClick={() => setSelectedDayIso(null)}
                    className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                  >
                    Ver todos os dias
                  </button>
                )}
              </div>
            </div>

            {/* Productivity Tip Card */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">lightbulb</span>
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-on-surface">
                  Dica de Produtividade
                </h4>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Reserve 15 minutos antes de cada encontro em grupo para listar suas 2 principais
                  dúvidas no caderno ou no chat.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Right Column: Filter Chips + Appointments List */}
        <section
          className={`${
            viewMode === 'calendar-list' ? 'lg:col-span-7' : ''
          } space-y-4`}
        >
          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORY_FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(f.id);
                    if (demoEmpty) setDemoEmpty(false);
                  }}
                  className={`h-9 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-on-surface-variant tabular-nums">
              {selectedDayIso
                ? `Mostrando dia ${selectedDayIso.split('-').reverse().join('/')}`
                : `${filteredAppointments.length} compromissos listados`}
            </p>
            <button
              type="button"
              onClick={() => setDemoEmpty((prev) => !prev)}
              className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
              <span>{demoEmpty ? 'Restaurar agenda' : 'Alternar visualização vazia'}</span>
            </button>
          </div>

          {groupedByDate.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-8 text-center shadow-xs space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-surface-container-low text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[32px]">event_busy</span>
              </div>
              <div>
                <h4 className="font-display font-bold text-lg text-on-surface">
                  Sua agenda está vazia.
                </h4>
                <p className="text-sm text-on-surface-variant mt-1">
                  Adicione um compromisso individual ou participe de um grupo para sincronizar os
                  encontros.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDemoEmpty(false);
                    setSelectedDayIso(null);
                    setActiveFilter('all');
                    onNewAppointment();
                  }}
                  className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors cursor-pointer"
                >
                  + Adicionar compromisso
                </button>
                <button
                  type="button"
                  onClick={onExploreGroups}
                  className="h-10 px-4 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  Encontrar grupos
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedByDate.map((group) => (
                <div key={group.dateIso} className="space-y-2.5">
                  <h4 className="font-display font-bold text-sm text-on-surface-variant px-0.5">
                    {group.dateDisplay}
                  </h4>

                  <div className="space-y-3">
                    {group.items.map((apt) => (
                      <article
                        key={apt.id}
                        onClick={() => onOpenAppointment(apt.id)}
                        className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md hover:border-primary/30 transition-all cursor-pointer flex gap-3.5"
                      >
                        {/* Subtle vertical category bar */}
                        <div
                          className={`w-1 rounded-full shrink-0 ${categoryColorDot(apt.category)}`}
                        />

                        <div className="min-w-0 flex-1 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-semibold text-on-surface">
                                {apt.categoryEmoji} {apt.categoryLabel}
                              </span>
                              {apt.addedByGroup && (
                                <span className="px-2 py-0.5 rounded-md bg-secondary-fixed/70 text-on-secondary-fixed font-semibold text-[11px]">
                                  Adicionado pelo grupo
                                </span>
                              )}
                              {apt.isUrgent && (
                                <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-semibold text-[11px]">
                                  Prioritário
                                </span>
                              )}
                            </div>

                            <span className="text-xs font-mono font-semibold text-primary-container dark:text-primary tabular-nums">
                              {apt.timeStart} – {apt.timeEnd}
                            </span>
                          </div>

                          <div>
                            <h5 className="font-display font-bold text-base text-on-surface">
                              {apt.title}
                            </h5>
                            <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">
                              {apt.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              {apt.participantAvatars.length > 0 && (
                                <div className="flex -space-x-2">
                                  {apt.participantAvatars.slice(0, 3).map((av, i) => (
                                    <Avatar
                                      key={i}
                                      src={av}
                                      name={apt.title}
                                      sizeClass="w-6 h-6"
                                      className="ring-2 ring-surface-container-lowest"
                                    />
                                  ))}
                                </div>
                              )}
                              <span className="text-xs text-on-surface-variant tabular-nums">
                                {apt.participantCount}{' '}
                                {apt.participantCount === 1 ? 'participante' : 'participantes'} •{' '}
                                {apt.platform}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {apt.groupId && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenGroup(apt.groupId!);
                                  }}
                                  className="h-8 px-3 rounded-lg bg-surface-container-low text-xs font-semibold text-primary-container dark:text-primary hover:bg-surface-container transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  Ver grupo
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenAppointment(apt.id);
                                }}
                                className="h-8 px-3 rounded-lg bg-primary-container/10 text-primary-container dark:text-primary text-xs font-semibold hover:bg-primary-container hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap"
                              >
                                Ver detalhes
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Floating Action Button */}
      <button
        type="button"
        onClick={onNewAppointment}
        className="lg:hidden fixed right-5 bottom-20 z-30 h-12 px-4 rounded-2xl bg-primary-container text-on-primary font-semibold text-sm shadow-lg flex items-center gap-2 hover:bg-primary transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-[20px]">add</span>
        <span>Novo compromisso</span>
      </button>
    </div>
  );
};
