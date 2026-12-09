# CyberShield Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Ownership:** A `UserProfile`, `QuizResult`, `PracticeResult`, or `CertificateRecord` under `/users/{userId}` can only be read or written by the verified Firebase Auth owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. **Referential Integrity:** Every subcollection document (`quizResults`, `practice`, `certificates`) requires `exists(/databases/$(database)/documents/users/$(userId))` on create.
3. **Immutable Ownership & Timestamps:** `uid`, `userId`, `moduleId`, `scenarioId`, `createdAt` cannot be modified after creation; server timestamps (`request.time`) are enforced on all creates/updates.
4. **Strict Schema Keys & Bounds:** Every entity enforces `keys().hasAll(...)` and `keys().hasOnly(...)` with string length bounds and bounded array size (`completedLessons.size() <= 10`).
5. **Survey Privacy:** Anonymized `/surveys/{surveyId}` records require `consentGiven == true` and `userId == request.auth.uid`; queries (`list`) must evaluate `resource.data.userId == request.auth.uid`.

## 2. Adversarial "Dirty Dozen" Test Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Profile Create:** `{ uid, displayName: "Asha", ..., role: "admin" }` -> Blocked by `keys().hasOnly(...)`.
2. **Unverified Email Spoof:** Authenticated user with `email_verified: false` writing `/users/{uid}` -> Blocked by `isVerifiedUser()`.
3. **Cross-User Read (PII/Progress Theft):** User A calling `get(/users/{userB})` -> Blocked by `isOwner(userId)`.
4. **Cross-User Identity Spoof on Survey:** User A creating `/surveys/{id}` with `userId: userB` -> Blocked by `data.userId == request.auth.uid`.
5. **Blanket Survey List Scraping:** User A querying `/surveys` without `where('userId', '==', uid)` -> Blocked by `allow list: if isVerifiedUser() && resource.data.userId == request.auth.uid`.
6. **Oversized ID Poisoning:** Writing `/users/{1500-char-id}` -> Blocked by `isValidId(userId)`.
7. **Oversized Feedback String (Denial of Wallet):** Survey `feedbackNote` with 5,000 characters -> Blocked by `feedbackNote.size() <= 300`.
8. **Client Timestamp Forgery:** Writing `createdAt` with a past/future timestamp instead of `serverTimestamp()` -> Blocked by `incoming().createdAt == request.time`.
9. **Immutable Field Tampering:** Updating `/users/{uid}` with modified `createdAt` or `uid` -> Blocked by `incoming().uid == existing().uid` and `affectedKeys().hasOnly(...)`.
10. **Out-of-Range Quiz Score:** Creating `QuizResult` with `percentage: 150` or `score: -1` -> Blocked by numeric bounds.
11. **Non-Consent Survey Submission:** Creating `/surveys/{id}` with `consentGiven: false` -> Blocked by `data.consentGiven == true`.
12. **Unbounded Array Injection:** Updating `completedLessons` with 50 items -> Blocked by `data.completedLessons.size() <= 10`.
