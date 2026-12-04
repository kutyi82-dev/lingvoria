// Keep speech calls synchronous with the user's tap (WebKit user activation).
export function chooseVoice(voices,lang){
 const target=lang==='de'?'de-de':'en-gb',prefix=target.slice(0,2);
 const matches=voices.filter(v=>typeof v.lang==='string'&&v.lang.toLowerCase().replace(/_/g,'-').split('-')[0]===prefix);
 const exact=v=>v.lang.toLowerCase().replace(/_/g,'-')===target;
 return matches.find(v=>v.localService&&exact(v))||matches.find(v=>v.localService&&v.default)||matches.find(v=>v.localService)||matches.find(exact)||matches.find(v=>v.default)||matches[0];
}
export function createSpeech({engine,Utterance,notice,setTimer=setTimeout,clearTimer=clearTimeout}){
 // Hold a strong reference until the native engine finishes.
 let current=null,watchdog=null;
 const clearWatch=()=>{if(watchdog!==null){clearTimer(watchdog);watchdog=null;}};
 const voices=()=>{try{return Array.from(engine?.getVoices?.()||[]);}catch{return [];}};
 // Prime the voice list; fetch it afresh on each user tap.
 voices();
 function stop(){
  const wasActive=!!current||!!engine?.speaking||!!engine?.pending||!!engine?.paused;
  current=null;clearWatch();
  if(wasActive){try{engine.cancel();}catch{}}
  return wasActive;
 }
 function speak(text,lang){
  if(!engine||!Utterance){notice('A böngészőben nem érhető el a felolvasás.');return false;}
  const value=String(text??'').replaceAll('|','').trim();if(!value)return false;
  // Do not cancel and immediately speak: some Apple speech engines drop the new request.
  // A second tap while playing stops the old text; a fresh tap starts the next.
  if(stop()){notice('Felolvasás leállítva. Koppints újra az indításhoz.');return false;}
  try{
   const u=new Utterance(value);current=u;
   u.lang=lang==='de'?'de-DE':'en-GB';u.rate=.86;u.pitch=1;u.volume=1;
   const voice=chooseVoice(voices(),lang);
   if(voice){u.voice=voice;u.lang=voice.lang.replace(/_/g,'-');}
   const finish=()=>{if(current!==u)return false;current=null;clearWatch();return true;};
   u.onstart=()=>{if(current===u)clearWatch();};
   u.onend=finish;
   u.onerror=e=>{if(!finish())return;if(!['interrupted','canceled'].includes(e.error))notice('Nem sikerült a felolvasás. Ellenőrizd a hangerőt és a megfelelő angol/német beszédhangot az eszköz beállításaiban. ('+String(e.error||'hanghiba')+')');};
   watchdog=setTimer(()=>{if(current!==u)return;stop();notice('A felolvasás nem indult el. Kapcsold ki a néma módot, ellenőrizd a beszédhangokat, majd próbáld újra.');},7000);
   engine.speak(u);return true;
  }catch{stop();notice('A felolvasás nem indítható ezen az eszközön.');return false;}
 }
 return {speak,stop};
}
