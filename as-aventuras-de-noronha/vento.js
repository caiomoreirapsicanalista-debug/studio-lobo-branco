/* Por um fio. Simulação da segunda fase em passos de 1/60 de segundo. */
(function (global) {
  'use strict';
  const E=typeof module==='object'?require('./engenho.js'):global.Engenho;
 const M = typeof module === 'object' ? require('./vendor/matter.min.js') : global.Matter;
  const { Bodies, Body, Composite, Engine } = M;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const C = {
    end: 6050, sea: 630, height: 96, len: 258, minRope: 202, period: 180,
    flag: { x: 440, y: 476 }, chime: { x: 1695, y: 280 }, piece: { x: 5775, y: 265 }
  };
  const coast = [
    { name: 'left',  l: -500, r: 500,  y: 476, spawn: 190 },
    { name: 'ledge', l: 820,  r: 1270, y: 434, spawn: 956 },
    { name: 'right', l: 1910, r: 2420, y: 418, spawn: 2060 }
  ];
  const pivots = [[1490, 42], [5200, 30], [5560, 115]];
  const gravity = .639, walk = 5.85;
  const armX = 43, armY = 61;

  class Ventos {
    constructor(onEvent = () => {}, save = () => {}, resume = null) {
      this.onEvent = onEvent;
      this.save = save;
      this.engine = Engine.create({ positionIterations: 9, velocityIterations: 7 });
      this.engine.gravity.scale = .00230;
      this.islands = coast.map(a => ({ ...a }));
      const floor = this.islands.map(a => Bodies.rectangle((a.l+a.r)/2, a.y+350, a.r-a.l, 700,
        { isStatic: true, friction: 0, frictionStatic: 0, label: a.name }));
      this.p = Bodies.rectangle(0, 0, 43, C.height, {
        inertia: Infinity, frictionAir: 0, friction: 0, frictionStatic: 0,
        restitution: 0, label: 'Pirata', chamfer: { radius: 5 }
      });
      Composite.add(this.engine.world, [this.p, ...floor,
        Bodies.rectangle(-30, 310, 150, 1400, { isStatic: true, friction: 0 })]);
      this.sea = C.sea;
      this.ropes = pivots.map(([x, y]) => ({ x, y, len: C.len, angle: 0, omega: 0 }));
      this.reset(resume);
    }
    get x() { return this.p.position.x; }
    get y() { return this.p.position.y; }
    get target() { return this.hold || (this.canCatch ? 'rope' : ''); }
    reset(resume = null) {
      this.fragment = !!this.fragment || resume?.fragment === true;
      this.bell = resume?.bell === true;
      this.safe = resume?.safe === 3 && this.bell ? 3 : resume?.safe === 2 ? 2 : 1;
      this.mode = this.fragment && resume?.done === true ? 'won' : 'playing';
      this.f = 0;
      this.fall = 0;
      E.init(this,2,resume); this.installDecks(); this.place();
    }
    installDecks(){
      if(this.islands.length>3)return;
      for(const [name,l,r,y] of this.plan.pieces){
        const body=Bodies.rectangle((l+r)/2,y+350,r-l,700,{isStatic:true,friction:0,label:name});
        this.islands.push({name,l,r,y,base:y,body});
        Composite.add(this.engine.world,body)
      }
    }
    record() {
      this.save({...E.state(this), safe: this.safe, bell: this.bell, fragment: this.fragment, done: this.mode === 'won' });
    }
    place() {
      const a = this.islands[this.safe - 1];
      Body.setStatic(this.p, false);
      Body.setPosition(this.p, { x: a.spawn, y: a.y - C.height / 2 });
      Body.setVelocity(this.p, { x: 0, y: 0 });
      for (const r of this.ropes) r.angle = r.omega = 0;
      Object.assign(this, {
        dir: 1, move: 0, hold: '', grounded: true, surface: a.name, lastGround: a.name, wait: 0, delay: 0,
        coyote: 6, jumpBuffer: 0, canCatch: false, wantedRope: -1, released: false,
        upTicks: 0, edge: null, edgeAge: 0, climb: 0, climbing: false, brake: 0, stable: 0,
        sway: 0, swayVel: 0, feet: 0, stepLen: 0, land: 0, landVel: 0, hop: 0,
        angle: 0, omega: 0, ropeIndex: -1, ropeLength: C.len, gripLength: C.len, rx: 0, ry: 0, reach: 0,
        kick: 0, gust: 0, gustReady: false, gustTicks: 0, windTick: 0, windAided: false,
        canGripEdge: false, stillAir: false
      });
      this.flag();E.place(this);
    }
    flag() {
      // O vento cresce antes da janela de salto. No ar vale o impulso da decolagem.
      const p = this.windCycle = this.windTick / C.period;
      this.wind = smooth(clamp(Math.min((p-.08)/.13, (.72-p)/.13), 0, 1));
      this.windReady = this.wind >= .72;
    }
    jump() {
      if (this.mode === 'playing' && !this.wait && !this.delay && !this.hold) this.jumpBuffer = 8;
    }
    leap(axis) {
      const index = this.islands.findIndex(a => a.name === this.lastGround);
      this.wantedRope = index === 1 ? 0 : this.lastGround==='quay' && this.bell && this.solved ? 1 : -1;
      this.canCatch = this.wantedRope >= 0;
      this.canGripEdge = true;
      const breeze = index === 0 && this.windReady && axis > 0;
      this.stillAir = index === 0 && !breeze;
      const vx = breeze ? 9.9 : (Math.abs(this.p.velocity.x) < .2 ? axis * 2.4 : this.p.velocity.x);
      Body.setVelocity(this.p, { x: vx, y: -14.55 });
      this.grounded = this.released = false;
      this.surface = '';
      this.jumpBuffer = this.coyote = 0;
      this.onEvent('jump');
      if (breeze) this.onEvent('gust');
    }
    drop() {
      if(this.mode==='playing'&&E.release(this))return;
      if (this.mode !== 'playing' || this.wait || !this.hold) return;
      const rope = this.hold === 'rope';
      // Derivada do arco do tronco. A velocidade sai da corda antes de limpar a pegada.
      const vx = rope ? this.omega * (this.ropeLength + armX) * Math.cos(this.angle) : -this.edge.side * 1.4;
      const vy = rope ? -this.omega * (this.ropeLength + armY) * Math.sin(this.angle) : 0;
      Body.setStatic(this.p, false);
      Body.setVelocity(this.p, { x: vx, y: vy });
      // Na passagem só a corda seguinte está habilitada, nunca a recém-solta.
      this.wantedRope = this.ropeIndex === 1 && this.solved ? 2 : -1;
      this.canCatch = this.wantedRope === 2;
      this.released = rope;
      this.canGripEdge = rope;
      this.hold = '';
      this.ropeIndex = -1;
      this.gustReady = this.climbing = false;
      this.gustTicks = this.gust = this.climb = this.reach = this.jumpBuffer = this.coyote = 0;
      this.edge = null;
      this.onEvent(rope ? 'letgo' : 'drop');
    }
    inReach() {
      if (!this.canCatch || this.grounded || this.hold) return false;
      const r = this.ropes[this.wantedRope];
      const handX = this.x + 18, handY = this.y - 54;
      const dx = r.x + Math.sin(r.angle)*r.len - handX;
      const dy = r.y + Math.cos(r.angle)*r.len - handY;
      if (this.wantedRope !== 2) return Math.abs(dx) < 48 && dy < 67 && dy > -57 && Math.hypot(dx, dy) < 69;
      // Na transferência, a mão pode encontrar um trecho da corda acima do nó.
      const along = (handX-r.x)*Math.sin(r.angle) + (handY-r.y)*Math.cos(r.angle);
      const distance = (handX-r.x)*Math.cos(r.angle) - (handY-r.y)*Math.sin(r.angle);
      return along > 35 && along < r.len + 52 && Math.abs(distance) < 42;
    }
    catchRope() {
      const index = this.ropeIndex = this.wantedRope;
      const r = this.ropes[index];
      this.grabX = this.x;
      this.grabY = this.y;
      this.reach = 7;
      const handHeight = Math.max(35, this.y - 54 - r.y);
      r.angle = clamp(Math.atan2(this.x + 18 - r.x, Math.max(150, handHeight)), -.36, .36);
      this.ropeLength = r.len;
      this.slide = index === 2 ? clamp(handHeight, 48, r.len) : r.len;
      this.slideFrames = Math.max(7, Math.ceil((r.len - this.slide) / 9));
      this.sliding = this.slideFrames;
      // As mãos amortecem a chegada. É preciso ganhar embalo para alcançar a peça.
      const tangent = this.p.velocity.x * Math.cos(r.angle) - this.p.velocity.y * Math.sin(r.angle);
      r.omega = index === 2 ? clamp(tangent / (r.len + armY), .016, .027) :
        clamp(.023 + this.p.velocity.x * .00185, -.042, .042);
      this.angle = r.angle;
      this.omega = r.omega;
      this.hold = 'rope';
      this.canCatch = this.released = this.gustReady = this.windAided = this.canGripEdge = false;
      this.gustTicks = this.gust = this.coyote = this.jumpBuffer = 0;
      this.dir = 1;
      Body.setStatic(this.p, true);
      Body.setVelocity(this.p, { x: 0, y: 0 });
      this.gripPosition();
      this.onEvent('swing');
    }
    gripPosition() {
      const r = this.ropes[this.ropeIndex];
      const phase = 1 - this.reach / 7;
      const t = phase * (2-phase);
      // Um encontro alto na segunda corda desliza até firmar a pegada, sem teletransporte.
      const length = mix(this.slide, this.ropeLength, smooth(1 - this.sliding / this.slideFrames));
      this.gripLength = length;
      this.rx = r.x + Math.sin(r.angle) * length;
      this.ry = r.y + Math.cos(r.angle) * length;
      Body.setPosition(this.p, {
        x: mix(this.grabX, this.rx + Math.sin(r.angle)*armX - 23, t),
        y: mix(this.grabY, this.ry + Math.cos(r.angle)*armY + 5, t)
      });
    }
    pendulum(axis, up) {
      const index = this.ropeIndex;
      const r = this.ropes[index];
      const oldRadius = this.ropeLength + armY;
      this.climbing = !!(up && !this.reach && this.upTicks >= 8 && this.ropeLength > C.minRope);
      if (this.climbing) this.ropeLength = Math.max(C.minRope, this.ropeLength - 1.75);
      const radius = this.ropeLength + armY;
      const k = gravity / radius;
      const previous = r.omega;
      r.omega *= Math.sqrt(oldRadius / radius);
      r.omega -= k * Math.sin(r.angle);
      if (this.bell && r.omega < 0) this.gustReady = true;
      const onset = this.gustReady && previous <= 0 && r.omega > 0;
      if (onset) {
        this.gustReady = false;
        this.windAided = true;
        this.gustTicks = 18;
      }
      // O vento entra uma vez por ida. Limitar pela energia do arco, inclusive ao subir.
      const energy = .5 * r.omega ** 2 / k + 1 - Math.cos(r.angle);
      const maxAngle = index === 0 ? (this.windAided ? 1.27 : .84) :
        index === 1 ? 1.12 : (axis ? 1.24 : .74);
      const room = 1 - Math.cos(maxAngle) - energy;
      this.gust = this.gustTicks / 18;
      if (room > 0) {
        const push = axis * r.omega >= 0 ? axis * (index === 2 ? .00110 : .00053) : 0;
        const breeze = this.gustTicks && r.omega > 0 ? .0024 : 0;
        const limit = Math.sqrt(r.omega ** 2 + 2 * k * room);
        r.omega = clamp(r.omega + push + breeze, -limit, limit);
      }
      if (this.gustTicks) this.gustTicks--;
      r.omega *= .999;
      r.angle += r.omega;
      this.angle = r.angle;
      this.omega = r.omega;
      if (this.reach) this.reach--;
      if (this.sliding) this.sliding--;
      this.gripPosition();
      if (onset) this.onEvent('gust');
      if (this.reach || r.omega <= 0) return;
      if (index === 0 && !this.bell) {
        const d = Math.hypot(this.x + 35 - C.chime.x, this.y + 28 - C.chime.y);
        if (d < 76) this.kick = Math.max(this.kick, clamp((76-d)/34, 0, 1));
        if (d <= 42) {
          this.kick = 1;
          this.bell = true;
          this.record();
          this.onEvent('bell');
        }
      }
      if (index === 2 && this.solved && this.bell && !this.sliding &&
          Math.hypot(this.x + 8 - C.piece.x, this.y - 15 - C.piece.y) < 44) {
        this.fragment = true;
        this.mode = 'won';
        this.record();
        this.onEvent('win');
      }
    }
    findEdge() {
      for (const a of this.islands) {
        if(a.body&&!a.body.collisionFilter.mask)continue;
        for (const side of [1,-1]) {
          const x = side === 1 ? a.l : a.r;
          const gap = (x-this.x)*side;
          if (gap < 16 || gap > 42 || this.y < a.y-32 || this.y > a.y+54 ||
              this.p.velocity.x * side < -.1) continue;
          this.edge = { x, y:a.y, side, surface:a.name, fromX:this.x, fromY:this.y };
          this.dir = side;
          this.hold = 'edge';
          this.canCatch = this.released = this.climbing = this.canGripEdge = false;
          this.edgeAge = this.climb = this.coyote = this.jumpBuffer = 0;
          Body.setStatic(this.p, true);
          this.onEvent('edge');
          return;
        }
      }
    }
    climbEdge(axis, up) {
      const e = this.edge;
      const settle = smooth(Math.min(++this.edgeAge / 7, 1));
      if (this.edgeAge >= 8 && up && this.upTicks >= 8) this.climbing = true;
      if (this.climbing) this.climb = Math.min(1, this.climb + 1/30);
      const t = this.climb;
      const x = e.x + e.side * (-26 + 76*smooth(clamp((t-.33)/.67, 0, 1)));
      const y = e.y + 40 - 100*smooth(Math.min(1,t/.76)) + 12*smooth(clamp((t-.76)/.24, 0, 1));
      Body.setPosition(this.p, { x:mix(e.fromX,x,settle), y:mix(e.fromY,y,settle) });
      if (t < .999) return;
      Body.setStatic(this.p, false);
      Body.setVelocity(this.p, {x:0, y:0});
      this.edge = null;
      this.hold = '';
      this.climb = 0;
      this.climbing = false;
      this.surface = this.lastGround = e.surface;
      this.grounded = true;
      this.brake = axis;
      this.stable = 0;
      this.coyote = 6;
      this.landVel = 1.8;
      this.onEvent('land');
    }
    freeMotion(axis) {
      if (this.grounded) this.lastGround = this.surface;
      if (this.jumpBuffer && this.coyote) this.leap(axis);
      if (this.jumpBuffer) this.jumpBuffer--;
      if (axis) this.dir = axis;
      const p = this.p;
      let vx = p.velocity.x;
      if (this.grounded) vx = mix(vx, axis*walk, axis ? .48 : .55);
      else if (this.stillAir && vx > 0 && axis >= 0) vx = mix(vx, axis * 4.25, .135);
      else if (axis && axis*vx < walk) vx += clamp(axis*walk - vx, -.64, .64);
      else vx *= axis ? .997 : .994;
      Body.setVelocity(p, { x: Math.abs(vx)<.05 ? 0 : vx, y: p.velocity.y });
      const vy = p.velocity.y;
      Engine.update(this.engine, 1000/60);
      const floor = p.velocity.y >= -.45 && this.islands.find(a =>
        Math.abs(this.y + C.height/2 - a.y) < 2.5 && this.x > a.l-21 && this.x < a.r+21);
      if (floor && !this.grounded && vy > 2) {
        this.landVel = Math.min(7.4, vy*.44);
        this.swayVel += clamp(vx*.021, -.14, .14);
        this.onEvent('land');
      }
      this.grounded = !!floor;
      this.surface = floor ? floor.name : '';
      this.coyote = floor ? 6 : Math.max(0,this.coyote-1);
      if (floor) {
        this.canCatch = this.released = this.canGripEdge = false;
        this.stillAir = false;
        const next = this.islands.indexOf(floor) + 1;
        this.stable = this.x > floor.l+10 && this.x < floor.r-10 ? this.stable+1 : 0;
        if (next <= 3 && next > this.safe && (next < 3 || this.bell) && this.stable >= 3) {
          this.safe = next;
          this.record();
          this.onEvent('safe');
        }
      } else {
        this.stable = 0;
        if (this.inReach()) this.catchRope();
        else if (this.canGripEdge&&!E.catchGrip(this)) this.findEdge();
        if (this.y > this.sea - 10 && !this.hold&&!this.grasp) {
          this.wait = 32;
          this.fall++;
          this.canCatch = this.released = false;
          this.onEvent('splash');
        }
      }
    }
    step(axis = 0, up = false) {
      if (this.mode !== 'playing') return;
      this.f++;
      this.windTick = (this.windTick + 1) % C.period;
      this.flag();
      this.kick = Math.max(0, this.kick - .065);
      if (this.wait) {
        if (--this.wait === 0) { this.place(); this.delay = 7; this.onEvent('return'); }
        return;
      }
      if (this.delay) { axis = 0; this.delay--; }
      this.upTicks = up ? this.upTicks+1 : 0;
      if (this.brake && (axis !== this.brake || this.jumpBuffer)) this.brake = 0;
      if (this.brake) axis = 0;
      this.move = axis;
      if(E.tick(this,axis,up))return;
      for (const [i,r] of this.ropes.entries()) {
        if (i === this.ropeIndex) continue;
        r.omega = (r.omega - .0028*Math.sin(r.angle))*.923;
        r.angle += r.omega;
      }
      if (this.hold === 'edge') this.climbEdge(axis, up);
      else if (this.hold === 'rope') this.pendulum(axis, up);
      else this.freeMotion(axis);
      const speed = this.hold === 'rope' ? this.omega*(this.ropeLength+20) : this.p.velocity.x;
      this.feet += this.grounded ? Math.abs(speed)*.063 : .07;
      this.stepLen = mix(this.stepLen, this.grounded ? Math.min(1, Math.abs(speed)/walk) : 0, .32);
      this.landVel = (this.landVel - .18*this.land)*.73;
      this.land += this.landVel;
      const tilt = this.hold === 'rope' ? this.angle*.52-speed*.022 : clamp(speed*.031, -.31, .31);
      this.swayVel = (this.swayVel + (tilt-this.sway)*.11)*.84;
      this.sway = clamp(this.sway + this.swayVel, -.65, .65);
    }
    advice(){
     const hint=E.hint(this);if(hint)return hint;
      if (this.wait) return 'De volta ao último apoio…';
      if (this.hold === 'edge') return 'Segure ↑ para subir';
      if (this.ropeIndex === 2) return 'Balance com ← → até tocar o fragmento';
      if (this.ropeIndex === 1) return this.gustReady ? 'A rajada vem na próxima ida!' : 'Solte com ↓ na ida para a outra corda';
      if (this.ropeIndex === 0) {
        if (!this.bell) return 'Balance com ← → para chutar o sino';
        if (this.gustReady || !this.windAided) return 'A rajada vem na próxima ida!';
        return 'Solte com ↓ no impulso para a direita';
      }
      if (!this.grounded) {
        if (this.canCatch) return 'O pirata agarra a corda ao alcançá-la';
        return 'Siga para a direita →';
      }
      if (this.surface === 'right') {
        if (this.x < this.islands[2].r - 80) return 'Ande → até a borda das duas cordas';
        return 'Pule com → e ↑ para a primeira corda';
      }
      if (this.surface === 'ledge') {
        if (this.x < this.islands[1].r - 80) return 'Ande → até a borda perto do sino';
        return 'Pule com → e ↑ para a corda do sino';
      }
      if (this.x < C.flag.x - 25) return 'Ande → até a bandeirola na borda';
      return this.windReady ? 'Vento a favor! Pule com → e ↑' : 'Espere a bandeirola esticar';
    }
  }
  Ventos.constants = C;
  global.Ventos = Ventos;
  if (typeof module === 'object') module.exports = Ventos;
})(globalThis);
