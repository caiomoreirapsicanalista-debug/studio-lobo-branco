/* Camadas, formas e articulação do pirata. Coordenadas em unidades do cenário. */
(function(){
'use strict';
const C=Crossing.constants,PI=Math.PI,tau=2*PI,{sin,cos,abs,min,max,sqrt}=Math;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const ink='#2c2130',navy='#112e40';
let c;
function style(fill,stroke,w=2){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function shape(d,fill,stroke,w=2){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function ellipse(x,y,rx,ry,color,border,width,angle=0){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);style(color,border,width)
}
function dot(x,y,r,f,s,w){ellipse(x,y,r,r,f,s,w)}
function box(x,y,w,h,r,f,s,l){
 c.beginPath();c.roundRect(x,y,w,h,r);style(f,s,l)
}
function line(x,y,x1,y1,width,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);style(null,col,width)
}
function gradient(x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
function star(x,y,size,color,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 shape('M0 -1.35 Q.12 -.12 1 0 Q.12 .12 0 1.35 Q-.12 .12 -1 0 Q-.12 -.12 0 -1.35',color);
 c.restore()
}
function compass(x,y,r,needle=0){
 c.save();c.translate(x,y);c.scale(r/97,r/97);c.rotate(-.22);
 dot(0,0,88,'#e29839',navy,13);dot(0,0,80,'#fff2b8','#974522',4);dot(0,0,68,'#167482',navy,7);
 for(let i=0;i<24;i++){
   line(0,-65,0,i%3?-60:-55,3,'#fff1c6');c.rotate(tau/24)
 }
 c.rotate(needle);
 for(let i=0;i<4;i++){
   shape('M0 -105 L23 -23 L56 -56 L28 0 L-1 7 L-22 -17 Z',i===0?'#ff6041':'#ffc34b',navy,6);
   shape('M0 -96 L0 -7 L-17 -21Z',i===0?'#ffb56e':'#fff7c4');
   c.rotate(PI/2)
 }
 dot(0,0,18,'#ffd567',navy,6);dot(-4,-4,6,'#fffae1');c.restore()
}
function title(){
 c=document.querySelector('#titleArt').getContext('2d',{willReadFrequently:true});
 drawTitle(0,true);
}
// A marca da série cabe no HUD. A faixa do primeiro jogo completa a capa.
function drawTitle(needle=0,compact=false){
 c.lineJoin='round';c.lineCap='round';c.clearRect(0,0,900,310);
 c.save();c.translate(451,compact?151:145);c.rotate(-.042);
 compass(-320,compact?-4:-27,104,needle);
 c.textAlign='center';c.textBaseline='alphabetic';
 const label=(str,x,y,px,border,fill)=>{
    c.font=px+'px Lilita, sans-serif';
    c.strokeStyle=navy;c.lineWidth=border+3;
    c.strokeText(str,x,y+9);c.strokeText(str,x,y);
    c.fillStyle='#a25225';c.fillText(str,x,y+6);c.fillStyle=fill;c.fillText(str,x,y);
 };
 const top=compact?-39:-62;
 label('AS AVENTURAS DE',73,top,compact?72:66,13,'#fff5cc');
 c.save();c.scale(1.02,1.12);
 const base=compact?83:58;
 label('NORONHA',75,base,143,20,gradient(0,base-98,0,base-7,'#fff6b5','#ffdc60','#ffad27'));
 c.restore();
 star(373,top-18,20,'#fff4ab');star(-218,top-25,15,'#fff9cd');
 if(!compact){
   c.save();c.translate(69,106);
   for(const side of [-1,1]){
     c.save();c.scale(side,1);
     shape('M230 -15 L331 -8 L306 14 L326 39 L237 35 L218 9Z','#b52e21',navy,9);
     shape('M224 26 L238 35 L258 27 L250 10Z','#691f26',navy,6);
     c.restore();
   }
   shape('M-261 -30 Q0 -37 261 -30 L258 28 Q0 21 -258 28Z',
          gradient(0,-32,0,27,'#ee5133','#cf3322','#ae281f'),navy,9);
   shape('M-255 -24 Q0 -31 255 -24',null,'#ff9653',3);
   c.font='47px Lilita, sans-serif';
   c.fillStyle='#862421';c.fillText('O TESOURO PERDIDO',0,18);
   c.fillStyle='#fffbdf';c.fillText('O TESOURO PERDIDO',0,14);
   for(const x of [-237,237])star(x,-3,8,'#ffe48a');
   c.restore()
 }
 c.restore()
}
function shadow(x,y,w,h,a=.43){
 ellipse(x,y,w,h,'rgba(15,24,36,'+a+')')
}
function woodenBox(x,y,highlight,t){
 c.save();c.translate(x,y);
 shadow(1,51,60,6);
 if(highlight){box(-52,-52,104,104,6,null,'#fff0a0',5)}
 box(-49,-49,98,98,4,'#6c371e',ink,4);
 for(let i=0;i<4;i++){
   const u=-36+i*18;
   box(u,-36,18,72,0,gradient(u,-36,u,36,'#b36128',i%2?'#dd8437':'#cb702e','#924017'),'#6d3019',1.6);
   line(u+3,-32,u+3,28,1.5,'#ffc06777');
   line(u+11,i*9-30,u+10,i*8-8,2,'#8b391c99')
 }
 function plank(x,y,w,h,angle){
   c.save();c.translate(x,y);c.rotate(angle);
   box(-w/2,-h/2,w,h,1.8,gradient(0,-h/2,0,h/2,'#ffdc80','#f5aa4b','#c16a27'),'#662f1d',2.2);
   line(-w/2+5,-h/2+1.7,w/2-7,-h/2+1.7,1.6,'#ffe397');
   line(-w*.35,2,w*.01,2.5,1.3,'#b46528');
   line(w*.12,-2,w*.33,-1.6,1.6,'#e48e3a');
   c.restore()
 }
 plank(0,0,104,15,-.785);plank(-42,0,95,13,PI/2);plank(42,0,95,13,PI/2);
 plank(0,-42,96,13,0);plank(0,42,96,13,0);
 for(const i of [-1,1])for(const j of [-1,1]){
   dot(i*41,j*41,3.6,'#4b3c35','#49261b',1);dot(i*41-1,j*41-1,1.65,'#b6ac86')
 }
 box(-49,-49,98,98,4,null,ink,3.6);
 c.restore()
}
function drawRope(g,highlight,t,top,anchor){
 const px=anchor?.x??C.pivot,py=anchor?.y??C.top;
 c.save();c.translate(px,py);c.rotate(-g.angle);
 const bottom=g.hold==='rope'?(g.gripLength??g.ropeLength):C.len;
 const tail=C.len-bottom;
 if(highlight)line(0,0,0,bottom,20,'#fff090');
 line(0,-6,0,bottom,15,'#3b231d');line(0,-6,0,bottom,10,'#e6a03c');
 for(let j=0;j<bottom;j+=11){
   shape('M-5 '+j+'q1 6 10 7',null,'#81431b',2.4);
   line(-3,j-2,2,j+1,2.4,'#ffe38b')
 }
 c.translate(0,bottom);
 if(tail>0){
   // A ponta solta cai a partir da pegada, sem encurtar a corda inteira.
   if(highlight)dot(0,0,13,'#fff090');
   c.rotate(g.angle*.73+clamp(g.omega*4,-.25,.25)-.18);
   line(0,0,0,tail,13,'#3b231d');line(0,0,0,tail,9,'#e8a54b');
   for(let j=0;j<tail-4;j+=11){
     line(-4,j,4,j+6,2.4,'#81431b');
     line(-3,j-2,2,j+1,2,'#ffe38b')
   }
   c.translate(0,tail);
 }else if(highlight)dot(0,0,20,'#fff090');
 ellipse(0,12,6,11,'#ce7831','#48291e',3);
 for(let i=-1;i<2;i++){
   ellipse(i*3,i*5,14,6,gradient(-11,0,8,0,'#ad5421','#ffcd53','#c37a22'),'#48291e',2.7,i===0?.49:-.35)
 }
 c.restore();
 c.save();c.translate(px,py);
 line(0,min(-190,top-py),0,-4,29,ink);line(0,min(-190,top-py),0,-4,23,'#985324');
 box(-43,-25,86,31,5,gradient(0,-26,0,6,'#fcb259','#b5632a','#70371e'),ink,4);
 for(let j=-1;j<2;j++)box(8*j-4,-30,9,40,4,'#f2b64c','#4b2815',2.3);
 for(const x of [-32,32])dot(x,-10,4,'#494047','#301d21',2);
 c.restore()
}
// Desenhos em coordenadas da enseada.
function boat(x,y,k,t){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(sin(t*.9)*.024);
 const rig='#3d2830';
 shape('M-84 -22L-38 -14L55 -16L83 -28L66 -3L47 6L-52 5L-72 -3Z','#783628',rig,3);
 shape('M-77 -15Q0 0 75 -18L68 -10Q3 5 -70 -9Z','#ffbc54');
 shape('M-68 -9L-70 -34L-40 -32L-34 -12Z','#873824',rig,3);
 for(let i=0;i<3;i++)box(-66+i*9,-28,6,8,1,'#ffd582');
 line(42,-13,108,-42,4,rig);
 for(const [u,d] of [[-39,.66],[8,1],[52,.54]]){
   c.save();c.translate(u,-19);c.scale(d,d);
   line(0,3,0,-134,5,rig);
   shape('M1 -134Q-18 -142 -41 -130L-26 -126L-37 -118L1 -124Z','#e94b31',rig,2);
   shape('M-55 -1L-1 -115L53 1',null,rig,1.3);
   for(let i=0;i<2;i++){
     c.save();c.translate(0,-110+i*48);c.scale(.76+i*.24,.9+i*.1);
     line(-39,0,35,0,5,rig);
     shape('M-34 0L32 0Q20 30 39 54Q-5 44 -35 54Q-50 30 -34 0Z',gradient(0,0,0,54,'#ffecbc','#fffbe0','#e5a55d'),rig,2.1);
     shape('M-30 4Q-40 29 -27 48L-21 47Q-33 29 -25 4Z','#d6552c');c.restore()
   }
   if(u===8)star(0,-39,14,'#ce4830');
   c.restore()
 }
 c.restore()
}
function seal(x,y,second,on,t){
 c.save();c.translate(x,y);
 const col=on?'#65ffe1':'#ffe078',edge=on?'#053849':'#72340f';
 ellipse(0,-1,61,12,'#27192c',navy,2);
 ellipse(0,-6,61,12,on?'#16aa98':'#e88a1c',edge,2);
 ellipse(0,-8,54,10,'#11384b',col,4);
 for(let i=0;i<7;i++)dot(50*cos(i*PI/6),-5+8*sin(i*PI/6),2,col);
 c.translate(0,-50+sin(t*3)*3);
 const aura=c.createRadialGradient(0,0,7,0,0,64);
 aura.addColorStop(0,col+'ba');aura.addColorStop(1,col+'00');dot(0,0,65,aura);
 dot(0,0,30,'#103544',edge,4);dot(0,0,28,on?'#088381':'#185262',col,3);
 for(let j=0;j<8;j++){
   const a=j*PI/4+t*.44;
   star(37*cos(a),37*sin(a),j%2?2.2:4.2,col,a)
 }
 c.save();if(!second)c.scale(1,-1);
 shape('M-15 -3L0 -19L15 -3L9 1L0 -9L-9 1Z',col);
 c.restore();
 for(let i=0;i<2;i++){
  const m=(second?1:-1)*(6+i*7);
  shape('M-15 '+m+'q4 -4 8 0 t8 0t8 0t7 0',null,col,3.4)
 }
 c.restore()
}
function rock(a,id,t){
 const w=a.r-a.l,h=810-a.y;
 c.save();c.translate(a.l,a.y);
 c.save();c.scale(w/180,h/240);
 const cut='M0 0L45 -2L117 1L180 0L185 23L172 56L175 76L163 108L171 158L160 183L174 225L160 241H6L19 192L9 145L24 106L9 95L11 49L-5 25Z';
 shape(cut,gradient(0,0,0,230,'#af6146','#553449','#2a2540','#184055'),ink,4);
 shape('M-2 14L68 17L67 48L34 88L17 85L16 48Z','#c16942',ink,1.8);
 shape('M-4 9L63 12L48 25L31 32L21 60L12 43Z','#ffb253');
 shape('M68 14L105 14L110 56L82 83L38 82L69 41Z','#864244',ink,2.1);
 shape('M78 18L95 18L77 53L48 76L72 42Z','#d2764f');
 shape('M110 12L133 14L140 64L129 98L105 65Z','#563047','#321b33',2);
 shape('M177 18L148 36L138 76L160 98L172 63Z','#42304c');
 shape('M15 96L52 75L95 86L73 147L22 138Z','#644052',ink,2);
 shape('M21 100L47 79L84 86L52 92L35 113Z','#ab5952');
 shape('M23 139L65 144L51 215L30 233L17 229L22 177Z','#49334b',ink,2);
 shape('M99 80L130 93L117 150L83 208L66 143Z','#382540',ink,2);
 shape('M132 100L156 107L165 149L135 181L116 169Z','#644056',ink,2);
 shape('M137 103L160 124L147 126L123 154Z','#92505b');
 shape('M5 178L88 204L165 182L173 244H9Z',gradient(0,181,0,237,'#144b6700','#13344a'));
 c.restore();
 // Laje de grama, líquen e trepadeiras.
 shape('M1 0H'+w+'l4 14q-9 10 -22 2l-19 4L9 19L-4 9Z','#bc642f','#4c2f2c',2.5);
 for(let i=0;i<3;i++){
   const u= w*(i*0.26+.18+id*.08);
   for(let j=0;j<4+Math.floor(sin(i*4+id)*2);j++){
     const dx=(j%2?1:-1)*4;
     ellipse(u+dx,14+j*8,4,7,j%2?'#188053':'#5cbd3d','#164331',1.4,dx*.14);
   }
 }
 for(let i=0;i<Math.ceil(w/10);i++){
   const u=i*10;
   shape('M'+(u-2)+' 4l1 7l5 -3l4 '+(8+cos(i*7)*4)+'l5 -13Z','#628f19','#384d1c',1.5)
 }
 box(-2,-3,w+4,10,4,'#8dc31e');line(1,-1,w-1,-1,4.5,'#f2fb72');
 for(let j=0;j<31;j++){
   const u=(j*53+id*81)%w;
   line(u,1,u+sin(j*3)*4,-2-abs(sin(j*7))*5,2,j%2?'#c9e934':'#799e22')
 }
 if(id===3&&a.y<500){
  c.save();c.translate(34,-1);line(0,0,0,-53,6,'#543525');line(1,-1,1,-52,2,'#f2be63');
  shape('M1 -52L39 -44L1 -32Z','#e9462a','#582224',2);star(12,-43,4,'#fff4b8');c.restore()
 }
 c.restore()
}
function timber(x,y,w,h){
 const k='#482029';
 box(x,y,w,h,3,gradient(0,y,0,y+h,'#ffc568','#bc6931','#854229'),k,3);
 line(x+3,y+3,x+w-4,y+3,2.6,'#ffe192');
 for(let i=0;i<6;i++){
   const u=x+5+(i*.155)*w,v=y+h*(.4+.21*sin(i*2));
   line(u,v,u+w*.094,v+1.5,1.5,'#7f3e2590')
 }
 for(const a of [x+7,x+w-7])dot(a,y+h*.55,2.5,k)
}
function dock(){
 c.save();c.translate(C.other,C.ledge);
 const w=C.dockEnd-C.other;
 for(let i=0;i<4;i++){
    const x=23+i*(w-46)/3;
    if(i<3){
      line(x,135,x+166,30,17,ink);line(x,135,x+166,30,12,'#884725');
      line(x,30,x+166,135,20,ink);line(x,30,x+166,135,15,'#ad6534');
    }
    box(x-15,-31,30,442,5,gradient(x-15,0,x+15,0,'#f6a853','#9e5229','#5e3529'),ink,4);
    ellipse(x,-30,15,5,'#ffd685',ink,3);
    line(x-9,78,x-11,189,3,'#ffc568');
    for(let j=0;j<4;j++)box(x-19,48+j*5,38,6,3,'#eda74d','#542e1a',2)
 }
 timber(2,15,w-4,23);
 for(let i=0;i<6;i++)timber(i*w/6,0,w/6,18);
 c.restore()
}
function raft(a,t){
 c.save();c.translate(a.l,a.y);
 shape('M20 25Q100 88 192 25',null,'#402721',5);
 for(let i=0;i<8;i++){
   ellipse(13+i*26,17,15,16,'#b6632d',ink,3);
   dot(13+i*26,16,9,'#f6b363','#793b1c',2);
   dot(13+i*26,16,4,'#b66432')
 }
 timber(-3,0,216,12);
 for(const x of [24,180])for(let i=0;i<3;i++)box(x+i*5,-4,6,38,3,'#f3c16c','#5c3023',1.5);
 line(108,25,108,285,7,'#392524');
 for(let i=0;i<51;i++)line(106,26+i*5,110,28+i*5,2,'#edb269');
 c.restore()
}
function mast(t,picked){
 c.save();c.translate(C.finish,C.peak);
 shape('M50 1L58 -238L66 -223L72 -255L78 -231L85 -244L77 1Z',gradient(50,0,80,0,'#ffb855','#995435','#523026'),ink,4);
 line(63,-212,60,-35,2,'#ffbc52');
 shape('M75 -217Q117 -229 149 -205L126 -199L135 -188Q108 -200 74 -192Z','#d8302b',ink,3);
 timber(-25,-209,136,15);
 for(let i=0;i<4;i++)line(53,-209+i*6,82,-206+i*6,5,i%2?'#e6a338':'#f9d073');
 line(1,-194,1,-171,4,ink);
 for(let i=0;i<4;i++)line(44,-5-i*6,80,-3-i*6,6,i%2?'#e6a338':'#f9d073');
 if(picked){c.restore();return}
 c.translate(0,-167);c.rotate(sin(t*2.6)*.1);
 const glow=c.createRadialGradient(0,0,5,0,0,72);glow.addColorStop(0,'#fff896');glow.addColorStop(1,'#ffc23300');
 dot(0,0,72,glow);
 shape('M-27 -19L-8 -16L11 -22L28 -20L28 17L8 22L-11 18L-27 20Z','#ffeca5','#522e23',3);
 shape('M-18 10C12 5 -16 -12 11 -6',null,'#a15a24',2);
 line(10,-12,20,-2,4,'#dc4022');line(20,-12,10,-2,4,'#dc4022');
 for(let j=0;j<7;j++)star(cos(j*7)*47,sin(j*7)*34,3+sin(j+t*4)*2,'#fffccd');
 c.restore();c.restore()
}
function tide(g,l,w,bottom,t,y=g.sea){
 c.save();c.translate(0,y);
 c.beginPath();
 const left=Math.floor(l/12)*12;
 const wave=x=>sin(x*.023+t*2.5)*3+cos(x*.09-t*3)*1.8;
 c.moveTo(left,wave(left));
 for(let x=left+12;x<=l+w+14;x+=12)c.lineTo(x,wave(x));
 c.strokeStyle='#caffff';c.lineWidth=4;c.stroke();
 c.lineTo(l+w+15,bottom-y+2);c.lineTo(left,bottom-y+2);c.closePath();
 c.fillStyle=gradient(0,0,0,max(112,bottom-y),'#1de5e899','#008aa9e8','#064a70','#0c294c');c.fill();
 c.clip();
 for(let i=0;i<88;i++){
   const x=left+(i*95.17)%(w+70),z=(i*32.41)%max(30,bottom-y);
   line(x,z+wave(x),x+10+(i%5)*12,z+wave(x+8),i%3+1,i%3?'#cbfff933':'#008ba45c')
 }
 for(let i=0;i<5;i++){
   const x= l+((i*157+sin(t*.22+i)*38)%(w+64)),z=76+sin(i*4+t)*8+i*15;
   c.save();c.translate(x,z);c.scale(i%2?-1:1,1);
   ellipse(0,0,14,7,'#00466c66');shape('M-10 0L-22 -9L-22 9Z','#00466c66');c.restore()
 }
 for(const a of g.islands){
   if(a.y>y+2)continue;
   for(const x of [a.l,a.r]){
     if(x<l-40||x>l+w+40)continue;
     for(let j=0;j<8;j++){
       const u=x+sin(j*13+t*.8)*37;
       ellipse(u,4+sin(j*4-t*3)*6,9+j,3,'#d8ffffbb')
     }
   }
 }
 c.restore()
}
// Os cotovelos e joelhos acompanham os pontos de apoio sem esticar a pose de repouso.
function limb(a,b,length,bend,width,base,shine){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=max(.01,Math.hypot(dx,dy));
 const h=min(length*.81,sqrt(max(0,length*length-d*d*.25)))*bend;
 const mx=(a[0]+b[0])/2+dy/d*h,my=(a[1]+b[1])/2-dx/d*h;
 for(const [adj,w,col] of [[0,width+5,ink],[0,width,base],[-1,width*.42,shine]]){
  line(a[0]+adj,a[1],mx+adj,my,w,col);line(mx+adj,my,b[0]+adj,b[1],w,col)
 }
 dot(mx,my,width*.54,base,ink,1.6);dot(mx-1,my-1,1.65,shine);
}
// Ferragens de bronze, esmalte colorido e cabos. Desenhados em coordenadas da fase.
function linkChain(ax,ay,bx,by,offset=0,size=1) {
 c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));
 const len=Math.hypot(bx-ax,by-ay);
 line(0,0,len,0,6*size,ink);
 for(let i=offset%14;i<len-3;i+=14){
   ellipse(i+2,0,6*size,3*size,'#472d29','#cc8551',2*size);
   line(i+7,-.5,i+11,-.5,2*size,'#ffe0a0')
 }
 c.restore()
}
function gear(x,y,r,angle,light='#ffcd63'){
 c.save();c.translate(x,y);c.scale(r/30,r/30);c.rotate(angle);
 for(let i=0;i<10;i++){c.rotate(tau/10);box(-6,-33,12,13,2,'#ba7031',ink,2.5)}
 dot(0,0,26,'#a76234',ink,4);dot(0,0,21,'#354054',light,3);
 for(let i=0;i<6;i++){c.rotate(PI/3);line(0,-19,0,-8,6,'#ce8747');line(-1,-19,-1,-10,1.5,light)}
 dot(0,0,10,light,ink,3);dot(0,0,4,'#6b3630');star(-6,-5,4,'#fffec3');c.restore()
}
function badge(n,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r/26,r/26);
 dot(0,0,27,'#914723',ink,4);dot(0,0,24,'#12384a','#ffe093',3);
 dot(0,0,19,'#133041',col,1.6);
 if(n===1){
   shape('M-9 12V4L-15 -3Q-16 -8 -12 -7L-9 -4V-11Q-7 -15 -4 -11V-5L-3 -14Q0 -17 2 -13V-5L3 -12Q7 -15 8 -10V-3L10 -8Q15 -10 14 -4L11 5L8 8V13Z',col);
   line(-8,8,8,8,2,'#174a49')
 }else if(n===2){
   for(const angle of [-.73,.73])ellipse(0,0,6,15,null,col,4,angle);
   dot(0,0,3,'#fff3b4')
 }else{
   dot(2,-11,4,null,col,3);shape('M2 -7Q1 -2 7 1C18 8 -3 23 -11 4L-13 7L-11 -5L-3 2L-8 2Q-2 14 6 8Q9 5 4 3Q-1 0 -1 -7Z',col)
 }
 c.restore()
}
function reliquary(g,t){
 const a=g.plan,col=a.color,progress=g.interaction==='open'?g.work/54:0;
 const open=g.skill?1:progress*.28;
 c.save();c.translate(a.chest,a.floor);
 const rockColor=g.phase===3?'#383764':g.phase===2?'#773d3b':'#714536';
 shape('M-91 2L-83 -42 -91 -69 -74 -129 -51 -134 -22 -157 34 -147 74 -123 88 -63 81 -43 98 0Z',
   gradient(0,-145,0,3,g.phase===3?'#7480ad':'#c88a56',rockColor,'#292437'),ink,5);
 shape('M-82 -66L-72 -121 -45 -133 -62 -99Z M-33 -142L-20 -154 31 -145 -9 -140Z M70 -111L84 -62 67 -74Z','#fbd79766');
 box(-64,-121,128,120,14,'#82442e',ink,5);
 box(-58,-116,116,108,12,gradient(0,-117,0,-12,'#ffdf73','#bd7136','#ffcf71'),ink,3);
 box(-47,-106,94,89,9,'#132939',ink,3);
 glow(0,-62,69,col+'9b',col+'00');
 for(let d of [-1,1]){
   c.save();c.scale(d,1);c.translate(47,-106);c.scale(1-open*.94,1);
   box(-47,0,47,89,4,gradient(-47,0,0,0,'#874328','#d58140','#a35a28'),ink,3);
   shape('M-39 8H-7V79H-39L-30 64L-17 45L-28 22Z','#372839','#ffcb68',2);
   shape('M-26 8L-10 23V57L-15 55V25Z',col);
   c.restore();
   for(const y of [-102,-65,-25]){box(d*54-9,y-9,18,18,4,'#ffd378',ink,3);dot(d*54,y,3.3,'#823d27')}
 }
 for(let j=0;j<7;j++){
   const a=j*PI/6;dot(Math.cos(a)*35,-114-Math.sin(a)*18,4.2,j===3?col:'#ffca64',ink,2)
 }
 badge(g.phase,0,-61,g.skill?23:32,col);
 if(!g.skill)cue(0,-170,t,g.interaction==='open');
 if(progress>0){
   c.beginPath();c.arc(0,-61,39,-PI/2,tau*progress-PI/2);c.strokeStyle=col;c.lineWidth=5;c.stroke()
 }
 if(!g.skill||g.flash){
   for(let j=0;j<10;j++)star(46*sin(j*67+t),-25-(t*39+47*j)%116,2.6+sin(j+t*4)*1.7,'#fff4bf')
 }
 c.restore()
}
function winch(g,t){
 const p=g.plan,col=p.color;
 const grabbed=g.interaction==='lever',latched=g.solved||g.jammed;
 const k=latched?1:grabbed?g.work/45:0;
 const d=grabbed?g.handDir:!latched&&g.x>p.lever?-1:1;
 c.save();c.translate(p.lever,p.level);
 ellipse(0,1,46,6,'#1e173d77');
 const x=-d*(12+39*k),y=-68+22*k*k;
 line(-4,-9,x,y,16,ink);line(-4,-9,x,y,10,'#bc7140');line(-5,-10,x-2,y,3,'#ffc35d');
 box(-34,-14,68,14,4,'#e99944',ink,3);
 gear(0,-19,20,k*2,col);
 dot(x,y,15,latched?'#71ffcb':'#ef4026',ink,3);dot(x-4,y-5,5,'#ffe69b');
 if(!latched){
   if(grabbed){
     c.save();c.translate(0,-122);c.scale(-d,1);
     box(-44,-9,88,18,9,'#152c41',ink,3);
     box(-40,-5,Math.max(4,80*k),10,5,col);
     shape('M-15 -31H9V-40L30 -25L9 -10V-18H-15Z','#fff58a',ink,3);
     c.restore()
   }else cue(-d*10,-111,t,false)
 }else if(g.jammed){
   dot(0,-113,22,'#ed5142',ink,4);
   line(-9,-113,10,-113,5,'#fff');line(-9,-113,-2,-121,5,'#fff');line(-9,-113,-2,-105,5,'#fff')
 }
 c.restore()
}
function mechanicalDeck(a,n){
 const w=a.r-a.l;
 c.save();c.translate(a.l,a.y);
 for(let x=18;x<=w-17;x+=(w-36)/Math.ceil((w-36)/168)){
   if(n===1){
     box(x-13,0,26,390,4,'#894327',ink,4);
     line(x,19,x,337,5,'#bf7640');
     line(x,82,Math.max(0,x-88),9,9,ink);line(x,82,Math.max(0,x-88),9,5,'#dc9850');
     for(let j=0;j<4;j++)box(x-17,32+6*j,34,7,3,'#ffc571','#79432c',2);
   }else{
     line(x,17,w*.5,139,11,ink);line(x,17,w*.5,139,6,'#b25b35');
   }
 }
 if(n===2){
   for(const xx of [14,w-14]){
     line(xx,5,xx,-38,9,ink);line(xx,5,xx,-38,5,'#d18949');
     if(a.name==='beam'||a.name==='stair')linkChain(xx,-38,xx,-a.y-200,0,.78)
   }
   shape('M13 -31Q'+w/2+' -2 '+(w-13)+' -31',null,'#6d3f25',4)
 }
 timber(1,15,w-2,19);
 const count=Math.ceil(w/94);
 for(let j=0;j<count;j++)timber(j*w/count,0,w/count,16);
 c.restore()
}
function canals(g,t){
 const color=g.plan.color;
 if(g.tide<2)return;
 // O carrinho desloca a amarra da jangada pelo trilho.
 const u=(g.weight-3210)/480;
 box(3170,459,566,19,8,'#34303a',ink,3);
 for(let i=0;i<25;i++)line(3185+i*22,464,3190+i*22,473,3,'#cb9956');
 line(3690,453,3690,468,7,'#e6ffac');
 if(!g.aligned){
   ellipse(3690,454,57,11,'#2cc89088',color,4);badge(1,3690,509,21,color);
   for(let i=0;i<3;i++){let x=3600-i*31;if(x>g.weight+50){
     const y=416+sin(t*3)*3;line(x-7,y-11,x+4,y,6,'#164042');line(x+4,y,x-7,y+11,6,'#164042');
     line(x-7,y-11,x+4,y,3,color);line(x+4,y,x-7,y+11,3,color)
   }}
 }
 c.save();c.translate(g.weight,459);
 for(const d of [-25,25])gear(d,-8,12,u*26);
 shape('M-45 -17L-30 -83H30L45 -17Z',gradient(-42,0,42,0,'#273448','#689399','#263146'),ink,4);
 box(-45,-30,90,17,6,'#99532d',ink,3);box(-36,-84,72,12,4,'#ffbc52',ink,3);
 badge(1,0,-51,23,g.aligned?'#fef097':color);c.restore();
 linkChain(4172,400,4306,298,g.raised*139);
 line(4306,295,4306,526,18,ink);line(4306,295,4306,526,11,'#87452c');
 linkChain(4306,298,4306,579-g.raised*132,-g.raised*139);
 gear(4306,298,28,g.raised*5);
 const y=550-g.raised*128;
 for(let j=0;j<5;j++)timber(4257,y+j*23,101,23);
 for(const d of [-39,39])box(4306+d-5,y,10,114,3,'#2e4750',ink,3);
 gear(4306,y+55,22,-g.raised*5,color);
 shape('M4304 485L4462 485L4441 588L4402 610L4364 593L4308 568Z',gradient(0,485,0,600,'#b49478','#7c5550','#453248'),ink,5);
 shape('M4434 498L4411 544L4419 568L4397 604L4438 583L4459 490Z M4334 540L4371 524L4353 551L4358 586L4336 565Z','#4b3543');
 shape('M4364 521L4387 508L4407 522L4390 563L4387 539Z M4328 503L4345 514L4325 541Z','#d58c54');
 line(4362,575,4385,591,4,'#aa7151');line(4435,533,4442,508,4,'#efa665');
 shape('M4309 486H4461L4444 504L4371 515L4355 501Z','#ebc086');
 if(g.jammed)cue(4410,453,t,true);
 if(g.jammed)for(let i=0;i<7;i++)star(4440+sin(i*29+t)*51,582+cos(i*2+t*3)*15,3+i%4,'#ffd466');
 if(g.raised>0&&g.raised<1)for(let i=0;i<5;i++){
   const x=4368+i*19+sin(t*7+i)*8;
   line(x,564+i*5,x+19,586+i*11,5,'#90feffab')
 }
}
function crane(g,t,l,right){
 const s=g.raised,a=s*s*(3-2*s);
 if(right>2430&&l<2820){
   const y=g.grasp?0:sin(t*2)*2;
   line(2616,86,2834,195,22,ink);line(2616,86,2834,195,14,'#8c4528');
   timber(2589,63,346,25);
   linkChain(2901,74,2901,205);
   line(2620,85,2620,333+y,13,'#3e2531');line(2620,85,2620,333+y,7,'#ffd184');
   for(let i=0;i<27;i++)line(2616,97+i*8,2624,101+i*8,2,'#ae6331');
   gear(2620,76,24,g.grasp?g.work/10:0);
   badge(2,2620,312+y,26,g.plan.color);
   for(let i=0;i<2;i++)line(2616+i*7,337,2606+i*19,364+y,6,'#d42e24');
   if(g.skill&&!g.grasp&&g.x<2620)cue(2588,264,t,true);
 }
 if(right<3650||l>5950)return;
 // A corrente liga a manivela à roldana móvel que passa pela vela.
 const tipX=4340+262*a,tipY=82-97*a;
 line(4058,231,4058,23,30,ink);line(4058,231,4058,23,21,'#b76132');
 line(4058,191,tipX,tipY,18,ink);line(4058,191,tipX,tipY,10,'#bb6835');
 line(4058,48,tipX,tipY,23,ink);line(4058,48,tipX,tipY,16,'#d5873e');
 linkChain(3943,168,4058,48,s*102);gear(4058,48,34,s*4);
 const hook=5780-220*s;
 linkChain(tipX,tipY,hook,90,-s*144);gear(tipX,tipY,23,-s*5);
 linkChain(tipX,tipY,tipX,tipY+85,s*64);
 shape('M'+(tipX-36)+' '+(tipY+84)+'h72l-16 48h-40Z','#784137',ink,3);
 badge(2,tipX,tipY+99,17,g.plan.color);
 if(right>5250){
   c.save();c.translate(5780+145*a,0);
   line(-152,61,113,61,15,ink);line(-152,61,113,61,8,'#ab673f');
   shape('M-144 65Q-193 198 -142 398Q-33 358 104 407Q72 225 109 65Z',gradient(-110,65,70,10,'#b84934','#f48342','#9f3030'),ink,4);
   shape('M-113 68Q-142 240 -100 387L-66 381Q-106 195 -80 66Z M32 66Q3 226 33 388L54 392Q30 163 61 66Z','#ffdb94');
   breezeMark(-22,209,1.43,'#ffe7ad');c.restore()
 }
}
function ruins(g,t,l,right){
 const col=g.plan.color;
 for(const a of g.islands.slice(3)){
   if(l>a.r+48||right<a.l-65)continue;
   const w=a.r-a.l,bridge=a.name.startsWith('bridge');
   c.save();c.translate(a.l,a.y);
   if(bridge){
     for(const x of [21,w-21])linkChain(x,0,x,-a.y+82,-g.raised*104);
     gear(w/2,52,32,-g.raised*6,col)
   }else{
     shape('M4 10H'+(w-4)+'l-24 61 -14 136 -40 40L'+w/2+' 411L66 205 22 121Z',
       gradient(0,0,0,327,'#626489','#373456','#151e3d'),ink,5);
     for(const d of [-1,1]){
       c.save();c.translate(w/2,0);c.scale(d*w/300,1);
       shape('M15 32L121 14L99 147L82 187L80 78Z','#292749');
       shape('M46 41L111 33L92 80L75 133L77 64Z','#555886');
       shape('M26 102L50 79L63 186L37 229Z','#7374b1');
       shape('M2 128L64 97L64 60L111 44',null,'#8797dd',3);
       c.restore()
     }
     rune(w/2,75,1.17,col)
   }
   box(0,0,w,26,7,gradient(0,0,0,26,'#acf7ff','#497f9f','#293561'),ink,4);
   line(7,1,w-7,1,4,'#c0fff3');
   for(let j=16;j<w-5;j+=31)dot(j,15,3.4,'#173047','#9ccbd2',1.4);
   for(let j=0;j<9;j++)star(10+(j*71)%(w-20),116-(48*t+j*39)%131,2+j%4,'#baffff');
   c.restore()
 }
 for(const a of g.plan.grips){
   if(a.x<l-120||a.x>right+60)continue;
   const x=a.x,y=a.y;
   line(x+3,y-5,x+91,y+72,20,ink);line(x+3,y-5,x+91,y+72,13,'#bf7a33');
   glow(x,y,77,col+'af',col+'00');
   dot(x,y,26,'#183652','#ffbd4a',7);dot(x,y,20,null,col,4);
   badge(3,x,y,15,col);star(x+18,y-17,6,'#fdffff');
   if(g.grasp==='ring'&&g.grip===a){
     line(g.x+14,g.y-47,x,y,7,'#151939');line(g.x+14,g.y-47,x,y,3,col)
   }
 }
 if(l>4000||right<2580)return;
 const h=g.raised,weightY=131+h*302;
 linkChain(2860,232,2969,81,-h*146);
 linkChain(2969,81,3789,81,h*154);
 for(const x of [2969,3181,3359,3561,3789])gear(x,81,x===2969?30:19,h*5,col);
 linkChain(2969,81,2969,weightY,h*126);
 c.save();c.translate(2969,weightY);
 shape('M-19 0H19L40 73L29 91H-29L-40 73Z',gradient(-26,0,27,0,'#263258','#7474ae','#1f2043'),ink,4);
 rune(0,46,1.0,'#71fbff');box(-41,70,82,11,3,'#f0a843',ink,3);c.restore();
}
function machine(g,t,l,right){
 const p=g.plan;
 if(g.phase===1&&g.tide<2||g.phase===2&&!g.bell||g.phase===3&&!g.magic)return;
 if(p.chest>l-132&&p.chest<right+120)reliquary(g,t);
 if(p.lever>l-124&&p.lever<right+124)winch(g,t);
 if(g.flash){
   const q=g.flash/72;
   c.save();c.globalAlpha=Math.min(1,q*3);
   const y=g.y-186+q*64;
   glow(g.x,y,81,p.color+'aa',p.color+'00');
   badge(g.phase,g.x,y,29,p.color);
   for(let i=0;i<9;i++)star(g.x+sin(i*7+t)*54,y+cos(i*7+t)*34,5,'#fff7b1');
   c.restore()
 }
}

