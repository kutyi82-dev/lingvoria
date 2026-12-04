import {topics,vocabulary,searchVocabulary,vocabularySchedule} from './content/vocabulary.js';
import {modes,gameTasks,motivation} from './games.js';
import {evaluate} from './evaluation.js';
export function createStudio({getContext,render,saveRound,escape,link,tag,meter,title,say,notice,bindAudio}){
  let cardRound=null,game=null,topic='all',query='',direction='foreign';
  const reset=()=>{cardRound=null;game=null;topic='all';query='';direction='foreign';};
  const context=()=>getContext();
  const stats=()=>{const {lang,events}=context();return vocabularySchedule(vocabulary[lang],events,lang);};
  const topicOptions=()=>[['all','Minden témakör'],...Object.entries(topics)].map(([id,label])=>`<option value="${id}" ${topic===id?'selected':''}>${label}</option>`).join('');
  const wordList=()=>{
    const {lang}=context(), found=searchVocabulary(lang,query,topic), schedule=new Map(stats().map(s=>[s.word.id,s]));
    return `<p class="muted" role="status">${found.length} találat</p><div class="grid two">${found.map(w=>{const s=schedule.get(w.id);return `<article class="card">${tag(topics[w.topic])}<h3 lang="${lang}">${escape(w.word)}</h3><p><strong>${escape(w.hu)}</strong></p><p lang="${lang}">${escape(w.example)}</p><p class="muted">${escape(w.translation)}</p><p class="muted">${!s.seen?'Új szó':s.due?'Ismétlendő':'Következő ismétlés: '+new Date(s.dueAt).toLocaleDateString('hu-HU')}</p><div class="actions">${say(w.word)}${say(w.example).replace('>Felolvasás<','>Példamondat<')}</div></article>`;}).join('')}</div>`;
  };
  function words(){
    const {lang}=context(), all=stats(), due=all.filter(s=>s.due).length;
    if(cardRound){
      const r=cardRound,w=r.words[r.index];
      if(!w)return title('Szókártyák','A kör befejeződött.')+`<section class="card"><h2>${r.known} / ${r.words.length} ismert szó (önértékelés)</h2><p>A válaszokat egyenként mentettük. A nehéz szavak újra esedékesek.</p><button id="word-back" class="btn primary">Vissza a szókincstárhoz</button></section>`;
      return title('Intelligens szókártyák',`${r.index+1} / ${r.words.length}`)+`<section class="card prose">${meter(r.index,r.words.length)}<p class="eyebrow">${topics[w.topic]}</p><h2 lang="${r.direction==='foreign'?lang:'hu'}">${escape(r.direction==='foreign'?w.word:w.hu)}</h2>${r.flip?`<div class="feedback"><h3 lang="${r.direction==='foreign'?'hu':lang}">${escape(r.direction==='foreign'?w.hu:w.word)}</h3><p lang="${lang}">${escape(w.example)}</p><p>${escape(w.translation)}</p>${say(w.word)}${say(w.example)}</div><div class="actions"><button id="word-known" class="btn primary">Tudtam</button><button id="word-again" class="btn">Ismételnem kell</button></div>`:'<button class="btn primary" id="word-flip">Megfordítás</button>'}<div class="actions section"><button class="btn" id="word-back">Kilépés</button></div></section>`;
    }
    return title('Tematikus szókincstár','Szavak, példamondatok, felolvasás és időzített szókártyák.')+`<div class="grid"><section class="card stat">Szavak<strong>${all.length}</strong></section><section class="card stat">Új vagy esedékes<strong>${due}</strong></section><section class="card stat">Már gyakorolt<strong>${all.filter(s=>s.seen).length}</strong></section></div><section class="card section"><div class="grid two"><label class="field"><span>Keresés</span><input id="word-search" type="search" value="${escape(query)}" placeholder="Szó vagy magyar jelentés"></label><label class="field"><span>Témakör</span><select id="word-topic">${topicOptions()}</select></label><label class="field"><span>Kártyák iránya</span><select id="word-direction"><option value="foreign" ${direction==='foreign'?'selected':''}>Idegen nyelv → magyar</option><option value="hu" ${direction==='hu'?'selected':''}>Magyar → idegen nyelv</option></select></label></div><p class="muted">Legfeljebb 10 szókártya körönként. A „Tudtam” saját értékelés, nem vizsgaeredmény.</p><div class="actions"><button class="btn primary" id="word-due">Esedékes kártyák</button><button class="btn" id="word-all">Témakör gyakorlása</button></div></section><div id="word-results" class="section">${wordList()}</div>`;
  }
  function bindWords(main){
    const $=id=>main.querySelector('#'+id);
    if(cardRound){
      const r=cardRound,w=r.words[r.index];
      $('word-back').onclick=()=>{cardRound=null;render(true);};
      if(!w)return;
      if($('word-flip'))$('word-flip').onclick=()=>{r.flip=true;render();main.querySelector('#word-known')?.focus();};
      const rate=known=>{
        if(cardRound!==r||!r.flip||r.words[r.index]!==w)return;
        const seconds=Math.max(1,(performance.now()-r.started)/1000);
        const prompt=r.direction==='foreign'?w.word:w.hu,expected=r.direction==='foreign'?w.hu:w.word;
        saveRound([{lesson:w.id,kind:'cards',mode:'vocabulary',answers:[{status:known?'correct':'incorrect',prompt,input:known?'Tudtam (önértékelés)':'Ismételnem kell',expected,why:w.example+' — '+w.translation}]}],seconds);
        r.known+=Number(known);r.index++;r.flip=false;r.started=performance.now();render(true);
      };
      if($('word-known'))$('word-known').onclick=()=>rate(true);
      if($('word-again'))$('word-again').onclick=()=>rate(false);
      return;
    }
    $('word-search').oninput=e=>{query=e.target.value;$('word-results').innerHTML=wordList();bindAudio();};
    $('word-topic').onchange=e=>{topic=e.target.value;$('word-results').innerHTML=wordList();bindAudio();};
    $('word-direction').onchange=e=>{direction=e.target.value;};
    const start=onlyDue=>{
      const all=stats().filter(s=>(topic==='all'||s.word.topic===topic)&&(!onlyDue||s.due));
      all.sort((a,b)=>Number(b.seen)-Number(a.seen)||(a.dueAt??0)-(b.dueAt??0));
      if(!all.length){notice('Ebben a témakörben nincs esedékes kártya.');return;}
      cardRound={words:all.slice(0,10).map(s=>s.word),index:0,known:0,flip:false,direction,started:performance.now()};render(true);
    };
    $('word-due').onclick=()=>start(true);$('word-all').onclick=()=>start(false);
  }
  const scores=()=>{const {lang,events}=context();return motivation(events,lang);};
  function rewards(){
    const m=scores();
    return title('Motiváció és kihívások','Saját fejlődés, versenykényszer nélkül.')+`<div class="grid"><section class="card stat">Tapasztalati pont<strong>${m.xp} XP</strong></section><section class="card stat">Tanulási sorozat<strong>${m.streak} nap</strong></section><section class="card stat">Befejezett játékkör<strong>${m.gameRounds}</strong></section></div><section class="card section"><h2>Napi kihívás</h2><p>10 helyes, automatikusan értékelt válasz.</p>${meter(m.todayCorrect,10)}<p>${m.todayCorrect} / 10</p>${link('#games','Játék indítása','primary')}</section><section class="card section"><h2>Jelvények</h2>${m.badges.length?m.badges.map(b=>`<p>✓ ${escape(b)}</p>`).join(''):'<p>Még nincs megszerzett jelvény.</p>'}<p class="muted">10 XP helyes válaszonként, 20 XP sikeres leckezárónként. Az önértékelt szókártyákért nem jár XP.</p></section>`;
  }
  function games(){
    if(!game)return title('Nyelvi minijátékok','Rövid, felnőtteknek is megfelelő nyelvi kihívások.')+`<div class="grid">${Object.entries(modes).map(([id,[name,desc]])=>`<section class="card"><h2>${name}</h2><p>${desc}</p><button type="button" class="btn primary" data-game="${id}">Indítás</button></section>`).join('')}</div>`;
    const g=game,t=g.tasks[g.index];
    if(!t)return title('Játékkör eredménye',modes[g.mode][0])+`<section class="card"><h2>${g.answers.filter(a=>a.status==='correct').length} / ${g.tasks.length} helyes mintaegyezés</h2><p>${g.answers.filter(a=>a.status==='unknown').length} bizonytalan vagy kihagyott válasz. Ezekért nem vonunk le pontot.</p><p>Az eredmény mentve.</p><div class="actions"><button id="game-repeat" class="btn primary">Új kör</button><button id="game-back" class="btn">Játékok</button>${link('#rewards','Motiváció')}</div></section>`;
    const f=g.feedback, controls=t.options?`<div class="choice-grid">${t.options.map((o,i)=>`<button type="button" class="btn choice" data-game-option="${i}" aria-pressed="${g.selected===i}" ${f?'disabled':''}>${escape(o)}</button>`).join('')}</div>`:t.words?`<div class="word-bank" aria-label="Kiválasztott szavak">${g.words.map((i,p)=>`<button type="button" class="btn" data-game-remove="${p}" ${f?'disabled':''}>${escape(t.words[i])}</button>`).join('')}</div><div class="word-bank" aria-label="Választható szavak">${t.words.map((w,i)=>`<button type="button" class="btn" data-game-word="${i}" ${f||g.words.includes(i)?'disabled':''}>${escape(w)}</button>`).join('')}</div>`:`<label class="field"><span>Válaszod</span><input id="game-answer" maxlength="500" autocomplete="off" spellcheck="false" value="${escape(g.input??'')}" ${f?'readonly':''}></label>`;
    return title(modes[g.mode][0],`${g.index+1} / ${g.tasks.length}`)+`<section class="card prose">${meter(g.index,g.tasks.length)}<p class="question section">${escape(t.prompt)}</p>${t.audio?`<div class="actions"><button type="button" class="btn" id="game-audio">🔊 Meghallgatás</button></div><p class="muted">A böngésző hangját használjuk. Ha nem hallható, kihagyhatod a kérdést.</p>`:''}<form id="game-form">${controls}<div class="actions section">${f?'<button type="button" class="btn primary" id="game-next">Tovább</button>':'<button class="btn primary" type="submit">Ellenőrzés</button><button class="btn" type="button" id="game-skip">Kihagyás</button>'}<button type="button" class="btn" id="game-back">Kilépés</button></div></form>${f?`<div class="feedback ${f.status==='incorrect'?'bad':f.status==='unknown'?'unknown':''}" id="game-feedback" role="status" tabindex="-1"><strong>${f.status==='correct'?'Helyes!':f.status==='incorrect'?'Javítandó válasz.':'Nem értékelt válasz: más fordítás is helyes lehet, vagy kihagytad a kérdést.'}</strong><p>${escape(t.why)}</p><p>Minta: ${t.answers.map(escape).join(' / ')}</p>${t.audio?say(t.audio):''}</div>`:''}</section>`;
  }
  function bindGames(main,speak){
    const $=id=>main.querySelector('#'+id);
    const start=mode=>{
      const {lang,entries}=context(),tasks=gameTasks(mode,lang,entries);
      if(!tasks.length){notice('Ehhez a játékhoz még nincs feladat.');return;}
      game={mode,tasks,index:0,answers:[],words:[],start:performance.now()};render(true);
    };
    for(const b of main.querySelectorAll('[data-game]'))b.onclick=()=>start(b.dataset.game);
    if(!game)return;
    const g=game,t=g.tasks[g.index];
    $('game-back').onclick=()=>{game=null;render(true);};
    if(!t){$('game-repeat').onclick=()=>start(g.mode);return;}
    const repaint=(selector)=>{render();main.querySelector(selector)?.focus();};
    for(const b of main.querySelectorAll('[data-game-option]'))b.onclick=()=>{g.selected=Number(b.dataset.gameOption);repaint('[data-game-option="'+g.selected+'"]');};
    for(const b of main.querySelectorAll('[data-game-word]'))b.onclick=()=>{g.words.push(Number(b.dataset.gameWord));repaint('[data-game-remove="'+(g.words.length-1)+'"]');};
    for(const b of main.querySelectorAll('[data-game-remove]'))b.onclick=()=>{const [i]=g.words.splice(Number(b.dataset.gameRemove),1);repaint('[data-game-word="'+i+'"]');};
    if($('game-audio'))$('game-audio').onclick=()=>speak(t.audio);
    const feedback=(value,skip=false)=>{
      if(g.feedback)return;
      const result=skip?{status:'unknown'}:evaluate(t,value);
      if(result.status==='empty'){notice('Adj meg egy választ!');return;}
      g.input=value;g.feedback=result;render();main.querySelector('#game-feedback')?.focus();
    };
    $('game-form').onsubmit=e=>{e.preventDefault();if(!g.feedback)feedback(t.options?t.options[g.selected]??'':t.words?g.words.map(i=>t.words[i]).join(' '):$('game-answer').value);};
    if($('game-skip'))$('game-skip').onclick=()=>feedback('',true);
    if($('game-next'))$('game-next').onclick=()=>{
      if(game!==g||!g.feedback||g.tasks[g.index]!==t)return;
      g.answers.push({lesson:t.lesson,status:g.feedback.status,prompt:t.audio?t.prompt+' ('+t.audio+')':t.prompt,input:g.input??'',expected:t.answers.join(' / '),why:t.why});
      g.index++;g.words=[];g.selected=undefined;g.input='';g.feedback=null;
      if(g.index===g.tasks.length){
        const groups=new Map();
        for(const {lesson,...answer} of g.answers){if(!groups.has(lesson))groups.set(lesson,[]);groups.get(lesson).push(answer);}
        saveRound([...groups].map(([lesson,answers])=>({lesson,answers,kind:'learning',mode:'game',game:g.mode})),(performance.now()-g.start)/1000);
      }
      render(true);
    };
  }
  return {reset,words,bindWords,games,bindGames,rewards};
}
