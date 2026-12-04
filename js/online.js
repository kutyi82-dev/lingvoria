import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
export function publicConfig(url,key) {
  if(typeof url!=='string'||typeof key!=='string'||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))return false;
  try{const parsed=new URL(url);return parsed.protocol==='https:'&&parsed.pathname==='/'&&!parsed.search&&!parsed.hash&&!parsed.username&&!parsed.password;}catch{return false;}
}
export const configured=publicConfig(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
export async function connect(onSession) {
  const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.49.4');
  const client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{flowType:'pkce'}});
  client.auth.onAuthStateChange((event,session)=>{setTimeout(()=>onSession(event,session),0);});
  return client;
}
export function remoteDriver(client,uid) {
  return {
    async read(){
      const {data,error}=await client.from('learning_state').select('revision,state').eq('user_id',uid).maybeSingle();
      if(error)throw error;
      return data;
    },
    async compareAndSet(revision,state){
      const {data,error}=await client.rpc('save_learning_state',{expected_revision:revision,new_state:state});
      if(error)throw error;
      return data===true;
    }
  };
}
export const redirectURL=()=>new URL('./',window.location.href).href;
