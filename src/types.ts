export type ScreenId =
  | 'login'
  | 'cadastro'
  | 'inicio'
  | 'grupos'
  | 'criar-grupo'
  | 'grupo-detalhes'
  | 'materiais'
  | 'material-detalhes'
  | 'material-sucesso'
  | 'agenda'
  | 'novo-compromisso'
  | 'compromisso-detalhes'
  | 'perfil'
  | 'editar-perfil'
  | 'configuracoes';

export type MainTabId = 'inicio' | 'grupos' | 'materiais' | 'agenda' | 'perfil';

export type SubjectKey =
  | 'Matemática'
  | 'Biologia'
  | 'História'
  | 'Português'
  | 'Física'
  | 'Química'
  | 'Outra';

export type ThemeMode = 'light' | 'dark' | 'auto';

export interface UserProfile {
  name: string;
  email: string;
  level: string;
  bio: string;
  avatar: string;
  focusAreas: string[];
  favoriteSubjects: string[];
  academicPoints: number;
}

export interface GroupMember {
  id: string;
  name: string;
  role: 'Criador' | 'Admin' | 'Membro';
  grade: string;
  avatar: string;
  online: boolean;
  joinedAgo: string;
}

export interface PendingRequest {
  id: string;
  name: string;
  grade: string;
  avatar: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole?: 'Admin' | 'Criador' | 'Membro';
  senderAvatar?: string;
  time: string;
  text: string;
  isMe?: boolean;
  attachmentName?: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  subject: SubjectKey;
  level: string;
  description: string;
  objective: string;
  memberCount: number;
  maxMembers: number | null;
  scheduleLabel: string;
  dayOfWeek: string;
  time: string;
  platform: string;
  featureLabel: string;
  featureIcon: string;
  isJoined: boolean;
  isCreator: boolean;
  isActiveNow: boolean;
  tags: string[];
  nextMeetingTitle: string;
  nextMeetingDuration: string;
  memberAvatars: string[];
  members: GroupMember[];
  pendingRequests: PendingRequest[];
  messages: ChatMessage[];
}

export type MaterialCategory =
  | 'Exercícios'
  | 'Resumos'
  | 'Apostilas'
  | 'Vídeos'
  | 'Links'
  | 'Provas';

export interface StudyMaterial {
  id: string;
  title: string;
  subject: SubjectKey | string;
  level: string;
  category: MaterialCategory;
  badgeLabel: string;
  description: string;
  author: string;
  authorAvatar: string;
  date: string;
  formatLabel: string;
  fileType: 'PDF' | 'DOCX' | 'Vídeo' | 'Link';
  fileSizeOrDuration: string;
  pages?: number;
  downloads: number;
  completions: number;
  groupId: string;
  groupName: string;
  thumbnail: string;
  videoThumbnail?: string;
  externalUrl?: string;
  tags: string[];
  isBookmarked: boolean;
  isLiked: boolean;
  shareSlug: string;
}

export type AppointmentCategory = 'group' | 'exam' | 'study' | 'assignment' | 'other';

export interface Appointment {
  id: string;
  title: string;
  subtitle: string;
  category: AppointmentCategory;
  categoryLabel: string;
  categoryEmoji: string;
  addedByGroup: boolean;
  groupId?: string;
  groupName?: string;
  dateIso: string; // e.g. '2026-10-05'
  dateDisplay: string; // e.g. 'Hoje (05 de Outubro)'
  fullDateDisplay: string; // e.g. '05 de outubro de 2026 (Segunda-feira)'
  timeStart: string;
  timeEnd: string;
  durationLabel: string;
  platform: string;
  participantCount: number;
  participantAvatars: string[];
  description: string;
  reminderEnabled: boolean;
  reminderAdvance: string;
  isUrgent?: boolean;
  linkedMaterialId?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  icon: string;
  targetScreen?: ScreenId;
  targetId?: string;
}

export interface UserSettings {
  notifications: {
    groupMessages: boolean;
    newMaterials: boolean;
    meetingReminders: boolean;
    groupInvites: boolean;
  };
  privacy: {
    visibleOnCampus: boolean;
    showGroupsOnProfile: boolean;
    allowDirectInvites: boolean;
  };
  theme: ThemeMode;
}
