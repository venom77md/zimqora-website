# Masar — Lead review and follow-up workspace

Arabic RTL browser app for a small, concrete workflow: import one lead CSV, separate invalid/duplicate records, repair review items, track manual status and follow-up dates, and hand off exports. Built and expanded with AI assistance in this workspace. Demo records are synthetic `example.com` data; no customer or revenue results are claimed.

## Run / التشغيل

Requirements: Node.js 22+ for tests; Python 3 for the local static server. No npm dependencies or build step.

```sh
node --test core.test.cjs
python -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765. Use the same origin and browser to keep the same local data. `file:` and `localhost` have different storage.

## Features / الوظائف

- CSV import or paste with a cancellable preview before adding anything; accepted headers `name,email,interest`, optional `source,status,follow_up_date,note`. Unknown columns are explicitly listed before confirmation.
- Normalized email duplicate checks; invalid and duplicate rows stay in a review queue.
- Repair a review record without overwriting an existing lead; ID and total record count are preserved.
- Manual status; follow-up date and note; due/overdue filter excludes closed records.
- Filtered follow-up CSV, separate review CSV, complete JSON backup and explicit replacement restore.
- Corrupt storage is blocked; stale-tab writes are rejected when a changed snapshot is detected.
- Text rendering and spreadsheet-formula neutralization in exports.

## Architecture and tests

`core.js` contains pure transformation/validation functions and a guarded storage adapter. `app.js` binds the browser UI. `core.test.cjs` exercises imports, invariants, backup/recovery, stale snapshots, issue repair and follow-up metadata. No network service is called by tests or app.

Old version-one backups are migrated by filling optional follow-up fields with empty strings. CSV dates use `YYYY-MM-DD`. Impossible dates, unknown statuses and oversized fields reject the entire batch before changes; invalid/duplicate email records enter the review queue. Empty delimiter-only records remain visible as invalid records. Review CSV preserves date and note. Keep the original CSV as the source of truth.

## Limits / الحدود

هذه تجربة محلية ببيانات وهمية: لا تسجيل دخول أو تشفير للنسخ أو مزامنة فريق أو إشعارات أو إرسال رسائل أو CRM أو تأهيل AI. تاريخ المتابعة تذكير داخل القائمة فقط. localStorage ليس قاعدة بيانات بمعاملات ذرية متزامنة. التصحيح لا يحتفظ بتاريخ مراجعات القيم؛ نزّل نسخة قبل تغيير بيانات مهمة.

Import: 1 MB / 2000 rows per batch; stored snapshots: 10000 accepted and 20000 review records. Notes: 2000 characters. A changed local state invalidates a pending preview; inspect the file again before confirmation. Email syntax checking does not prove deliverability or ownership. Keep original inputs; a preview only shows up to ten grouped results.

## Provenance / الإسناد

AI-assisted implementation developed in the user's workspace, using authored HTML/CSS/JavaScript and synthetic fixtures. No third-party runtime package is bundled. No open-source license is asserted or granted by this README; choose a license separately before inviting reuse. Never commit exported backups or real lead files.
