const {test}=require('node:test');
const assert=require('node:assert/strict');
const UI=require('./ui-core.js');
function fixture(change={}){
  const calls={closed:0,focused:0,prevented:0};
  const event={key:'Escape',defaultPrevented:false,preventDefault(){calls.prevented++;this.defaultPrevented=true;}};
  const context={menuIsOpen:true,modalIsOpen:false,closeMenu:()=>calls.closed++,focusMenuButton:()=>calls.focused++,...change};
  return {event,context,calls};
}
test('Escape closes the open menu once and returns keyboard focus to its toggle',()=>{
  const f=fixture();assert.equal(UI.handleMenuEscape(f.event,f.context),true);assert.deepEqual(f.calls,{closed:1,focused:1,prevented:1});
});
test('Escape in the gallery dialog leaves the underlying mobile menu and native cancel alone',()=>{
  const f=fixture({modalIsOpen:true});assert.equal(UI.handleMenuEscape(f.event,f.context),false);assert.deepEqual(f.calls,{closed:0,focused:0,prevented:0});
});
test('already handled Escape does not dismiss another layer or steal focus',()=>{
  const f=fixture();f.event.defaultPrevented=true;assert.equal(UI.handleMenuEscape(f.event,f.context),false);assert.deepEqual(f.calls,{closed:0,focused:0,prevented:0});
});
test('closed menu and unrelated keys are ignored',()=>{
  const closed=fixture({menuIsOpen:false});assert.equal(UI.handleMenuEscape(closed.event,closed.context),false);assert.deepEqual(closed.calls,{closed:0,focused:0,prevented:0});
  const tab=fixture();tab.event.key='Tab';assert.equal(UI.handleMenuEscape(tab.event,tab.context),false);assert.deepEqual(tab.calls,{closed:0,focused:0,prevented:0});
});
