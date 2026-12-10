const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ids=['angel','merche','toni','paco'];
const tex={char_quinqui_0:{lw:38,lh:38,width:76,height:76}};
for(const id of ids){tex[`char_${id}_0`]={lw:38,lh:38,width:76,height:76};tex[`char_${id}_walk_atlas`]={lw:304,lh:38,width:608,height:76};}
let calls=[];const ctx=new Proxy({}, {get:(t,k)=>(...a)=>calls.push([k,...a])});
const storage={};const C=vm.createContext({location:{hash:''},SpriteAtlas:{tex},Math,Number,TouchInput:{dx:0,dy:0,updateSmartButton(){}},localStorage:{getItem:k=>storage[k]||null}});
const sp=fs.readFileSync('js/01-sprites.js','utf8');vm.runInContext(sp.slice(sp.indexOf('    const TW ='),sp.indexOf('    const hex2rgb'))+'\nglobalThis.M=CrewMotion; globalThis.d=drawPerson;',C);
const co=fs.readFileSync('js/03-config.js','utf8');vm.runInContext(co.slice(co.indexOf('    const PROTAGONISTS ='),co.indexOf('    const VEHICLES ='))+co.slice(co.indexOf('    const DEFAULT_PORTRAITS ='),co.indexOf('    function renderCharCards()'))+'\nglobalThis.P=PROTAGONISTS;globalThis.base=protagonistSpriteBase;globalThis.portrait=getSavedPortrait;',C);
const gs=fs.readFileSync('js/05-game.js','utf8');vm.runInContext('globalThis.foot=({'+gs.slice(gs.indexOf('      updatePlayerFoot(dt) {'),gs.indexOf('      updatePlayerDriving'))+'}).updatePlayerFoot;',C);
const ins=fs.readFileSync('js/11-v7-interiores-mundo.js','utf8');let a=ins.indexOf('      update(dt) {',ins.indexOf('      solid(x, y, r)'));vm.runInContext('globalThis.inside=({'+ins.slice(a,ins.indexOf('      floor(ctx',a))+'}).update;',C);
let checks=0;
for(let idx=0;idx<4;idx++){
 const id=ids[idx],idle=tex[`char_${id}_0`],atlas=tex[`char_${id}_walk_atlas`];
 assert.equal(C.base(idx),`char_${id}`);assert.equal(C.portrait(id),`assets/characters/${id}_portrait.webp`);assert(fs.existsSync(C.portrait(id)));storage[`nb3_portrait_${id}`]='custom';assert.equal(C.portrait(id),'custom');delete storage[`nb3_portrait_${id}`];
 let p={x:0,y:0,angle:0},frames=new Set();for(let i=0;i<C.M.cycles[id];i++){const ox=p.x;p.x++;C.M.advance(p,ox,0,id);frames.add(C.M.frame(p));}
 assert.equal(frames.size,8);assert.equal(C.M.frame(p),0);
 const x=p.x;p.x+=10;C.M.advance(p,x,0,id);calls=[];C.d(ctx,idle,p,true,()=>calls.push(['weapon']));assert.equal(calls.filter(v=>v[0]=='drawImage').length,1);assert.equal(calls.find(v=>v[0]=='drawImage')[1],atlas);assert.equal(calls.filter(v=>v[0]=='weapon').length,1);
 C.M.advance(p,p.x,p.y,id);calls=[];C.d(ctx,idle,p,true);assert.equal(calls.find(v=>v[0]=='drawImage')[1],idle);assert.equal(C.M.frame(p),0);
 tex[`char_${id}_walk_atlas`]={width:1,height:1};assert.equal(C.M.atlas(idle),null);tex[`char_${id}_walk_atlas`]=atlas;
 p={x:0,y:0,vx:0,vy:0,angle:0,charIdx:idx,walkPhase:0,isMoving:false};let G={player:p,keys:{KeyD:true},mouse:{active:false},collidesWorld:()=>false};frames=new Set();for(let i=0;i<100;i++){C.foot.call(G,1/60);frames.add(C.M.frame(p));}assert.equal(frames.size,8);G.collidesWorld=()=>true;C.foot.call(G,1/60);assert(!p._angelMoving);assert.equal(p.vx,0);
 const q={x:0,y:0,vx:0,vy:0,angle:0,walkPhase:0};C.Game={player:{charIdx:idx,calenton:0,hp:100,maxHp:100},keys:{KeyD:true},tick:0,clock:0,vehicles:[],buildings:[],updateEnvironment(){},updateHud(){}};const room={P:q,t:0,cdT:0,atDoor:()=>false,solid:()=>false,context:()=>({})};frames=new Set();for(let i=0;i<100;i++){C.inside.call(room,1/60);frames.add(C.M.frame(q));}assert.equal(frames.size,8);room.solid=()=>true;C.inside.call(room,1/60);assert(!q._angelMoving);
 checks++;
}
assert.equal(C.M.atlas(tex.char_quinqui_0),null);C.M.enabled=false;calls=[];C.d(ctx,tex.char_merche_0,{x:0,y:0,angle:0,gait:1,walkPhase:1},true);assert.equal(calls.filter(v=>v[0]=='drawImage').length,3);C.M.enabled=true;
console.log(`PASS: ${checks} protagonists, default/custom portraits, own atlas, eight phases, one draw, weapon layer, idle, missing atlas, actual outdoor and indoor motion, blocked collision, NPC and legacy fallback`);
