import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseVoice,createSpeech} from '../js/speech.js';
class Utterance{constructor(text){this.text=text;}}
function fake(){
 let queued=null,timer=null,voices=[],messages=[],cancels=0,calls=0;
 const engine={speaking:false,pending:false,paused:false,getVoices:()=>voices,speak:u=>{queued=u;calls++;engine.pending=true;},cancel:()=>{cancels++;engine.speaking=false;engine.pending=false;engine.paused=false;}};
 const speech=createSpeech({engine,Utterance,notice:m=>messages.push(m),setTimer:f=>{timer=f;return 1;},clearTimer:()=>{timer=null;}});
 return {engine,speech,messages,voices:v=>voices=v,get utterance(){return queued;},get calls(){return calls;},get cancels(){return cancels;},get timer(){return timer;}};
}
test('Helyi megfelelő nyelvű hang előnyben',()=>{
 const remote={lang:'en-GB',localService:false},local={lang:'en-US',localService:true},gb={lang:'en-GB',localService:true},de={lang:'de-DE',localService:true};
 assert.equal(chooseVoice([remote,local,gb,de],'en'),gb);
 assert.equal(chooseVoice([remote,local,de],'en'),local);
 assert.equal(chooseVoice([remote,local,de],'de'),de);
 assert.equal(chooseVoice([de],'en'),undefined);
});
test('Első koppintás szinkron, nincs felesleges cancel; hanglista később is betöltődhet',()=>{
 const f=fake();assert.equal(f.speech.speak('Hello','en'),true);assert.equal(f.calls,1);assert.equal(f.cancels,0);assert.equal(f.utterance.lang,'en-GB');assert.equal(f.utterance.voice,undefined);
 f.engine.pending=false;f.utterance.onstart();assert.equal(f.timer,null);f.utterance.onend();
 const voice={lang:'de-DE',localService:true};f.voices([voice]);assert.equal(f.speech.speak('Hallo','de'),true);assert.equal(f.utterance.voice,voice);assert.equal(f.utterance.volume,1);
});
test('Aktív felolvasás leállítása, új koppintás és elavult callback',()=>{
 const f=fake();f.speech.speak('Hello','en');const first=f.utterance;
 assert.equal(f.speech.speak('Again','en'),false);assert.equal(f.cancels,1);assert.equal(f.calls,1);
 assert.equal(f.speech.speak('Again','en'),true);const current=f.utterance;first.onerror({error:'audio-hardware'});assert.equal(f.messages.length,1);assert.ok(f.timer);
 f.engine.pending=false;current.onend();assert.equal(f.timer,null);assert.equal(f.speech.stop(),false);
});
test('Néma indítás időkorlátja, hibajelzés és nem támogatott eszköz',()=>{
 const f=fake();f.speech.speak('Hallo','de');f.timer();assert.match(f.messages[0],/nem indult el/);assert.equal(f.cancels,1);assert.equal(f.speech.speak('Hallo','de'),true);
 f.engine.pending=false;f.utterance.onerror({error:'language-unavailable'});assert.match(f.messages.at(-1),/language-unavailable/);
 let message='';const unsupported=createSpeech({notice:m=>message=m});assert.equal(unsupported.speak('hi','en'),false);assert.match(message,/nem érhető el/);
});
