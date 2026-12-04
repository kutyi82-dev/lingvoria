import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdmin,percent,duration,adminRpc} from '../js/admin.js';
test('Admin formázás és RPC hiba',async()=>{
 assert.equal(percent(0,0),'—');assert.equal(percent(2,3),'67%');assert.equal(duration(3660),'1 ó 1 p');
 await assert.rejects(adminRpc({rpc:async()=>({error:Error('denied')})},'admin_overview',{}),/denied/);
});
test('Vendég és normál felhasználó nem kap admin menüt',async()=>{
 let ctx={uid:null,client:null,active:false},visible=false;
 const ui=createAdmin({getContext:()=>ctx,render:()=>{},setNav:v=>visible=v,escape:String,title:(a,b)=>a+b,catalog:{}});
 assert.match(ui.view(),/bejelentkezés szükséges/);
 ctx={uid:'B',client:{rpc:async()=>({data:false})},active:false};await ui.checkAccess();
 assert.equal(visible,false);assert.match(ui.view(),/Nincs adminisztrátori/);
});
test('Későn érkező admin jogosultság nem szivárog át a másik fiókba',async()=>{
 let release,visible=false;
 let ctx={uid:'A',client:{rpc:()=>new Promise(r=>release=r)},active:false};
 const ui=createAdmin({getContext:()=>ctx,render:()=>{},setNav:v=>visible=v,escape:String,title:(a,b)=>a+b,catalog:{}});
 const pending=ui.checkAccess();ui.reset();ctx={uid:'B',client:{rpc:async()=>({data:false})},active:false};await ui.checkAccess();release({data:true});await pending;
 assert.equal(visible,false);assert.match(ui.view(),/Nincs adminisztrátori/);
});