function dummy(g,t){
 const sign=g.dir,hanging=g.hold==='rope',pull=g.hold==='box',edge=g.hold==='edge';
 const catchEase=hanging?1-g.reach/7:0;
 const stride=hanging?sin((C.len-g.ropeLength)*.165):0;
 const x=g.x;
 const y=g.y+catchEase*abs(stride)*3;
 const liftOver=edge?sin(g.climb*PI):0;
 const bob=sin(t*3.2)*1.45,pace=g.feet,run=g.stepLen;
 const v=g.p.velocity.y,tilt=hanging?-g.angle*.63+g.sway*.14:g.sway*sign,air=!g.grounded;
 const bounce=abs(sin(pace))*3*run;
 const sat=g.seat?sin(PI*g.seat/31):0;
 const hy=3+g.land-bounce+(air?-5:0)+31*sat;
 const sx=sin(tilt)*30,sy=hy-26*cos(tilt)+bob;
 const st=clamp(abs(v)/10,0,1);
 const handUp=g.canCatch;
 const pushing=!pull&&g.target==='box'&&abs(x-g.bx)<76&&g.move!==0&&Math.sign(g.bx-x)===g.move;
 c.save();c.translate(x,y);c.scale(sign,1);
 function leg(side){
   let ex=side*(9+sin(pace)*17*run),ey=43-max(0,side*cos(pace))*17*run;
   if(sat>0){
     ex=side*9+30*sat;ey=43-4*sat;
   }else if(g.interaction){
     ex=side*16;ey=42;
   }else if(hanging){
     ex+=-g.omega*375+sin(t*8+side)*10+g.angle*7+side*stride*9;
     ey=hy+35-side*5-abs(ex)*.17+side*stride*7;
     if(g.kick&&side===1){ex=lerp(ex,36,g.kick);ey=lerp(ey,19,g.kick)}
   }else if(edge){
     const bend=1-clamp((g.climb-.65)/.35,0,1);
     ex=side*9+bend*(1+side*4+sin(t*6+side)*4)+liftOver*side*8;
     ey=43-bend*(12+side*6)-liftOver*10;
   }else if(air){
     ex=side*(16+st*6)+clamp(v*.5,-4,4);ey=hy+29+side*sin(t*10)*7+(v<0?-5:4);
   }
   limb([side*5,hy],[ex,ey],20.5,1,10,side===1?'#ce8748':'#a65535','#ffca78');
   c.save();c.translate(ex,ey-1);c.rotate(air?side*.4+.18:0);
   box(-7,-3,21,10,5,side>0?'#763522':'#613425',ink,3);
   line(-4,4,10,4,1.5,'#e59a4d');c.restore()
 }
 function arm(side){
   const ax=sx+side*7,ay=sy+3;
   let tx=sx+side*(16-sin(pace)*19*run)+tilt*23,ty=sy+28+cos(t*3+side)*2;
   if(g.interaction||g.grasp){
     tx=(g.handX-x)*sign+side*4;
     ty=g.handY-y+side*5;
     if(g.grasp){tx=clamp(tx,-21,38);ty=clamp(ty,-60,-12)+sin(t*17)*5*side}
   }else if(hanging){
     const grip=side*(6+stride*6);
     tx=lerp(side*12+11,(g.rx-x)*sign+sin(g.angle)*grip,catchEase);
     ty=lerp(sy-26,g.ry-y+cos(g.angle)*grip,catchEase);
   }else if(edge){
     const plant=clamp((g.climb-.4)/.32,0,1);
     const release=clamp((g.climb-.69)/.23,0,1);
     tx=lerp((g.edge.x-x)*sign+side*5+plant*16,tx,release);
     ty=lerp(g.edge.y-y-3+side*2,ty,release);
   }else if(g.hop){
     tx=20+side*6;ty=sy-17;
   }else if(pull||pushing){
     tx=abs(g.bx-x)-49;ty=-13+side*10;
   }else if(air){
     tx=handUp?side*10+18:side*33;ty=sy+(handUp?-29:-7+v*.5+side*cos(t*11)*11);
   }else{
     const flail=clamp(abs(g.land)*.22+abs(g.swayVel)*4,0,1);
     tx=lerp(tx,sx+side*37,flail);ty-=flail*(33+12*side)
   }
   limb([ax,ay],[tx,ty],16.5,-side,9,side<0?'#aa592d':'#db8b49','#ffcb76');
   dot(tx,ty,6.7,'#e99c59',ink,2.6);dot(tx-2,ty-2,2.1,'#ffda90')
 }
 leg(-1);leg(1);arm(-1);
 c.save();c.translate(0,hy);c.rotate(tilt);
 box(-13,-27,26,31,9,gradient(-12,0,12,0,'#c27a43','#ffdd89','#d99147'),ink,3);
 box(-12,-26,24,21,5,'#fff4cd',ink,2);
 for(let j=0;j<3;j++)box(-12,-24+j*7,24,3,1,'#17475b');
 shape('M-6 0L-26 9L-24 2L-34 1L-12 -5Z','#dd3b26',ink,2);
 box(-14,-5,28,9,3,'#773626',ink,2);
 box(3,-5,8,8,1,'#ffdb5c',ink,1.8);

 c.restore();
 arm(1);
 c.save();c.translate(sx,sy-1);c.rotate(tilt*.8+sin(t*2.8)*.035+v*.012);
 const lift=sin(t*6)*3+run*5;
 shape('M-10 -18 Q-25 '+(-21-lift)+' -37 '+(-16-lift)+' L-34 '+(-10-lift)+' Q-26 -16 -11 -12Z','#ef332c',ink,2.5);
 shape('M-11 -19 Q-25 -17 -26 -3 L-19 -7 L-14 -14Z','#bf261e',ink,2.2);
 ellipse(0,-12,19.5,19,gradient(-17,-24,17,-4,'#ca7537','#ffe099','#e6a255'),ink,3);
 shape('M-20 -14 Q-25 -34 -8 -36 Q10 -42 19 -21 L19 -16 Q-1 -21 -20 -14Z','#ea3829',ink,3);
 shape('M-18 -22 Q-2 -29 16 -23',null,'#ff8452',3);
 dot(-19,-16,5,'#c52a22',ink,2);
 if((g.f%194)>5&&g.land<6){
   ellipse(6,-9,2.7,4.6,ink);ellipse(15,-10,2.3,4,ink);
   dot(6.5,-11,1,'#fff');dot(15.5,-11,1,'#fff')
 }else{line(4,-8,8,-8,2.2,ink);line(13,-9,16,-9,2.2,ink)}
 if(air||sat||g.interaction)ellipse(11,-1.6,2.7,3.1,ink);else shape('M6 -1 Q10 3 14 -1',null,ink,1.9);
 ellipse(-4,-4,4,2,'#eb8852');dot(-15,-2,4,'#fcbe39',ink,1.4);dot(-15,-2,1.9,'#a05824');c.restore();
 c.restore()
}
function lerp(a,b,r){return a+(b-a)*r}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function cue(x,y,t,near){
 c.save();c.translate(x,y+(reduced?0:sin(t*4)*4));
 shape('M-12 -6 L0 3 L12 -6 L12 1 L0 11 L-12 1Z',near?'#fffbd4':'#ffdb48','#653b18',2.6);
 c.restore()
}
function finishEffects(view,g,t,delta){
   if(g.wait){
     const q=(32-g.wait)/32;
     c.globalAlpha=1-q;ellipse(g.x,g.sea,18+q*95,6+q*14,null,'#c9fcff',4);c.globalAlpha=1
   }
   for(const p of view.particles){
     const f=delta*60;p.life-=f/p.duration;p.x+=p.vx*f;p.y+=p.vy*f;p.vy+=.26*f;
     c.globalAlpha=clamp(p.life*1.6,0,1);
     if(p.ball)dot(p.x,p.y,p.size,p.color);else star(p.x,p.y,p.size,p.color,t*2)
   }
   c.globalAlpha=1;view.particles=view.particles.filter(p=>p.life>0);
}
// Por um fio • luz de fim de tarde, rochedos, vento e instrumentos de bordo.
function glow(x,y,r,inner,outer){
 const halo=c.createRadialGradient(x,y,0,x,y,r);
 halo.addColorStop(0,inner);halo.addColorStop(1,outer);dot(x,y,r,halo)
}
function dusk(view){
 const {width:w,height:h}=view.scenery;
 const bg=document.createElement('canvas');bg.width=w;bg.height=h;
 c=bg.getContext('2d',{alpha:false,willReadFrequently:true});c.save();c.translate(w,0);c.scale(-1,1);
 c.drawImage(view.scenery,0,0);c.restore();
 const horizon=(393-view.top)*view.scale;
 c.save();c.globalCompositeOperation='multiply';
 c.fillStyle=gradient(0,0,0,horizon*1.68,'#936bbb','#f695ab','#ffe5a7','#ffbdba','#976bba');
 c.fillRect(0,0,w,h);
 c.globalCompositeOperation='screen';
 c.fillStyle=gradient(0,0,0,horizon*1.15,'#3a175244','#ed46616b','#ff86357c','#ffae3f00');
 c.fillRect(0,0,w,h);c.restore();
 const sun=w*.464,rad=56*view.scale;
 c.save();c.beginPath();c.rect(0,0,w,horizon);c.clip();
 glow(sun,horizon-rad,rad*5,'#ffe973e8','#ff9d5100');
 glow(sun,horizon-rad,rad*1.7,'#fff7c5','#ffc64d00');
 dot(sun,horizon-rad*.85,rad,'#fffbd3');c.restore();
 c.fillStyle=gradient(0,horizon-4,0,horizon+150*view.scale,'#ffac5f88','#ff768100');
 c.fillRect(0,horizon-4,w,h-horizon+4);
 c.fillStyle=gradient(0,horizon+20,0,h,'#50245900','#111642a8');c.fillRect(0,horizon,w,h);
 return bg
}
function plume(x,y,len,t,flip=1){
 c.save();c.translate(x,y);c.scale(flip*len,len);c.rotate(.035*sin(t*2+x));
 const trunk="M-13 3Q25 -123 -25 -204L-16 -210Q39 -120 13 4Z";
 shape(trunk,gradient(-14,0,16,0,'#fdac53','#a45532','#5b3140'),ink,4);
 for(let i=0;i<12;i++){
   const u=i/12;
   const px=(1-u)*u*40-20*u*u;
   line(px-8+u*6,-201*u,px+9-u*6,-201*u-4,3,'#653031')
 }
 c.translate(-21,-202);
 for(let i=0;i<8;i++){
   c.save();c.rotate(-2.2+i*.53+.055*sin(t*2+i*.4));c.scale(.97+.13*cos(i),1);
   const s='M0 0Q32 -110 147 -49L116 -46L104 -38L106 -51L87 -38L85 -47L65 -34L54 -34L52 -27L40 -26L38 -20Z';
   shape(s,gradient(4,-72,30,-19,i%3?'#aae030':'#52b942','#188461','#105058'),'#123d3c',3.3);
   shape('M2 -3Q48 -86 140 -50Q42 -72 2 -3Z','#cbea56');c.restore()
 }
 for(const k of [-1,0,1])dot(k*12,k===0?9:-4,10,'#ac6032',ink,2.3);
 c.restore()
}
function bluff(a,id,sea,t){
 const left=id===0?-270:a.l,w=a.r-left,y=a.y;
 const h=sea-y+140;
 c.save();c.translate(left,y);
 const edge='M0 0H'+w+'l4 31 -15 29 6 28 -18 38 7 51 -24 83 1 '+(h-260)+'H44L25 171L30 136L13 92L19 64L-3 23Z';
 shape(edge,gradient(0,0,0,h,'#873e37','#552745','#29223e','#123b51'),ink,5);
 c.save();c.clip(new Path2D(edge));
 const n=Math.ceil(w/74);
 for(let i=0;i<n;i++){
   c.save();c.translate(i*w/n,0);c.scale((w/n)/75,1);
   const z=sin(i*13+id*2);
   shape('M-13 0L67 0 L69 53L48 '+(90+35*z)+'L56 126L21 '+(234+23*z)+'L-10 123L5 77Z',gradient(0,0,35,215,'#d77143',i%2?'#97484a':'#a3433e','#453050'),'#381e34',3.1);
   shape('M-4 12H61L55 26L36 43L25 70L12 74L10 93L2 55Z',i%2?'#e58643':'#f5984a');
   shape('M-1 11H59L49 21L23 33L8 57Z','#ffca69');
   shape('M50 41L67 26L69 53L49 '+(89+33*z)+'L55 124L26 185L42 123L32 108Z','#592e42');
   shape('M-4 119L19 91L36 112L33 128L10 169Z',i%2?'#75374a':'#91454b','#502237',2.8);
   for(let j=0;j<6;j++)line(9+j*5,38+14*sin(i+j),6+j*5,47+18*sin(i+j),1.4,'#67352c66');
   c.restore()
 }
 c.restore();
 // Laje, bromélias e flores silvestres.
 shape('M-2 0H'+(w+2)+'L'+(w+4)+' 15Q'+(w-18)+' 28 '+(w-40)+' 16L22 20L8 25L-5 11Z','#c46e37','#653a29',3);
 for(let i=0;i<Math.floor(w/10);i++){
   const x=i*10;
   shape('M'+x+' 4l4 10 5 -3 5 '+(5+sin(i*4)*4)+' 3 -13Z',i%2?'#5f9526':'#459543','#245232',1.5);
 }
 box(-3,-3,w+6,10,4,'#8ec837');line(0,-2,w,-2,4,'#f6f972');
 for(let j=0;j<w/6;j++){
   const x=(j*61.11)%w;line(x,0,x+sin(j*5)*5,-2-abs(sin(j*2))*6,2.5,j%2?'#deed3f':'#8fb533')
 }
 for(let i=0;i<5;i++){
   const x=w*(.06+.196*i+.04*sin(i+id));
   for(let j=0;j<4+cos(i*5+id)*4;j++){
     const dx=(j%2?1:-1)*4;
     ellipse(x+dx,11+j*9,5,8,j%2?'#5ca535':'#198861','#174034',1.7,-dx*.19)
   }
 }
 for(const [x,scale] of [[36,.75],[w*.44,.43],[w-48,.53]]){
   c.save();c.translate(x,1);c.scale(scale,scale);
   for(let j=0;j<7;j++){
     c.save();c.rotate(j*.45-1.37+sin(t*1.6+j)*.04);
     const s=22+(j*11)%28;
     shape('M0 0Q-11 -16 0 '+(-s)+'Q12 -16 0 0',j%2?'#459e3e':'#a4d92b','#2b5831',2.6);c.restore()
   }
   for(let j=0;j<5;j++)dot(16+cos(j*1.26)*5,-12+sin(j*1.26)*5,4.4,'#ff6640','#8b302b',1);
   dot(16,-12,3.5,'#ffe264');c.restore()
 }
 c.restore()
}
function breezeMark(x,y,k,col){
 c.save();c.translate(x,y);c.scale(k,k);
 shape('M-15 -5H5C17 -5 13 -18 6 -13M-20 1H13C25 1 22 -11 16 -8M-12 7H5C14 7 10 16 5 14',null,col,3.2);
 c.restore()
}
function pennant(x,y,power,ready,t,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);
 line(0,1,0,-116,9,ink);line(0,-1,0,-116,5,'#b36731');
 for(let i=0;i<4;i++)line(-6,-5-4*i,6,-6-4*i,3.5,'#ffd66a');
 dot(0,-118,7,'#ffcc4e',ink,3);
 c.translate(4,-106);
 const strength=ready?1:clamp(power,0,1),length=55+strength*42,dip=(1-strength)*40;
 const tip=dip+sin(t*8)*5,mid=length*.56;
 const flag='M0 0 Q'+mid+' -4 '+length+' '+tip+'L'+(length-19)+' '+(tip+17)+' L'+(length-5)+' '+(tip+37)+' Q'+mid+' '+(dip+29)+' 0 39Z';
 shape(flag,gradient(0,0,0,48,ready?'#fff97b':'#ff7250',ready?'#ffac23':'#ef3527',ready?'#de4c19':'#a92343'),ink,3);
 breezeMark(21+strength*6,20+dip*.215,.72+.21*strength,ready?'#7a331d':'#fffad9');
 if(ready){for(let j=0;j<3;j++)star(length+j*13,17+sin(t*6+j*23)*17,5+sin(t*4+j*7)*2,'#fffec3')}
 c.restore()
}
function bellArt(g,top,t){
 const {x,y}=Ventos.constants.chime;
 const ring=g.bell,hit=g.kick||0;
 const fade=g.hitFrame!==undefined?clamp(1-(g.f-g.hitFrame)/70,0,1):0;
 c.save();c.translate(x,y);
 line(0,top-y-75,0,-45,8,ink);line(0,top-y-75,0,-45,4,'#c47827');
 c.translate(0,-51);c.rotate((ring ? .06 : .045)*sin(t*2.7)+sin((g.f-g.hitFrame)*.31||0)*.47*fade-.24*hit);c.translate(0,51);
 glow(0,0,96,ring?'#54ffe8df':'#ffe973dc','#fffaa600');
 dot(0,-45,10,'#f6bc41',ink,3);dot(0,-45,4,'#51312a');
 dot(0,34,10,'#ef8c27',ink,3);
 const base='M-37 17Q-27 11 -26 -14Q-24 -39 0 -39Q25 -38 26 -13Q27 8 37 17L37 26H-37Z';
 shape(base,gradient(-35,0,31,4,'#854025','#f7ae37','#fff49f','#ffce44','#ad5a25'),ink,4.3);
 shape('M-20 -12Q-17 -32 0 -32',null,'#fff8af',4);
 box(-39,16,78,12,4,gradient(0,16,0,28,'#fff39e','#ffb514','#d67120'),ink,3.5);
 dot(0,-4,19,ring?'#066872':'#753c28',ink,2.9);
 breezeMark(0,-4,.77,ring?'#76fff0':'#ffed97');
 if(ring||hit)for(const d of [-1,1]){
    c.save();c.scale(d,1);
    for(let j=0;j<2;j++)shape('M'+(40+10*j)+' -22q10 14 0 27',null,ring?'#eaffd2':'#ffdb57',3.7);c.restore()
 }
 for(let j=0;j<7;j++)star(cos(j*7+t*.36)*(49+fade*18),sin(j*7+t*.36)*(43+fade*18),4+sin(t*4+j)*3,'#fffdba');
 c.restore()
}
function flyingPage(x,y,t){
 c.save();c.translate(x,y+sin(t*2.8)*3);c.rotate(sin(t*2)*.12-.13);
 glow(0,0,122,'#fffcc0ef','#ffb91e00');
 for(let j=0;j<12;j++){
   c.rotate(PI/6);
   shape('M-3 15L-10 '+(64+sin(j*3+t*3)*15)+'L6 13Z','#ffed862e')
 }
 const piece='M-33 -26L-12 -22L12 -28L33 -22L32 -11L27 -7L33 -5L33 25L9 21L-14 28L-33 23L-33 1L-28 -3L-34 -7Z';
 shape(piece,gradient(0,-26,0,26,'#fffdd7','#ffeb98','#f4b849'),ink,4);
 shape('M-12 -21V26L9 21L12 -27Z','#d08a3d70');shape('M-11 -21L-12 26M12 -26L10 20',null,'#a75d3b',1.4);
 c.setLineDash([4,5]);shape('M-27 15Q-11 -18 -8 6T15 -8',null,'#994123',2.8);c.setLineDash([]);
 line(9,-13,22,-3,5,'#d5391e');line(10,-2,21,-14,5,'#d5391e');
 for(let i=0;i<9;i++)star(54*cos(i*7+t*.5),46*sin(i*7+t*.5),5+sin(t*4+i)*3,'#fff8c7');
 c.restore()
}

