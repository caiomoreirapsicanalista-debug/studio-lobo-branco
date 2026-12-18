/* Máquinas do arquipélago. Posições em unidades do cenário, tempo em passos de 1/60 s. */
(function(global){
 'use strict';
 const {Body}=typeof module==='object'?require('./vendor/matter.min.js'):global.Matter;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const plans=[null,
  {chest:2680,floor:424,ground:'right',lever:4160,deck:'lock', level:424,
   color:'#60f4a7',name:'Luva do lastro',track:[3210,3690],pieces:[
     ['rail',3040,3870,459],['lock',4030,4350,424]
   ]},
  {chest:2225,floor:418,ground:'right',lever:3935,deck:'tower',level:192,
   color:'#ff624e',name:'Impulso do nó',pieces:[
    ['loft',2710,2950,205],['beam',3110,3410,269],['tower',3580,4090,192],
    ['stair',4240,4470,310],['quay',4620,4980,418]
   ],grips:[{from:'right',surface:'loft',x:2620,y:315,kind:'line'}]},
  {chest:1040,floor:400,ground:'stone',lever:2860,deck:'ruin',level:252,
   color:'#62dbff',name:'Gancho de pulso',pieces:[
    ['arch',1400,1690,248],['step',1850,2070,345],['pillar',2220,2440,280],
    ['ruin',2600,3000,252],['bridge1',3160,3380,333],['bridge2',3540,3810,369],
    ['arch2',4140,4430,230],['stair',4600,4860,335],['launch',5020,5340,400]
   ],grips:[{from:'stone',surface:'arch',x:1370,y:211,kind:'ring'},
            {from:'bridge2',surface:'arch2',x:4110,y:190,kind:'ring'}]}
 ];
 function init(g,n,r){
   g.phase=n;g.plan=plans[n];g.solved=g.mode==='won'||r?.solved===true;
   g.skill=g.solved||r?.skill===true;
   g.aligned=n===1&&(g.solved||r?.aligned===true);
   g.jammed=n===1&&!g.aligned&&r?.jammed===true;
   g.launchReady=g.solved&&r?.launchReady===true;
 }
 function state(g){
   return {skill:g.skill,solved:g.solved,aligned:g.aligned,...(g.phase===1?{jammed:g.jammed}:{launchReady:g.launchReady})}
 }
 function place(g){
   Object.assign(g,{interaction:'',grasp:'',grip:null,work:0,handDir:1,refuse:0,seat:0,flash:0,
     raised:g.solved?1:g.jammed?.39:0, weight:g.aligned?3690:3210,handX:0,handY:0});
   if(g.mode==='won')return;
   const next=g.phase===1?g.solved||g.aligned||g.jammed?['lock',4074]:
       g.skill?['right',2770]:null:g.phase===2?
       g.launchReady?['quay',4685]:g.solved?['tower',3960]:null:
       g.launchReady?['launch',5100]:g.solved?['ruin',2870]:null;
   if(next){
     const floor=g.islands.find(a=>a.name===next[0]);
     Body.setPosition(g.p,{x:next[1],y:floor.y-48});
     g.surface=g.lastGround=floor.name;
   }
   if(g.phase===2)g.ropes[2].x=g.solved?5560:5780;
   if(g.phase===3)bridge(g);
 }
 function bridge(g){
   for(const a of g.islands){
     if(!a.name.startsWith('bridge'))continue;
     const t=clamp(g.raised*1.2-(a.name==='bridge2'?.2:0),0,1);
     const y=700+(a.base-700)*t*t*(3-2*t);
     if(a.y!==y){a.y=y;Body.setPosition(a.body,{x:(a.l+a.r)/2,y:y+350})}
     a.body.collisionFilter.mask=t===1 && (g.x<a.l-22||g.x>a.r+22||g.y+48<=y+2)?0xffffffff:0;
   }
 }
 function put(g,x,y){
   Body.setPosition(g.p,{x,y});Body.setVelocity(g.p,{x:0,y:0});
 }
 function end(g){
   g.interaction='';g.work=0;g.refuse=g.handDir;g.sway=0;g.stepLen=0;
 }
 function release(g){
   if(g.grasp){
     g.grasp='';g.grip=null;g.climbing=false;g.coyote=g.jumpBuffer=0;g.canGripEdge=false;
     Body.setStatic(g.p,false);Body.setVelocity(g.p,{x:-1,y:0});
     g.onEvent('drop');return true
   }
   if(!g.interaction)return false;
   end(g);g.onEvent('drop');return true
 }
 // A pegada depende de o arco do salto alcançar a corda ou a argola.
 function catchGrip(g){
   if(!g.skill||g.hold||g.grasp||!g.canGripEdge||g.grounded||g.p.velocity.x<0)return false;
   const a=g.plan.grips?.find(r=>r.from===g.lastGround);
   if(!a||(a.from==='bridge2'&&!g.solved))return false;
   const dx=a.x-g.x-18,dy=a.y-g.y+54;
   if(a.kind==='line'?(Math.abs(dx)>42||dy<-52||dy>184):(dx<0||dx>156||dy<-78||dy>73))return false;
   g.grip=a;g.grasp=a.kind;g.work=0;g.climbing=false;g.fromX=g.x;g.fromY=g.y;
   g.coyote=g.jumpBuffer=g.reach=0;g.canGripEdge=g.canCatch=false;g.dir=1;
   Body.setStatic(g.p,true);g.onEvent(a.kind==='line'?'knot':'hook');return true
 }
 function climb(g,up){
   const a=g.grip,p=g.islands.find(x=>x.name===a.surface);
   const line=a.kind==='line', duration=line?93:57;
   const prev=g.work;
   if(up||g.work<10)g.work++;
   if(up&&prev===10)g.onEvent('haul');
   g.climbing=up;
   const t=g.work/duration;
   const progress=clamp((t-10/duration)/(1-10/duration),0,1);
   const ease=x=>x*x*(3-2*x),settle=ease(Math.min(1,g.work/10));
   const pull=ease(clamp(progress/.74,0,1));
   const top=ease(clamp((progress-.56)/.44,0,1));
   const tx=a.x-19,ty=line?Math.min(g.fromY+10,320):a.y+66;
   const x= g.fromX+(tx-g.fromX)*settle+(p.l+56-tx)*top;
   const y= g.fromY+(ty-g.fromY)*settle+(p.y-64-ty)*pull+16*top;
   g.handX=line?Math.max(a.x,x+15):Math.max(a.x,x+12);
   g.handY=line?y-48:Math.max(a.y,y-60);
   g.sway=.14*Math.sin(t*16);g.stepLen=0;put(g,x,y);
   if(t>=1){
     Body.setStatic(g.p,false);put(g,p.l+56,p.y-48);
     g.surface=g.lastGround=p.name;g.grounded=true;g.climbing=false;g.grasp='';g.grip=null;
     g.work=0;g.coyote=6;g.sway=0;g.jumpBuffer=0;g.onEvent('land');
   }
 }
 function start(g,what,axis){
   g.interaction=what;g.handDir=g.dir=axis;g.work=0;g.stepLen=0;g.sway=0;g.jumpBuffer=0;
   g.onEvent('grip');
 }
 function task(g,axis){
   const sign=g.handDir,op=g.interaction,plan=g.plan;
   if(op==='open'){
     if(axis!==sign){end(g);g.refuse=0;return false}
     g.work++;g.sway=.16+Math.sin(g.work*.48)*.035;
     const x=plan.chest-sign*89;
     put(g,x,plan.floor-48);g.handX=x+sign*31;g.handY=plan.floor-60;
     if(g.work%15===5)g.onEvent('click');
     if(g.work>=54){g.skill=true;g.seat=31;g.flash=72;end(g);g.refuse=0;g.record();g.onEvent('skill')}
   }else if(op==='weight'){
     if(axis<0&&sign===1){end(g);return false}
     if(axis>0){g.weight=Math.min(plan.track[1],g.weight+2.15);g.feet+=.15;g.stepLen=.58}
     else g.stepLen=0;
     put(g,g.weight-sign*77,459-48);g.handX=g.weight-sign*44;g.handY=409;
     g.sway=sign*.21;
     if(axis&&++g.work%21===2)g.onEvent('scrape');
     if(g.weight===plan.track[1]){g.aligned=true;g.jammed=false;end(g);g.refuse=0;g.record();g.onEvent('aligned')}
   }else{
     if(axis===-sign){
       g.work++; if(g.work%11===1)g.onEvent('click');
     }else if(axis===sign&&g.work)g.work--;
     const t=g.work/45;
     g.handX=plan.lever-sign*(12+39*t);g.handY=plan.level-68+22*t*t;
     put(g,g.handX-sign*34,plan.level-48);
     g.sway=-sign*(.09+.19*t+.035*Math.sin(t*31));
     if(t>=1){
       if(g.phase===1&&!g.aligned)g.jammed=true;else g.solved=true;
       end(g);g.brake=-sign;g.record();g.onEvent(g.solved?'locked':'stuck')
     }
   }
   return true
 }
 function tick(g,axis,up){
   if(g.flash)g.flash--;
   if(g.seat)g.seat=g.jumpBuffer?0:g.seat-1;
   if(g.refuse&&axis!==g.refuse)g.refuse=0;
   const target=g.solved?1:g.jammed?.39:0;
   if(g.raised!==target){
     g.raised+=clamp(target-g.raised,-1/46,1/46);
     if(g.phase===2)g.ropes[2].x=5780-220*g.raised;
   }
   if(g.phase===3)bridge(g);
   if(g.grasp){climb(g,up);return true}
   if(!g.grounded||g.hold||g.delay)return false;
   if(g.solved&&!g.launchReady&&(g.surface==='quay'||g.surface==='launch')&&g.x>g.islands.find(a=>a.name===g.surface).l+26){
     g.launchReady=true;g.record();g.onEvent('safe')
   }
   if(g.jumpBuffer){if(g.interaction)end(g);return false}
   if(g.interaction)return task(g,axis);
   if(!axis||g.refuse||g.solved)return false;
   const p=g.plan;
   if((g.phase===1&&g.tide!==2)||(g.phase===2&&!g.bell)||(g.phase===3&&g.safe<2))return false;
   const toward=(x,d)=>Math.abs(x-g.x)<=d&&axis*(x-g.x)>0;
   if(g.surface===p.ground&&!g.skill&&toward(p.chest,91))start(g,'open',axis);
   if(g.phase===1&&!g.aligned&&g.surface==='rail'&&toward(g.weight,79)){
     if(!g.skill){put(g,g.weight-axis*78,g.y);return true}
     start(g,'weight',axis);
     if(axis<0){g.handX=g.weight+44;g.handY=409;return true}
   }
   if(g.surface===p.deck&&(g.phase===1||g.skill)&&!g.jammed&&toward(p.lever,52))start(g,'lever',axis);
   if(g.interaction)return task(g,axis);
   return false
 }
 function hint(g){
   if(g.wait||g.hold||g.mode!=='playing')return '';
   if(g.interaction==='open')return 'Segure '+(g.handDir===1?'→':'←')+' para abrir a caixa';
   if(g.interaction==='lever')return 'Puxe a alavanca com '+(g.handDir===1?'←':'→')+' até travar';
   if(g.interaction==='weight')return 'Mantenha → até encaixar o lastro';
   if(g.grasp)return g.grasp==='ring'?'Segure ↑ para subir pelo gancho':'Segure ↑ para subir pelo nó';
   if(g.phase===1&&g.tide!==2||g.phase===2&&(!g.bell||g.safe!==3)||g.phase===3&&g.safe!==2)return '';
   const {x,phase,plan,surface}=g;
   if(phase===1&&x<2360&&surface!=='box')return '';
   if(!g.grounded&&g.canCatch&&g.phase!==1)return '';
   if(!g.skill)return x>plan.chest?'Volte ← até a caixa de bronze':'Segure → junto à caixa de bronze';
   if(g.jammed)return 'Jangada presa! Volte ← ao lastro';
   if(phase===1){
     if(!g.aligned)return x>g.weight+85?'Volte ← ao lastro ou teste a alavanca':x<3015?'Pule até o trilho do lastro':'Empurre o lastro até a marca →';
     if(g.solved)return x<4310?'Vá à ponta do cais →':x<4480?'Pule até a jangada':x<4830?'Salte da jangada para a ilha':'Pule junto ao mastro para pegar o mapa';
   }
   if(phase===2){
     if(x<2670)return 'Salte da borda até o nó vermelho';
     if(g.solved)return surface==='quay'?(x<4900?'Ande → até a borda das duas cordas':'Pule com → e ↑ para a primeira corda'):'Desça pelos apoios até as cordas →';
   }
   if(phase===3){
     if(x<1370||x>=3500&&x<4100&&g.solved)return 'Salte da borda até a argola azul';
     if(g.solved)return surface==='launch'?(x<5265?'Ande → até a borda da ponte':'Pule com → e ↑ para a corda'):x<3550?'Salte pelos blocos que subiram →':x<5270?'Siga até a ponta da ponte →':'Firme os pés na ilha';
   }
   if(surface===plan.deck)return 'Encoste na alavanca '+(x>plan.lever?'←':'→');
   return 'Pule de apoio em apoio até a alavanca';
 }
 const api={plans,init,state,place,catchGrip,tick,release,hint};
 if(typeof module==='object')module.exports=api;else global.Engenho=api;
})(globalThis);
