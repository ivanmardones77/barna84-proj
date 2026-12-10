const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('js/01-sprites.js','utf8');
const tex={npc_street_atlas:{width:380,height:1292}};
for(const role of ['civil','police','rival','quinqui'])for(let i=0;i<4;i++)tex[`char_${role}_${i}`]={lw:38,lh:38,width:76,height:76};
const C=vm.createContext({location:{hash:''},SpriteAtlas:{tex},Math,Number});
vm.runInContext(src.slice(src.indexOf('    const TW ='),src.indexOf('    const hex2rgb'))+'\nglobalThis.S=StreetNPC;',C);
const S=C.S;S.captureDefaults(tex);let calls=[];const ctx=new Proxy({}, {get:(t,k)=>(...a)=>calls.push([k,...a])});
for(const role of Object.keys(S.families)){
 const got=new Set();for(let i=0;i<500;i++){
  const o={id:role+'_'+i,x:10,y:15,angle:.5,walkPhase:i/19};const row=S.row(o,role);assert(S.families[role].includes(row));got.add(row);o.x=900;o.y=700;assert.equal(S.row(o,role),row);assert.equal(S.row({...o},role),row);
  calls=[];assert(S.draw(ctx,o,true,role));let d=calls.filter(c=>c[0]==='drawImage');assert.equal(d.length,1);assert.equal(d[0][3],row*76);assert(d[0][2]>=76&&d[0][2]<=304);assert.equal(d[0][4],76);assert.equal(d[0][5],76);
  calls=[];assert(S.draw(ctx,o,false,role));d=calls.filter(c=>c[0]==='drawImage');assert.equal(d[0][2],0);
 }assert.equal(got.size,S.families[role].length);
}
const old={id:'elder',abuela:true,bag:true,x:0,y:0,angle:0};assert.equal(S.row(old,'civil'),0);old.bag=false;assert.equal(S.row(old,'civil'),16);old.bag=true;assert.equal(S.row(old,'civil'),0);
for(const extra of [{crew:'rubio'},{hunter:true},{golpeGuard:true},{bb:'cazador'}])assert(!S.draw(ctx,{...old,...extra},true,'civil'));
assert(S.draw(ctx,{id:'war',bb:'rival',angle:0,x:0,y:0},true,'rival'));
let keep=tex.char_civil_2;tex.char_civil_2={custom:true};assert(!S.draw(ctx,old,true,'civil'));tex.char_civil_2=keep;
let atlas=tex.npc_street_atlas;delete tex.npc_street_atlas;assert(!S.draw(ctx,old,true,'civil'));tex.npc_street_atlas=atlas;S.enabled=false;assert(!S.draw(ctx,old,true,'civil'));
assert(src.includes('StreetNPC.captureDefaults(this.tex)'));
assert(fs.readFileSync('js/05-game.js','utf8').includes('StreetNPC.draw(ctx, p, pMoving, roleKey)'));
assert(fs.readFileSync('js/11-v7-interiores-mundo.js','utf8').includes('StreetNPC.draw(ctx, n, false, n.role)'));
console.log('PASS: 2000 NPC samples, all variants, stable appearance, one draw, idle, bag state, named roles, legacy and NB3 override, missing atlas, outdoor/interior hooks.');
