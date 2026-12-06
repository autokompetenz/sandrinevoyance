# Security Specification — Sandrine Voyance (`sandrinevoyance.com`)

## 1. Data Invariants
1. **Identity Ownership**: Every `users/{userId}`, `appointments/{appointmentId}`, and `threads/{threadId}` document belongs strictly to a verified Firebase Auth user (`request.auth.token.email_verified == true`), and only that owner or the verified practitioner admin (`djenontinmarlet2@gmail.com` / `/admins/{uid}`) may read or write it.
2. **Atomic Booking Lock**: An appointment cannot be created without atomically creating its corresponding non-PII `bookedSlots/{slotKey}` document in the same batch (`existsAfter`), and a `bookedSlots/{slotKey}` cannot be created without its matching `appointments/{appointmentId}` (`existsAfter` + `getAfter`).
3. **Master Gate on Messaging**: Access to `threads/{threadId}/messages/{messageId}` is derived synchronously from the parent `threads/{threadId}` document via `get()`. Non-participants receive `PERMISSION_DENIED`.
4. **Immutable Messages & Terminal States**: Messages are append-only (`update` and `delete` denied). Cancelled or completed appointments and archived threads cannot be reopened by clients.
5. **Strict Temporal & Schema Bounds**: Every document enforces exact `keys().hasAll(...)` and `keys().hasOnly(...)`, string length bounds, ID regex validation, and server timestamps (`request.time`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on User Create**: `{ uid, email, displayName, phone, role: "admin", createdAt, updatedAt }` -> Rejected by `hasOnly`.
2. **Email Spoofing (Unverified Admin Token)**: Request with `email == "djenontinmarlet2@gmail.com"` and `email_verified: false` -> Rejected by `isAdmin()` / `isVerifiedUser()`.
3. **Cross-Client Appointment Read (`get`)**: Client B attempts `get(/appointments/appt_of_A)` -> Rejected.
4. **Unscoped List Query on Appointments**: Client attempts `list(/appointments)` without `where("clientId", "==", uid)` -> Rejected by `allow list`.
5. **Orphaned Appointment Without Slot Lock**: Creating `/appointments/appt1` without creating `/bookedSlots/2026-12-10_14-00` in the same batch -> Rejected by `existsAfter`.
6. **Orphaned Slot Lock Hijack**: Creating `/bookedSlots/2026-12-10_14-00` pointing to another user's appointment -> Rejected by `getAfter(...).data.clientId == request.auth.uid`.
7. **Appointment Identity Spoofing**: Creating `/appointments/appt2` with `clientId: "victim_uid"` -> Rejected by `incoming().clientId == request.auth.uid`.
8. **Client Privilege Escalation on Update**: Client updates appointment to `status: "completed"` or modifies `priceEur` -> Rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])` and `incoming().status == 'cancelled'`.
9. **Terminal State Bypass**: Client attempts to change a `cancelled` appointment back to `confirmed` -> Rejected by `existing().status == 'confirmed'`.
10. **Cross-Tenant Message Read/Write**: Client B attempts to read or post inside `/threads/thread_of_A/messages/m1` -> Rejected by parent `get()`.
11. **Practitioner Role Spoofing in Message**: Client posts message with `senderRole: "practitioner"` -> Rejected (`incoming().senderRole == 'client'` enforced for non-admins).
12. **Resource Poisoning / Oversized ID or Body**: Document ID > 128 chars or containing spaces/slashes, or message `body` > 2000 chars -> Rejected by `isValidId()` and `.size() <= 2000`.
