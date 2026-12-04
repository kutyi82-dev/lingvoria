import test from 'node:test';
import assert from 'node:assert/strict';
import {validRange,shiftDay,budapestDay,ratio,topicRows,exportSheets,createAnalytics} from '../js/admin-analytics.js';
import {csvText,xlsxBlob} from '../js/analytics-export.js';
test('Dátum, időzóna, érvényes tartomány',()=>{
 assert.equal(budapestDay(new Date('2026-12-03T23:30:00Z')),'2026-12-04');
 assert.equal(shiftDay('2024-03-01',-1),'2024-02-29');
 assert.equal(validRange('2024-02-30','2024-03-01','2026-12-04'),false);
 assert.equal(validRange('2025-01-01','2026-01-01','2026-12-04'),true);
 assert.equal(validRange('2024-01-01','2025-01-01','2026-12-04'),false);
 assert.equal(validRange('2026-12-04','2026-12-05','2026-12-04'),false);
 assert.equal(ratio(0,0),null);
});
test('Súlyozott témák és minimális elemszám',()=>{
 const r=topicRows([{lang:'en',topic:'A',correct:1,scored:2},{lang:'en',topic:'A',correct:9,scored:18},{lang:'de',topic:'B',correct:0,scored:2}]);
 assert.equal(r.length,1);assert.equal(r[0].correct/r[0].scored,.5);
});
test('CSV formula-injekció elleni védelem és XLSX ZIP / szövegcellák',async()=>{
 const csv=csvText([['=1+2','Ár;"a"',-3,'\t=9']]);assert.match(csv,/"'=1\+2"/);assert.match(csv,/"Ár;""a"""/);assert.match(csv,/;-3;/);
 const b=xlsxBlob([{name:'Minta',rows:[['=1+2','Ár',3]]}]);const bytes=new Uint8Array(await b.arrayBuffer());const d=new DataView(bytes.buffer);
 assert.equal(d.getUint32(0,true),0x04034b50);assert.equal(d.getUint32(bytes.length-22,true),0x06054b50);
 const contents=new TextDecoder().decode(bytes);assert.match(contents,/t="inlineStr"/);assert.match(contents,/<t xml:space="preserve">=1\+2<\/t>/);assert.doesNotMatch(contents,/<f>/);
});
test('Export név és e-mail nélkül; hiányzó megtartás nem nulla',()=>{
 const data={from:'2026-01-01',to:'2026-01-02',registered:0,active:0,events:0,seconds:0,retention:{eligible7:0,returned7:0,eligible30:0,returned30:0},daily:[],languages:[],categories:[],lessons:[],users:[{email:'private@example.test'}]};
 const sheets=exportSheets(data,{});assert.equal(sheets.length,6);assert.doesNotMatch(JSON.stringify(sheets),/private@example/);assert.equal(sheets[0].rows.find(r=>r[0]==='7 napos megtartás (arány)')[1],'');
});
test('Elemzés bejelentkezett admin kontextus nélkül nem kérdez',()=>{
 let called=0;const a=createAnalytics({getContext:()=>({active:false,uid:'x',client:{rpc:()=>called++}}),render:()=>{},escape:String,catalog:{},onDenied:()=>{}});
 a.bind({querySelector:()=>null,querySelectorAll:()=>[]});assert.equal(called,0);a.reset();
});
