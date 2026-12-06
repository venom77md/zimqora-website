# Masaha — fictional interiors website demo

An Arabic RTL static website demonstrating a service-company gallery, local request summary and downloadable brief. **Masaha is fictional. Gallery images are generated concepts, not construction delivered to clients.**

## Run

Requirements: an existing Python installation for the preview server; Node.js for tests. There are no package dependencies or build step.

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/`. Serve this directory as the site root. Assets and scripts use relative paths, so no portfolio parent directory is required.

```powershell
node --test brief.test.cjs studio-config.test.cjs ui-core.test.cjs
```

## Features

- Responsive Arabic layout, mobile navigation and reduced-motion support.
- Escape closes the mobile menu and returns focus to its toggle, unless a native image dialog is open or the key was already handled. The dialog keeps its native Escape behavior instead of dismissing two interface layers at once.
- Filterable concept gallery with image dialog and focus return.
- Validated unit/service/area/location input, optional demo name.
- Local summary, clipboard copy with manual fallback, and TXT download.
- Editing the form invalidates the old summary.
- Studio contact configuration from one file, validated before repeated links update.

## Configure contact details

Edit the `defaults` object in `studio-config.js`:

```javascript
{name:'Example Studio', website:'https://example.com/', email:'hello@example.com'}
```

Use an HTTPS website without embedded credentials. Blank `website` or `email` hides that channel. Values are not submitted anywhere. Invalid configuration hides channels and shows a setup note. This does not rebrand the existing logo artwork; replace and review the logo separately if changing the studio identity. Without JavaScript, links lead to the contact section and the email is not exposed; the form also stays disabled.

## Limits and publication review

This is a browser-local demo, not a booking service. It has **no backend, authentication, request sending, pricing calculation, customer database, CRM integration or analytics**. Downloading/copying a summary does not send a request. Use synthetic inputs only when demonstrating it.

Local source was copied from the pre-existing `zimqora-finishing-demo` site and improved with AI assistance in this workspace. The original README described the layout as original and the images as generated. **This project has not independently established the user's authorship, all asset rights or an applicable redistribution license.** Do not treat presence on a laptop as proof of ownership. Confirm contribution and rights before public GitHub publication. No license grant is added by this README.

The former deployment's canonical URL and `og:url` were removed so this standalone copy does not claim it is that live site. `noindex,follow` remains for review. Before an approved deployment, set the intended canonical/Open Graph absolute URLs and review robots metadata deliberately. This repository preparation does not publish or deploy anything.

## العربية

مساحة نموذج شركة تشطيبات افتراضية، والصور تصورات مولّدة وليست أعمال عملاء. شغّل الأمر أعلاه من هذا المجلد، وافتح العنوان المحلي. لا تثبيت حزم ولا بناء مطلوب.

بيانات الاستوديو في `studio-config.js` فقط. يمكنك تغيير الاسم والرابط والبريد، أو ترك قناة فارغة لإخفائها. إعداد غير صالح يخفي الروابط بدل فتح وجهة غير آمنة. تغيير بيانات التواصل لا يغيّر الشعار؛ راجع الهوية والأصول منفصلًا.

زر Escape يقفل قائمة الموبايل ويرجع التركيز لزرها. لو نافذة الصورة مفتوحة، Escape يتعامل مع النافذة وحدها، من غير إغلاق القائمة اللي وراها أو نقل التركيز خارج النافذة.

النموذج يجهّز ملخصًا محليًا للنسخ أو التنزيل، ولا يرسل بيانات أو يحفظ طلبات على خادم. أصل المشروع ومساهمات صاحبه وحقوق الأصول والترخيص ما زالوا يحتاجون تأكيدًا قبل النشر العام. تجهيز الملفات لا يعني أن الموقع اتنشر أو إن المشروع جاهز للإنتاج.
