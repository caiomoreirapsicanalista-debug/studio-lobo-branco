/* As Aventuras de Noronha — O Tesouro Perdido · Marés encantadas. Um passo representa 1/60 s. */
(function(global){
 'use strict';
 const E=typeof module==='object'?require('./engenho.js'):global.Engenho;
 const M=typeof module==='object'?require('./vendor/matter.min.js'):global.Matter;
 const {Bodies,Body,Composite,Engine,Constraint}=M;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const C={floor:540,lip:650,other:2025,ledge:424,height:96,size:100,
          start:210,box:395,stop:568,second:2510,pull:2270,dockEnd:2880,
          pivot:1807,top:-47,len:258,minRope:148,high:560,low:750,
          finish:5070,peak:405,end:5360,raftLeft:4480,raftRight:4690};
 const land=[
   ['left',-700,C.lip,C.floor],['rock1',780,973,620],['rock2',1086,1284,559],
   ['rock3',1425,1585,382],['right',C.other,C.dockEnd,C.ledge],
   ...E.plans[1].pieces,['raft',C.raftLeft,C.raftRight,C.high-50],['summit',4830,C.end+750,C.peak]
 ];
 const crateSpecs=[
   {area:'left',min:172,max:C.stop,y:C.floor,initial:C.box,mark:C.stop},
   {area:'right',min:C.pull,max:C.second,y:C.ledge,initial:C.second,mark:C.pull}
 ];
 const lerp=(a,b,t)=>a+(b-a)*t;
 const walk=5.85;
 const hang={offsetX:-23,offsetY:5,armX:43,armY:61};
 class Crossing{
   constructor(onEvent=()=>{},save=()=>{},resume=null){
     this.onEvent=onEvent;this.save=save;
     this.reset(resume)
   }
   reset(resume=null){
     const had=this.fragment||resume?.fragment===true;
     if(this.engine){Composite.clear(this.engine.world,false,true);Engine.clear(this.engine)}
     this.engine=Engine.create({positionIterations:9,velocityIterations:7,constraintIterations:4});
     this.engine.gravity.y=1;this.engine.gravity.scale=.00230;
     const solid={isStatic:true,friction:0,frictionStatic:0,restitution:0};
     const rigid={inertia:Infinity,frictionAir:0,friction:0,frictionStatic:0,restitution:0};
     this.safe=[1,2,3].includes(resume?.safe)?resume.safe:0;
     this.tide=this.safe===3&&resume.tide===2?2:this.safe?1:0;
     this.fragment=Boolean(had);
     const done=this.fragment&&resume?.done===true;
     this.p=Bodies.rectangle(C.start,C.floor-48,43,C.height,{...rigid,label:'Pirata',chamfer:{radius:5}});
     this.boxes=crateSpecs.map((s,i)=>Bodies.rectangle(s.initial,s.y-50,100,100,{...rigid,label:'Caixote '+(i+1)}));
     this.islands=land.map(([name,l,r,y])=>({
       name,l,r,y,base:y,body:Bodies.rectangle((l+r)/2,y+356,r-l,712,{...solid,label:name})
     }));
     Composite.add(this.engine.world,[this.p,...this.boxes,...this.islands.map(i=>i.body),
       Bodies.rectangle(-29,300,150,1500,solid),Bodies.rectangle(C.end+75,300,150,1500,solid)]);
     Object.assign(this,{f:0,mode:done?'won':'playing',fall:0,wait:0,delay:0});
     E.init(this,1,resume);this.place(true)
   }
   get x(){return this.p.position.x}
   get y(){return this.p.position.y}
   get index(){return this.x<C.pivot?0:1}
   get box(){return this.boxes[this.index]}
   get spec(){return crateSpecs[this.index]}
   get bx(){return this.box.position.x}
   get onTop(){return this.surface==='box'&&this.grounded}
   get byBox(){return this.surface===this.spec.area}
   get target(){
     if(this.hold)return this.hold;
     if(this.mode!=='playing'||this.wait)return '';
     if(this.byBox&&!this.boxLock&&Math.abs(this.x-this.bx)<109)return 'box';
     return this.inReach()?'rope':'';
   }
   record(){
     this.save({...E.state(this),safe:this.safe,tide:this.tide,fragment:this.fragment,done:this.mode==='won'})
   }
   advance(n){
     if(n<=this.safe)return;
     this.safe=n;this.record();this.onEvent('safe')
   }
   activate(n){
     if(n!==this.tide+1)return;
     this.tide=n;
     this.safe=n===1?1:3;
     this.record();this.onEvent(n===1?'ebb':'flood')
   }
   // Água, quedas e apoios usam o mesmo nível de maré.
   water(snap=false){
     const goal=this.tide===1?1:0;

     this.level=snap?goal:this.level+clamp(goal-this.level,-1/75,1/75);
     const t=this.level*this.level*(3-2*this.level);
     this.sea=lerp(C.high,C.low,t);
     for(const a of this.islands){
       const isRaft=a.name==='raft';
       if(!isRaft&&!a.name.startsWith('rock'))continue;
       // A maré alimenta a bacia. O lastro e a comporta fazem a travessia.
       if(isRaft){
         const shift=152*(1-clamp((this.weight-3210)/480,0,1));
         a.l=C.raftLeft-shift;a.r=C.raftRight-shift;
       }
       const dy=isRaft?155*(1-this.raised):(1-t)*(C.high+70-a.base);
       a.y=a.base+dy;
       a.body.collisionFilter.mask=(isRaft?this.solved&&this.raised>=.99&&t<.09:t>.98)?0xffffffff:0;
       Body.setPosition(a.body,{x:(a.l+a.r)/2,y:a.y+356})
     }
   }
   place(first=false){
     if(this.link)this.unlink();

     const start=[[C.start,C.floor,'left'],[C.stop-100,C.floor,'left'],[1507,382,'rock3'],[2110,C.ledge,'right']][this.safe];
     for(const [i,box] of this.boxes.entries()){
       const cfg=crateSpecs[i];
       Body.setPosition(box,{x:this.tide>=i+1?cfg.mark:cfg.initial,y:cfg.y-50});
       Body.setVelocity(box,{x:0,y:0})
     }
     Body.setStatic(this.p,false);Body.setPosition(this.p,{x:start[0],y:start[1]-48});
     Body.setVelocity(this.p,{x:0,y:0});
     Object.assign(this,{dir:1,move:0,hold:'',link:null,grounded:true,surface:start[2],coyote:6,jumpBuffer:0,
       hop:0,edge:null,edgeAge:0,climb:0,climbing:false,upTicks:0,boxLock:0,canCatch:false,released:false,
       ropeLength:C.len,wait:0,angle:0,omega:0,sway:0,swayVel:0,feet:0,stable:0,
       reach:0,dragSide:1,stepLen:0,grabX:0,grabY:0,delay:first?0:7,land:0,landVel:0,brake:0});
     E.place(this);this.water(true);this.setBob()
   }
   setBob(){
      this.rx=C.pivot+Math.sin(this.angle)*this.ropeLength;
      this.ry=C.top+Math.cos(this.angle)*this.ropeLength;
    }
    inReach(){
      if(!this.canCatch||this.grounded||this.hold)return false;
      const dx=this.rx-(this.x+18),dy=this.ry-(this.y-54);
      return Math.abs(dx)<48 && dy<67 && dy>-57 && dx*dx+dy*dy<69*69;
    }
    jump(){
      // Só o início do toque pode solicitar um salto. O estado contínuo controla a escalada.
      if(this.mode==='playing'&&!this.wait&&!this.delay&&(!this.hold||this.hold==='box'))this.jumpBuffer=8;
    }
    drop(){
      if(this.mode==='playing'&&E.release(this))return;
      if(this.mode!=='playing'||this.wait||!this.hold)return;
      this.jumpBuffer=0;
      if(this.hold==='box'){
        this.boxLock=this.dragSide;
        this.unlink();this.pairSpeed(0);
        this.onEvent('drop');return;
      }
      const swinging=this.hold==='rope';
      const a=this.angle,v=this.omega*(this.ropeLength+hang.armY);
      // Derivada da posição do corpo na corda, inclusive com a mão no alto.
      const velocity=swinging?{x:this.omega*(this.ropeLength+hang.armX)*Math.cos(a),y:-v*Math.sin(a)}:{x:-this.edge.side*1.4,y:0};
      if(!swinging&&this.edge.surface==='box')this.boxLock=this.edge.side;
      Body.setStatic(this.p,false);
      Body.setVelocity(this.p,velocity);
      this.hold='';this.edge=null;this.canCatch=false;this.released=swinging;this.hop=0;
      this.climb=0;this.climbing=false;this.coyote=0;this.reach=0;
      this.swayVel=swinging?clamp(-v*.012,-.10,.10):.035;
      this.onEvent(swinging?'letgo':'drop');
    }
    gripBox(){
      this.dragSide=this.dir=Math.sign(this.bx-this.x);
      this.link=Constraint.create({bodyA:this.p,bodyB:this.box,
        length:75,stiffness:.54,damping:.32,label:'Alça do caixote'});
      Composite.add(this.engine.world,this.link);this.hold='box';
      this.onEvent('grip');
    }
    unlink(){
      if(this.link)Composite.remove(this.engine.world,this.link);
      this.link=null;this.hold='';
    }
    pairSpeed(v){
      Body.setVelocity(this.p,{x:v,y:this.p.velocity.y});
      Body.setVelocity(this.box,{x:v,y:0});
    }
    leap(){
      const boost=this.surface.startsWith('rock');
      const side=Math.sign(this.bx-this.x);
      const near=this.hold==='box'||(this.byBox&&Math.abs(this.x-this.bx)<=88);
      if(this.hold==='box'){this.unlink();this.pairSpeed(0)}
      // Na alça, um salto curto põe a quina ao alcance sem passar por cima dela.
      if(near)this.dir=side;
      this.hop=near?side:0;
      this.canCatch=true;this.released=false;this.boxLock=0;
      this.coyote=0;this.jumpBuffer=0;this.grounded=false;this.surface='';this.landVel=-1;
      const takeoff=boost&&Math.abs(this.p.velocity.x)<.2?this.move*2.4:this.p.velocity.x;
      Body.setVelocity(this.p,{x:near?0:takeoff,y:near?-5.6:-14.55});
      this.onEvent('jump');
    }
    findEdge(){
      if(this.grounded||this.hold)return;
      const d=Math.abs(this.bx-this.x),side=Math.sign(this.bx-this.x);
      if(this.canCatch&&d>=70&&d<=91&&this.y<=this.spec.y-68&&this.y>this.spec.y-112&&
          (this.hop===side||side*this.p.velocity.x>0)){
        this.gripEdge(this.bx-side*50,this.spec.y-100,side,'box');return;
      }
      // À chegada, só há pegada se a mão efetivamente passar perto da borda.
      if(!this.canCatch&&!this.released)return;
      for(const a of this.islands){
       if(!a.body.collisionFilter.mask||a.y>this.sea-20)continue;
       for(const dir of [1,-1]){
         const x=dir===1?a.l:a.r, y=a.y, gap=(x-this.x)*dir;
         if(gap<16||gap>42||this.y<y-51||this.y>y+54||this.p.velocity.x*dir<-.1)continue;
         if(this.spec.area===a.name&&Math.abs(this.bx-x)<118)continue;
         this.gripEdge(x,y,dir,a.name);return
       }
     }
   }
   gripEdge(x,y,side,surface){
      this.hold='edge';this.dir=side;this.edge={x,y,side,surface,fromX:this.x,fromY:this.y};
      this.edgeAge=0;this.climb=0;this.climbing=false;this.stepLen=0;
      this.canCatch=this.released=false;this.coyote=this.jumpBuffer=this.hop=0;
      Body.setStatic(this.p,true);Body.setVelocity(this.box,{x:0,y:0});
      this.onEvent('edge');
    }
    edgeStep(axis,up){
      const e=this.edge,age=++this.edgeAge;
      const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
      const settle=ease(age/7);
      // Firma as mãos, ergue o tronco e só então passa os pés por cima da borda.
      if(age>=8&&up&&this.upTicks>=8)this.climbing=true;
      if(this.climbing)this.climb=Math.min(1,this.climb+1/30);
      const t=this.climb;
      const slide=e.surface==='rock3'?102:76;
     const x=e.x+e.side*(-26+slide*ease((t-.33)/.67));
      const y=e.y+40-100*ease(t/.76)+12*ease((t-.76)/.24);
      Body.setPosition(this.p,{x:lerp(e.fromX,x,settle),y:lerp(e.fromY,y,settle)});
      if(t<.999)return;
      Body.setStatic(this.p,false);Body.setVelocity(this.p,{x:0,y:0});
      this.edge=null;this.hold='';this.climb=0;this.climbing=false;
      this.surface=e.surface;this.grounded=true;this.brake=axis;this.stable=0;
      this.coyote=6;this.landVel=1.8;this.onEvent('land');
    }
    catchRope(){
      const a=Math.atan2(this.x+18-C.pivot,Math.max(150,this.y-54-C.top));
      this.angle=clamp(a,-.45,.45);this.grabX=this.x;this.grabY=this.y;
      const vx=this.p.velocity.x;
      this.omega=clamp(.023+vx*.00185,-.042,.042);
      Body.setStatic(this.p,true);this.hold='rope';
      this.canCatch=false;this.jumpBuffer=0;this.dir=1;this.reach=7;this.coyote=0;
      this.swayVel=.065;this.onEvent('swing');
      this.setBob();
    }
    pendulum(axis,up){
      const held=this.hold==='rope';
      if(held){
        const radius=this.ropeLength+hang.armY;
        this.climbing=!!(up&&!this.reach&&this.upTicks>=8&&this.ropeLength>C.minRope);
        if(this.climbing)this.ropeLength=Math.max(C.minRope,this.ropeLength-1.75);
        const r=this.ropeLength+hang.armY,g=.639/r;
        // O raio fica menor ao subir. Limitamos a energia para evitar voltas completas.
        this.omega*=Math.sqrt(radius/r);
        this.omega-=g*Math.sin(this.angle);
        const energy=.5*this.omega**2+g*(1-Math.cos(this.angle));
        const wanted=g*(1-Math.cos(.99));
        if(this.omega*axis>=0&&energy<wanted*1.17)this.omega+=axis*.00046;
        this.omega*=.999;
      }else{
        this.omega+=-.0028*Math.sin(this.angle);
        this.omega*=.923;
        this.ropeLength=C.len;
      }
      this.angle+=this.omega;
      this.setBob();
      if(held){
        const k=1-this.reach/7,t=k*(2-k);
        Body.setPosition(this.p,{x:lerp(this.grabX,this.rx+Math.sin(this.angle)*hang.armX+hang.offsetX,t),
          y:lerp(this.grabY,this.ry+Math.cos(this.angle)*hang.armY+hang.offsetY,t)});
        if(this.reach>0)this.reach--;
        this.grounded=false;this.surface='';
      }
    }
    support(){
     const feet=this.y+C.height/2;
     if(this.p.velocity.y<-.45||this.hold==='rope'||this.hold==='edge')return '';
     if(Math.abs(feet-(this.spec.y-100))<2.5&&Math.abs(this.x-this.bx)<70)return 'box';
     for(const a of this.islands){
       if(a.body.collisionFilter.mask&&Math.abs(feet-a.y)<2.5&&this.x>a.l-18&&this.x<a.r+18)return a.name
     }
     return ''
   }
   fallIn(){
     if(this.wait)return;
     this.fall++;this.wait=32;this.canCatch=this.released=false;this.jumpBuffer=0;
     this.unlink();this.onEvent('splash')
   }
   respawn(){this.place();this.onEvent('return')}
   step(axis=0,up=false){
      if(this.mode!=='playing')return;
      this.f++;this.water();
      if(this.wait){this.pendulum(0,false);if(--this.wait===0)this.respawn();return}
      if(this.delay){axis=0;this.delay--}
      this.upTicks=up?this.upTicks+1:0;
      if(this.brake){
        if(axis!==this.brake||this.jumpBuffer)this.brake=0;
        else axis=0;
      }
      if(E.tick(this,axis,up))return;
      const {p,box}=this;
      this.move=axis;
      if(this.boxLock&&(axis!==this.boxLock||Math.abs(this.x-this.bx)>93))this.boxLock=0;
      if(this.jumpBuffer&&this.coyote>0)this.leap();
      if(this.jumpBuffer)this.jumpBuffer--;
      const h=this.hold==='rope',e=this.hold==='edge';
      if(e)this.edgeStep(axis,up);
      else if(!h){
        const dist=Math.abs(this.x-this.bx),toward=Math.sign(this.bx-this.x);
        if(!this.hold&&this.byBox&&dist<=78&&axis===toward&&!this.boxLock)this.gripBox();
        if(this.hold==='box'){
          this.dir=this.dragSide;
          // No cais, a alça de tração fica voltada para o símbolo.
          const backOfCrate=this.index===1&&this.dragSide<0&&this.tide===1;
          const stopped=backOfCrate||(this.bx>=this.spec.max-.1&&axis>0)||(this.bx<=this.spec.min+.1&&axis<0);
           this.pairSpeed(stopped?0:axis*3.4);
        }else{
          if(axis&&!this.hop)this.dir=axis;
          let vx=p.velocity.x;
          if(this.grounded){
            vx=lerp(vx,axis*walk,axis?.48:.55);
            if(Math.abs(vx)<.06)vx=0;
          }else if(this.hop){
            vx=clamp((this.bx-this.hop*76-this.x)*.3,-2.4,2.4);
          }else if(axis){
            if(axis*vx<walk)vx+=clamp(axis*walk-vx,-.64,.64);
            else vx*=.997;
          }else vx*=.994;
          if(this.boxLock&&axis===toward&&dist<=79)vx=0;
          Body.setVelocity(p,{x:vx,y:p.velocity.y});
          Body.setVelocity(box,{x:box.velocity.x*.55,y:box.velocity.y});
        }
      }
      this.pendulum(axis,up);
      const oldVy=p.velocity.y;
      Engine.update(this.engine,1000/60);
      for(const [i,b] of this.boxes.entries()){
       const cfg=crateSpecs[i];
       const bx=clamp(b.position.x,cfg.min,cfg.max);
       if(bx!==b.position.x||Math.abs(b.position.y-(cfg.y-50))>1.2){
         Body.setPosition(b,{x:bx,y:cfg.y-50});
         Body.setVelocity(b,{x:0,y:0})
       }
       if(this.hold==='box'&&this.dragSide===1&&i===this.index&&Math.abs(bx-cfg.mark)<2.3)this.activate(i+1)
     }
     if(this.hold==='box'&&Math.abs(this.x-this.bx)>140)this.unlink();
      if(!h&&!e){
        const s=this.support();
        if(s&&!this.grounded&&oldVy>2.4){
          this.landVel=Math.min(7.4,oldVy*.44);
          this.swayVel+=clamp(p.velocity.x*.021,-.14,.14);
          this.onEvent('land');
        }
        this.surface=s;this.grounded=Boolean(s);
        this.coyote=s?6:Math.max(0,this.coyote-1);
        if(s){this.hop=0;this.canCatch=this.released=false}
        else if(this.inReach())this.catchRope();
        else this.findEdge();
        if(this.y>(this.x>4350?this.sea+155*(1-this.raised):this.sea)-10&&!this.hold){this.fallIn();return}
       this.stable=s?this.stable+1:0;
       if(s==='rock3'&&this.x>=1436&&this.x<=1574&&this.stable>=2)this.advance(2);
       if(s==='right'&&this.x>=C.other+10&&this.stable>=2)this.advance(3);
       if(this.tide===2&&this.solved&&this.canCatch&&!this.grounded&&this.y<C.peak-112&&
          Math.abs(this.x+this.dir*12-C.finish)<57){
         this.fragment=true;this.mode='won';this.record();this.onEvent('win');return
       }
     }
     const speed=h?this.omega*(this.ropeLength+20):p.velocity.x;
      this.feet+=this.grounded?Math.abs(speed)*.063:.07;
      this.stepLen=lerp(this.stepLen,this.grounded?Math.min(Math.abs(speed)/5,1):0,.32);
      this.landVel-=.18*this.land;this.landVel*=.73;this.land+=this.landVel;
      const tilt=h?this.angle*.52-speed*.022:e?this.dir*(.12+.26*Math.sin(this.climb*Math.PI)):clamp(speed*.031,-.31,.31);
      this.swayVel+=(tilt-this.sway)*.11;this.swayVel*=.84;this.sway=clamp(this.sway+this.swayVel,-.65,.65);
    }
    advice(){
     const hint=E.hint(this);if(hint)return hint;
     if(this.wait)return 'De volta ao ponto seguro…';
     if(this.hold==='rope')return this.ropeLength<=C.minRope?'Solte com ↓ no embalo':'Balance com ← → e solte com ↓';
     if(this.hold==='edge')return this.climbing?'Subindo…':'Segure ↑ para subir';
     if(this.x>4830)return 'Salte com ↑ para pegar o mapa';
     if(this.surface==='raft'||this.x>4435&&this.tide===2)return 'Pule até a plataforma do mastro';
     if(this.x>1970){
       if(this.tide===1){
         if(this.hold==='box')return this.dragSide===1?'Puxe com ← até o símbolo':'Segure ↑ e passe para a esquerda';
         return this.x>this.bx-30?'Passe para a esquerda da caixa':'Encoste no caixote e puxe com ←'
       }
       if(this.hold==='box'||this.x<this.bx-30)return 'Segure ↑ para passar pela caixa';
       if(this.x<C.dockEnd-110)return 'Ande até a ponta do cais →';
       return this.level>0?'A maré está subindo…':'Salte para a jangada';
     }
     if(this.released)return 'Alcance o cais!';
     if(this.x>1400)return 'Salte para a corda com → e ↑';
     if(this.x>995)return 'Pule e segure ↑ para escalar';
     if(this.x>670)return 'Salte até a próxima rocha';
     if(this.tide===0)return this.x>this.bx-20?'Vá para a esquerda do caixote':'Empurre o caixote até o símbolo';
     if(this.onTop||this.x>=this.bx+35)return this.level<1?'As rochas estão surgindo…':'Pule para a primeira rocha';
     return 'Segure ↑ para subir no caixote'
   }
 }
 Crossing.constants=C;
 Crossing.crates=crateSpecs;
 if(typeof module==='object')module.exports=Crossing;
 else global.Crossing=Crossing;
})(globalThis);
