# Security Specification & Payload-First TDD — Conecta Estudo

## 1. Data Invariants
1. **PII Isolation**: User email addresses and private preferences live exclusively in `/users/{userId}/private/info` and are readable/writable only by `request.auth.uid == userId`. Public campus profiles in `/users/{userId}` never store emails or tokens.
2. **Master Gate Membership**: Chat messages in `/studyGroups/{groupId}/messages/{messageId}` can only be created or read by verified users who hold an active membership document at `/studyGroups/{groupId}/members/{request.auth.uid}`.
3. **Creator Authority**: Only the verified `creatorUid` of `/studyGroups/{groupId}` can edit group details, approve/reject pending join requests, or delete the group.
4. **Atomic Member Counts**: Incrementing or decrementing `memberCount` on `/studyGroups/{groupId}` by a non-creator requires an atomic batch check (`existsAfter` / `!existsAfter`) on `/studyGroups/{groupId}/members/{request.auth.uid}`.
5. **Relational Integrity on Materials**: Every `/materials/{materialId}` document must reference an existing `groupId` in `/studyGroups/{groupId}` and bind `authorUid == request.auth.uid`.
6. **Strict Schema & Bounds**: All IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), all strings enforce `minLength`/`maxLength`, bounded arrays (`tags <= 10`, `focusAreas <= 10`, `favoriteSubjects <= 15`, `memberAvatars <= 5`, `participantAvatars <= 5`) verify index 0 type when non-empty, and all `createdAt`/`updatedAt` timestamps equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Identity Spoofing on Group Create**: `POST /studyGroups/grp_evil` with `{ creatorUid: "victim_uid", ... }` by attacker UID -> DENIED (`creatorUid != request.auth.uid`).
2. **Ghost Field / Shadow Update on User Profile**: `PATCH /users/attacker_uid` adding `{ isAdmin: true }` -> DENIED (`keys().hasOnly(...)` / `affectedKeys().hasOnly(...)`).
3. **PII Blanket Scrape**: `GET /users/victim_uid/private/info` by `attacker_uid` -> DENIED (`request.auth.uid != userId`).
4. **Unverified Email Write**: `POST /studyGroups/grp_1` when `request.auth.token.email_verified == false` -> DENIED (`isVerified()`).
5. **Orphan Material Injection**: `POST /materials/mat_orphan` with `groupId: "nonexistent_group_999"` -> DENIED (`exists(/studyGroups/nonexistent_group_999)` fails).
6. **Chat Message by Non-Member**: `POST /studyGroups/grp_1/messages/msg_spam` when `members/attacker_uid` does not exist -> DENIED (`exists(.../members/$(request.auth.uid))` fails).
7. **Chat Message Impersonation**: `POST /studyGroups/grp_1/messages/msg_fake` by member with `{ senderUid: "other_member_uid" }` -> DENIED (`senderUid != request.auth.uid`).
8. **ID Poisoning (Denial of Wallet)**: `PUT /studyGroups/<1500-char-string>` -> DENIED (`isValidId()` rejects > 128 chars or invalid chars).
9. **Client Timestamp Tampering**: `POST /users/attacker_uid/appointments/apt_1` with `{ createdAt: "2020-01-01T00:00:00Z" }` -> DENIED (`createdAt != request.time`).
10. **Immutable Field Overwrite**: `PATCH /studyGroups/grp_1` by creator changing `creatorUid` -> DENIED (`incoming().creatorUid == existing().creatorUid`).
11. **Member Role Escalation**: Non-creator joining `/studyGroups/grp_1/members/attacker_uid` with `{ role: "Criador" }` -> DENIED (`role == 'Membro'` enforced for self-join).
12. **Unbounded Array / Oversized Bio**: `PATCH /users/attacker_uid` with 500-char `bio` or 25 `favoriteSubjects` -> DENIED (`bio.size() <= 180`, `favoriteSubjects.size() <= 15`).
