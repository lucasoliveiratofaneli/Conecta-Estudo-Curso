import React, { useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AppShell } from './components/AppShell';
import { BrandLogo } from './components/Avatar';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_GROUPS,
  INITIAL_MATERIALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_USER,
  MATERIAL_THUMBS,
} from './data/seedData';
import { auth, googleProvider } from './firebase';
import { AgendaScreen } from './screens/AgendaScreen';
import { AppointmentDetailScreen } from './screens/AppointmentDetailScreen';
import { CreateGroupScreen } from './screens/CreateGroupScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { GroupDetailScreen } from './screens/GroupDetailScreen';
import { GroupsScreen } from './screens/GroupsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MaterialDetailScreen } from './screens/MaterialDetailScreen';
import { MaterialsScreen } from './screens/MaterialsScreen';
import { MaterialSuccessScreen } from './screens/MaterialSuccessScreen';
import { NewAppointmentScreen } from './screens/NewAppointmentScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import {
  approveGroupRequestInFirestore,
  createMaterialInFirestore,
  createStudyGroupInFirestore,
  deleteAppointmentInFirestore,
  ensureUserDocuments,
  incrementMaterialDownloadInFirestore,
  markAllNotificationsReadInFirestore,
  saveAppointmentInFirestore,
  seedInitialWorkspaceIfEmpty,
  sendGroupMessageInFirestore,
  setMaterialInteractionInFirestore,
  subscribeAppointments,
  subscribeMaterials,
  subscribeNotifications,
  subscribeStudyGroups,
  subscribeUserPrivateInfo,
  subscribeUserProfile,
  toggleJoinGroupInFirestore,
  updateStudyGroupInFirestore,
  updateUserProfileInFirestore,
  updateUserSettingsInFirestore,
} from './services/firestoreService';
import {
  AppNotification,
  Appointment,
  AppointmentCategory,
  MainTabId,
  MaterialCategory,
  ScreenId,
  StudyGroup,
  StudyMaterial,
  SubjectKey,
  UserProfile,
  UserSettings,
} from './types';

const MAIN_TABS: MainTabId[] = ['inicio', 'grupos', 'materiais', 'agenda', 'perfil'];

function formatDateDisplayPt(dateIso: string): { short: string; full: string } {
  const parts = dateIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { short: dateIso, full: dateIso };
  }
  const [y, m, d] = parts;
  const dateObj = new Date(y, m - 1, d);
  const months = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];
  const weekdays = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
  ];
  const dd = String(d).padStart(2, '0');
  const monthName = months[m - 1] ?? '';
  const monthCap = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  const weekday = weekdays[dateObj.getDay()] ?? '';

  if (dateIso === '2026-10-05') {
    return {
      short: `Hoje (${dd} de ${monthCap})`,
      full: `${dd} de ${monthName} de ${y} (${weekday})`,
    };
  }
  if (dateIso === '2026-10-06') {
    return {
      short: `Amanhã (${dd} de ${monthCap})`,
      full: `${dd} de ${monthName} de ${y} (${weekday})`,
    };
  }
  return {
    short: `${weekday} (${dd} de ${monthCap})`,
    full: `${dd} de ${monthName} de ${y} (${weekday})`,
  };
}