function gustTrails(x,y,scale,t,strength){
 if(strength<=0)return;
 c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha=strength*.91;
 for(let i=0;i<13;i++){
    const v=((t*1.3+i*.471)%1),u=320*v;
    const dy=sin(i*27)*61+sin(i+t*6)*6;
    c.save();c.translate(u-40,dy-v*27);
    c.globalAlpha=clamp(sin(PI*v)*strength,0,1);
    if(i%4)shape('M-32 3Q-8 6 26 -3',null,i%2?'#d5fffe':'#fff8bc',2.7);
    else{shape('M-60 8Q-8 12 12 -7C38 -31 2 -39 7 -19',null,'#fffdeb',3.6);star(26,-19,7,'#fffad0')}
    c.restore()
 }
 c.restore()
}
// O selo fica sob a corda, no vão livre entre o arco do pirata e o mar.
// A forma da seta é a mesma da tecla de soltar no controle de toque.
function sinalDoVento(view,g,t){
 const fase=g instanceof Salto?g.cue:sinalSino(g);
 if(!fase)return;
 const pronto=fase==='soltar', direita=fase==='direita';
 const raio=clamp(44,19*view.vw/view.w,40*view.vw/view.w);
 const escala=raio/42;
 const x=clamp(g.ropes[0].x+28,view.cam+raio*2,view.cam+view.vw-raio*2);
 const y=510;
 const luz=pronto?'#fff4a6':'#85ffeb';
 c.save();c.translate(x,y);c.scale(escala,escala);
 if(pronto)glow(0,0,94,'#ffda4bcc','#ffbc1b00');
 for(const d of [-1,1]){
   c.save();c.scale(d,1);
   shape('M34 -9Q57 -6 80 -14Q71 -3 56 0Q60 2 69 1Q56 14 34 12Z',pronto?'#ffd255':'#16808a',navy,3);
   shape('M40 -7Q61 -5 72 -10',null,luz,2.5);
   if(pronto){
     star(62,-22,8,'#fff7b3',t*.4);
     star(83,4,5,'#ffffe2');
   }
   c.restore()
 }
 dot(0,3,43,'#142b3a',ink,3);
 dot(0,0,42,gradient(0,-41,0,41,'#ffefad','#ffb02a','#b56025'),ink,3);
 dot(0,0,36,pronto?'#fff4b5':'#0a3548',navy,3);
 dot(0,0,31,pronto?gradient(0,-30,0,32,'#fff7a3','#ffd548','#ffad22'):'#0b4e61',pronto?'#d47b1b':'#197380',2);
 if(fase==='preparar'&&!reduced){
   // O arco antecipa o sinal. A seta depende sempre da previsão de pouso.
   const frac=clamp((g.angle+1.25)/1.70,0,.98);
   c.beginPath();c.arc(0,0,33,-PI/2,tau*frac-PI/2);
   c.lineWidth=4;c.strokeStyle='#86ffeb';c.stroke()
 }
 if(pronto||direita){
   if(direita)c.rotate(-PI/2);
   shape('M-8 -20Q-8 -23 -5 -23H5Q8 -23 8 -20V1H18Q23 1 20 5L3 22Q0 25 -3 22L-20 5Q-23 1 -18 1H-8Z',pronto?navy:'#fffce3',pronto?'#fffaca':'#0b3243',2)
 }else breezeMark(0,0,1.05,'#bcfff3');
 c.restore()
}
function windFrame(view,g,delta,snap){
 if(!view.dusk){view.dusk=dusk(view);c=view.ctx}
 const W=Ventos.constants;
 const vw=view.vw,vh=view.vh,top=view.top;
 if(!vw||!vh)return;
 const lead=vw<850?.275:.37;
 let aim=g.x-vw*lead;
 if(g.hold==='rope'){
   const pivot=g.ropes[g.ropeIndex].x;
   // O enquadramento acompanha só uma fração do arco, sem chicotear a câmera.
   const weight=vw<850?.54:.18;
   aim=pivot+(g.x-pivot)*weight-vw*(vw<850?.38:.34);
   aim=clamp(aim,g.x-vw*.70,g.x-vw*.14);
 }
 const goal=vw>=W.end?(W.end-vw)/2:clamp(aim,0,W.end-vw);
 view.cam=!Number.isFinite(view.cam)||snap?goal:lerp(view.cam,goal,1-Math.exp(-delta*9.8));
 const l=view.cam,right=l+vw,bottom=top+vh;
 if(!reduced)view.time+=Math.min(delta,.05);
 const t=view.time;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,view.canvas.width,view.canvas.height);c.drawImage(view.dusk,0,0);
 c.setTransform(view.scale,0,0,view.scale,-view.scale*l,-view.scale*top);
 c.lineCap='round';c.lineJoin='round';
 const sun=l+vw*.464;
 for(let i=0;i<74;i++){
   const v=(i*47%169),x=sun+sin(i*5+t*.91)*(72+.43*v);
   const y=396+v+sin(t*2+i*5)*2;
   line(x,y,x+(11+i%7*4),y,2+(i%2),'#ffeb9266');
   if(i%7===0)star(x,y,4+sin(t*4+i)*2,'#fff4b3')
 }
 // Escuna e aves distantes se deslocam mais devagar do que as plataformas.
 const ship=l*.81+666+sin(t*.25)*30;
 c.save();c.globalAlpha=.74;boat(ship,402+sin(t*2)*3,.61,t);c.restore();
 for(let j=0;j<4;j++)line(ship-32+j*9,409+j*4,ship+42-j*7,409+j*4,2,'#fff1be99');
 for(let i=0;i<6;i++){
   const x=l+((vw*1.8-i*72+t*12)%(vw*1.5))-.23*vw;
   const y=45+cos(i*2)*34+sin(t+i)*8;
   c.save();c.translate(x,y);c.scale(.58+i*.056,.58+i*.056);
   const z=Math.round(-6-7*sin(i*7+t*4.9));
   shape('M-16 '+z+'Q-6 -5 0 2Q5 -5 14 '+z,null,'#fff7cd',3.2);c.restore()
 }
 for(const [i,a] of g.islands.entries()){
   if(a.r<l-120||a.l>right+80)continue;
   if(i>2){if(a.name==='quay')bluff(a,i,g.sea,t);else mechanicalDeck(a,2);continue}
   if(i===0){plume(40,a.y,1.27,t);plume(-45,a.y,1.05,t,-1)}
   if(i===2)plume(a.l+116,a.y,.86,t,-1);
   bluff(a,i,g.sea,t);
   if(i>0){
     c.save();c.translate(a.l+42,a.y-3);
     line(0,0,0,-52,6,ink);line(1,0,1,-51,2,'#eab164');
     const active=g.safe>=i+1;
     shape('M1 -54L40 -42L1 -30Z',active?'#f83b2a':'#faf2c9',ink,2.4);
     if(active)star(12,-43,5,'#fff99e');c.restore()
   }
 }
 if(l<810){
   pennant(W.flag.x,W.flag.y,g.wind,g.windReady,t,1);
   gustTrails(W.flag.x+66,W.flag.y-98,.96,t,g.windReady?g.wind:0)
 }
 crane(g,t,l,right);machine(g,t,l,right);
 for(let i=0;i<g.ropes.length;i++){
   if(i===2&&!g.solved)continue;
   const r=g.ropes[i];if(r.x>right+335||r.x<l-335)continue;
   const active=i===g.ropeIndex, near=g.canCatch&&g.wantedRope===i;
   drawRope(active?g:r,active||near,t,top,r);
   c.save();c.translate(r.x,r.y);
   dot(0,-9,18,active?'#0f786e':'#154556','#392328',3);dot(0,-9,16,null,'#ffc656',3);
   breezeMark(0,-9,.65,active?'#caffdf':'#ffe085');c.restore();
   if(g.bell){
      pennant(r.x+29,r.y+64,active?g.gust:0,active&&g.gustReady,t,.7);
      if(active&&(g.gustReady||g.gust>0)){
        gustTrails(g.x-125,g.y-23,.93,t,g.gustReady?.47:g.gust)
      }
   }
 }
 if(l<W.chime.x+140&&right>W.chime.x-140)bellArt(g,top,t);
 if(right>W.piece.x-134){
   if(g.mode!=='won')flyingPage(W.piece.x,W.piece.y,t)
   else{
      const k=clamp((view.time-(view.claimAt??view.time))/.37,0,1);
      if(k<1){c.save();c.translate(lerp(W.piece.x,g.x,k),lerp(W.piece.y,g.y-10,k));
        c.scale(1-k,1-k);c.rotate(k*2);flyingPage(0,0,t);c.restore()}
   }
 }
 if(!g.wait){
    if(g.grounded)shadow(g.x,g.y+48,25,5);
    dummy(g,t)
 }
 tide(g,l,vw,bottom,t);
 finishEffects(view,g,t,delta);
 sinalDoVento(view,g,t)
}

