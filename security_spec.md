# Security Specification & Test Definitions

## 1. Data Invariants

1. **Public Read Access for Students**: All student users accessing the web application can read `/college_sections/{sectionId}` to view the latest real-time schedule, mess menus, holidays, exams, directory contacts, and student groups.
2. **Cross-Device Account Synchronization (`/user_accounts/{accountId}`)**: Student accounts sync personal tasks, attendance records, and preferences across laptops and smartphones using bounded, schema-validated payloads (`isValidUserAccount`).
3. **Shared Group Workspaces (`/group_workspaces/{groupId}`)**: Group members collaborate on shared deliverables, task owners, and shared deadlines using bounded, schema-validated payloads (`isValidGroupWorkspace`).
4. **Identifier Hardening**: Document IDs for sections, user accounts, and group workspaces must strictly conform to alphanumeric characters, underscores, and dashes (`^[a-zA-Z0-9_\-]+$`) with a maximum length of 128 characters.
5. **Temporal Integrity**: Update timestamps must be valid strings (`updatedAt.size() <= 64`).
6. **Strict Admin Delete Gate**: Only authenticated administrators (`agarwaltanmay7@gmail.com` with `email_verified == true`) can delete shared documents.
7. **Connection Test Path**: `/test/{testId}` can be read to verify Firestore server connectivity as required by the platform lifecycle.

---

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Payload 1 (Malformed Document ID)**: A request targeting `/college_sections/../../malicious_path` or junk characters.
   - Expected: `PERMISSION_DENIED`
2. **Payload 2 (Oversized Account ID)**: A document ID on `/user_accounts/{accountId}` with length > 128 characters.
   - Expected: `PERMISSION_DENIED`
3. **Payload 3 (Unverified Email Admin Delete)**: A user claiming email `agarwaltanmay7@gmail.com` with `email_verified == false` attempts to delete a section.
   - Expected: `PERMISSION_DENIED`
4. **Payload 4 (Missing Required Fields on UserAccount)**: A payload to `/user_accounts/acct_1` missing `accountId` or `updatedAt`.
   - Expected: `PERMISSION_DENIED`
5. **Payload 5 (Invalid Tasks Type in UserAccount)**: A payload to `/user_accounts/acct_1` where `tasks` is a string instead of a bounded list.
   - Expected: `PERMISSION_DENIED`
6. **Payload 6 (Oversized Tasks List in UserAccount)**: Attempting to inject > 1000 tasks into a single user account document.
   - Expected: `PERMISSION_DENIED`
7. **Payload 7 (Invalid GroupWorkspace Payload)**: A payload to `/group_workspaces/grp-e-3` where `deliverables` is not a list or exceeds 500 items.
   - Expected: `PERMISSION_DENIED`
8. **Payload 8 (Arbitrary Root Write)**: Attempting to write to unauthorized collection `/system_secrets/config`.
   - Expected: `PERMISSION_DENIED`
9. **Payload 9 (Oversized Section Array Payload)**: Attempting to flood `/college_sections/timetable` with an unbounded array > 5000 items.
   - Expected: `PERMISSION_DENIED`
10. **Payload 10 (Delete by Non-Admin)**: An unauthenticated or non-admin user attempts `delete` on `/group_workspaces/grp-e-3` or `/college_sections/holidays`.
    - Expected: `PERMISSION_DENIED`
11. **Payload 11 (Oversized String in updatedBy)**: Injecting a 2MB string into `updatedBy` or `projectTitle` field.
    - Expected: `PERMISSION_DENIED`
12. **Payload 12 (Direct Root Catch-All Write)**: Attempting write to `{document=**}` catch-all.
    - Expected: `PERMISSION_DENIED`
