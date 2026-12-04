// The site key is public; the secret belongs only in Supabase.
import {TURNSTILE_SITE_KEY} from './config.js';

const scriptURL='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading;
export function loadTurnstile(){
  if(loading)return loading;
  if(window.turnstile?.render&&window.turnstile?.ready)return new Promise(resolve=>window.turnstile.ready(()=>resolve(window.turnstile)));
  if(!loading)loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=scriptURL;script.async=true;
    const timer=setTimeout(()=>fail(),15000);
    function fail(){
      clearTimeout(timer);script.remove();
      reject(new Error('Turnstile unavailable'));
    }
    script.onerror=fail;
    script.onload=()=>{
      if(!window.turnstile?.ready){fail();return;}
      window.turnstile.ready(()=>{
        clearTimeout(timer);resolve(window.turnstile);
      });
    };
    document.head.append(script);
  }).catch(error=>{loading=undefined;throw error;});
  return loading;
}

export const captchaConfigured=Boolean(TURNSTILE_SITE_KEY);

// One widget per rendered form. A token is consumed before each Auth call.
export function mountCaptcha(form,{sitekey=TURNSTILE_SITE_KEY,load=loadTurnstile}={}){
  const host=form.querySelector('[data-captcha-widget]');
  const status=form.querySelector('[data-captcha-status]');
  const retry=form.querySelector('[data-captcha-retry]');
  const controls=[...form.querySelectorAll('button[type="submit"]')];
  let api,id,token='',busy=false,disposed=false,generation=0;
  function show(message,canRetry=false){
    status.textContent=message;
    retry.hidden=!canRetry;retry.disabled=busy;
    controls.forEach(button=>{button.disabled=busy||!token;});
  }
  function remove(){
    if(id!==undefined){try{api.remove(id);}catch{}id=undefined;}
  }
  async function start(){
    const current=++generation;
    remove();token='';
    show('Biztonsági ellenőrzés betöltése…');
    try{
      api=await load();
      if(disposed||current!==generation)return;
      const active=()=>!disposed&&current===generation;
      const fail=message=>{
        if(!active())return;
        token='';show(message,true);
      };
      id=api.render(host,{
        sitekey,language:'hu',theme:'auto',size:host.clientWidth<300?'compact':'flexible',
        retry:'never','refresh-expired':'manual','refresh-timeout':'manual',
        'response-field':false,
        callback:value=>{
          if(!active()||busy)return;
          token=typeof value==='string'?value:'';
          show(token?'A biztonsági ellenőrzés sikerült.':'Az ellenőrzés nem sikerült.',!token);
        },
        'expired-callback':()=>fail('Az ellenőrzés lejárt. Indítsd újra!'),
        'timeout-callback':()=>fail('Az ellenőrzés időtúllépés miatt megszakadt.'),
        'error-callback':()=>{fail('A biztonsági ellenőrzés sikertelen. Próbáld újra!');return true;},
        'unsupported-callback':()=>fail('A böngésző nem támogatja a biztonsági ellenőrzést.')
      });
    }catch{
      if(!disposed&&current===generation)show('Az ellenőrzés nem töltődött be. Ellenőrizd a kapcsolatot és próbáld újra!',true);
    }
  }
  retry.onclick=()=>{if(!busy&&!disposed)void start();};
  void start();
  return {
    takeToken(){
      if(disposed||busy||!token)return null;
      const value=token;token='';busy=true;
      show('Fiókművelet folyamatban…');return value;
    },
    finish(){if(!disposed){busy=false;void start();}},
    dispose(){disposed=true;generation++;token='';remove();retry.onclick=null;}
  };
}

// Keep the three Auth option shapes in a single testable function.
export function submitAuth(auth,action,email,password,redirectTo,captchaToken){
  const options=captchaToken?{captchaToken}:{};
  if(action==='reset')return auth.resetPasswordForEmail(email,{redirectTo,...options});
  if(action==='register')return auth.signUp({email,password,options:{emailRedirectTo:redirectTo,...options}});
  if(action==='login')return auth.signInWithPassword({email,password,options});
  throw new Error('Unknown auth action');
}