// Última travessia. A luz da lua vem de trás das ilhas, a das runas vem do mar.
function moonSky(view){
 const sky=document.createElement('canvas');
 sky.width=view.canvas.width;sky.height=view.canvas.height;
 c=sky.getContext('2d',{alpha:false,willReadFrequently:true});c.drawImage(view.scenery,0,0);
 const w=view.vw,top=view.top,h=view.vh,moonX=w*.63,moonY=top+(393-top)*.40;
 c.setTransform(view.scale,0,0,view.scale,0,-top*view.scale);
 c.globalCompositeOperation='multiply';
 box(0,top,w+2,h+2,0,gradient(0,top,0,620,'#1e1654','#554595','#ad77b6','#6075aa'));
 c.globalCompositeOperation='source-over';
 box(0,top,w+2,h+2,0,gradient(0,top,0,445,'#100e3bbf','#32227455','#ab50b929','#00dfce14'));
 for(let i=0;i<162;i++){
   const x=(i*.618%1)*w,y=top+(113-top)*(sin(i*77)+1)*.5;
   if(i%13===0)star(x,y,4+i%4,'#fffde5');
   else dot(x,y,.7+i%4*.43,i%2?'#bfe4ffb3':'#ffeeffc8');
 }
 const m=min(93,w*.097);
 glow(moonX,moonY,m*3.8,'#baf9fff2','#9be8ff00');
 glow(moonX,moonY,m*1.5,'#fffdfd','#d5f7fe00');
 dot(moonX,moonY,m,gradient(0,moonY-m,0,moonY+m,'#fffce7','#c7faff'),'#ffffff',3);
 for(const [x,y,k] of [[.32,-.51,.21],[-.26,.33,.32],[.46,-.16,.11],[-.66,.08,.13],[-.03,.59,.08]]){
   dot(moonX+x*m,moonY+y*m,k*m,'#a3d6e941')
 }
 c.save();c.translate(moonX,moonY+m*.57);
 shape('M-200 2Q-135 0 -117 -3Q-88 -19 -47 -5Q-14 -12 38 4L-195 7Z','#f9e6ff72');c.restore();
 return sky
}
function rune(x,y,k,col){
 c.save();c.translate(x,y);c.scale(k,k);
 dot(0,0,26,'#143c56','#151d39',4);dot(0,0,23,null,col,3);
 shape('M0 -15L13 4L0 15L-13 4ZM-12 4H12',null,col,3.6);
 star(0,-2,4,'#fffbe4');c.restore()
}
function liftStone(g,t){
 const a=g.stone,m=(a.l+a.r)/2;
 c.save();c.translate(m,a.y);
 glow(0,85,255,'#00ffecbf','#00efea00');
 const edge='M-162 0H162L141 64L132 120L81 204L22 230L0 259L-41 213L-76 207L-121 107L-146 85Z';
 shape(edge,gradient(0,0,0,249,'#5a6095','#393455','#191934','#008885'),ink,5);
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   shape('M50 20L144 15L117 109L73 182L92 83L77 61Z','#263359');
   shape('M72 24L148 18L137 48L104 49L96 74Z','#577192');
   shape('M0 155L50 112L70 71L79 99L45 162L25 211L0 237Z','#32284f');
   shape('M0 136L47 90L68 92L76 61L120 61L130 34',null,'#46e7d5',4);
   shape('M40 45L98 38',null,'#aad5bd',3);c.restore()
 }
 box(-164,0,328,24,9,gradient(0,0,0,23,'#d5fff3','#44e7ca','#145676'),navy,5);
 line(-155,0,155,0,4,'#d2ffdf');rune(0,68,1.78,'#75fff2');
 if(g.safe>=2){
   line(-124,-61,-124,0,5,ink);
   shape('M-125 -62L-77 -50L-123 -34Z','#ff463d',ink,3);star(-109,-49,7,'#fff9b6')
 }
 for(let i=0;i<24;i++){
   const x=-185+i*16+9*cos(i+t),y=201-(i*73+62*t)%245;
   star(x,y,2+(i%5),'#a1ffed')
 }
 c.restore()
}
function moonFrame(view,g,delta,snap){
 if(!view.night){view.night=moonSky(view);c=view.ctx}
 const W=Salto.constants,vw=view.vw,top=view.top;
 const aim=g.hold==='rope'?W.pivot+(g.x-W.pivot)*.49-vw*.34:g.x-vw*(vw<850?.27:.33);
 const goal=vw>=W.end?(W.end-vw)/2:clamp(aim,0,W.end-vw);
 view.cam=!Number.isFinite(view.cam)||snap?goal:lerp(view.cam,goal,1-Math.exp(-delta*10));
 const l=view.cam,bottom=top+view.vh;
 if(!reduced)view.time+=Math.min(delta,.05);
 const t=view.time;
 c.setTransform(1,0,0,1,0,0);c.drawImage(view.night,0,0);
 c.setTransform(view.scale,0,0,view.scale,-view.scale*l,-view.scale*top);
 c.lineCap='round';c.lineJoin='round';
 for(let j=0;j<67;j++){
   const y=j*29%213,x=l+vw*.63+sin(j*7+t*.8)*(48+y*.39);
   line(x,399+y,x+6+j%6*5,399+y,1+j%3,'#baf6ff86');
   if(j%8===0)star(x,399+y,4+cos(j+t*3)*2,'#fffed6')
 }
 const ship=l*.78+1225;boat(ship,405+sin(t*2)*3,.56,t);
 if(l<740){
   plume(12,526,1.16,t);bluff(g.islands[0],0,g.sea,t);
   const mark=W.stop,lit=g.magic?'#fff399':'#82ffeb';
   glow(mark,520,104,g.magic?'#ffd452ad':'#36ffdec4','#45fee500');
   ellipse(mark,524,58,10,'#11374b',lit,4);
   line(mark-49,525,mark+49,525,5,lit);
   rune(mark,570,1.13,lit);
   if(!g.magic){
     for(let i=0;i<12;i++)star(mark+47*sin(i*5+t),514-(i*13+t*34)%84,3+i%3,lit);
     c.save();c.translate(mark,467+sin(t*3)*5);
     shape('M-18 -3L0 14L18 -3',null,ink,11);shape('M-18 -3L0 14L18 -3',null,lit,6);c.restore()
   }
   woodenBox(g.bx,476,g.hold==='box'||g.magic,t);rune(g.bx,476,.97,lit)
 }
 if(g.lift>0)liftStone(g,t);
 const a=g.islands[2];
 ruins(g,t,l,l+vw);machine(g,t,l,l+vw);
 if(l+vw>5860){
   plume(6261,a.y,1.32,t,-1);plume(6360,a.y,.92,t);bluff(a,2,g.sea,t);
   if(g.mode!=='won')flyingPage(W.piece.x,W.piece.y,t)
 }
 const rope=g.ropes[0],active=g.hold==='rope';
 drawRope(active?g:rope,active||g.canCatch,t,top,rope);
 rune(rope.x,rope.y-10,.73,active?'#ffe782':'#79ffee');
 if(!g.wait){if(g.grounded)shadow(g.x,g.y+48,26,5);dummy(g,t)}
 tide(g,l,vw,bottom,t);
 finishEffects(view,g,t,delta);sinalDoVento(view,g,t)
}

