# ZIMQORA Studio — local development version

Static Arabic/English studio-site prototype with a project planner, explicitly labelled demonstration work, guided local replies, and locally prepared project briefs. No build service or paid API is needed. This repository does not send enquiries or persist customer data on a server.

## Run and test

Requires an existing Python installation for a local static server and Node.js for the built-in test runner; there are no npm dependencies to install.

```sh
python -m http.server 4173 --bind 127.0.0.1
node --test brief.test.cjs links.test.cjs demo-links.test.cjs contact.test.cjs
```

Open `http://127.0.0.1:4173/`. Serve this directory rather than opening `index.html` as a file: the optional 3D viewer uses local modules and model assets. If WebGL is unavailable, the guide uses its image fallback. The site can use system-font fallbacks when external font services are unavailable.

## Configure demo locations

`site-config.js` is **public client-side configuration**. Never put credentials, tokens, private sharing URLs, or customer records in it. The default URLs are `null`: work is still described, while unavailable previews visibly say that no preview is configured. This avoids links that accidentally leave a standalone checkout or GitHub Pages project.

Set only URLs you have verified and are authorized to publish:

```js
window.ZIMQORA_SITE_CONFIG = {
  demos: {
    masar: null,  // Replace with an actual deployed HTTPS URL when available.
    masaha: null
  },
  catalogueUrl: null
};
```

For the separately assembled **local** portfolio, its output config may instead use `../masar/`, `../masaha/`, and `../../#archive`. These relative paths are appropriate only when those directories actually exist next to the studio demo. They are not defaults for a standalone repository. Explicit `./`, `../`, root-relative paths and HTTPS URLs are accepted; HTTP is accepted only for loopback development. Invalid schemes, protocol-relative links and credential-bearing URLs remain disabled.

No configuration discovers deployments or performs external requests. A configured URL being accepted does not establish that it is online; verify its actual page separately.

## Features and boundaries

- Arabic/English content with RTL/LTR switching.
- Existing blank-idea validation follows language changes, so a prior English/Arabic error does not stay in the wrong language and block the next native submission. Correcting the input clears that error.
- Local planner and bounded CSV-cleanup offer, with no promise of sales or income.
- One validated brief representation for copy, text download and an encoded email draft. A visitor reviews and sends any email themselves.
- Demonstration cards clearly state synthetic data and fictional/generated imagery where applicable.
- Guided assistant responses are local rules, not an AI employee connected to customer systems.
- No accounts, backend, CRM synchronisation, analytics installation, payment, or automatic messaging.

## Provenance and publication review

This working copy was derived from the existing local ZIMQORA static project, then improved with AI assistance in the portfolio workspace. Presence on the laptop does not establish the user's authorship or the ownership of all existing text/assets. Existing names, contact details and ownership statements were retained from that source and **have not been independently verified**.

Before making a repository or deployment public, confirm the user's actual contribution, ownership statements, contact details and asset permissions. The rendering-library provenance and restored existing MIT notices are documented in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md); include those notices when packaging `assets/vendor`. The model and branding assets still need an ownership review. No new licence grant for the website is asserted by this README; do not describe third-party code as original work.

## العربية

نسخة تطوير محلية لموقع استوديو ثنائي اللغة. شغّل الأوامر أعلاه من هذا المجلد، ثم افتح الرابط المحلي. الاختبارات تستخدم Node المدمج دون تنزيل حزم.

اضبط روابط النماذج في `site-config.js` بعد التأكد من الروابط الحقيقية. القيم الفارغة تجعل رابط المعاينة غير قابل للضغط مع توضيح السبب، بدل مسار مكسور أو رابط متوقع. عند دمج الديموهات محليًا فقط، يمكن استخدام المسارات النسبية المذكورة أعلاه.

النماذج والردود الإرشادية ليست نتائج عملاء، والملخص لا يُرسل تلقائيًا. أسماء الأشخاص وادعاءات الملكية وبيانات الاتصال من المصدر القديم ولم يتم التحقق منها؛ راجعها مع حقوق الصور والمجسمات ومكتبات الطرف الثالث قبل النشر العام. هذا الملف لا يمنح ترخيصًا جديدًا ولا يثبت أن كل الموجود من تأليف صاحب الجهاز.
