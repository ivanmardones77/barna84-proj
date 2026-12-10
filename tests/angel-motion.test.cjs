const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('js/01-sprites.js','utf8');const st=src.indexOf('    const TW ='), en=src.indexOf('    const hex2rgb');
const idle={lw:38,lh:38,width:76,height:76},atlas={width:608,height:76};
let calls=[];const ctx=new Proxy({}, {get:(t,k)=>(...a)=>calls.push([k,...a])});
const context=vm.createContext({location:{hash:''},SpriteAtlas:{tex:{char_angel_0:idle,char_angel_walk_atlas:atlas}},Math,Number,TouchInput:{dx:0,dy:0},PROTAGONISTS:[{id:'angel'},{id:'merche'}]});
vm.runInContext(src.slice(st,en)+'\nglobalThis.A=AngelMotion; globalThis.d=drawPerson;',context);
const A=context.A;let p={x:0,y:0,angle:0};let frames=new Set();for(let j=0;j<72;j++){let x=p.x;p.x+=1;A.advance(p,x,0);frames.add(A.frame(p));}
assert.equal(frames.size,8);assert.equal(A.frame(p),0);
let x=p.x;p.x+=11;A.advance(p,x,0);calls=[];context.d(ctx,idle,p,true,()=>calls.push(['weapon']));assert.equal(calls.filter(a=>a[0]=='drawImage').length,1);assert.equal(calls.filter(a=>a[0]=='drawImage')[0][1],atlas);assert.equal(calls.filter(a=>a[0]=='weapon').length,1);
A.advance(p,p.x,p.y);assert.equal(p._angelMoving,false);calls=[];context.d(ctx,idle,p,true);assert.equal(calls.filter(a=>a[0]=='drawImage')[0][1],idle);assert.equal(A.frame(p),0);
let orig={lw:38,lh:38,width:76,height:76};calls=[];context.d(ctx,orig,{x:0,y:0,angle:0,gait:1,walkPhase:1},true);assert.equal(calls.filter(a=>a[0]=='drawImage').length,3);
context.SpriteAtlas.tex.char_angel_walk_atlas={width:1,height:1};calls=[];context.d(ctx,idle,{x:0,y:0,angle:0,gait:1,walkPhase:1},true);assert.equal(calls.filter(a=>a[0]=='drawImage').length,3);context.SpriteAtlas.tex.char_angel_walk_atlas=atlas;
A.enabled=false;calls=[];context.d(ctx,idle,{x:0,y:0,angle:0,gait:1,walkPhase:1},true);assert.equal(calls.filter(a=>a[0]=='drawImage').length,3);A.enabled=true;
const gameSrc=fs.readFileSync('js/05-game.js','utf8');const start=gameSrc.indexOf('      updatePlayerFoot(dt) {'),end=gameSrc.indexOf('      updatePlayerDriving',start);vm.runInContext('globalThis.foot=({'+gameSrc.slice(start,end)+'}).updatePlayerFoot;',context);
p={x:0,y:0,vx:0,vy:0,angle:0,charIdx:0,walkPhase:0,isMoving:false};const G={player:p,keys:{KeyD:true},mouse:{active:false},collidesWorld:()=>false};frames=new Set();for(let i=0;i<80;i++){context.foot.call(G,1/60);frames.add(A.frame(p));}assert.equal(frames.size,8);assert(p.x>100);G.collidesWorld=()=>true;context.foot.call(G,1/60);assert(!p._angelMoving);assert.equal(p.vx,0);
console.log('PASS: all 8 phases and loop; single atlas draw; weapon layer; idle; legacy toggle; missing atlas fallback; unchanged non-Angel branch; movement and blocked collision');