// A descoberta acontece na ilha, em um plano próximo com a câmera fixa.
function gold(x,y,k,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 ellipse(0,1,7,4,'#d67918','#653015',1.5);
 ellipse(0,-1,7,3.5,'#ffdc37','#9d4d16',1);
 line(-4,-2,2,-3,1.6,'#fffcc3');c.restore()
}
function lid(amount){
 c.save();c.translate(0,50);c.scale(1,1+.50*amount);
 shape('M-78 0V-14Q-76 -42 -48 -44H48Q76 -42 78 -14V0Z',gradient(0,-48,0,0,'#f59c3a','#af4e22','#672734'),ink,5);
 for(const x of [-58,58])box(x-6,-43,12,44,2,'#ffc443','#542327',3);
 if(amount>0){
   c.save();c.globalAlpha=amount;
   shape('M-72 -2V-13Q-68 -37 -47 -37H47Q69 -36 72 -13V-2Z','#502135','#e6962e',3);
   shape('M-58 -6V-13Q-57 -29 -42 -29H43Q57 -29 58 -12V-6Z','#36172b');
   c.restore()
 }
 box(-81,-7,162,12,3,'#f5b72c',ink,3);
 c.restore()
}
function chestFront(){
 box(-78,48,156,76,8,gradient(0,47,0,124,'#ae4323','#bd5c25','#743126'),ink,5);
 for(let i=1;i<=2;i++)line(-73,48+i*23,72,48+i*23,3,'#742724');
 for(let i of [-1,1]){
    const x=60*i;
    box(x-7,50,14,71,2,'#f6ac29',ink,3);
    for(let j=0;j<3;j++)dot(x,62+21*j,2,'#8e4724')
 }
 box(-82,46,164,12,3,'#ffd44e',ink,3);
 box(-81,114,162,11,3,'#e99a27',ink,3);
 box(-16,50,32,33,7,'#ffce32',ink,3);
 dot(0,61,5,ink);line(0,64,0,74,5,ink);
 line(-47,51,-24,51,3,'#fff8a4');star(60,51,7,'#fffdcd')
}
function seaNeedle(t){
 const ease=easeOut((t-4.15)/.75);
 if(!ease)return;
 c.save();c.translate(-124,4+sin(3*t)*3+65*(1-ease));c.scale(ease,ease);
 glow(0,0,114,'#fef087cc','#ffc12000');
 dot(0,-56,12,null,ink,9);dot(0,-56,12,null,'#fbac2b',4);
 dot(0,0,55,'#dd7921',ink,4);dot(0,-3,52,'#ffcf43','#743329',3);
 dot(0,-3,44,gradient(0,-43,0,41,'#123356','#195661','#0f7882'),ink,3);
 c.translate(0,-3);
 for(let i=0;i<32;i++){line(0,-40,0,i%4?-37:-32,i%4?1:2,'#fff1ac');c.rotate(tau/32)}
 for(let i=0;i<4;i++){shape('M0 -34L10 0L0 0Z','#9bead650');c.rotate(PI/2)}
 c.save();
 const p=clamp((t-4.43)/1.72,0,1);
 c.rotate(-PI/2+tau*2*(1-p)**2+sin(p*27)*.27*(1-p));
 shape('M0 -39L10 0H-10Z','#ff4836',ink,2);shape('M0 -36L0 0H-8Z','#ff9d58');
 shape('M0 38L10 0H-10Z','#fffbde',ink,2);
 dot(0,0,6,'#fdbc2c',ink,2);dot(-1,-2,2,'#ffffb1');
 c.restore();star(34,-39,9,'#fff7c2');
 if(p>.90)star(-38,0,7+3*cos(t*4),'#ffffb8');
 c.restore()
}
function discovery(view,canvas,t){
 const w=view.canvas.width,h=view.canvas.height;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 if(!view.night)view.night=moonSky(view);
 c=canvas.getContext('2d',{alpha:false});c.setTransform(1,0,0,1,0,0);
 c.drawImage(view.night,0,0);
 const k=min(w/414,h/510),vw=w/k,vh=h/k;
 c.setTransform(k,0,0,k,w*.5,h*.54);c.lineJoin='round';c.lineCap='round';
 const left=-vw/2,right=vw/2;
 // Praia em primeiro plano, mar à esquerda e folhagem em contraluz.
 box(left,-12,vw,vh*.56,0,gradient(0,-12,0,vh*.46,'#145787','#167787','#053355'));
 for(let i=0;i<72;i++){
   const x=left+(i*72+sin(i*24+t)*8)%vw,y=-10+(i*23)%157;
   line(x,y,x+4+i%7*4,y,1+i%2,i%3?'#8efceb66':'#367aba')
 }
 boat(-vw*.32,-12+sin(3*t)*1.4,.38,t);
 plume(min(right-16,262),125,.89,t,-1);
 shape('M'+left+' 172 Q-202 169 -142 120 Q-70 92 46 110 Q124 116 '+right+' 67 v'+vh+'H'+left+'Z',gradient(0,84,0,208,'#ad5c55','#ffbc58','#b96040','#40203c'),'#ffe494',4);
 for(let i=0;i<87;i++)ellipse(left+(i*173)%vw,179+(i*43)%125,1+i%6,1,i%2?'#ffeab077':'#53253644');
 const pop=easeOut((t-1.32)/.68),open=easeOut((t-1.99)/.21),air=clamp((t-1.97)/1.38,0,1);
 const up=4*air*(1-air),settle=max(0,t-3.35),bounce=sin(settle*14)*Math.exp(-5*settle);
 const x=19+8*air-9*sin(air*tau),y=78-116*pop-146*up+55*air*air-27*bounce;
 c.save();c.translate(20,0);
 const cross=clamp((t-.26)/.64,0,1);
 if(cross>0){
   glow(0,123,124,'#fff698ef','#ffc20000');
   for(const i of [-1,1]){
     const r=clamp(cross*2-(i===1?1:0),0,1);
     if(r>0){line(-56,122-i*15,-56+112*r,122+i*15*(2*r-1),12,'#8c3721');
       line(-56,122-i*15,-56+112*r,122+i*15*(2*r-1),7,'#ffeb4e');}
   }
 }
 shadow(0,128,93,15);
 if(pop>0){
    c.save();c.translate(0,126*(1-pop));c.scale(1,pop);
    lid(open);
    if(open>0){
       glow(0,19,170,'#ffdf41dd','#ffb34700');
       for(let i=0;i<43;i++)gold((i*47)%135-67,29+(i*73)%27-9*cos(i*28),.96,i*.16);
    }
    if(!open)chestFront();c.restore()
 }
 c.restore();
 c.save();c.translate(x,y);c.rotate(-sin(air*PI)*.68+.17*bounce);
 dummy({x:0,y:0,grounded:!up,canCatch:up>.5,dir:t<1.08?1:-1,f:Math.floor(t*60)+8,feet:0,stepLen:0,
        sway:.04*cos(t*3)+.23*bounce,land:3*bounce,swayVel:bounce*.4,p:{velocity:{y:up?(air-.5)*30:0}}},t);
 c.restore();
 if(open){
   // As botas ficam por trás da borda do baú quando o pirata cai no ouro.
   c.save();c.translate(20,0);chestFront();c.restore();
   for(let j=0;j<61;j++)gold(20+(j*31)%147-73,36+(j*27)%19+6*cos(j),.87+.28*sin(j*13),sin(j)*.6);
   for(let i=0;i<31;i++){
     const f=(t-(i%2?1.97:3.34)-.014*(i%7))/(1.05+(i%5)*.08);
     if(f<0)continue;
     const v=min(f,1),h=i%2?174:100;
     const cx=22+(i%2?1:-1)*(i%4<2?1:-1)*(18+v*(i*39%144));
     const cy=30-(h+i%6*9)*4*v*(1-v)+v*(93+i%6*5);
     gold(cx,cy,1, v*(i%4+1)*PI);
     if(i%4===1)star(cx+3,cy-4,5+3*sin(t*6+i),'#fff9b4')
   }
 }
 seaNeedle(t);
 if(t>5.65){
   c.save();c.globalAlpha=clamp((t-5.65)*3,0,1);
   const font=min(28,vw/17);
   c.font='400 '+font+'px Lilita, sans-serif';c.textAlign='center';
   c.fillStyle='#fff5c7';c.strokeStyle='#0e2343';c.lineWidth=5;
   const line='A bússola aponta para o mar…';
   c.strokeText(line,0,-132);c.fillText(line,0,-132);c.restore()
 }
 const fade=1-clamp(t/.28,0,1)+clamp((t-7.93)/.32,0,1);
 if(fade>0){c.globalAlpha=fade;box(left-1,-vh*.54-1,vw+2,vh+2,0,'#07162f');c.globalAlpha=1}
}
// A capa reaproveita a ilustração do jogo, sem criar um corpo de física.
function landingPier(x,y,scale,t){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const outline='#341e28';

 for(const i of [-115,-24,101]){box(i-10,4,22,350,6,'#6c3427',outline,4);box(i-5,7,5,147,2,'#a36035')}
 shape('M-460 47L131 -1L131 21L-460 100Z',gradient(0,-1,10,99,'#eaa94c','#904325','#713523'),outline,4);
 for(let i=0;i<11;i++){let l=130-42*i,t=-i*1.42;
 shape('M'+l+' '+(1-t*1.6)+'l-51 -30 l-45 3 l51 32Z',i%2?'#efaa50':'#ffd077',outline,3);
 shape('M'+l+' '+(1-t*1.6)+'l-45 5v19l45 -6Z',i%2?'#ac542a':'#954325',outline,2.8);
 line(l-72,11-t*1.6-29,l-47,9-t*1.6-28,1.7,'#ae6038');dot(l-12,9-t*1.6,2.5,'#492228');}
 box(-142,-71,34,390,7,gradient(-142,0,-108,0,'#713620','#d68139','#74382d'),outline,4);ellipse(-125,-70,16,6,'#ffe194',outline,3);
 shape('M-124 -51 Q-200 21 -319 -43',null,outline,10);shape('M-124 -51 Q-200 21 -319 -43',null,'#ffd679',5);
 for(let j=0;j<3;j++)box(-146,-57+j*8,42,9,4,'#ffcd71',outline,2);
 c.save();c.translate(6,-12);c.scale(2.21,2.21);
 ellipse(0,0,33,5,'#541e1e66');
 dummy({x:0,y:-48,p:{velocity:{y:0}},dir:1,feet:0,stepLen:0,sway:.085+.012*sin(t*1.9),grounded:true,land:0,swayVel:0,f:75+56*t},.72+t*.68);
 c.restore();c.restore()
}
function islandScene(canvas,logo,sky){
 const ctx=canvas.getContext('2d',{alpha:false}),badge=logo.getContext('2d');
 const sea=document.createElement('canvas');
 let w,h,dpr,portrait,horizon,ship,pier,glints,bw,left;
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;
   if(!w||!h)return;
   portrait=w<=h;
   dpr=min(devicePixelRatio||1,2.5,2560/max(w,h));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   logo.width=min(2200,Math.round(logo.clientWidth*dpr));logo.height=Math.round(logo.width*31/90);
   horizon=Math.round(h*(portrait?.536:.611));
   // Reenquadrar junto à linha d'água conserva os Dois Irmãos em telas verticais.
   bw=portrait?max(w*1.49,h*1.30):max(w,h*1.47);
   left=portrait?w*.29-bw*.248:(w-bw)*.38;
   const srcH=Math.round(sky.height*.612);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.drawImage(sky,0,0,sky.width,srcH,left,0,bw,horizon+1);
   sea.width=canvas.width+Math.ceil(18*dpr);sea.height=Math.ceil((h-horizon)*dpr);
   const water=sea.getContext('2d',{alpha:false});
   water.setTransform(dpr,0,0,dpr,0,0);
   water.drawImage(sky,0,srcH,sky.width,sky.height-srcH,left,0,bw+20,h-horizon+1);
   const shade=water.createLinearGradient(0,max(0,h*.62-horizon),0,h-horizon);
   shade.addColorStop(0,'#07375700');shade.addColorStop(1,'#03243eca');
   water.fillStyle=shade;water.fillRect(0,0,w+20,h-horizon+1);
   const k=min(w/1440,h/810);
   ship=portrait?[w*.815,horizon+4,min(.00147*w,.00103*h)]:[w*.771,horizon+3,1.025*k];
   pier=portrait?[w*.19,h*.774,min(w/660,h/1290)]:[w*.156,h*.804,1.18*k];
   glints=portrait?[[.507,.606,6],[.884,.689,7],[.135,.592,5]]:[[.638,.669,9],[.847,.795,6],[.349,.667,7],[.796,.654,6]];
 }
 function paint(t){
   if(!w||!h)return;
   c=ctx;c.lineJoin='round';c.lineCap='round';
   // Repintar só o mar e a faixa onde o navio e o pirata se movem.
   const [sx,sy,k]=ship;
   const top=max(0,Math.floor(min(sy-172*k-5,pier[1]-271*pier[2]-4)));
   c.save();c.beginPath();c.rect(0,top,w,horizon-top+1);c.clip();
   c.drawImage(sky,0,0,sky.width,Math.round(sky.height*.612),left,0,bw,horizon+1);c.restore();
   c.save();c.resetTransform();
   const y0=Math.round(horizon*dpr),height=canvas.height-y0;
   for(let j=0;j<108;j++){
     const y=Math.round(j*height/108),dy=Math.round((j+1)*height/108)-y;
     const off=9+(1+j*.046)*sin(j*.16+t*1.25)+1.35*sin(j*.24-t*.87);
     c.drawImage(sea,Math.floor(off*dpr),y,canvas.width,dy,0,y+y0,canvas.width,dy);
   }
   c.restore();
   const bob=sy+k*3.6*sin(t*1.58),x=sx+k*4.2*sin(t*.69);
   ellipse(x,bob+6*k,103*k,8*k,'#04516a70');boat(x,bob,k,t+.55);
   for(let j=0;j<6;j++){
     const a=x+sin(7*j+t*.8)*k*48,b=bob+k*(10+6*j);
     line(a-23*k,b,a+8*k,b-k,2.3*k,'#fff6cba8');
   }
   glints.forEach(([u,v,r],i)=>star(u*w+3*sin(t+i),v*h+sin(t*1.5+i)*2,
     r*min(1.5,portrait?w/430:h/810)*(.79+.29*cos(i*3.9+t*2.8)),'#fff7b2'));
   landingPier(...pier,t);
   c=badge;c.setTransform(logo.width/900,0,0,logo.height/310,0,0);
   drawTitle(.095*sin(t*1.42)+.026*sin(t*3.5))
 }
 return {resize,paint};
}
class Renderer{
 constructor(canvas,sky,land){
   this.canvas=canvas;this.sky=sky;this.land=land;
   document.querySelector('#titleArt').addEventListener('contextrestored',title);
   this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   this.cam=0;this.particles=[];this.time=0;
   title();this.resize()
 }
 finale(canvas,time){discovery(this,canvas,time)}
 resize(){
   const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
   this.w=w;this.h=h;
   const dpr=Math.min(window.devicePixelRatio||1,2,2450/w);
   this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
   const ratio=w/h;
   this.vw=clamp(1010*ratio,Math.min(704,ratio*1640),max(1510,ratio*930));
   this.vh=this.vw/ratio;
   this.top=clamp(441-this.vh*.544,-437,-78);
   this.scale=this.canvas.width/this.vw;
   this.cam=NaN;
   this.scenery=document.createElement('canvas');
   this.scenery.width=this.canvas.width;this.scenery.height=this.canvas.height;
   c=this.scenery.getContext('2d',{alpha:false,willReadFrequently:true});
   this.paintSky();this.dusk=null;this.night=null;
 }
 paintSky(){
   const w=this.scenery.width,h=this.scenery.height,aspect=w/h;
   c.fillStyle='#208bee';c.fillRect(0,0,w,h);
   const hh=h*(aspect<1?1.00:1.07),ww=Math.max(w,hh*1.45);
   const horizon=(393-this.top)*this.scale;
   const left=-(ww-w)*.196,top=horizon-hh*.612;
   const cut=Math.floor(.612*this.sky.height);
   c.drawImage(this.sky,0,0,this.sky.width,cut,left,top,ww,horizon-top+1);
   c.drawImage(this.sky,0,cut,this.sky.width,this.sky.height-cut,left,horizon,ww,h-horizon+1);
   if(top>0)c.drawImage(this.sky,0,0,this.sky.width,3,left,0,ww,top+1)
 }
 effects(type,g){
   if(type==='bell')g.hitFrame=g.f;
   if(type==='win')this.claimAt=this.time;
   if(reduced)return;
   const puff=type==='jump'||type==='land',splash=type==='splash',fire=type==='win';
   if(!puff&&!splash&&!fire&&type!=='safe'&&type!=='swing')return;
   const n=fire?65:splash?28:puff?8:12;
   for(let i=0;i<n;i++){
     const d=(Math.random()-.5)*2;
     this.particles.push({x:g.x+(puff?d*17:0),y:splash?g.sea:fire?g.y-60:type==='swing'?g.ry:g.y+43,
       color:fire?['#fff497','#ff612e','#ffe759','#44e4ce'][i%4]:splash?'#cdfdff':puff?'#ffefbc':'#ffdf4b',
       life:1,vx:d*(fire?9:4),vy:Math.random()*(fire?-15:splash?-10:-4)-1,size:2+Math.random()*5,
       duration:fire?87:splash?34:puff?18:29,ball:puff||splash})
   }
 }
 frame(g,delta,snap=false){
   c=this.ctx;
   if(g instanceof Salto)return moonFrame(this,g,delta,snap);
   if(g.ropes)return windFrame(this,g,delta,snap);
   const lift=g.hold==='rope'?max(0,178-g.y):0;
   this.rise=snap?0:lerp(this.rise||0,lift,1-Math.exp(-delta*7));
   const vw=this.vw,vh=this.vh,top=this.top-this.rise;
   if(!vw||!vh)return;
   const goal=vw>=C.end?(C.end-vw)/2:clamp(g.x-vw*.38+clamp(g.p.velocity.x*3,-19,19),0,C.end-vw);
   this.cam=!Number.isFinite(this.cam)||snap?goal:lerp(this.cam,goal,1-Math.exp(-delta*10));
   const x0=this.cam,edge=x0+vw,bottom=top+vh;
   if(!Number.isFinite(x0))return;
   if(!reduced)this.time+=Math.min(delta,.05);
   const t=this.time;
   c.setTransform(1,0,0,1,0,0);c.drawImage(this.scenery,0,0);
   c.setTransform(this.scale,0,0,this.scale,-this.scale*x0,-this.scale*top);
   c.lineCap='round';c.lineJoin='round';
   if(!reduced){
     for(let j=0;j<48;j++){
       const phase=(t+j*1.718)%3;
       const x=x0+((j*173.22)%vw)+sin(j*17+t)*8,y=458+((j*81.3)%235);
       c.globalAlpha=.65*sin(phase*PI/3)**3;
       star(x,y,((j*2.3)%4)+1,'#fffce3',0)
     }
     c.globalAlpha=1
   }
   const shipX=1090+x0*.1;
   if(shipX>x0-110&&shipX<x0+vw+100){
     c.save();c.globalAlpha=.84;boat(shipX,401+sin(t*1.45)*2,.80,t);c.restore();
     for(let i=0;i<8;i++)line(shipX-66+14*i,404+i*1.7,shipX-48+i*15,404+i*1.7,2,'#fff3c58a')
   }
   const coast=(edge,level,w,sign)=>{
   const h=Math.max(w*.71,(bottom-level+7)/.677);
     c.save();c.translate(edge,level);c.scale(sign,1);
     const width=Math.max(w,h*.96);
     c.drawImage(this.land,-width*.966,-h*.321,width,h+3);c.restore()
   };
   if(x0<C.lip+65)coast(C.lip,C.floor,max(695,C.lip+max(0,-x0)+30),1);
   if(edge>4750)coast(4830,C.peak,max(610,edge-4760),-1);
   for(const a of g.islands){
     if(a.l>edge+42||a.r<x0-42)continue;
     if(a.name.startsWith('rock'))rock(a,+a.name.slice(-1),t);
     if(a.name==='right')dock();
     if(a.name==='rail'||a.name==='lock')mechanicalDeck(a,1);
     if(a.name==='raft'&&g.tide===2)raft(a,t)
   }
   if(edge>3050&&x0<4500)canals(g,t);
   machine(g,t,x0,edge);
   if(edge>4920)mast(t,g.mode==='won');
   for(const [i,b] of g.boxes.entries()){
     const s=Crossing.crates[i];
     if(s.max<x0-120||s.min>edge+95)continue;
     const on=g.tide>i;
     if(!on||abs(b.position.x-s.mark)>=36)seal(s.mark,s.y,i===1,on,t);
     else {
        ellipse(s.mark,s.y-1,62,12,'#1bdcc8','#143e41',3);
        ellipse(s.mark,s.y-4,55,9,'#0f645f','#c4ffca',3)
     }
     woodenBox(b.position.x,b.position.y,i===g.index&&(g.target==='box'||g.edge?.surface==='box'),t);
     if(on&&abs(b.position.x-s.mark)<36){
       c.save();c.translate(b.position.x,s.y-50);dot(0,0,20,'#074554','#ffcb53',2.5);
       for(let m=-1;m<=1;m++)shape('M-13 '+(m*6)+'q3 -4 7 0t7 0t7 0t6 0',null,'#6cffe9',2.2);
       c.restore();
       for(let m=0;m<5;m++)star(s.mark+cos(m*3+t*.5)*55,s.y-100-(m*47+t*25)%36,3+sin(t*1.4+m)*2,'#a1fff0')
     }
     if(!on&&g.tide===i&&!g.hold)cue(b.position.x,s.y-129,t,g.target==='box')
   }
   if(edge>C.pivot-350&&x0<C.pivot+350)drawRope(g,g.hold==='rope'||g.canCatch&&abs(g.x-C.pivot)<310,t,top);
   if(!g.wait){
     const a=g.islands.find(s=>s.name===g.surface);
     if(g.grounded)shadow(g.x,a?a.y:g.spec.y-100,23,4);
     dummy(g,t)
   }
   if(edge>4330&&g.tide===2&&g.raised<1){
     c.save();c.beginPath();c.rect(x0,-5000,Math.max(0,4330-x0),bottom+5000);c.clip();
     tide(g,x0,vw,bottom,t);c.restore();
     c.save();c.beginPath();c.rect(4330,-5000,edge-4330,bottom+5000);c.clip();
     tide(g,x0,vw,bottom,t,g.sea+155*(1-g.raised));c.restore();
     box(4315,542,31,440,5,gradient(4315,0,4346,0,'#724632','#975734','#32273a'),ink,4);
     for(let j=0;j<3;j++)box(4311,546+j*30,39,9,3,'#cb9049',ink,2)
   }else tide(g,x0,vw,bottom,t);
   finishEffects(this,g,t,delta)
 }
}

