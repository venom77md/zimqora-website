const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),Brief=require('./brief-core.js');
const source=fs.readFileSync(require.resolve('./app.js'),'utf8');
function setup(initialLanguage='en'){
  const listeners={},copied=[];
  function element(){return {value:'',textContent:'',customValidity:'',attrs:new Map(),listeners:{},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);},setAttribute(k,v){this.attrs.set(k,v);},setCustomValidity(message){this.customValidity=message;},get validity(){return {customError:!!this.customValidity};},focus(){},scrollIntoView(){}};}
  const fields={idea:element(),name:element(),email:element()},submit=element();
  const form=Object.assign(element(),{elements:{namedItem:name=>fields[name]},querySelector:()=>submit,reportValidity:()=>!fields.idea.customValidity&&!!fields.idea.value});
  const nodes={'brief':form,'language':element(),'form-status':element(),'email-brief':element(),'copy-brief':element(),'offer-interest':element(),'contact':element()};
  const document={documentElement:{lang:'en',dir:'ltr'},getElementById:id=>nodes[id],querySelectorAll:()=>[],querySelector:()=>element(),addEventListener(type,fn){(listeners[type]??=[]).push(fn);},dispatchEvent(event){for(const fn of listeners[event.type]||[])fn(event);}};
  class FormData{constructor(){this.entries=Object.entries(fields).map(([k,v])=>[k,v.value]);}[Symbol.iterator](){return this.entries[Symbol.iterator]();}}
  vm.runInNewContext(source,{document,window:{StudioBrief:Brief},localStorage:{getItem:()=>initialLanguage,setItem(){}},FormData,Event:class{constructor(type){this.type=type;}},navigator:{clipboard:{writeText:async text=>copied.push(text)}},matchMedia:()=>({matches:true}),URL,Blob,setTimeout:()=>0});
  return {nodes,fields,copied,click:async id=>{for(const fn of nodes[id].listeners.click||[])await fn({preventDefault(){}});},input:()=>{for(const fn of form.listeners.input||[])fn();}};
}
test('English blank-idea validation updates to Arabic when language changes',async()=>{const env=setup();env.fields.idea.value='  ';await env.click('copy-brief');assert.match(env.fields.idea.customValidity,/Describe your idea/);await env.click('language');assert.match(env.fields.idea.customValidity,/اكتب فكرة فعلية/);assert.equal(env.copied.length,0);});
test('Arabic blank-idea validation updates to English without clearing the error',async()=>{const env=setup('ar');env.fields.idea.value='  ';await env.click('copy-brief');assert.match(env.fields.idea.customValidity,/اكتب فكرة فعلية/);await env.click('language');assert.match(env.fields.idea.customValidity,/Describe your idea/);assert.equal(env.copied.length,0);});
test('correcting input after a failed attempt allows a valid repeated copy',async()=>{const env=setup();env.fields.idea.value='  ';await env.click('copy-brief');env.fields.idea.value='A synthetic test project';env.input();await env.click('copy-brief');assert.equal(env.fields.idea.customValidity,'');assert.equal(env.copied.length,1);assert.match(env.copied[0],/A synthetic test project/);assert.match(env.nodes['form-status'].textContent,/nothing was sent/);});
