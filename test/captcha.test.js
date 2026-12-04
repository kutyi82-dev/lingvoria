import test from 'node:test';
import assert from 'node:assert/strict';
import {mountCaptcha,submitAuth,createTurnstileLoader} from '../js/captcha.js';

function setup(load){
  const host={clientWidth:250},status={},retry={},controls=[{},{},{}];
  const elements={'[data-captcha-widget]':host,'[data-captcha-status]':status,'[data-captcha-retry]':retry};
  const form={querySelector:s=>elements[s],querySelectorAll:()=>controls};
  const widgets=[],removed=[];
  const api={
    render(h,opts){assert.equal(h,host);widgets.push(opts);return widgets.length-1;},
    remove(id){removed.push(id);}
  };
  const controller=mountCaptcha(form,{sitekey:'test-public-key',load:load||(()=>Promise.resolve(api))});
  return {controller,widgets,removed,status,retry,controls};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test('blocks submission until success, consumes token once, renews after request',async()=>{
  const s=setup();
  assert.ok(s.controls.every(b=>b.disabled));
  assert.equal(s.controller.takeToken(),null);
  await tick();
  assert.equal(s.widgets[0].size,'compact');
  s.widgets[0].callback('token1');
  assert.ok(s.controls.every(b=>!b.disabled));
  assert.equal(s.controller.takeToken(),'token1');
  assert.equal(s.controller.takeToken(),null);
  assert.ok(s.controls.every(b=>b.disabled));
  s.controller.finish();await tick();
  assert.deepEqual(s.removed,[0]);
  s.widgets[0].callback('stale');assert.equal(s.controller.takeToken(),null);
  s.widgets[1].callback('token2');assert.equal(s.controller.takeToken(),'token2');
  s.controller.dispose();
});

test('expired and failed challenges block requests and allow retry',async()=>{
  const s=setup();await tick();
  s.widgets[0].callback('token1');
  s.widgets[0]['expired-callback']();
  assert.equal(s.controller.takeToken(),null);
  assert.equal(s.retry.hidden,false);
  s.retry.onclick();await tick();
  s.widgets[1]['error-callback']();
  assert.equal(s.controller.takeToken(),null);
  assert.ok(s.controls.every(b=>b.disabled));
  s.retry.onclick();await tick();
  s.widgets[2].callback('ok');
  assert.equal(s.controller.takeToken(),'ok');
  s.controller.dispose();
});

test('disposal prevents late script load from rendering a detached widget',async()=>{
  let resolve;
  const s=setup(()=>new Promise(r=>{resolve=r;}));
  s.controller.dispose();
  resolve({render(){assert.fail('late render');}});await tick();
  assert.equal(s.controller.takeToken(),null);
});

test('failed script load leaves form blocked and permits retry',async()=>{
  const s=setup(()=>Promise.reject(new Error('offline')));await tick();
  assert.equal(s.retry.hidden,false);
  assert.equal(s.controller.takeToken(),null);
  assert.ok(s.controls.every(b=>b.disabled));
  s.controller.dispose();
});

test('passes captchaToken to all three Supabase Auth methods',async()=>{
  const email='sample@example.invalid',password='test-password',url='https://example.invalid/',captchaToken='token';
  const calls=[];
  const auth={signInWithPassword:(...args)=>calls.push(['login',...args]),signUp:(...args)=>calls.push(['register',...args]),resetPasswordForEmail:(...args)=>calls.push(['reset',...args])};
  for(const action of ['login','register','reset'])await submitAuth(auth,action,email,password,url,captchaToken);
  assert.deepEqual(calls,[
    ['login',{email,password,options:{captchaToken}}],
    ['register',{email,password,options:{emailRedirectTo:url,captchaToken}}],
    ['reset',email,{redirectTo:url,captchaToken}]
  ]);
});

function loaderFixture(timeoutMs=1000){
  const win={},scripts=[];
  const doc={
    createElement(tag){assert.equal(tag,'script');return {remove(){this.removed=true;}};},
    head:{append(script){scripts.push(script);}}
  };
  return {win,scripts,load:createTurnstileLoader(()=>win,()=>doc,timeoutMs)};
}
const callbackOf=script=>new URL(script.src).searchParams.get('onload');

test('async loader waits for documented callback, never calls ready, shares the request',async()=>{
  const {win,scripts,load}=loaderFixture();
  const promise=load();
  assert.equal(load(),promise);
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].async,true);
  const callback=callbackOf(scripts[0]);
  assert.equal(typeof win[callback],'function');
  win.turnstile={render(){},ready(){assert.fail('async script must not call ready');}};
  win[callback]();
  assert.equal(await promise,win.turnstile);
  assert.equal(win[callback],undefined);
  assert.equal(await load(),win.turnstile);
  assert.equal(scripts.length,1);
});

test('script load failure permits a new request with a distinct callback',async()=>{
  const {win,scripts,load}=loaderFixture();
  const first=load(),oldCallback=callbackOf(scripts[0]);
  scripts[0].onerror();
  await assert.rejects(first,/failed to load/);
  assert.equal(scripts[0].removed,true);
  assert.equal(win[oldCallback],undefined);
  const second=load(),newCallback=callbackOf(scripts[1]);
  assert.notEqual(newCallback,oldCallback);
  win.turnstile={render(){}};
  win[newCallback]();
  assert.equal(await second,win.turnstile);
});

test('missing Cloudflare callback times out instead of hanging',async()=>{
  const {win,scripts,load}=loaderFixture(10);
  const promise=load();
  const callback=callbackOf(scripts[0]);
  await assert.rejects(promise,/timed out/);
  assert.equal(scripts[0].removed,true);
  assert.equal(win[callback],undefined);
});
