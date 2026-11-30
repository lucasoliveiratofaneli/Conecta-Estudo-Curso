import React, { useState } from 'react';
import { StudyGroup, StudyMaterial } from '../types';
import { Avatar } from '../components/Avatar';

interface GroupDetailScreenProps {
  group: StudyGroup;
  materials: StudyMaterial[];
  initialTab?: 'geral' | 'chat' | 'materiais' | 'participantes';
  onToggleJoin: (groupId: string) => void;
  onSendMessage: (groupId: string, text: string) => void;
  onAddMeetingToAgenda: (group: StudyGroup) => void;
  onOpenMaterial: (materialId: string) => void;
  onShareMaterial: (groupId: string) => void;
  onApproveRequest: (groupId: string, reqId: string, accept: boolean) => void;
  onUpdateGroup: (
    groupId: string,
    updates: Partial<Pick<StudyGroup, 'name' | 'description' | 'scheduleLabel' | 'nextMeetingTitle' | 'time'>>
  ) => void;
}

export const GroupDetailScreen: React.FC<GroupDetailScreenProps> = ({
  group,
  materials,
  initialTab = 'geral',
  onToggleJoin,
  onSendMessage,
  onAddMeetingToAgenda,
  onOpenMaterial,
  onShareMaterial,
  onApproveRequest,
  onUpdateGroup,
}) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'chat' | 'materiais' | 'participantes'>(
    initialTab
  );
  const [chatText, setChatText] = useState('');
  const [chatSearch, setChatSearch] = useState('');
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [addedToAgenda, setAddedToAgenda] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  // Creator management modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [requestsModalOpen, setRequestsModalOpen] = useState(false);
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);

  const [editName, setEditName] = useState(group.name);
  const [editDesc, setEditDesc] = useState(group.description);
  const [editMeetingTitle, setEditMeetingTitle] = useState(group.nextMeetingTitle);
  const [editTime, setEditTime] = useState(group.time);

  const groupMaterials = materials.filter((m) => m.groupId === group.id);
  const displayedMaterials = groupMaterials.length > 0 ? groupMaterials : materials.slice(0, 3);

  const filteredMessages = group.messages.filter(
    (m) =>
      !chatSearch.trim() ||
      m.text.toLowerCase().includes(chatSearch.trim().toLowerCase()) ||
      m.senderName.toLowerCase().includes(chatSearch.trim().toLowerCase())
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendMessage(group.id, chatText.trim());
    setChatText('');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const getGroupIcon = () => {
    switch (group.subject) {
      case 'Matemática':
        return 'calculate';
      case 'Biologia':
        return 'eco';
      case 'História':
        return 'account_balance';
      case 'Português':
        return 'edit_note';
      case 'Física':
        return 'bolt';
      case 'Química':
        return 'science';
      default:
        return 'groups';
    }
  };

  return (
    <div className="flex flex-col space-y-4 pb-8">
      {/* Top Group Hero Info */}
      <section className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center shadow-sm shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[30px]">
                {getGroupIcon()}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap text-xs mb-1">
                <span className="font-semibold text-secondary">
                  {group.subject} · {group.level}
                </span>
                {group.isActiveNow && (
                  <span className="inline-flex items-center gap-1 text-on-tertiary-container font-semibold">
                    <span>· Ativo agora</span>
                  </span>
                )}
              </div>
              <h2 className="font-display font-bold text-xl lg:text-2xl text-on-surface tracking-tight truncate">
                {group.name}
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-1">
                Sessões semanais · {group.scheduleLabel} · {group.platform}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartilhar grupo"
              className="h-9 px-3 rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {shareCopied ? 'check' : 'share'}
              </span>
              <span className="hidden sm:inline">{shareCopied ? 'Copiado!' : 'Compartilhar'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Creator Management Hub (Shown when user is Creator) */}
      {group.isCreator && (
        <section className="relative overflow-hidden rounded-2xl bg-surface-container-high/70 p-4 shadow-sm border border-primary/10">
          <div className="flex items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                  shield_person
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-primary block leading-none">
                  Você é o criador
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  Acesso total de administrador
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-on-tertiary-fixed bg-tertiary-fixed px-2.5 py-0.5 rounded-md">
              Modo Gestão
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setEditName(group.name);
                setEditDesc(group.description);
                setEditModalOpen(true);
              }}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px] text-secondary">
                edit_square
              </span>
              <span className="text-xs mt-1.5 font-semibold text-center leading-tight">
                Editar Grupo
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRequestsModalOpen(true)}
              className="relative flex flex-col items-center justify-center p-3 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-all shadow-sm cursor-pointer"
            >
              <div className="relative">
                <span className="material-symbols-outlined text-[22px] text-secondary">
                  group_add
                </span>
                {group.pendingRequests.length > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 px-1.5 rounded-full bg-error text-on-error text-[10px] font-bold tabular-nums">
                    {group.pendingRequests.length}
                  </span>
                )}
              </div>
              <span className="text-xs mt-1.5 font-semibold text-center leading-tight">
                Solicitações
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditMeetingTitle(group.nextMeetingTitle);
                setEditTime(group.time);
                setMeetingModalOpen(true);
              }}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px] text-secondary">
                edit_calendar
              </span>
              <span className="text-xs mt-1.5 font-semibold text-center leading-tight">
                Encontros
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Segmented Control Tabs */}
      <div className="sticky top-16 z-30 bg-surface/95 backdrop-blur-md py-1.5">
        <div className="flex p-1 bg-surface-container-high rounded-xl gap-1">
          {[
            { id: 'geral' as const, label: 'Visão geral' },
            { id: 'chat' as const, label: `Chat (${group.messages.length})` },
            { id: 'materiais' as const, label: 'Materiais' },
            { id: 'participantes' as const, label: 'Membros' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all text-center cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-surface-container-lowest text-primary-container shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: VISÃO GERAL */}
      {activeTab === 'geral' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Membership Banner */}
            {group.isJoined ? (
              <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-surface-container text-on-surface shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                      check_circle
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">
                      Você é membro deste grupo
                    </p>
                    <p className="text-xs text-on-surface-variant truncate">
                      Notificações e materiais sincronizados
                    </p>
                  </div>
                </div>
                {!group.isCreator && (
                  <button
                    type="button"
                    onClick={() => onToggleJoin(group.id)}
                    className="text-xs font-semibold text-secondary hover:underline shrink-0 cursor-pointer"
                  >
                    Sair do grupo
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-surface-container-low text-on-surface shadow-sm">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-on-surface">
                    Participe deste grupo de estudos
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Acesse o chat ao vivo, materiais e encontros semanais
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleJoin(group.id)}
                  className="h-9 px-4 rounded-lg bg-secondary text-on-secondary text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Entrar
                </button>
              </div>
            )}

            {/* Quick Bento Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-1 border border-outline-variant/20">
                <div className="flex items-center justify-between text-secondary">
                  <span className="material-symbols-outlined text-[22px]">groups</span>
                  <span className="text-xs text-on-tertiary-container font-semibold tabular-nums">
                    {group.maxMembers ? `${group.maxMembers} vagas` : 'Ilimitado'}
                  </span>
                </div>
                <span className="font-display font-bold text-lg text-on-surface mt-1 tabular-nums">
                  {group.memberCount} alunos
                </span>
                <span className="text-xs text-on-surface-variant">Participantes ativos</span>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-1 border border-outline-variant/20">
                <div className="flex items-center justify-between text-primary">
                  <span className="material-symbols-outlined text-[22px]">school</span>
                  <span className="text-xs text-primary-container font-semibold">Nível</span>
                </div>
                <span className="font-display font-bold text-lg text-on-surface mt-1 truncate">
                  {group.level}
                </span>
                <span className="text-xs text-on-surface-variant">Foco ENEM / Vest</span>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-1 border border-outline-variant/20">
                <div className="flex items-center justify-between text-secondary">
                  <span className="material-symbols-outlined text-[22px]">schedule</span>
                  <span className="text-xs font-semibold text-secondary">{group.dayOfWeek}</span>
                </div>
                <span className="font-display font-bold text-lg text-on-surface mt-1 tabular-nums">
                  {group.time}
                </span>
                <span className="text-xs text-on-surface-variant">Sessão ao vivo</span>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-1 border border-outline-variant/20">
                <div className="flex items-center justify-between text-on-tertiary-container">
                  <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                    bolt
                  </span>
                  <span className="text-xs text-on-tertiary-container font-semibold tabular-nums">
                    +{group.messages.length} msgs
                  </span>
                </div>
                <span className="font-display font-bold text-lg text-on-surface mt-1">
                  Alta energia
                </span>
                <span className="text-xs text-on-surface-variant">Comunidade ativa</span>
              </div>
            </div>

            {/* Sobre o Grupo */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-3 border border-outline-variant/20">
              <h3 className="font-display font-semibold text-base text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">info</span>
                <span>Sobre o grupo</span>
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{group.description}</p>
              <div className="pt-1">
                <span className="text-xs font-semibold text-primary-container uppercase tracking-wider block mb-1">
                  Nosso Objetivo
                </span>
                <p className="text-sm text-on-surface leading-relaxed">{group.objective}</p>
              </div>
              {group.tags.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-2 text-xs text-on-surface-variant font-medium">
                  {group.tags.map((t, i) => (
                    <span key={t}>
                      {t}
                      {i < group.tags.length - 1 && <span className="ml-2">·</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Approvals Callout for Creator */}
            {group.isCreator && group.pendingRequests.length > 0 && (
              <div className="p-4 rounded-xl bg-secondary-fixed/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">person_check</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-on-secondary-fixed">
                      {group.pendingRequests.length} solicitações de entrada
                    </p>
                    <p className="text-xs text-on-secondary-fixed-variant">
                      Aguardando sua autorização
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRequestsModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-surface-container-lowest text-secondary text-xs font-bold shadow-xs hover:bg-surface transition-colors cursor-pointer"
                >
                  Revisar
                </button>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Next Meeting Hero Card */}
            <div className="relative overflow-hidden p-5 rounded-2xl bg-primary-container text-on-primary shadow-md flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary-fixed">
                    Próximo encontro
                  </span>
                  <h3 className="font-display font-bold text-lg text-on-primary mt-1">
                    {group.nextMeetingTitle}
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/10 flex flex-col items-center justify-center text-center shrink-0">
                  <span className="text-[10px] font-bold uppercase text-secondary-fixed leading-none">
                    {group.dayOfWeek}
                  </span>
                  <span className="font-display font-bold text-sm text-on-primary leading-none mt-1 tabular-nums">
                    {group.time}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-primary-fixed-dim">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">alarm</span>
                  {group.nextMeetingDuration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">group</span>
                  {group.memberCount} confirmados
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">videocam</span>
                  {group.platform}
                </span>
              </div>

              {callActive && (
                <div className="p-3 rounded-xl bg-white/15 text-xs flex items-center justify-between gap-2">
                  <span className="font-semibold">Sala de chamada aberta para os membros!</span>
                  <button
                    type="button"
                    onClick={() => setCallActive(false)}
                    className="underline font-semibold cursor-pointer"
                  >
                    Encerrar
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {group.isCreator ? (
                  <button
                    type="button"
                    onClick={() => setCallActive(true)}
                    className="w-full h-11 rounded-xl bg-secondary text-on-secondary text-sm font-semibold flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                      video_call
                    </span>
                    <span>{callActive ? 'Chamada em andamento' : 'Iniciar chamada'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onAddMeetingToAgenda(group);
                      setAddedToAgenda(true);
                    }}
                    className="w-full h-11 rounded-xl bg-surface-container-lowest text-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-container-low transition-all shadow-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px] text-secondary">
                      {addedToAgenda ? 'event_available' : 'calendar_add_on'}
                    </span>
                    <span>
                      {addedToAgenda ? 'Adicionado à sua agenda ✓' : 'Adicionar à minha agenda'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Participantes Preview */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-3 border border-outline-variant/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-base text-on-surface">
                    Participantes
                  </h3>
                  <p className="text-xs text-on-surface-variant">Conheça os colegas de estudo</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('participantes')}
                  className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  Ver todos ({group.memberCount})
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {group.members.slice(0, 3).map((member) => (
                  <div
                    key={member.id}
                    onClick={() => setActiveTab('participantes')}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    <Avatar src={member.avatar} name={member.name} sizeClass="w-9 h-9" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-on-surface truncate">{member.name}</p>
                      <span className="text-[11px] text-secondary truncate block">
                        {member.role}
                      </span>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setActiveTab('participantes')}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors text-left cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs flex items-center justify-center font-bold shrink-0 tabular-nums">
                    +{Math.max(1, group.memberCount - 3)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-on-surface truncate">Outros</p>
                    <span className="text-[11px] text-on-surface-variant truncate block">
                      Estudantes
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Materiais Recentes Preview */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-3 border border-outline-variant/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-base text-on-surface">
                    Materiais recentes
                  </h3>
                  <p className="text-xs text-on-surface-variant">Compartilhados esta semana</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('materiais')}
                  className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  Ver acervo
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {displayedMaterials.slice(0, 3).map((mat) => (
                  <div
                    key={mat.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">description</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-on-surface truncate">{mat.title}</p>
                        <span className="text-[11px] text-on-surface-variant">{mat.formatLabel}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenMaterial(mat.id)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container-highest text-secondary text-xs font-semibold hover:bg-secondary-fixed transition-colors shrink-0 cursor-pointer"
                    >
                      Abrir
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Primary CTA */}
            <div className="p-4 rounded-2xl bg-surface-container-low flex flex-col gap-2">
              {group.isJoined ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('chat')}
                    className="w-full h-12 rounded-xl bg-primary-container text-on-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary transition-all shadow-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">forum</span>
                    <span>Acessar Chat do grupo</span>
                  </button>
                  <p className="text-xs text-on-surface-variant text-center">
                    Você já faz parte. Participe das dúvidas em tempo real!
                  </p>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleJoin(group.id)}
                    className="w-full h-12 rounded-xl bg-secondary text-on-secondary text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-all shadow-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">group_add</span>
                    <span>Entrar no grupo</span>
                  </button>
                  <p className="text-xs text-on-surface-variant text-center">
                    Você poderá conversar com os participantes e acessar todos os arquivos.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CHAT */}
      {activeTab === 'chat' && (
        <div className="max-w-3xl mx-auto w-full flex flex-col gap-4">
          <div className="p-3.5 px-4 rounded-2xl bg-surface-container-lowest shadow-sm flex items-center justify-between gap-3 border border-outline-variant/20">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full bg-on-tertiary-container shrink-0" />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-on-surface truncate">
                  Sala de Estudos — {group.name}
                </h3>
                <p className="text-xs text-on-surface-variant truncate tabular-nums">
                  {group.memberCount} membros · chat colaborativo
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowChatSearch((p) => !p)}
              aria-label="Pesquisar no chat"
              className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">search</span>
            </button>
          </div>

          {showChatSearch && (
            <input
              type="text"
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              placeholder="Buscar mensagens no chat..."
              className="w-full h-10 px-4 rounded-xl bg-surface-container-low text-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
            />
          )}

          <div className="flex flex-col gap-4 min-h-[320px] p-2">
            <div className="flex items-center justify-center my-1">
              <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-semibold">
                Hoje
              </span>
            </div>

            {filteredMessages.map((msg) =>
              msg.isMe ? (
                <div key={msg.id} className="flex items-end flex-col max-w-[85%] self-end">
                  <div className="flex items-baseline gap-1.5 mb-1 px-1">
                    <span className="text-[11px] text-on-surface-variant tabular-nums">
                      {msg.time}
                    </span>
                    <span className="text-xs font-semibold text-primary-container">Você</span>
                  </div>
                  <div className="p-3.5 rounded-2xl rounded-tr-sm bg-primary-container text-on-primary shadow-sm">
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                  <span className="material-symbols-outlined material-symbols-filled text-[14px] text-secondary mt-0.5">
                    done_all
                  </span>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2.5 max-w-[85%] self-start">
                  <Avatar
                    src={msg.senderAvatar}
                    name={msg.senderName}
                    sizeClass="w-8 h-8"
                    className="mt-1"
                  />
                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-1.5 mb-1 px-1">
                      <span className="text-xs font-semibold text-secondary">{msg.senderName}</span>
                      {msg.senderRole && msg.senderRole !== 'Membro' && (
                        <span className="text-[10px] font-semibold text-on-tertiary-container">
                          · {msg.senderRole}
                        </span>
                      )}
                      <span className="text-[11px] text-on-surface-variant tabular-nums">
                        {msg.time}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl rounded-tl-sm bg-surface-container-lowest text-on-surface shadow-sm border border-outline-variant/20">
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Chat Input */}
          <form
            onSubmit={handleSend}
            className="p-2 rounded-2xl bg-surface-container-lowest shadow-md flex items-center gap-2 sticky bottom-2 border border-outline-variant/25"
          >
            <button
              type="button"
              onClick={() => onShareMaterial(group.id)}
              aria-label="Anexar material"
              title="Compartilhar material no grupo"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-surface-container transition-colors shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">attach_file</span>
            </button>
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Digite uma mensagem..."
              className="flex-1 bg-surface-container-low px-3.5 py-2.5 rounded-xl text-sm text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest transition-all"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="w-11 h-11 rounded-xl bg-secondary text-on-secondary flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shrink-0 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                send
              </span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: MATERIAIS */}
      {activeTab === 'materiais' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-surface-container-high shadow-sm">
            <div className="min-w-0">
              <h3 className="font-display font-semibold text-base text-on-surface truncate">
                Acervo Coletivo
              </h3>
              <p className="text-xs text-on-surface-variant truncate tabular-nums">
                {displayedMaterials.length} materiais compartilhados no grupo
              </p>
            </div>
            <button
              type="button"
              onClick={() => onShareMaterial(group.id)}
              className="px-4 py-2 rounded-xl bg-secondary text-on-secondary text-xs font-semibold flex items-center gap-1.5 hover:opacity-95 transition-all shadow-sm shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Compartilhar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayedMaterials.map((mat) => (
              <div
                key={mat.id}
                onClick={() => onOpenMaterial(mat.id)}
                className="p-4 rounded-2xl bg-surface-container-lowest shadow-sm flex items-start justify-between gap-3 border border-outline-variant/20 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">
                      {mat.fileType === 'Vídeo'
                        ? 'smart_display'
                        : mat.fileType === 'PDF'
                          ? 'picture_as_pdf'
                          : 'description'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-secondary block mb-0.5">
                      {mat.category}
                    </span>
                    <h4 className="text-sm font-semibold text-on-surface leading-tight truncate">
                      {mat.title}
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-1">
                      {mat.formatLabel} · Por {mat.author}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMaterial(mat.id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-high text-secondary text-xs font-semibold hover:bg-secondary-fixed transition-colors shrink-0 cursor-pointer"
                >
                  Abrir
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PARTICIPANTES */}
      {activeTab === 'participantes' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-base text-on-surface tabular-nums">
                {group.memberCount} estudantes no grupo
              </h3>
              <p className="text-xs text-on-surface-variant">
                Turma colaborativa ativa de {group.subject.toLowerCase()}
              </p>
            </div>
            <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
              Capacidade: {group.maxMembers ?? 'Livre'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {group.members.map((member) => (
              <div
                key={member.id}
                className="p-3.5 rounded-2xl bg-surface-container-lowest shadow-sm flex items-center justify-between border border-outline-variant/20"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative">
                    <Avatar src={member.avatar} name={member.name} sizeClass="w-11 h-11" />
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-surface-container-lowest ${
                        member.online ? 'bg-on-tertiary-container' : 'bg-outline-variant'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-on-surface truncate">
                        {member.name}
                      </span>
                      <span className="text-[11px] font-semibold text-primary">
                        · {member.role}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant truncate">{member.grade}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  aria-label={`Enviar mensagem para ${member.name}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chat</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Editar Grupo */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/45 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display font-bold text-lg text-on-surface">Editar Grupo</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">
                  Nome do grupo
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-surface-container-low text-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-surface-container text-on-surface text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateGroup(group.id, {
                    name: editName.trim() || group.name,
                    description: editDesc.trim() || group.description,
                  });
                  setEditModalOpen(false);
                }}
                className="flex-1 h-11 rounded-xl bg-primary-container text-on-primary text-sm font-semibold cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Revisar Solicitações */}
      {requestsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/45 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setRequestsModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-on-surface">
                Solicitações de entrada
              </h3>
              <button
                type="button"
                onClick={() => setRequestsModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            {group.pendingRequests.length === 0 ? (
              <p className="text-sm text-on-surface-variant py-4 text-center">
                Nenhuma solicitação pendente no momento.
              </p>
            ) : (
              <div className="space-y-3">
                {group.pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 rounded-xl bg-surface-container-low flex flex-col gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={req.avatar} name={req.name} sizeClass="w-10 h-10" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-on-surface truncate">{req.name}</p>
                        <p className="text-xs text-on-surface-variant">{req.grade}</p>
                      </div>
                    </div>
                    <p className="text-xs text-on-surface-variant italic">“{req.message}”</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onApproveRequest(group.id, req.id, false)}
                        className="flex-1 h-9 rounded-lg bg-surface-container text-on-surface-variant text-xs font-semibold cursor-pointer"
                      >
                        Recusar
                      </button>
                      <button
                        type="button"
                        onClick={() => onApproveRequest(group.id, req.id, true)}
                        className="flex-1 h-9 rounded-lg bg-secondary text-on-secondary text-xs font-semibold cursor-pointer"
                      >
                        Aprovar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Editar Próximo Encontro */}
      {meetingModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/45 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setMeetingModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display font-bold text-lg text-on-surface">
              Agendar próximo encontro
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">
                  Tema do encontro
                </label>
                <input
                  type="text"
                  value={editMeetingTitle}
                  onChange={(e) => setEditMeetingTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-sm text-on-surface outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Horário</label>
                <input
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-sm text-on-surface outline-none tabular-nums"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMeetingModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-surface-container text-on-surface text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateGroup(group.id, {
                    nextMeetingTitle: editMeetingTitle.trim() || group.nextMeetingTitle,
                    time: editTime || group.time,
                    scheduleLabel: `${group.dayOfWeek}, ${editTime || group.time}`,
                  });
                  setMeetingModalOpen(false);
                }}
                className="flex-1 h-11 rounded-xl bg-secondary text-on-secondary text-sm font-semibold cursor-pointer"
              >
                Atualizar encontro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
