# Security Specification — SAI AIR COMPRESSOR HRMS

## 1. Data Invariants
1. Every document stores an immutable `ownerId` matching `request.auth.uid` on creation.
2. Users cannot self-assign `Super Admin` or `HR Manager` roles during profile creation or update; only verified bootstrapped admin (`bhagabatrout1997@gmail.com` with `email_verified == true`) or existing `/admins/{uid}` members can elevate roles or write `/admins/{adminUid}`.
3. PII (`email`, `phone`, `address`) is strictly isolated in `/users/{userId}/private/{docId}` and readable only by the owner or admin.
4. Every `allow list` enforces `isHrOrAdmin()` or `resource.data.ownerId == request.auth.uid` rule-side (no blanket signed-in reads).
5. Every `allow create` validates exact keys (`hasAll` + `hasOnly`), field types, string sizes, numeric bounds, regex patterns (`empCode`, `date`, IDs), and server timestamp `request.time`.
6. Every `allow update` begins with `isValid[Entity](incoming())`, uses named action branches with `affectedKeys().hasOnly(...)`, enforces immutability on `ownerId` and `createdAt`, and mandates `updatedAt == request.time`.
7. Leave requests reach terminal state once `Approved` or `Rejected`; non-admins cannot mutate decided leave requests.
8. Payroll runs reach terminal state when `Disbursed`; only admins can modify or delete payroll runs.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Employee Create**: `ownerId: "victim_uid"` while authenticated as `attacker_uid`.
2. **Self-Assigned Admin Role on User Create**: `/users/attacker_uid` with `{ role: "Super Admin" }`.
3. **Shadow Field Injection on Task Create**: Adding unexpected ghost key `{ isApprovedByAdmin: true }`.
4. **Unverified Admin Email Spoof**: Token has `email: "bhagabatrout1997@gmail.com"` but `email_verified: false`.
5. **PII Cross-Read**: Non-owner Employee reading `/users/other_uid/private/info`.
6. **ID Poisoning**: Creating `/employees/<150-char string with spaces/symbols>`.
7. **Invalid Value Type on Task Update (Value Poisoning)**: Updating whitelisted `progress` to `"100%"` (string) or `999`.
8. **Terminal State Override on Leave**: Employee trying to change `status: "Approved"` back to `"Pending"`.
9. **Client Timestamp Tampering**: Setting `createdAt` to a past client date instead of `request.time`.
10. **Blanket Employee List Scraping**: Unprivileged employee running unscoped `getDocs(collection(db, 'employees'))`.
11. **Malformed Employee Code**: Creating attendance with `empCode: "INVALID"`.
12. **Audit Log Mutation**: Any non-admin attempting to update or delete `/activities/{id}`.
