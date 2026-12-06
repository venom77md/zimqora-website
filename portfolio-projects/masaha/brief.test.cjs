const {test}=require('node:test'),assert=require('node:assert/strict'),B=require('./brief-core.js');
const valid={property:'شقة',area:'120',location:' مدينة تجريبية ',service:'تصميم داخلي',name:' مثال '};
test('valid brief trims content and explains it was not sent',()=>{const b=B.build(valid);assert.ok(b.includes('120 متر مربع'));assert.ok(b.includes('المنطقة: مدينة تجريبية'));assert.ok(b.includes('ليست طلبًا مرسلًا'));assert.ok(b.includes('الاسم: مثال'));});
test('area must be finite, positive and within supported range',()=>{for(const area of ['',0,-1,'Infinity','NaN',100001])assert.throws(()=>B.build({...valid,area}),/المساحة/);});
test('unknown property or service and whitespace location are rejected',()=>{for(const change of [{property:'other'},{service:'unknown'},{location:'   '}])assert.throws(()=>B.build({...valid,...change}),/الوحدة|الخدمة|المنطقة/);});
test('oversize fields rejected without truncation and optional name can be blank',()=>{assert.throws(()=>B.build({...valid,location:'x'.repeat(201)}),/المنطقة/);assert.ok(!B.build({...valid,name:''}).includes('الاسم:'));});
