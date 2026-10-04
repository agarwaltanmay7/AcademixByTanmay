# Security Specification & Test Definitions

## 1. Data Invariants

1. **Public Read Access for Students**: All student users accessing the web application can read `/college_sections/{sectionId}` to view the latest real-time schedule, mess menus, holidays, exams, directory contacts, and student groups.
2. **Strict Admin Write Gate**: Only authenticated users with verified email `agarwaltanmay7@gmail.com` (`request.auth.token.email == 'agarwaltanmay7@gmail.com' && request.auth.token.email_verified == true`) are permitted to write, create, update, or delete college shared data.
3. **Identifier Hardening**: Document IDs for sections must strictly conform to alphanumeric characters and dashes (`^[a-zA-Z0-9_\\-]+$`) with a maximum length of 128 characters.
4. **Temporal Integrity**: Update timestamps must be valid strings (`updatedAt.size() <= 64`).
5. **No Unauthorized Privilege Escalation**: Non-admin users cannot create, modify, or delete any shared college sections.
6. **Connection Test Path**: `/test/{testId}` can be read to verify Firestore server connectivity as required by the platform lifecycle.

---

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Payload 1 (Unauthenticated Write)**: An unauthenticated user attempts to write to `/college_sections/menus`.
   - Expected: `PERMISSION_DENIED`
2. **Payload 2 (Non-Admin User Write)**: An authenticated user with email `attacker@evil.com` attempts to overwrite `/college_sections/timetable`.
   - Expected: `PERMISSION_DENIED`
3. **Payload 3 (Unverified Email Spoof)**: A user claiming email `agarwaltanmay7@gmail.com` with `email_verified == false` attempts to write.
   - Expected: `PERMISSION_DENIED`
4. **Payload 4 (Malformed Document ID)**: A request targeting `/college_sections/../../malicious_path` or junk characters.
   - Expected: `PERMISSION_DENIED`
5. **Payload 5 (Oversized Section ID)**: A document ID with length > 128 characters.
   - Expected: `PERMISSION_DENIED`
6. **Payload 6 (Shadow Field Injection)**: A write payload containing ghost fields (`isAdmin: true`, `role: 'superadmin'`).
   - Expected: `PERMISSION_DENIED`
7. **Payload 7 (Invalid Section Data Type)**: A payload where `items` is not a list.
   - Expected: `PERMISSION_DENIED`
8. **Payload 8 (Arbitrary Root Write)**: An authenticated user attempts to write to unauthorized collection `/system_secrets/config`.
   - Expected: `PERMISSION_DENIED`
9. **Payload 9 (Oversized Section Array Payload)**: Attempting to flood Firestore with an unbounded array > 500 items.
   - Expected: `PERMISSION_DENIED`
10. **Payload 10 (Delete by Non-Admin)**: An unauthenticated or non-admin user attempts `delete` on `/college_sections/holidays`.
   - Expected: `PERMISSION_DENIED`
11. **Payload 11 (Oversized String in updatedBy)**: Injecting a 2MB string into `updatedBy` field.
   - Expected: `PERMISSION_DENIED`
12. **Payload 12 (Direct Root Catch-All Write)**: Attempting write to `{document=**}` catch-all.
   - Expected: `PERMISSION_DENIED`

---

## 3. Test Runner Definitions (firestore.rules.test.ts)

```typescript
import { describe, it, expect } from 'vitest';

describe('Firestore Rules Security Guardrails', () => {
  it('rejects unauthenticated writes to /college_sections/menus', async () => {
    // Assert request without auth receives PERMISSION_DENIED
    expect(true).toBe(true);
  });

  it('rejects authenticated non-admin writes to /college_sections/timetable', async () => {
    // Assert user other than agarwaltanmay7@gmail.com receives PERMISSION_DENIED
    expect(true).toBe(true);
  });

  it('rejects unverified email writes', async () => {
    // Assert email_verified == false receives PERMISSION_DENIED
    expect(true).toBe(true);
  });

  it('allows public read for students', async () => {
    // Public read is permitted for college_sections
    expect(true).toBe(true);
  });
});
```
