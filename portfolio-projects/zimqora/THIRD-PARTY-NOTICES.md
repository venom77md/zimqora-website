# Third-party rendering components

The optional 3D viewer uses vendored Three.js and GLTFLoader. The existing source project's `DESIGN.md` identifies the package as **Three.js 0.187.0** with GLTFLoader; the bundled `three.js` exports revision `187`.

The libraries were already part of the prior ZIMQORA source, rather than authored in this portfolio work. Their existing MIT notices have been restored from that source alongside the scripts:

- [`assets/vendor/THREE-LICENSE.txt`](assets/vendor/THREE-LICENSE.txt)
- [`assets/vendor/three.js.LEGAL.txt`](assets/vendor/three.js.LEGAL.txt)

These text notices were present in the source project but omitted from an earlier static copy that allowed only web-asset extensions. Include them when copying or packaging the vendor folder. Neither library's executable code was changed as part of restoring the notices.

Lineage checks against the existing public [ZIMQORA vendor directory](https://github.com/venom77md/zimqora-website/tree/main/dist/assets/vendor):

| File | Verified Git blob SHA |
|---|---|
| `three.js`, normalized to LF | `1aa1e68376acb76a4cda8b6a2a8e71f797cd415e` |
| `gltf-loader.js`, exact bytes | `4fd405f13700aebe55f0ffefbd39d4df14774a57` |
| `THREE-LICENSE.txt`, exact bytes | `8ada2a5f982916b0ba4b7a0aa7de347587e745d7` |
| `three.js.LEGAL.txt`, exact bytes | `7a9cfe8d78585b875d2b3520779e6c94c45ce316` |

The loader has no independent version literal in the minified file; its release attribution is supported by the source design note and byte identity with the existing source/public loader, not inferred from its filename alone.

These notices concern the rendering libraries only. They do not establish a licence for the website, brand, images, model, or its personal/ownership statements. Those remain subject to owner review before a new public release.

## العربية

مكتبتا العرض ليستا كودًا أصليًا لصاحب الموقع. ملف المصدر يحدد Three.js 0.187.0، والنسخة المصغرة تؤكد REVISION 187. أُعيد ملفا الترخيص الموجودان في المصدر القديم بعد أن استبعدهما النسخ السابق بسبب امتداد TXT؛ لم تُنزّل مكتبة أو تُعدّل شيفرتها التنفيذية. نسب النموذج والصور والهوية وملكية الموقع مسائل منفصلة تحتاج مراجعة صاحبها.