function addMinutesToTime(timeStr: string, minutesToAdd: number): string {
  const [hRaw, mRaw] = timeStr.split(':').map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return '19:00';
  const total = (hRaw * 60 + mRaw + minutesToAdd) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [authScreenMode, setAuthScreenMode] = useState<'login' | 'cadastro'>('login');
  const pendingPreferredLevelRef = useRef<string | undefined>(undefined);

  const [currentScreen, setCurrentScreen] = useState<ScreenId>('inicio');
  const [activeTab, setActiveTab] = useState<MainTabId>('inicio');
  const [screenHistory, setScreenHistory] = useState<ScreenId[]>([]);

  const [userPublic, setUserPublic] = useState<UserProfile>(INITIAL_USER);
  const [userEmail, setUserEmail] = useState<string>(INITIAL_USER.email);
  const [settings, setSettings] = useState<UserSettings>(INITIAL_SETTINGS);
  const [groups, setGroups] = useState<StudyGroup[]>(INITIAL_GROUPS);
  const [materials, setMaterials] = useState<StudyMaterial[]>(INITIAL_MATERIALS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const [selectedSubject, setSelectedSubject] = useState<SubjectKey | 'all'>('all');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    INITIAL_GROUPS[0]?.id ?? 'grp-mat-equacoes',
  );
  const [groupInitialTab, setGroupInitialTab] = useState<
    'geral' | 'chat' | 'materiais' | 'participantes'
  >('geral');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    INITIAL_MATERIALS[0]?.id ?? 'mat-equacoes',
  );
  const [lastSharedMaterialId, setLastSharedMaterialId] = useState<string>(
    INITIAL_MATERIALS[0]?.id ?? 'mat-equacoes',
  );
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>(
    INITIAL_APPOINTMENTS[0]?.id ?? 'apt-1',
  );
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [runtimeError, setRuntimeError] = useState<Error | null>(null);

  if (runtimeError) {
    throw runtimeError;
  }

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (!fbUser) {
        setWorkspaceReady(false);
        return;
      }
      try {
        await ensureUserDocuments(fbUser, pendingPreferredLevelRef.current);
        pendingPreferredLevelRef.current = undefined;
        await seedInitialWorkspaceIfEmpty(fbUser);
        setWorkspaceReady(true);
      } catch (err) {
        setRuntimeError(err instanceof Error ? err : new Error(String(err)));
      }
    });
    return () => unsub();
  }, []);

  // Attach Firestore onSnapshot listeners ONLY when auth is ready & user is authenticated
  useEffect(() => {
    if (!authReady || !firebaseUser || !workspaceReady) return;

    const uid = firebaseUser.uid;
    const unsubs: (() => void)[] = [];

    try {
      unsubs.push(
        subscribeUserProfile(uid, (profile) => {
          if (profile) setUserPublic(profile);
        }),
      );
      unsubs.push(
        subscribeUserPrivateInfo(uid, (priv) => {
          if (priv) {
            setUserEmail(priv.email);
            setSettings(priv.settings);
          }
        }),
      );
      unsubs.push(
        subscribeStudyGroups(uid, (nextGroups) => {
          if (nextGroups.length > 0) setGroups(nextGroups);
        }),
      );
      unsubs.push(
        subscribeMaterials(uid, (nextMaterials) => {
          if (nextMaterials.length > 0) setMaterials(nextMaterials);
        }),
      );
      unsubs.push(
        subscribeAppointments(uid, (nextAppointments) => {
          setAppointments(nextAppointments);
        }),
      );
      unsubs.push(
        subscribeNotifications(uid, (nextNotifications) => {
          setNotifications(nextNotifications);
        }),
      );
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, workspaceReady]);

  // Sync light / dark / auto theme with <html> class
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'auto' && media.matches);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };
    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  const user: UserProfile = {
    ...userPublic,
    email: userEmail || firebaseUser?.email || INITIAL_USER.email,
  };

  const navigateTo = (
    screen: ScreenId,
    targetId?: string,
    options?: { groupTab?: 'geral' | 'chat' | 'materiais' | 'participantes' },
  ) => {
    if (screen === 'grupo-detalhes' && targetId) {
      setSelectedGroupId(targetId);
      setGroupInitialTab(options?.groupTab ?? 'geral');
    } else if (screen === 'material-detalhes' && targetId) {
      setSelectedMaterialId(targetId);
    } else if (screen === 'material-sucesso' && targetId) {
      setLastSharedMaterialId(targetId);
    } else if (screen === 'compromisso-detalhes' && targetId) {
      setSelectedAppointmentId(targetId);
    } else if (screen === 'novo-compromisso') {
      setEditingAppointmentId(targetId ?? null);
    }

    if ((MAIN_TABS as string[]).includes(screen)) {
      setActiveTab(screen as MainTabId);
      setScreenHistory([]);
    } else {
      setScreenHistory((prev) => [...prev, currentScreen]);
    }

    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    const previous = screenHistory[screenHistory.length - 1];
    if (previous) {
      setScreenHistory((prev) => prev.slice(0, -1));
      if ((MAIN_TABS as string[]).includes(previous)) {
        setActiveTab(previous as MainTabId);
      }
      setCurrentScreen(previous);
    } else {
      setCurrentScreen(activeTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auth Handlers
  const handleGoogleLogin = async () => {
    await signInWithPopup(auth, googleProvider);
    setActiveTab('inicio');
    setScreenHistory([]);
    setCurrentScreen('inicio');
  };

  const handleGoogleRegister = async (preferredLevel: string) => {
    pendingPreferredLevelRef.current = preferredLevel;
    await signInWithPopup(auth, googleProvider);
    setActiveTab('inicio');
    setScreenHistory([]);
    setCurrentScreen('inicio');
  };

  const handleLogout = async () => {
    await signOut(auth);
    setScreenHistory([]);
    setAuthScreenMode('login');
  };

  // Group Handlers
  const handleCreateGroup = async (payload: {
    name: string;
    subject: SubjectKey;
    level: string;
    description: string;
    maxMembers: number | null;
    dayOfWeek: string;
    time: string;
    platform: string;
    objective: string;
  }) => {
    if (!firebaseUser) return;
    try {
      const newId = await createStudyGroupInFirestore(firebaseUser.uid, user, payload);
      setSelectedGroupId(newId);
      setGroupInitialTab('geral');
      setScreenHistory(['grupos']);
      setCurrentScreen('grupo-detalhes');
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleToggleJoinGroup = async (groupId: string) => {
    if (!firebaseUser) return;
    const target = groups.find((g) => g.id === groupId);
    if (!target) return;
    try {
      await toggleJoinGroupInFirestore(firebaseUser.uid, user, target);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSendMessage = async (groupId: string, text: string) => {
    if (!firebaseUser) return;
    const target = groups.find((g) => g.id === groupId);
    if (!target) return;
    try {
      await sendGroupMessageInFirestore(firebaseUser.uid, user, target, text);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleAddMeetingToAgenda = async (group: StudyGroup) => {
    if (!firebaseUser) return;
    const exists = appointments.some((a) => a.groupId === group.id && a.title === group.name);
    if (exists) return;

    const endTime = addMinutesToTime(group.time || '18:00', 60);
    const newApt: Appointment = {
      id: `apt-grp-${Date.now()}`,
      title: group.name,
      subtitle: group.nextMeetingTitle,
      category: 'group',
      categoryLabel: 'Encontro de grupo',
      categoryEmoji: '📚',
      addedByGroup: true,
      groupId: group.id,
      groupName: group.name,
      dateIso: '2026-10-08',
      dateDisplay: 'Quinta-feira (08 de Outubro)',
      fullDateDisplay: '08 de outubro de 2026 (Quinta-feira)',
      timeStart: group.time || '18:00',
      timeEnd: endTime,
      durationLabel: group.nextMeetingDuration || '60 minutos',
      platform: group.platform,
      participantCount: Math.max(1, group.memberCount),
      participantAvatars: group.memberAvatars,
      description: group.objective || group.description,
      reminderEnabled: true,
      reminderAdvance: '30 min antes',
    };

    try {
      await saveAppointmentInFirestore(firebaseUser.uid, newApt, false);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleApproveRequest = async (groupId: string, reqId: string, accept: boolean) => {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    const req = group.pendingRequests.find((r) => r.id === reqId);
    if (!req) return;

    // Seed sample requests exist only in static preview; real Firestore requests have Firestore doc IDs
    const isSeedPreviewReq = reqId.startsWith('req-') || reqId.startsWith('freq-');
    if (isSeedPreviewReq) {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const remaining = g.pendingRequests.filter((r) => r.id !== reqId);
          return {
            ...g,
            pendingRequests: remaining,
            memberCount: accept ? g.memberCount + 1 : g.memberCount,
          };
        }),
      );
      return;
    }

    try {
      await approveGroupRequestInFirestore(group, req, accept);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleUpdateGroup = async (
    groupId: string,
    updates: Partial<
      Pick<StudyGroup, 'name' | 'description' | 'scheduleLabel' | 'nextMeetingTitle' | 'time'>
    >,
  ) => {
    try {
      await updateStudyGroupInFirestore(groupId, updates);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  // Material Handlers
  const handleToggleBookmark = async (materialId: string) => {
    if (!firebaseUser) return;
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) return;
    try {
      await setMaterialInteractionInFirestore(
        firebaseUser.uid,
        materialId,
        !mat.isBookmarked,
        mat.isLiked,
      );
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleToggleLike = async (materialId: string) => {
    if (!firebaseUser) return;
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) return;
    try {
      await setMaterialInteractionInFirestore(
        firebaseUser.uid,
        materialId,
        mat.isBookmarked,
        !mat.isLiked,
      );
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleDownloadMaterial = async (materialId: string) => {
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) return;
    try {
      await incrementMaterialDownloadInFirestore(materialId, mat.downloads);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleShareMaterial = async (input: {
    title: string;
    subject: SubjectKey;
    category: MaterialCategory;
    fileType: 'PDF' | 'DOCX' | 'Vídeo' | 'Link';
    groupId: string;
    description: string;
    fileSizeOrDuration: string;
    externalUrl?: string;
  }) => {
    if (!firebaseUser) return;
    const linkedGroup = groups.find((g) => g.id === input.groupId) ?? groups[0];
    if (!linkedGroup) return;

    const thumbMap: Record<string, string> = {
      Matemática: MATERIAL_THUMBS.math,
      Biologia: MATERIAL_THUMBS.bio,
      História: MATERIAL_THUMBS.hist,
      Química: MATERIAL_THUMBS.chem,
    };

    const badgeMap: Record<MaterialCategory, string> = {
      Exercícios: 'Exercício',
      Resumos: 'Resumo',
      Apostilas: 'Apostila',
      Vídeos: 'Vídeo',
      Links: 'Link',
      Provas: 'Prova',
    };

    const newId = `mat-${Date.now()}`;
    const slug = `conecta.estudo/m/${input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 18)}`;

    try {
      await createMaterialInFirestore(firebaseUser.uid, user, {
        id: newId,
        title: input.title,
        subject: input.subject,
        level: user.level,
        category: input.category,
        badgeLabel: badgeMap[input.category],
        description: input.description,
        date: '05/10/2026',
        formatLabel: `${input.fileType} • ${input.fileSizeOrDuration}`,
        fileType: input.fileType,
        fileSizeOrDuration: input.fileSizeOrDuration,
        pages: input.fileType === 'PDF' || input.fileType === 'DOCX' ? 5 : 0,
        groupId: linkedGroup.id,
        groupName: linkedGroup.name,
        thumbnail: thumbMap[input.subject] ?? MATERIAL_THUMBS.math,
        videoThumbnail: input.fileType === 'Vídeo' ? MATERIAL_THUMBS.videoBoard : undefined,
        externalUrl: input.externalUrl,
        tags: [input.subject, input.category, 'Colaborativo'],
        shareSlug: slug,
      });

      await setMaterialInteractionInFirestore(firebaseUser.uid, newId, true, false);
      navigateTo('material-sucesso', newId);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  // Appointment Handlers
  const handleSaveAppointment = async (data: {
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
  }) => {
    if (!firebaseUser) return;

    const metaMap: Record<AppointmentCategory, { label: string; emoji: string }> = {
      group: { label: 'Encontro de grupo', emoji: '📚' },
      exam: { label: 'Prova', emoji: '📝' },
      study: { label: 'Sessão de estudo', emoji: '📖' },
      assignment: { label: 'Trabalho', emoji: '📌' },
      other: { label: 'Atividade', emoji: '✨' },
    };

    const linkedGroup = data.groupId ? groups.find((g) => g.id === data.groupId) : undefined;
    const { short, full } = formatDateDisplayPt(data.dateIso);
    const timeEnd = addMinutesToTime(data.timeStart, data.durationMinutes);
    const meta = metaMap[data.category];
    const existingApt = data.id ? appointments.find((a) => a.id === data.id) : undefined;

    const aptPayload: Appointment = {
      id: data.id ?? `apt-${Date.now()}`,
      title: data.title,
      subtitle: linkedGroup
        ? `Atividade vinculada a ${linkedGroup.name}`
        : 'Compromisso pessoal de estudos',
      category: data.category,
      categoryLabel: meta.label,
      categoryEmoji: meta.emoji,
      addedByGroup: Boolean(linkedGroup),
      groupId: linkedGroup?.id,
      groupName: linkedGroup?.name,
      dateIso: data.dateIso,
      dateDisplay: short,
      fullDateDisplay: full,
      timeStart: data.timeStart,
      timeEnd,
      durationLabel: data.durationLabel,
      platform: linkedGroup ? linkedGroup.platform : 'Estudo individual',
      participantCount: linkedGroup ? Math.max(1, linkedGroup.memberCount) : 1,
      participantAvatars: linkedGroup ? linkedGroup.memberAvatars : [user.avatar],
      description: data.description,
      reminderEnabled: data.reminderEnabled,
      reminderAdvance: data.reminderAdvance,
      isUrgent: data.category === 'exam',
      linkedMaterialId: existingApt?.linkedMaterialId,
    };

    try {
      await saveAppointmentInFirestore(firebaseUser.uid, aptPayload, Boolean(data.id));
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (!firebaseUser) return;
    try {
      await deleteAppointmentInFirestore(firebaseUser.uid, appointmentId);
      setActiveTab('agenda');
      setScreenHistory([]);
      setCurrentScreen('agenda');
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  // Profile & Settings Handlers
  const handleAddFavoriteSubject = async (subject: string) => {
    if (!firebaseUser || user.favoriteSubjects.includes(subject)) return;
    try {
      await updateUserProfileInFirestore(firebaseUser.uid, {
        favoriteSubjects: [...user.favoriteSubjects, subject],
      });
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleRemoveFavoriteSubject = async (subject: string) => {
    if (!firebaseUser) return;
    try {
      await updateUserProfileInFirestore(firebaseUser.uid, {
        favoriteSubjects: user.favoriteSubjects.filter((s) => s !== subject),
      });
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    if (!firebaseUser) return;
    try {
      await updateUserProfileInFirestore(firebaseUser.uid, updated);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleUpdateSettings = async (nextSettings: UserSettings) => {
    setSettings(nextSettings);
    if (!firebaseUser) return;
    try {
      await updateUserSettingsInFirestore(firebaseUser.uid, nextSettings);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleMarkAllRead = async () => {
    if (!firebaseUser) return;
    try {
      await markAllNotificationsReadInFirestore(firebaseUser.uid, notifications);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  // Loading state while Firebase Auth initializes
  if (!authReady || (firebaseUser && !workspaceReady)) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center p-6 gap-4">
        <div className="w-14 h-14 rounded-2xl bg-surface-container-lowest shadow-md flex items-center justify-center p-2.5">
          <BrandLogo className="w-full h-full" />
        </div>
        <div className="text-center space-y-1">
          <h1 className="font-display font-bold text-lg text-primary-container">Conecta Estudo</h1>
          <p className="text-xs text-on-surface-variant">Conectando ao seu ambiente acadêmico...</p>
        </div>
      </div>
    );
  }

  // Auth Gate Screens
  if (!firebaseUser) {
    if (authScreenMode === 'cadastro') {
      return (
        <RegisterScreen
          onGoogleRegister={handleGoogleRegister}
          onGoToLogin={() => setAuthScreenMode('login')}
        />
      );
    }
    return (
      <LoginScreen
        onGoogleLogin={handleGoogleLogin}
        onGoToRegister={() => setAuthScreenMode('cadastro')}
      />
    );
  }

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0];
  const activeMaterial = materials.find((m) => m.id === selectedMaterialId) ?? materials[0];
  const lastSharedMaterial =
    materials.find((m) => m.id === lastSharedMaterialId) ?? materials[0];
  const activeAppointment =
    appointments.find((a) => a.id === selectedAppointmentId) ?? appointments[0];
  const editingAppointment = editingAppointmentId
    ? appointments.find((a) => a.id === editingAppointmentId)
    : undefined;

  const isStackScreen = !(MAIN_TABS as string[]).includes(currentScreen);

  const pageTitleMap: Record<ScreenId, string> = {
    login: 'Login',
    cadastro: 'Cadastro',
    inicio: 'Início',
    grupos: 'Grupos de Estudo',
    'criar-grupo': 'Criar Grupo',
    'grupo-detalhes': activeGroup?.name ?? 'Detalhes do Grupo',
    materiais: 'Materiais de Estudo',
    'material-detalhes': activeMaterial?.title ?? 'Visualizar Material',
    'material-sucesso': 'Material Compartilhado',
    agenda: 'Minha Agenda',
    'novo-compromisso': editingAppointment ? 'Editar Compromisso' : 'Novo Compromisso',
    'compromisso-detalhes': activeAppointment?.title ?? 'Detalhes do Compromisso',
    perfil: 'Meu Perfil',
    'editar-perfil': 'Editar Perfil',
    configuracoes: 'Configurações',
  };

  const sharedByUserCount = materials.filter(
    (m) => m.author === user.name || m.author === 'Ana Souza',
  ).length;

  return (
    <AppShell
      currentScreen={currentScreen}
      activeTab={activeTab}
      pageTitle={pageTitleMap[currentScreen]}
      isStackScreen={isStackScreen}
      user={user}
      notifications={notifications}
      onNavigate={(screen, id) => navigateTo(screen, id)}
      onBack={handleBack}
      onMarkAllRead={handleMarkAllRead}
    >
      {currentScreen === 'inicio' && (
        <HomeScreen
          user={user}
          groups={groups}
          onSelectSubject={(subj) => {
            setSelectedSubject(subj);
            navigateTo('grupos');
          }}
          onOpenGroup={(groupId) => navigateTo('grupo-detalhes', groupId)}
          onGoToGroups={() => {
            setSelectedSubject('all');
            navigateTo('grupos');
          }}
          onCreateGroup={() => navigateTo('criar-grupo')}
        />
      )}

      {currentScreen === 'grupos' && (
        <GroupsScreen
          groups={groups}
          selectedSubject={selectedSubject}
          onChangeSubject={setSelectedSubject}
          onOpenGroup={(groupId) => navigateTo('grupo-detalhes', groupId)}
          onCreateGroup={() => navigateTo('criar-grupo')}
        />
      )}

      {currentScreen === 'criar-grupo' && (
        <CreateGroupScreen onCreate={handleCreateGroup} onCancel={handleBack} />
      )}

      {currentScreen === 'grupo-detalhes' && activeGroup && (
        <GroupDetailScreen
          key={`${activeGroup.id}-${groupInitialTab}`}
          group={activeGroup}
          materials={materials}
          initialTab={groupInitialTab}
          onToggleJoin={handleToggleJoinGroup}
          onSendMessage={handleSendMessage}
          onAddMeetingToAgenda={handleAddMeetingToAgenda}
          onOpenMaterial={(matId) => navigateTo('material-detalhes', matId)}
          onShareMaterial={() => navigateTo('materiais')}
          onApproveRequest={handleApproveRequest}
          onUpdateGroup={handleUpdateGroup}
        />
      )}

      {currentScreen === 'materiais' && (
        <MaterialsScreen
          materials={materials}
          groups={groups}
          onOpenMaterial={(matId) => navigateTo('material-detalhes', matId)}
          onToggleBookmark={handleToggleBookmark}
          onShareMaterial={handleShareMaterial}
        />
      )}

      {currentScreen === 'material-detalhes' && activeMaterial && (
        <MaterialDetailScreen
          material={activeMaterial}
          onOpenGroup={(groupId, tab) =>
            navigateTo('grupo-detalhes', groupId, {
              groupTab: tab === 'chat' ? 'chat' : 'geral',
            })
          }
          onToggleBookmark={handleToggleBookmark}
          onToggleLike={handleToggleLike}
          onDownload={handleDownloadMaterial}
        />
      )}

      {currentScreen === 'material-sucesso' && lastSharedMaterial && (
        <MaterialSuccessScreen
          material={lastSharedMaterial}
          onViewMaterial={(matId) => navigateTo('material-detalhes', matId)}
          onBackToMaterials={() => navigateTo('materiais')}
        />
      )}

      {currentScreen === 'agenda' && (
        <AgendaScreen
          appointments={appointments}
          onNewAppointment={() => navigateTo('novo-compromisso')}
          onOpenAppointment={(aptId) => navigateTo('compromisso-detalhes', aptId)}
          onOpenGroup={(groupId) => navigateTo('grupo-detalhes', groupId)}
          onExploreGroups={() => navigateTo('grupos')}
        />
      )}

      {currentScreen === 'novo-compromisso' && (
        <NewAppointmentScreen
          groups={groups}
          editingAppointment={editingAppointment}
          onSave={handleSaveAppointment}
          onBackToAgenda={() => navigateTo('agenda')}
        />
      )}

      {currentScreen === 'compromisso-detalhes' && activeAppointment && (
        <AppointmentDetailScreen
          appointment={activeAppointment}
          linkedMaterial={materials.find((m) => m.id === activeAppointment.linkedMaterialId)}
          onOpenGroup={(groupId) => navigateTo('grupo-detalhes', groupId)}
          onOpenMaterial={(matId) => navigateTo('material-detalhes', matId)}
          onEdit={(aptId) => navigateTo('novo-compromisso', aptId)}
          onDelete={handleDeleteAppointment}
        />
      )}

      {currentScreen === 'perfil' && (
        <ProfileScreen
          user={user}
          groups={groups}
          sharedMaterialsCount={sharedByUserCount}
          upcomingAppointmentsCount={appointments.length}
          onEditProfile={() => navigateTo('editar-perfil')}
          onOpenGroup={(groupId) => navigateTo('grupo-detalhes', groupId)}
          onSeeAllGroups={() => navigateTo('grupos')}
          onOpenSettings={() => navigateTo('configuracoes')}
          onAddFavoriteSubject={handleAddFavoriteSubject}
          onRemoveFavoriteSubject={handleRemoveFavoriteSubject}
          onLogout={handleLogout}
        />
      )}

      {currentScreen === 'editar-perfil' && (
        <EditProfileScreen
          user={user}
          onSave={handleUpdateProfile}
          onCancel={handleBack}
        />
      )}

      {currentScreen === 'configuracoes' && (
        <SettingsScreen
          user={user}
          settings={settings}
          onEditProfile={() => navigateTo('editar-perfil')}
          onUpdateSettings={handleUpdateSettings}
          onLogout={handleLogout}
        />
      )}
    </AppShell>
  );
}
