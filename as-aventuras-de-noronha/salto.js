/* Salto de fé · simulação da terceira fase, em passos de 1/60 s. */
(function (global) {
  'use strict';
  const Ventos = typeof module === 'object' ? require('./vento.js') : global.Ventos;
  const E=typeof module==='object'?require('./engenho.js'):global.Engenho;
 const Matter = typeof module === 'object' ? require('./vendor/matter.min.js') : global.Matter;
  const { Bodies, Body, Composite, Engine } = Matter;
  const C = {
    end: 6500, sea: 630, height: 96, size: 100, start: 190, floor: 526, lip: 720,
    box: 390, stop: 600, pivot: 5570, top: 18, len: 258, minRope: 202,
    stoneLow: 690, stoneHigh: 400, riseFrames: 60, piece: { x: 6050, y: 380 }
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
  const walk = 5.85, armX = 43, armY = 61, margin = 10;
  const airSpeed = (vx, axis) => axis && vx * axis < walk
    ? vx + clamp(axis * walk - vx, -.64, .64) : vx * (axis ? .997 : .994);

  class Salto extends Ventos {
    // O construtor de Ventos cria o mundo, o corpo do pirata e chama reset().
    // Conservamos esse corpo e as rotinas de animação, pegada, subida e soltura.
    setupCoast() {
      const solid = { isStatic: true, friction: 0, frictionStatic: 0 };
      this.islands = [
        {name: 'left', l: -500, r: C.lip, y: C.floor, spawn: C.start},
        {name: 'stone', l: 820, r: 1150, y: C.stoneHigh, spawn: 965},
        {name: 'right', l: 5895, r: 6990, y: 438, spawn: C.piece.x}
      ];
      this.stone = this.islands[1];
      this.ropes = [{ x: C.pivot, y: C.top, len: C.len, angle: 0, omega: 0 }];
      this.box = Bodies.rectangle(C.box, C.floor - C.size/2, C.size, C.size, {...solid, label: 'Caixote'});
      Composite.clear(this.engine.world, false);
      for (const a of this.islands) {
        a.body = Bodies.rectangle((a.l+a.r)/2, a.y+350, a.r-a.l, 700, {...solid, label: a.name});
      }
      Composite.add(this.engine.world, [this.p, this.box, ...this.islands.map(a => a.body),
        Bodies.rectangle(-30, 310, 150, 1400, solid),
        Bodies.rectangle(C.end+75, 310, 150, 1400, solid)]);
    }
    get bx() { return this.box.position.x; }
    get target() {
      if (!this.magic && this.surface === 'left' && !this.boxLock && Math.abs(this.x-this.bx)<109) return 'box';
      return super.target;
    }
    reset(resume = null) {
      if (!this.stone) this.setupCoast();
      this.fragment = !!this.fragment || resume?.fragment === true;
      const done = this.fragment && resume?.done === true;
      this.magic = done || resume?.magic === true;
      this.safe = done ? 3 : this.magic ? (resume?.safe === 2 ? 2 : 1) : 0;
      this.mode = done ? 'won' : 'playing';
      this.f = this.fall = 0;
      E.init(this,3,resume);this.installDecks();
      this.place();
    }
    record() {
      this.save({...E.state(this),safe: this.safe, magic: this.magic, fragment: this.fragment, done: this.mode === 'won'});
    }
    place() {
      Engine.clear(this.engine);
      // O mundo continua o mesmo na retomada. Reinscrever seus corpos no
      // detector de colisões depois de remover os contatos da tentativa anterior.
      Composite.setModified(this.engine.world, true, false, false);
      this.setBox(this.magic ? C.stop : C.box);
      this.riseFrame = this.magic ? C.riseFrames : 0;
      this.positionStone();
      this.islands[0].spawn = this.magic ? C.stop - 75 : C.start;
      // O início (0) e a marca ativada (1) compartilham o primeiro chão.
      const checkpoint = this.safe;
      this.safe = Math.max(1, checkpoint);
      super.place();
      this.safe = checkpoint;
      this.dragSide = 1;
      this.boxLock = 0;
      this.crossed = false;
      this.rx = C.pivot;
      this.ry = C.top + C.len;
    }
    setBox(x) {
      Body.setPosition(this.box, { x, y: C.floor - C.size/2 });
    }
    positionStone() {
      const t = this.lift = this.riseFrame / C.riseFrames;
      const a = this.stone;
      a.y = C.stoneLow + (C.stoneHigh - C.stoneLow) * t*t*(3-2*t);
      Body.setPosition(a.body, { x: a.body.position.x, y: a.y+350 });
      // Nenhum apoio invisível nem empurrão da pedra durante a subida.
      a.body.collisionFilter.mask = t === 1 ? 0xffffffff : 0;
    }
    step(axis = 0, up = false) {
      if (this.mode !== 'playing') return;
      if (this.magic && this.riseFrame < C.riseFrames) {
        this.riseFrame++;
        this.positionStone();
        // Quem saltou cedo demais já pode estar caindo sob a pedra. Ativar
        // uma colisão em volta do corpo o lançaria para fora do vão.
        const a = this.stone;
        if (this.lift === 1 && this.y+C.height/2 > a.y && this.x > a.l-22 && this.x < a.r+22) {
          a.body.collisionFilter.mask = 0;
        }
      } else if (this.lift === 1 && !this.stone.body.collisionFilter.mask &&
                 this.y + C.height/2 <= this.stone.y) {
        this.stone.body.collisionFilter.mask = 0xffffffff;
      }
      super.step(axis, up);
    }
    jump() {
      if (this.hold === 'box' && this.mode === 'playing') this.jumpBuffer = 8;
      else super.jump();
    }
    drop() {
      if(this.mode==='playing'&&E.release(this))return;
      if (this.mode !== 'playing' || this.wait || !this.hold) return;
      if (this.hold === 'box') {
        this.boxLock = this.dragSide;
        this.hold = '';
        this.jumpBuffer = 0;
        Body.setVelocity(this.p, {x: 0, y: 0});
        this.onEvent('drop');
        return;
      }
      if (this.hold === 'rope') this.crossed = true;
      super.drop();
    }
    moveBox(axis) {
      if (this.hold !== 'box') {
        this.dragSide = this.dir = Math.sign(this.bx-this.x);
        this.hold = 'box';
        this.onEvent('grip');
      }
      // A alça mantém as mãos na mesma face ao inverter o sentido da caminhada.
      const x = clamp(this.bx + axis*3.4, 170, C.stop);
      const speed = x - this.bx;
      this.setBox(x);
      Body.setPosition(this.p, {x: x - this.dragSide*75, y: C.floor - C.height/2});
      Body.setVelocity(this.p, {x: x === C.stop ? 0 : speed, y: 0});
      if (x === C.stop) {
        this.magic = true;
        this.safe = 1;
        this.hold = '';
        this.record();
        this.onEvent('magic');
      }
    }
    leap(axis) {
      const side = Math.sign(this.bx-this.x);
      // Quem puxou a caixa já está de frente para o vão ao apertar → e ↑.
      // Saltar para longe da caixa solta evita voltar para a quina dela.
      const near = this.hold === 'box' || (axis !== -side && this.surface === 'left' &&
        Math.abs(this.bx-this.x) <= 88);
      this.hold = '';
      this.hop = near ? side : 0;
      if (near) this.dir = side;
      this.canCatch = this.safe === 2 && this.solved && this.lastGround === 'launch';
      this.wantedRope = this.canCatch ? 0 : -1;
      this.canGripEdge = true;
      this.jumpBuffer = this.coyote = this.boxLock = 0;
      this.grounded = false;
      this.surface = '';
      const vx = Math.abs(this.p.velocity.x) < .2 ? axis*2.4 : this.p.velocity.x;
      Body.setVelocity(this.p, {x: near ? 0 : vx, y: near ? -5.6 : -14.55});
      this.onEvent('jump');
    }
    findEdge() {
      if (this.hop && this.y <= C.floor-68 && Math.abs(this.bx-this.x) <= 91) {
        this.edge = {x: this.bx-this.hop*C.size/2, y: C.floor-C.size, side: this.hop,
          surface: 'box', fromX: this.x, fromY: this.y};
        this.hold = 'edge';
        this.hop = this.edgeAge = this.climb = this.jumpBuffer = this.coyote = 0;
        this.canGripEdge = this.climbing = false;
        Body.setStatic(this.p, true);
        this.onEvent('edge');
        return;
      }
      if (!this.stone.body.collisionFilter.mask && this.x >= this.stone.l - 45) return;
      if (!this.crossed && this.x >= this.islands[2].l - 45) return;
      super.findEdge();
    }
    pendulum(axis, up) {
      const r = this.ropes[0];
      const oldRadius = this.ropeLength + armY;
      this.climbing = !!(up && !this.reach && this.upTicks >= 8 && this.ropeLength > C.minRope);
      if (this.climbing) this.ropeLength = Math.max(C.minRope, this.ropeLength - 1.75);
      const radius = this.ropeLength + armY, k = .639 / radius;
      r.omega *= Math.sqrt(oldRadius / radius);
      r.omega -= k * Math.sin(r.angle);
      // O embalo vem das setas. Não há sino nem rajada nesta corda.
      const room = Math.cos(r.angle) - Math.cos(1.25) - .5 * r.omega**2 / k;
      if (room > 0 && axis * r.omega >= 0) {
        const limit = Math.sqrt(r.omega**2 + 2*k*room);
        r.omega = clamp(r.omega + axis*.00110, -limit, limit);
      }
      r.omega *= .999;
      r.angle += r.omega;
      this.omega = r.omega;
      this.angle = r.angle;
      if (this.reach) this.reach--;
      if (this.sliding) this.sliding--;
      this.gripPosition();
    }
    get cue() {
      if (this.mode !== 'playing' || this.hold !== 'rope' || this.reach ||
          this.move !== 1 || this.omega <= 0 || this.angle < .2) return '';
      // Projetar a tangente usada em Ventos.drop() e a corrida no ar. Exigir
      // os pés dentro da ilha, com folga para não confundir a quina com pouso.
      const island = this.islands[2];
      let x = this.x, y = this.y;
      let vx = this.omega * (this.ropeLength + armX) * Math.cos(this.angle);
      let vy = -this.omega * (this.ropeLength + armY) * Math.sin(this.angle);
      const gravity = this.engine.gravity.y * this.engine.gravity.scale * (1000/60)**2;
      for (let i=0; i<90; i++) {
        x += vx = airSpeed(vx, 1);
        y += vy += gravity;
        if (vy > 0 && y+C.height/2 >= island.y) {
          return x > island.l+margin && x < island.r-60 ? 'soltar' : '';
        }
      }
      return '';
    }
    support() {
      if (this.p.velocity.y < -.45) return '';
      const feet = this.y + C.height/2;
      if (Math.abs(feet - (C.floor-C.size)) < 2.5 && Math.abs(this.x-this.bx) < 70) return 'box';
      return this.islands.find(a => a.body.collisionFilter.mask && Math.abs(feet-a.y) < 2.5 &&
        this.x > a.l-20 && this.x < a.r+20)?.name || '';
    }
    confirmLanding() {
      const a = this.islands.find(a => a.name === this.surface);
      this.stable = a && this.x > a.l+margin && this.x < a.r-margin ? this.stable+1 : 0;
      if (this.stable < 4) return;
      if (a === this.stone && this.lift === 1 && this.safe === 1) {
        this.safe = 2;
        this.record();
        this.onEvent('safe');
      } else if (a === this.islands[2] && this.solved && this.crossed && this.safe === 2) {
        this.safe = 3;
        this.fragment = true;
        this.mode = 'won';
        Body.setVelocity(this.p, {x: 0, y: 0});
        this.record();
        this.onEvent('win');
      }
    }
    freeMotion(axis) {
      const {p} = this;
      if (this.grounded) this.lastGround = this.surface;
      if (this.jumpBuffer && this.coyote) this.leap(axis);
      if (this.jumpBuffer) this.jumpBuffer--;
      const distance = Math.abs(this.bx-this.x);
      if (axis !== this.boxLock || distance > 93) this.boxLock = 0;
      if (this.hold === 'box' || (!this.magic && this.surface === 'left' && !this.boxLock &&
          distance <= 78 && axis === Math.sign(this.bx-this.x))) {
        this.moveBox(axis);
        return;
      }
      if (axis && !this.hop) this.dir = axis;
      let vx = p.velocity.x;
      if (this.grounded) vx += (axis*walk-vx)*(axis ? .48 : .55);
      else if (this.hop) vx = clamp((this.bx-this.hop*76-this.x)*.3, -2.4, 2.4);
      else vx = airSpeed(vx, axis);
      if (this.boxLock && distance <= 79) vx = 0;
      const vy = p.velocity.y;
      Body.setVelocity(p, {x: Math.abs(vx) < .05 ? 0 : vx, y: vy});
      Engine.update(this.engine, 1000/60);
      const floor = this.support();
      if (floor && !this.grounded && vy > 2) {
        this.landVel = Math.min(7.4, vy*.44);
        this.swayVel += clamp(vx*.021, -.14, .14);
        this.onEvent('land');
      }
      this.grounded = !!floor;
      this.surface = floor;
      this.coyote = floor ? 6 : Math.max(0, this.coyote-1);
      if (floor) {
        this.hop = 0;
        this.canCatch = this.canGripEdge = this.released = false;
        if (floor !== 'right') this.crossed = false;
        this.confirmLanding();
      } else {
        this.stable = 0;
        if (this.inReach()) this.catchRope();
        else if (this.canGripEdge&&!E.catchGrip(this)) this.findEdge();
        if (this.y > this.sea-10 && !this.hold&&!this.grasp) {
          this.wait = 32;
          this.fall++;
          this.canCatch = this.released = false;
          this.onEvent('splash');
        }
      }
    }
    advice(){
     const hint=E.hint(this);if(hint)return hint;
      if (this.mode === 'won') return 'O mapa está completo!';
      if (this.wait) return 'De volta ao último apoio…';
      if (this.hold === 'edge') return 'Segure ↑ para subir';
      if (this.hold === 'rope') {
        if (this.cue) return 'Solte com ↓ e mantenha →';
        if (this.omega < 0) return 'Espere a próxima ida →';
        return 'Mantenha → até a seta dourada';
      }
      if (!this.grounded) return this.canCatch ? 'A pegada na corda é automática' : 'Siga para a direita →';
      if (this.surface === 'right') return 'Firme os pés na ilha';
      if (this.surface === 'stone') return this.x < this.stone.r-75
        ? 'Ande → até a borda da pedra' : 'Pule com → e ↑ para a corda';
      if (!this.magic) return this.x < this.bx ? 'Empurre o caixote → até a marca' :
        this.hold === 'box' ? 'Puxe o caixote → até a marca' : 'Encoste na caixa com ←';
      if (this.surface === 'left' && this.x < this.bx) return this.x < this.bx-88
        ? 'Ande → até o caixote' : 'Segure ↑ para subir no caixote';
      if (this.lift < 1) return 'Espere a pedra subir';
      return 'Pule com → e ↑ até a pedra';
    }
  }
  Salto.constants = C;
  global.Salto = Salto;
  if (typeof module === 'object') module.exports = Salto;
})(globalThis);
