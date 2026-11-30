import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AVATARS,
  INITIAL_APPOINTMENTS,
  INITIAL_GROUPS,
  INITIAL_MATERIALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_USER,
} from '../data/seedData';
import {
  BLUEPRINT_LIMITS,
  OperationType,
  db,
  handleFirestoreError,
  sanitizeDocId,
  truncateText,
} from '../firebase';
import {
  AppNotification,
  Appointment,
  ChatMessage,
  GroupMember,
  MaterialCategory,
  PendingRequest,
  StudyGroup,
  StudyMaterial,
  SubjectKey,
  UserProfile,
  UserSettings,
} from '../types';

export interface UserPrivateData {
  email: string;
  settings: UserSettings;
}

export async function ensureUserDocuments(
  firebaseUser: User,
  preferredLevel?: string,
): Promise<void> {
  const uid = firebaseUser.uid;
  const publicPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  let publicSnap;
  try {
    publicSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, publicPath);
  }

  if (!publicSnap.exists()) {
    const displayName = truncateText(
      firebaseUser.displayName || INITIAL_USER.name,
      BLUEPRINT_LIMITS.userNameMax,
    );
    const avatarUrl = truncateText(
      firebaseUser.photoURL || AVATARS.lucas,
      BLUEPRINT_LIMITS.avatarMax,
    );
    const level = truncateText(
      preferredLevel || INITIAL_USER.level,
      BLUEPRINT_LIMITS.userLevelMax,
    );

    try {
      await setDoc(doc(db, 'users', uid), {
        uid,
        name: displayName,
        level,
        bio: truncateText(INITIAL_USER.bio, BLUEPRINT_LIMITS.userBioMax),
        avatar: avatarUrl,
        focusAreas: INITIAL_USER.focusAreas.slice(0, BLUEPRINT_LIMITS.focusAreasMaxCount),
        favoriteSubjects: INITIAL_USER.favoriteSubjects.slice(
          0,
          BLUEPRINT_LIMITS.favoriteSubjectsMaxCount,
        ),
        academicPoints: INITIAL_USER.academicPoints,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, publicPath);
    }
  }

  let privateSnap;
  try {
    privateSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  if (!privateSnap.exists()) {
    try {
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        uid,
        email: truncateText(firebaseUser.email || 'estudante@conecta.br', BLUEPRINT_LIMITS.emailMax),
        settings: INITIAL_SETTINGS,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  }
}

export async function seedInitialWorkspaceIfEmpty(firebaseUser: User): Promise<void> {
  const uid = firebaseUser.uid;
  const userName = truncateText(
    firebaseUser.displayName || INITIAL_USER.name,
    BLUEPRINT_LIMITS.userNameMax,
  );
  const userAvatar = truncateText(
    firebaseUser.photoURL || AVATARS.lucas,
    BLUEPRINT_LIMITS.avatarMax,
  );

  // 1. Seed public studyGroups & starter materials if empty
  let existingGroupsSnap;
  try {
    existingGroupsSnap = await getDocs(
      query(collection(db, 'studyGroups'), where('isPublic', '==', true), limit(1)),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studyGroups');
  }

  if (existingGroupsSnap.empty) {
    try {
      const batch = writeBatch(db);
      for (const g of INITIAL_GROUPS) {
        const groupRef = doc(db, 'studyGroups', g.id);
        batch.set(groupRef, {
          id: g.id,
          name: truncateText(g.name, BLUEPRINT_LIMITS.groupNameMax),
          subject: g.subject,
          level: g.level,
          description: truncateText(g.description, BLUEPRINT_LIMITS.groupDescMax),
          objective: truncateText(g.objective, BLUEPRINT_LIMITS.groupObjectiveMax),
          creatorUid: uid,
          creatorName: userName,
          memberCount: g.isJoined ? Math.max(1, g.memberCount) : g.memberCount,
          maxMembers: g.maxMembers ?? 0,
          scheduleLabel: g.scheduleLabel,
          dayOfWeek: g.dayOfWeek,
          time: g.time,
          platform: g.platform,
          featureLabel: g.featureLabel,
          featureIcon: g.featureIcon,
          isActiveNow: g.isActiveNow,
          isPublic: true,
          tags: g.tags.slice(0, BLUEPRINT_LIMITS.tagsMaxCount),
          nextMeetingTitle: truncateText(g.nextMeetingTitle, BLUEPRINT_LIMITS.groupNextMeetingMax),
          nextMeetingDuration: g.nextMeetingDuration,
          memberAvatars: g.memberAvatars.slice(0, BLUEPRINT_LIMITS.avatarsPreviewMaxCount),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (g.isJoined) {
          const memberRef = doc(db, 'studyGroups', g.id, 'members', uid);
          batch.set(memberRef, {
            uid,
            groupId: g.id,
            name: userName,
            role: 'Criador',
            grade: INITIAL_USER.level,
            avatar: userAvatar,
            online: true,
            joinedAgo: 'Entrou agora',
            joinedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'studyGroups');
    }

    // Seed starter materials after groups exist (satisfies relational exists() rule)
    try {
      const matBatch = writeBatch(db);
      for (const m of INITIAL_MATERIALS) {
        const matRef = doc(db, 'materials', m.id);
        matBatch.set(matRef, {
          id: m.id,
          title: truncateText(m.title, BLUEPRINT_LIMITS.materialTitleMax),
          subject: m.subject,
          level: m.level,
          category: m.category,
          badgeLabel: m.badgeLabel,
          description: truncateText(m.description, BLUEPRINT_LIMITS.materialDescMax),
          authorUid: uid,
          author: m.author,
          authorAvatar: m.authorAvatar,
          date: m.date,
          formatLabel: m.formatLabel,
          fileType: m.fileType,
          fileSizeOrDuration: m.fileSizeOrDuration,
          pages: m.pages ?? 0,
          downloads: m.downloads,
          completions: m.completions,
          groupId: m.groupId,
          groupName: m.groupName,
          thumbnail: m.thumbnail,
          ...(m.videoThumbnail ? { videoThumbnail: m.videoThumbnail } : {}),
          ...(m.externalUrl ? { externalUrl: m.externalUrl } : {}),
          tags: m.tags.slice(0, BLUEPRINT_LIMITS.tagsMaxCount),
          shareSlug: m.shareSlug,
          isPublic: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await matBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'materials');
    }
  }

  // 2. Seed starter personal appointments if user has none
  const aptPath = `users/${uid}/appointments`;
  let aptSnap;
  try {
    aptSnap = await getDocs(query(collection(db, aptPath), where('uid', '==', uid), limit(1)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, aptPath);
  }

  if (aptSnap.empty) {
    try {
      const aptBatch = writeBatch(db);
      for (const apt of INITIAL_APPOINTMENTS) {
        const ref = doc(db, 'users', uid, 'appointments', apt.id);
        aptBatch.set(ref, {
          id: apt.id,
          uid,
          title: truncateText(apt.title, BLUEPRINT_LIMITS.appointmentTitleMax),
          subtitle: apt.subtitle,
          category: apt.category,
          categoryLabel: apt.categoryLabel,
          categoryEmoji: apt.categoryEmoji,
          addedByGroup: apt.addedByGroup,
          ...(apt.groupId ? { groupId: apt.groupId } : {}),
          ...(apt.groupName ? { groupName: apt.groupName } : {}),
          dateIso: apt.dateIso,
          dateDisplay: apt.dateDisplay,
          fullDateDisplay: apt.fullDateDisplay,
          timeStart: apt.timeStart,
          timeEnd: apt.timeEnd,
          durationLabel: apt.durationLabel,
          platform: apt.platform,
          participantCount: apt.participantCount,
          participantAvatars: apt.participantAvatars.slice(
            0,
            BLUEPRINT_LIMITS.avatarsPreviewMaxCount,
          ),
          description: truncateText(apt.description, BLUEPRINT_LIMITS.appointmentDescMax),
          reminderEnabled: apt.reminderEnabled,
          reminderAdvance: apt.reminderAdvance,
          isUrgent: Boolean(apt.isUrgent),
          ...(apt.linkedMaterialId ? { linkedMaterialId: apt.linkedMaterialId } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await aptBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, aptPath);
    }
  }

  // 3. Seed starter notifications if user has none
  const notPath = `users/${uid}/notifications`;
  let notSnap;
  try {
    notSnap = await getDocs(query(collection(db, notPath), where('uid', '==', uid), limit(1)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notPath);
  }

  if (notSnap.empty) {
    try {
      const notBatch = writeBatch(db);
      for (const n of INITIAL_NOTIFICATIONS) {
        const ref = doc(db, 'users', uid, 'notifications', n.id);
        notBatch.set(ref, {
          id: n.id,
          uid,
          title: n.title,
          body: n.body,
          time: n.time,
          unread: n.unread,
          icon: n.icon,
          ...(n.targetScreen ? { targetScreen: n.targetScreen } : {}),
          ...(n.targetId ? { targetId: n.targetId } : {}),
          createdAt: serverTimestamp(),
        });
      }
      await notBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, notPath);
    }
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
): () => void {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        name: String(d.name ?? INITIAL_USER.name),
        email: '',
        level: String(d.level ?? INITIAL_USER.level),
        bio: String(d.bio ?? ''),
        avatar: String(d.avatar ?? AVATARS.lucas),
        focusAreas: Array.isArray(d.focusAreas) ? d.focusAreas : [],
        favoriteSubjects: Array.isArray(d.favoriteSubjects) ? d.favoriteSubjects : [],
        academicPoints: Number(d.academicPoints ?? 0),
      });
    },
    (error) => handleFirestoreError(error, OperationType.GET, path),
  );
}

export function subscribeUserPrivateInfo(
  uid: string,
  onData: (priv: UserPrivateData | null) => void,
): () => void {
  const path = `users/${uid}/private/info`;
  return onSnapshot(
    doc(db, 'users', uid, 'private', 'info'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        email: String(d.email ?? ''),
        settings: (d.settings as UserSettings) ?? INITIAL_SETTINGS,
      });
    },
    (error) => handleFirestoreError(error, OperationType.GET, path),
  );
}

export function subscribeStudyGroups(
  uid: string,
  onData: (groups: StudyGroup[]) => void,
): () => void {
  const groupsQuery = query(collection(db, 'studyGroups'), where('isPublic', '==', true));
  let subUnsubs: (() => void)[] = [];
  let rawGroups: Record<string, Record<string, unknown>> = {};
  const membersMap: Record<string, GroupMember[]> = {};
  const messagesMap: Record<string, ChatMessage[]> = {};
  const requestsMap: Record<string, PendingRequest[]> = {};
  const joinedSet = new Set<string>();

  const emit = () => {
    const list: StudyGroup[] = Object.entries(rawGroups).map(([id, d]) => {
      const seedFallback = INITIAL_GROUPS.find((sg) => sg.id === id);
      const fsMembers = membersMap[id] ?? [];
      const fsMessages = messagesMap[id] ?? [];
      const fsRequests = requestsMap[id] ?? [];

      const mergedMembers: GroupMember[] = [
        ...fsMembers,
        ...(seedFallback?.members.filter(
          (sm) => !fsMembers.some((fm) => fm.name === sm.name),
        ) ?? []),
      ];

      const mergedMessages: ChatMessage[] = [
        ...(seedFallback?.messages ?? []),
        ...fsMessages,
      ];

      return {
        id,
        name: String(d.name ?? ''),
        subject: (d.subject as SubjectKey) ?? 'Matemática',
        level: String(d.level ?? 'Ensino Médio'),
        description: String(d.description ?? ''),
        objective: String(d.objective ?? ''),
        memberCount: Number(d.memberCount ?? 1),
        maxMembers: Number(d.maxMembers ?? 0) === 0 ? null : Number(d.maxMembers),
        scheduleLabel: String(d.scheduleLabel ?? ''),
        dayOfWeek: String(d.dayOfWeek ?? ''),
        time: String(d.time ?? ''),
        platform: String(d.platform ?? 'Google Meet'),
        featureLabel: String(d.featureLabel ?? 'Chat ativo no app'),
        featureIcon: String(d.featureIcon ?? 'forum'),
        isJoined: joinedSet.has(id),
        isCreator: String(d.creatorUid ?? '') === uid,
        isActiveNow: Boolean(d.isActiveNow),
        tags: Array.isArray(d.tags) ? (d.tags as string[]) : [],
        nextMeetingTitle: String(d.nextMeetingTitle ?? ''),
        nextMeetingDuration: String(d.nextMeetingDuration ?? '60 minutos'),
        memberAvatars: Array.isArray(d.memberAvatars) ? (d.memberAvatars as string[]) : [],
        members: mergedMembers,
        pendingRequests: fsRequests.length > 0 ? fsRequests : (seedFallback?.pendingRequests ?? []),
        messages: mergedMessages,
      };
    });
    onData(list);
  };

  const clearSubListeners = () => {
    subUnsubs.forEach((u) => u());
    subUnsubs = [];
  };

  const unsubGroups = onSnapshot(
    groupsQuery,
    (snapshot) => {
      clearSubListeners();
      rawGroups = {};
      joinedSet.clear();

      snapshot.docs.forEach((docSnap) => {
        const id = docSnap.id;
        const d = docSnap.data();
        rawGroups[id] = d;

        // Subscribe to members subcollection
        const mPath = `studyGroups/${id}/members`;
        const unsubMembers = onSnapshot(
          query(collection(db, mPath), where('groupId', '==', id)),
          (mSnap) => {
            const list: GroupMember[] = [];
            let userIsMember = false;
            mSnap.docs.forEach((mDoc) => {
              const md = mDoc.data();
              if (mDoc.id === uid || md.uid === uid) userIsMember = true;
              list.push({
                id: mDoc.id,
                name: mDoc.id === uid ? `${String(md.name)} (Você)` : String(md.name),
                role: (md.role as GroupMember['role']) ?? 'Membro',
                grade: String(md.grade ?? ''),
                avatar: String(md.avatar ?? ''),
                online: Boolean(md.online),
                joinedAgo: String(md.joinedAgo ?? 'Membro'),
              });
            });
            if (userIsMember) joinedSet.add(id);
            else joinedSet.delete(id);
            membersMap[id] = list;
            emit();
          },
          (error) => handleFirestoreError(error, OperationType.LIST, mPath),
        );
        subUnsubs.push(unsubMembers);

        // Subscribe to messages subcollection
        const msgPath = `studyGroups/${id}/messages`;
        const unsubMessages = onSnapshot(
          query(collection(db, msgPath), where('groupId', '==', id)),
          (msgSnap) => {
            const msgs: ChatMessage[] = msgSnap.docs
              .map((msgDoc) => {
                const md = msgDoc.data();
                const createdMillis =
                  md.createdAt && typeof md.createdAt.toMillis === 'function'
                    ? md.createdAt.toMillis()
                    : 0;
                return {
                  sortKey: createdMillis,
                  msg: {
                    id: msgDoc.id,
                    senderName: md.senderUid === uid ? 'Você' : String(md.senderName ?? ''),
                    senderRole: (md.senderRole as ChatMessage['senderRole']) ?? 'Membro',
                    senderAvatar: String(md.senderAvatar ?? ''),
                    time: String(md.time ?? ''),
                    text: String(md.text ?? ''),
                    isMe: md.senderUid === uid,
                    attachmentName: md.attachmentName ? String(md.attachmentName) : undefined,
                  },
                };
              })
              .sort((a, b) => a.sortKey - b.sortKey)
              .map((entry) => entry.msg);
            messagesMap[id] = msgs;
            emit();
          },
          (error) => handleFirestoreError(error, OperationType.LIST, msgPath),
        );
        subUnsubs.push(unsubMessages);

        // Subscribe to requests only if user is creator
        if (String(d.creatorUid ?? '') === uid) {
          const reqPath = `studyGroups/${id}/requests`;
          const unsubReqs = onSnapshot(
            query(collection(db, reqPath), where('creatorUid', '==', uid)),
            (reqSnap) => {
              requestsMap[id] = reqSnap.docs.map((rDoc) => {
                const rd = rDoc.data();
                return {
                  id: rDoc.id,
                  name: String(rd.name ?? ''),
                  grade: String(rd.grade ?? ''),
                  avatar: String(rd.avatar ?? ''),
                  message: String(rd.message ?? ''),
                };
              });
              emit();
            },
            (error) => handleFirestoreError(error, OperationType.LIST, reqPath),
          );
          subUnsubs.push(unsubReqs);
        }
      });

      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'studyGroups'),
  );

  return () => {
    unsubGroups();
    clearSubListeners();
  };
}

export function subscribeMaterials(
  uid: string,
  onData: (materials: StudyMaterial[]) => void,
): () => void {
  let rawMaterials: Record<string, Record<string, unknown>> = {};
  let interactions: Record<string, { isBookmarked: boolean; isLiked: boolean }> = {};

  const emit = () => {
    const list: StudyMaterial[] = Object.entries(rawMaterials).map(([id, d]) => {
      const inter = interactions[id];
      const seedMatch = INITIAL_MATERIALS.find((sm) => sm.id === id);
      return {
        id,
        title: String(d.title ?? ''),
        subject: String(d.subject ?? ''),
        level: String(d.level ?? ''),
        category: (d.category as MaterialCategory) ?? 'Resumos',
        badgeLabel: String(d.badgeLabel ?? 'Resumo'),
        description: String(d.description ?? ''),
        author: String(d.author ?? ''),
        authorAvatar: String(d.authorAvatar ?? ''),
        date: String(d.date ?? ''),
        formatLabel: String(d.formatLabel ?? ''),
        fileType: (d.fileType as StudyMaterial['fileType']) ?? 'PDF',
        fileSizeOrDuration: String(d.fileSizeOrDuration ?? ''),
        pages: Number(d.pages ?? 0) || undefined,
        downloads: Number(d.downloads ?? 0),
        completions: Number(d.completions ?? 0),
        groupId: String(d.groupId ?? ''),
        groupName: String(d.groupName ?? ''),
        thumbnail: String(d.thumbnail ?? ''),
        videoThumbnail: d.videoThumbnail ? String(d.videoThumbnail) : undefined,
        externalUrl: d.externalUrl ? String(d.externalUrl) : undefined,
        tags: Array.isArray(d.tags) ? (d.tags as string[]) : [],
        isBookmarked: inter ? inter.isBookmarked : Boolean(seedMatch?.isBookmarked),
        isLiked: inter ? inter.isLiked : Boolean(seedMatch?.isLiked),
        shareSlug: String(d.shareSlug ?? ''),
      };
    });
    onData(list);
  };

  const unsubMats = onSnapshot(
    query(collection(db, 'materials'), where('isPublic', '==', true)),
    (snap) => {
      rawMaterials = {};
      snap.docs.forEach((docSnap) => {
        rawMaterials[docSnap.id] = docSnap.data();
      });
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'materials'),
  );

  const interPath = `users/${uid}/materialInteractions`;
  const unsubInter = onSnapshot(
    query(collection(db, interPath), where('uid', '==', uid)),
    (snap) => {
      interactions = {};
      snap.docs.forEach((docSnap) => {
        const d = docSnap.data();
        interactions[docSnap.id] = {
          isBookmarked: Boolean(d.isBookmarked),
          isLiked: Boolean(d.isLiked),
        };
      });
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, interPath),
  );

  return () => {
    unsubMats();
    unsubInter();
  };
}

export function subscribeAppointments(
  uid: string,
  onData: (appointments: Appointment[]) => void,
): () => void {
  const aptPath = `users/${uid}/appointments`;
  return onSnapshot(
    query(collection(db, aptPath), where('uid', '==', uid)),
    (snap) => {
      const list: Appointment[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          subtitle: String(d.subtitle ?? ''),
          category: (d.category as Appointment['category']) ?? 'group',
          categoryLabel: String(d.categoryLabel ?? ''),
          categoryEmoji: String(d.categoryEmoji ?? '📚'),
          addedByGroup: Boolean(d.addedByGroup),
          groupId: d.groupId ? String(d.groupId) : undefined,
          groupName: d.groupName ? String(d.groupName) : undefined,
          dateIso: String(d.dateIso ?? '2026-10-05'),
          dateDisplay: String(d.dateDisplay ?? ''),
          fullDateDisplay: String(d.fullDateDisplay ?? ''),
          timeStart: String(d.timeStart ?? '18:00'),
          timeEnd: String(d.timeEnd ?? '19:00'),
          durationLabel: String(d.durationLabel ?? '1 hora'),
          platform: String(d.platform ?? 'Google Meet'),
          participantCount: Number(d.participantCount ?? 1),
          participantAvatars: Array.isArray(d.participantAvatars)
            ? (d.participantAvatars as string[])
            : [],
          description: String(d.description ?? ''),
          reminderEnabled: Boolean(d.reminderEnabled),
          reminderAdvance: String(d.reminderAdvance ?? '30 min antes'),
          isUrgent: Boolean(d.isUrgent),
          linkedMaterialId: d.linkedMaterialId ? String(d.linkedMaterialId) : undefined,
        };
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, aptPath),
  );
}

export function subscribeNotifications(
  uid: string,
  onData: (notifications: AppNotification[]) => void,
): () => void {
  const notPath = `users/${uid}/notifications`;
  return onSnapshot(
    query(collection(db, notPath), where('uid', '==', uid)),
    (snap) => {
      const list: AppNotification[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          body: String(d.body ?? ''),
          time: String(d.time ?? ''),
          unread: Boolean(d.unread),
          icon: String(d.icon ?? 'notifications'),
          targetScreen: d.targetScreen ? (d.targetScreen as AppNotification['targetScreen']) : undefined,
          targetId: d.targetId ? String(d.targetId) : undefined,
        };
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, notPath),
  );
}

// Mutations
export async function createStudyGroupInFirestore(
  uid: string,
  user: UserProfile,
  payload: {
    name: string;
    subject: SubjectKey;
    level: string;
    description: string;
    maxMembers: number | null;
    dayOfWeek: string;
    time: string;
    platform: string;
    objective: string;
  },
): Promise<string> {
  const groupId = sanitizeDocId(`grp-${Date.now()}`, 'grp');
  const batch = writeBatch(db);

  batch.set(doc(db, 'studyGroups', groupId), {
    id: groupId,
    name: truncateText(payload.name, BLUEPRINT_LIMITS.groupNameMax),
    subject: payload.subject,
    level: truncateText(payload.level, 60),
    description: truncateText(payload.description, BLUEPRINT_LIMITS.groupDescMax),
    objective: truncateText(payload.objective, BLUEPRINT_LIMITS.groupObjectiveMax),
    creatorUid: uid,
    creatorName: truncateText(user.name, BLUEPRINT_LIMITS.userNameMax),
    memberCount: 1,
    maxMembers: payload.maxMembers ?? 0,
    scheduleLabel: truncateText(`${payload.dayOfWeek}, ${payload.time}`, 60),
    dayOfWeek: truncateText(payload.dayOfWeek, 20),
    time: truncateText(payload.time, 20),
    platform: truncateText(payload.platform, 60),
    featureLabel: 'Chat ativo no app',
    featureIcon: 'forum',
    isActiveNow: true,
    isPublic: true,
    tags: [`#${payload.subject}`, '#EstudoEmGrupo'],
    nextMeetingTitle: truncateText(
      `Primeiro encontro — ${payload.name}`,
      BLUEPRINT_LIMITS.groupNextMeetingMax,
    ),
    nextMeetingDuration: '60 minutos',
    memberAvatars: [truncateText(user.avatar, BLUEPRINT_LIMITS.avatarMax)],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'studyGroups', groupId, 'members', uid), {
    uid,
    groupId,
    name: truncateText(user.name, BLUEPRINT_LIMITS.userNameMax),
    role: 'Criador',
    grade: truncateText(user.level, 80),
    avatar: truncateText(user.avatar, BLUEPRINT_LIMITS.avatarMax),
    online: true,
    joinedAgo: 'Criador do grupo',
    joinedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `studyGroups/${groupId}`);
  }
  return groupId;
}

export async function toggleJoinGroupInFirestore(
  uid: string,
  user: UserProfile,
  group: StudyGroup,
): Promise<void> {
  const batch = writeBatch(db);
  const groupRef = doc(db, 'studyGroups', group.id);
  const memberRef = doc(db, 'studyGroups', group.id, 'members', uid);

  if (group.isJoined) {
    batch.delete(memberRef);
    batch.update(groupRef, {
      memberCount: Math.max(0, group.memberCount - 1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(memberRef, {
      uid,
      groupId: group.id,
      name: truncateText(user.name, BLUEPRINT_LIMITS.userNameMax),
      role: 'Membro',
      grade: truncateText(user.level, 80),
      avatar: truncateText(user.avatar, BLUEPRINT_LIMITS.avatarMax),
      online: true,
      joinedAgo: 'Entrou agora',
      joinedAt: serverTimestamp(),
    });
    batch.update(groupRef, {
      memberCount: group.memberCount + 1,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `studyGroups/${group.id}`);
  }
}

export async function updateStudyGroupInFirestore(
  groupId: string,
  updates: Partial<
    Pick<StudyGroup, 'name' | 'description' | 'scheduleLabel' | 'nextMeetingTitle' | 'time'>
  >,
): Promise<void> {
  const safeUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) {
    safeUpdates.name = truncateText(updates.name, BLUEPRINT_LIMITS.groupNameMax);
  }
  if (updates.description !== undefined) {
    safeUpdates.description = truncateText(updates.description, BLUEPRINT_LIMITS.groupDescMax);
  }
  if (updates.scheduleLabel !== undefined) {
    safeUpdates.scheduleLabel = truncateText(updates.scheduleLabel, 60);
  }
  if (updates.nextMeetingTitle !== undefined) {
    safeUpdates.nextMeetingTitle = truncateText(
      updates.nextMeetingTitle,
      BLUEPRINT_LIMITS.groupNextMeetingMax,
    );
  }
  if (updates.time !== undefined) {
    safeUpdates.time = truncateText(updates.time, 20);
  }

  try {
    await updateDoc(doc(db, 'studyGroups', groupId), safeUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `studyGroups/${groupId}`);
  }
}

export async function sendGroupMessageInFirestore(
  uid: string,
  user: UserProfile,
  group: StudyGroup,
  text: string,
): Promise<void> {
  const msgId = sanitizeDocId(`msg-${Date.now()}`, 'msg');
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const path = `studyGroups/${group.id}/messages/${msgId}`;
  try {
    await setDoc(doc(db, 'studyGroups', group.id, 'messages', msgId), {
      id: msgId,
      groupId: group.id,
      senderUid: uid,
      senderName: truncateText(user.name, BLUEPRINT_LIMITS.userNameMax),
      senderRole: group.isCreator ? 'Criador' : 'Membro',
      senderAvatar: truncateText(user.avatar, BLUEPRINT_LIMITS.avatarMax),
      time: `${hh}:${mm}`,
      text: truncateText(text, BLUEPRINT_LIMITS.messageTextMax),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createMaterialInFirestore(
  uid: string,
  user: UserProfile,
  data: {
    id: string;
    title: string;
    subject: string;
    level: string;
    category: MaterialCategory;
    badgeLabel: string;
    description: string;
    date: string;
    formatLabel: string;
    fileType: 'PDF' | 'DOCX' | 'Vídeo' | 'Link';
    fileSizeOrDuration: string;
    pages: number;
    groupId: string;
    groupName: string;
    thumbnail: string;
    videoThumbnail?: string;
    externalUrl?: string;
    tags: string[];
    shareSlug: string;
  },
): Promise<void> {
  const batch = writeBatch(db);
  const matId = sanitizeDocId(data.id, 'mat');

  batch.set(doc(db, 'materials', matId), {
    id: matId,
    title: truncateText(data.title, BLUEPRINT_LIMITS.materialTitleMax),
    subject: truncateText(data.subject, 40),
    level: truncateText(data.level, 80),
    category: data.category,
    badgeLabel: truncateText(data.badgeLabel, 30),
    description: truncateText(data.description, BLUEPRINT_LIMITS.materialDescMax),
    authorUid: uid,
    author: truncateText(user.name, BLUEPRINT_LIMITS.userNameMax),
    authorAvatar: truncateText(user.avatar, BLUEPRINT_LIMITS.avatarMax),
    date: data.date,
    formatLabel: truncateText(data.formatLabel, 60),
    fileType: data.fileType,
    fileSizeOrDuration: truncateText(data.fileSizeOrDuration, 40),
    pages: data.pages,
    downloads: 0,
    completions: 0,
    groupId: data.groupId,
    groupName: truncateText(data.groupName, 120),
    thumbnail: truncateText(data.thumbnail, BLUEPRINT_LIMITS.avatarMax),
    ...(data.videoThumbnail
      ? { videoThumbnail: truncateText(data.videoThumbnail, BLUEPRINT_LIMITS.avatarMax) }
      : {}),
    ...(data.externalUrl ? { externalUrl: truncateText(data.externalUrl, 1024) } : {}),
    tags: data.tags.slice(0, BLUEPRINT_LIMITS.tagsMaxCount),
    shareSlug: truncateText(data.shareSlug, 120),
    isPublic: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'users', uid), {
    academicPoints: user.academicPoints + 50,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `materials/${matId}`);
  }
}

export async function setMaterialInteractionInFirestore(
  uid: string,
  materialId: string,
  isBookmarked: boolean,
  isLiked: boolean,
): Promise<void> {
  const path = `users/${uid}/materialInteractions/${materialId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'materialInteractions', materialId), {
      uid,
      materialId,
      isBookmarked,
      isLiked,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function incrementMaterialDownloadInFirestore(
  materialId: string,
  currentDownloads: number,
): Promise<void> {
  const path = `materials/${materialId}`;
  try {
    await updateDoc(doc(db, 'materials', materialId), {
      downloads: currentDownloads + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveAppointmentInFirestore(
  uid: string,
  appointment: Appointment,
  isUpdate: boolean,
): Promise<void> {
  const aptId = sanitizeDocId(appointment.id, 'apt');
  const path = `users/${uid}/appointments/${aptId}`;
  const docRef = doc(db, 'users', uid, 'appointments', aptId);

  const payload = {
    id: aptId,
    uid,
    title: truncateText(appointment.title, BLUEPRINT_LIMITS.appointmentTitleMax),
    subtitle: truncateText(appointment.subtitle, 160),
    category: appointment.category,
    categoryLabel: truncateText(appointment.categoryLabel, 40),
    categoryEmoji: truncateText(appointment.categoryEmoji, 12),
    addedByGroup: appointment.addedByGroup,
    ...(appointment.groupId ? { groupId: appointment.groupId } : {}),
    ...(appointment.groupName
      ? { groupName: truncateText(appointment.groupName, 120) }
      : {}),
    dateIso: appointment.dateIso,
    dateDisplay: truncateText(appointment.dateDisplay, 80),
    fullDateDisplay: truncateText(appointment.fullDateDisplay, 100),
    timeStart: truncateText(appointment.timeStart, 10),
    timeEnd: truncateText(appointment.timeEnd, 10),
    durationLabel: truncateText(appointment.durationLabel, 40),
    platform: truncateText(appointment.platform, 60),
    participantCount: Math.max(1, appointment.participantCount),
    participantAvatars: appointment.participantAvatars.slice(
      0,
      BLUEPRINT_LIMITS.avatarsPreviewMaxCount,
    ),
    description: truncateText(appointment.description, BLUEPRINT_LIMITS.appointmentDescMax),
    reminderEnabled: appointment.reminderEnabled,
    reminderAdvance: truncateText(appointment.reminderAdvance, 40),
    isUrgent: Boolean(appointment.isUrgent),
    ...(appointment.linkedMaterialId ? { linkedMaterialId: appointment.linkedMaterialId } : {}),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isUpdate) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAppointmentInFirestore(
  uid: string,
  appointmentId: string,
): Promise<void> {
  const path = `users/${uid}/appointments/${appointmentId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'appointments', appointmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateUserProfileInFirestore(
  uid: string,
  updates: Partial<UserProfile>,
): Promise<void> {
  const publicUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) {
    publicUpdates.name = truncateText(updates.name, BLUEPRINT_LIMITS.userNameMax);
  }
  if (updates.level !== undefined) {
    publicUpdates.level = truncateText(updates.level, BLUEPRINT_LIMITS.userLevelMax);
  }
  if (updates.bio !== undefined) {
    publicUpdates.bio = truncateText(updates.bio, BLUEPRINT_LIMITS.userBioMax);
  }
  if (updates.avatar !== undefined) {
    publicUpdates.avatar = truncateText(updates.avatar, BLUEPRINT_LIMITS.avatarMax);
  }
  if (updates.focusAreas !== undefined) {
    publicUpdates.focusAreas = updates.focusAreas.slice(0, BLUEPRINT_LIMITS.focusAreasMaxCount);
  }
  if (updates.favoriteSubjects !== undefined) {
    publicUpdates.favoriteSubjects = updates.favoriteSubjects.slice(
      0,
      BLUEPRINT_LIMITS.favoriteSubjectsMaxCount,
    );
  }

  try {
    await updateDoc(doc(db, 'users', uid), publicUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  if (updates.email !== undefined) {
    try {
      await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
        email: truncateText(updates.email, BLUEPRINT_LIMITS.emailMax),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/private/info`);
    }
  }
}

export async function updateUserSettingsInFirestore(
  uid: string,
  settings: UserSettings,
): Promise<void> {
  const path = `users/${uid}/private/info`;
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function approveGroupRequestInFirestore(
  group: StudyGroup,
  req: PendingRequest,
  accept: boolean,
): Promise<void> {
  const reqRef = doc(db, 'studyGroups', group.id, 'requests', req.id);
  const batch = writeBatch(db);
  batch.delete(reqRef);

  if (accept) {
    // Only add if the request came from a real Firestore doc with requesterUid or fallback id
    const memberUid = sanitizeDocId(req.id, 'member');
    batch.set(doc(db, 'studyGroups', group.id, 'members', memberUid), {
      uid: memberUid,
      groupId: group.id,
      name: truncateText(req.name, BLUEPRINT_LIMITS.userNameMax),
      role: 'Membro',
      grade: truncateText(`Estudante • ${req.grade}`, 80),
      avatar: truncateText(req.avatar, BLUEPRINT_LIMITS.avatarMax),
      online: true,
      joinedAgo: 'Entrou agora',
      joinedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'studyGroups', group.id), {
      memberCount: group.memberCount + 1,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `studyGroups/${group.id}/requests/${req.id}`);
  }
}

export async function markAllNotificationsReadInFirestore(
  uid: string,
  notifications: AppNotification[],
): Promise<void> {
  const unread = notifications.filter((n) => n.unread);
  if (unread.length === 0) return;

  const batch = writeBatch(db);
  for (const n of unread) {
    batch.update(doc(db, 'users', uid, 'notifications', n.id), { unread: false });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/notifications`);
  }
}