// Carta náutica. A conquista fica salva mesmo que a aba feche durante a cena.
const easeOut=v=>1-(1-clamp(v,0,1))**3;
function palm(x,y,scale,flip=1){
 c.save();c.translate(x,y);c.scale(scale*flip,scale);
 shape('M-7 2Q10 -46 -14 -91L-10 -94Q16 -54 8 2Z','#c37931','#613c26',3);
 for(let j=1;j<7;j++)line(0,-j*11,7-j*.65,-j*11-2,2,'#7c411d');
 c.translate(-12,-89);
 for(const a of [-1.4,-.85,-.12,.66,1.46,2.24]){
   c.save();c.rotate(a);
   shape('M1 3Q3 -47 48 -43L31 -33L19 -32L26 -29L15 -20L7 -20L11 -16Z','#498548','#594528',2.4);
   c.restore()
 }
 dot(0,0,6,'#b06829','#39251d',2);dot(8,2,4,'#bd7930','#39251d',2);c.restore()
}
function chartIsland(){
 const island='M101 396 Q126 368 174 370L200 345L299 310L312 245L364 212L407 206L447 169L500 175L553 141L630 147L616 209L638 252L592 275L587 313L520 332L502 387L446 400L424 437L363 432L343 475L247 468L202 506L139 494L147 445Z';
 c.save();
 c.translate(350,337);c.scale(1.075,1.11);c.translate(-350,-337);shape(island,'#8ce2c555','#177d7f',2);c.restore();
 shape(island,'#ffde8a','#4f3926',4);
 shape('M111 394Q179 379 215 355L313 316L325 253L383 219L407 216L450 182L508 185L567 153L622 154L603 210L626 250L579 268L572 304L505 325L482 375L431 393L417 424L349 419L329 462L247 456L192 493L158 483L164 439Z',gradient(200,210,390,460,'#82b466','#bbca60','#ffd671'));
 shape('M210 395Q305 334 343 354T454 290T581 238',null,'#eed48d',12);
 for(const [x,y,u] of [[308,302,1.28],[394,274,.93],[449,233,.56]]){
   c.save();c.translate(x,y);c.scale(u,u);
   shape('M-50 0L-34 -35L-25 -83L-6 -110L12 -105L30 -77L34 -25L53 0Z','#bc7843','#563628',3.2);
   shape('M-44 -2L-21 -40L-16 -78L-4 -92L10 -78L6 -53L21 -5L-5 -24L-13 -5Z','#f5ac52');
   shape('M5 -100L26 -67L35 -24L47 -2L16 -13L9 -52Z','#6f462c');
   shape('M-31 -58L-26 -85L-12 -110L-1 -108L7 -115L22 -102L29 -79L15 -83L12 -74L5 -89L-3 -78L-9 -84Z','#609743','#534123',3);
   for(let j=0;j<4;j++)line(-23+j*8,-22-j*3,-14+j*7,-48-j*4,1.8,'#984e2d');
   for(let j=0;j<6;j++)dot(-38+j*14,0,9+sin(j)*5,'#6d9d41','#646024',2);
   c.restore()
 }
 palm(210,427,.7);palm(231,431,.51,-1);palm(497,285,.6,-1);
 for(const [x,y] of [[304,155],[261,132],[359,127]]){
   c.save();c.translate(x,y);shape('M-17 -6Q-3 -6 0 3Q6 -5 16 -3',null,'#774829',3);c.restore()
 }
 for(let i=0;i<3;i++)ellipse(273+i*46,549+sin(i*9)*17,10+i*4,6,'#f7c963','#664125',2,i*.23)
}
function drawChart(canvas,time,n=1,level=1){
 c=canvas.getContext('2d');
 c.clearRect(0,0,1320,704);c.lineJoin='round';c.lineCap='round';
 const u=easeOut((time-.42)/1.02),r=533*u,open=level>=2?1:easeOut((time-1)/.93);
 const gold='#ffe398',brown='#743f23',umber='#45271e';
 c.save();c.translate(660,350);c.rotate(.055*(1-u)-.022);c.scale(.94+.06*u,.94+.06*u);c.translate(-660,-350);
 const border='M90 79L197 66L296 78L343 71L371 88L362 70L555 72L568 63L742 68L815 60L863 66L883 82L872 63L1005 74L1142 63L1222 71L1221 628L1054 636L1028 612L1034 632L941 627L776 641L665 626L514 639L445 626L415 638L398 618L392 638L262 625L153 637L87 624Z';
 c.save();c.beginPath();c.rect(660-r,0,r*2,704);c.clip();
 shape(border,gradient(0,61,0,640,'#cf8039','#f6c268','#ffe3a3','#f7cb73','#c77d34'),umber,8);
 c.clip(new Path2D(border));
 box(146,96,1028,510,7,null,'#995f2d',3);box(154,104,1012,494,7,null,'#9b6032',1.7);
 c.save();c.beginPath();c.rect(156,106,1009,490);c.clip();
 c.fillStyle=gradient(0,98,0,600,'#d6ac62','#bc8743','#dfb867');c.fillRect(150,80,1034,560);
 for(let j=0;j<26;j++){
   const a=j*PI/12;line(1013,231,1013+cos(a)*1010,231+sin(a)*1010,1,'#71441b55')
 }
 for(let j=0;j<18;j++)line(154+61*j,110,154+61*j,589,1.2,'#733d192c');
 for(let j=0;j<10;j++)line(157,106+j*55,1167,106+j*55,1.2,'#733d192c');
 // O contorno rasgado deixa dois pedaços sem pistas do destino final.
 const piece='M67 42 L551 50L577 86L568 133L628 163L611 202L667 262L629 311L654 365L600 388L591 437L529 461L536 512L508 532L541 605L502 678H94Z';
 const tear='M950 598L961 556L917 523L936 472L893 411L908 379L847 322L861 301L819 270L839 215L784 196L763 137L784 94';
 c.setLineDash([10,11]);shape(tear,null,'#795123',3);c.setLineDash([]);
 for(let j=0;j<5;j++){
   c.save();c.translate(635+(j*119)%450,511+sin(j*12)*37);
   for(let i=0;i<2;i++)shape('M-26 '+i*10+'q9 9 17 0q9 9 17 0q9 9 17 0',null,'#85562677',2.5);
   c.restore()
 }
 for(const [x,y] of [[748,360],[1045,415]]){
   dot(x,y,40,'#eaca81aa','#805128',3);
   dot(x,y,34,null,'#a37234',1.5);
   c.beginPath();c.arc(x,y-5,10,PI,2*PI);style(null,brown,6);
   box(x-15,y-5,30,21,4,brown);dot(x,y+3,4,gold);line(x,y+2,x,y+10,3,gold)
 }
 compass(1012,218,91);
 c.restore();
 c.save();
 if(n===0){c.setLineDash([8,11]);shape(piece,null,brown,3);c.setLineDash([]);palm(373,401,1.2);palm(421,405,.86,-1);ellipse(396,404,76,12,'#bd853c','#805322',4);c.restore()}
 else{
 c.translate(-113*(1-open),-270*(1-open));c.rotate((1-open)*-.13);
 c.globalAlpha=open;
 c.shadowColor='#532409aa';c.shadowBlur=11;c.shadowOffsetX=8;c.shadowOffsetY=5;
 shape(piece,'#ffdb87',brown,4);
 c.shadowColor='transparent';c.clip(new Path2D(piece));
 box(146,96,1028,510,7,null,brown,4);
 box(154,104,1012,494,7,gradient(0,100,0,595,'#9cd2b2','#46b4ae','#81d4bc'),brown,2);
 c.beginPath();c.rect(156,106,1009,490);c.clip();
 for(let j=0;j<16;j++){
   c.save();c.translate(151+(j*81)%450,128+((j*213)%445));
   shape('M-25 0q10 8 17 0q10 8 17 0q10 8 17 0',null,'#f3f7a6af',2.8);c.restore()
 }
 chartIsland();
 const route=level>=2?1:clamp((time-1.74)/1.39,0,1);
 if(route>0){
    dot(185,460,13,'#b52726',umber,3);dot(185,460,5,gold);
    const path='M186 460C226 460 370 447 348 399C331 368 289 397 315 417C351 448 458 384 435 332C404 259 589 247 559 338Q536 391 637 359';
    c.save();
    const dashes=new Array(Math.floor(route*40)*2).fill(11);
    dashes.push(0,1200);
    c.setLineDash(dashes);
    shape(path,null,'#8a260f',7);shape(path,null,'#db4527',3);
    c.restore()
 }
 if(time>3.07&&n===1)star(625,359,17+sin((time-3.07)*6)*6,'#fffbc0');
 c.restore();
 }
 if(n>=2){
   const arrive=level===2?easeOut((time-1.02)/1.15):1;
   c.save();c.translate(193*(1-arrive),-295*(1-arrive));c.rotate((1-arrive)*.16);
   c.globalAlpha=arrive;
   const mid='M551 50L577 86L568 133L628 163L611 202L667 262L629 311L654 365L600 388L591 437L529 461L536 512L508 532L541 605L527 634L956 632L950 598L961 556L917 523L936 472L893 411L908 379L847 322L861 301L819 270L839 215L784 196L763 137L784 94L787 65Z';
   c.shadowColor='#532409aa';c.shadowBlur=10;c.shadowOffsetX=6;c.shadowOffsetY=5;
   shape(mid,'#ffdd8f',brown,4);c.shadowColor='transparent';c.clip(new Path2D(mid));
   box(154,104,1012,494,7,gradient(0,100,0,595,'#9cd2b2','#46b4ae','#81d4bc'),brown,2);
   c.beginPath();c.rect(156,106,1009,490);c.clip();
   chartIsland();
   for(let j=0;j<23;j++){
     c.save();c.translate(546+(j*83)%353,130+(j*191)%445);
     shape('M-16 0q7 6 13 0t13 0t13 0',null,'#fff2b988',2.6);c.restore()
   }
   c.save();c.translate(720,248);c.rotate(-.17);
   shape('M-63 4Q-38 -3 -30 -23L-12 -36L9 -29L29 -11L54 -8L63 5Q16 34 -57 15Z','#ffdc88','#614021',3);
   shape('M-54 6L-27 -13L-9 -26L5 -20L31 3Z','#699c48'); palm(21,-3,.55);palm(32,3,.4,-1);
   c.restore();
   c.save();c.translate(668,504);c.scale(.94,.94);c.rotate(.12);
   shape('M-85 -10Q-56 4 78 -10L53 17L-55 21Z','#a75329',umber,5);
   line(-11,0,-11,-107,6,umber);
   shape('M-16 -93L-23 -19L-70 -18Z','#ffedb6',umber,3);
   shape('M-4 -96Q33 -72 57 -20Q21 -31 -6 -20Q9 -63 -4 -96Z','#ffebbd',umber,4);
   shape('M-11 -110Q6 -120 33 -108L24 -102L36 -96Q13 -103 -11 -93Z','#ce3722',umber,3);
   for(let j=-2;j<3;j++)dot(j*18,5,4,'#fee798');
   for(let j=0;j<3;j++)line(-62+j*13,26+j*9,71-j*13,26+j*9,4,'#fff1ad');
   c.restore();
   const k=level===2?clamp((time-1.88)/1.35,0,1):1;
   if(k>0){
     const path='M636 359C740 278 814 311 753 352C685 392 810 504 837 424C847 393 869 381 917 389';
     const dashes=new Array(Math.floor(k*24)*2).fill(11);dashes.push(0,1200);c.setLineDash(dashes);
     shape(path,null,'#90290e',8);shape(path,null,'#d74d2c',3);c.setLineDash([]);
   }
   if(k===1&&n===2)star(892,387,17+sin(time*6)*5,'#fffec6');
   c.restore()
 }
 if(n===3){
   const z=level===3?easeOut((time-.96)/1.18):1;
   const third=tear+'L787 65L1216 60L1228 642L956 632Z';
   c.save();c.translate(212*(1-z),-182*(1-z));c.globalAlpha=z;
   shape(third,'#ffdd8f',brown,4);c.clip(new Path2D(third));
   box(154,104,1012,494,7,gradient(0,100,0,595,'#9cd2b2','#46b4ae','#81d4bc'),brown,2);
   c.beginPath();c.rect(156,106,1009,490);c.clip();
   for(let j=0;j<26;j++){
     c.save();c.translate(819+(j*47)%367,132+(j*73)%462);
     shape('M-16 0q7 6 13 0t13 0t13 0',null,'#fff5c696',2.6);c.restore()
   }
   compass(1012,218,74);
   c.save();c.translate(1042,422);
   ellipse(0,0,109,61,'#f4e390','#ffffc4',8,-.2);
   ellipse(0,0,105,60,'#ffda86',brown,4,-.2);
   shape('M-51 -38Q-14 -62 24 -50L52 -71L80 -52L88 -26L40 -22L19 -34Z','#749f48','#513723',3);
   palm(47,-42,.77);palm(59,-35,.55,-1);
   c.restore();
   const s=level===3?clamp((time-1.94)/.72,0,1):1;
   if(s>0){
     const path='M904 387C1006 386 994 308 955 332S942 435 1037 427';
     const dash=new Array(Math.floor(s*13)*2).fill(11);dash.push(0,1200);
     c.setLineDash(dash);shape(path,null,'#8a260f',8);shape(path,null,'#df472b',3);c.setLineDash([])
   }
   const x=level===3?easeOut((time-2.57)/.42):1;
   if(x>0){
     c.save();c.translate(1043,425);c.scale(x,x);
     for(const i of [-1,1]){
       line(-21,i*22,24,-i*22,17,umber);line(-21,i*22,24,-i*22,10,'#ed381d')
     }
     star(28,-27,16+sin(time*6)*5,'#ffffd4');c.restore()
   }
   c.restore()
 }
 for(let j=0;j<240;j++){
   const x=117+((j*733)%1074),y=63+((j*151)%582);
   dot(x,y,1.2+(j%6)*.47,j%4?'#8741211b':'#ffecbc3d')
 }
 c.restore();
 for(const d of [-1,1]){
   c.save();c.translate(660+d*(r+29),0);c.scale(d,1);
   box(-44,42,76,617,25,gradient(-43,0,34,0,'#a75024','#f5ad4e','#ffdf8d','#efb754','#b6662c'),umber,6);
   ellipse(-3,54,36,13,'#8f4220',umber,5);ellipse(-3,54,26,8,'#4a291a','#f5bd65',2.6);
   ellipse(-5,646,35,15,'#f0a34d',umber,4);ellipse(-5,646,24,8,'#613620',brown,3);
   for(const y of [96,610]){
     box(-46,y-14,80,27,7,gradient(0,y-16,0,y+15,'#ffe895','#dea03d','#8b491c'),umber,4);
     dot(-6,y,9,'#126d70',umber,3);dot(-9,y-2,3,'#b8ffdf')
   }
   c.restore()
 }
 c.restore()
}
window.TreasureMap={draw:drawChart};

Renderer.islandScene=islandScene;
window.NoronhaView=Renderer;
})();
