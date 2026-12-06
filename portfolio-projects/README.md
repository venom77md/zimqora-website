# Software portfolio projects

Three runnable, AI-assisted programming projects with synthetic demonstrations. This directory is independent of the existing root `dist` website; adding it does not deploy or replace that website.

| Project | Problem and implementation | Local tests |
|---|---|---|
| [Masar](masar/) | Cancellable CSV preview, atomic field validation, review repair, manual follow-up dates/notes, due filter and complete backup/restore | 34 |
| [Masaha](masaha/) | Fictional Arabic interiors site, gallery, local brief download and configurable studio contact | 12 |
| [ZIMQORA development version](zimqora/) | Bilingual studio site, explicit demo URLs, locally prepared briefs and safe unavailable states | 14 |

## Run

Run `node --test *.test.cjs` inside a project, then `python -m http.server 8765 --bind 127.0.0.1`. No npm install is required. Read each project README for configuration. For the combined local showcase, set ZIMQORA demo paths to `../masar/` and `../masaha/`; null defaults deliberately avoid broken links in a standalone copy.

## بالعربي

دي مشاريع برمجة فعلية، مش مجلدات new chat أو سجلات جلسات. مسار أداة قواعد محلية، ومساحة شركة افتراضية بصور مولدة، وZIMQORA نسخة تطوير من الموقع الموجود. مفيش عملاء أو دخل أو إرسال رسائل مدعى. الاختبارات المحلية لا تعني انتهاء الجاهزية للإنتاج.

## Future AI-agent direction

Start with a measurable user problem: import a sample, validate it deterministically, optionally suggest a next action, show the evidence, and require human approval before any external action. AI classification, remote APIs and background agents are NOT implemented or claimed here. Add them only with evaluation cases, cost limits, safe failure handling and a concrete user need.

Each project includes provenance notes. Unknown external templates, old chats, databases, secrets and customer exports are excluded. No additional code licence is granted by this README; third-party notices remain in their own files.
