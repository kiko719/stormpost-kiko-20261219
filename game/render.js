// STORM POST renderer — dusk canyon, lantern gates, rain, lightning.
"use strict";
const cv=document.getElementById("cv"),ctx=cv.getContext("2d");
const W=1280,H=720,HORIZON=320;
let g=newGame(),keys={},mouse={x:0,y:0,down:false},soundOn=false,audio=null;
const qs=new URLSearchParams(location.search);
function proj(x,y,z){const dx=x-g.x,dz=z-g.z;const c=Math.cos(-g.heading),s=Math.sin(-g.heading);
 const rx=dx*c-dz*s,rz=dx*s+dz*c;if(rz<8)return null;
 const f=620/rz;return{x:W/2+rx*f,y:HORIZON-(y-g.y)*f-g.pitch*150,f,rz};}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
 ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawScene(){
 const sky=ctx.createLinearGradient(0,0,0,H);
 sky.addColorStop(0,"#241536");sky.addColorStop(.42,"#6d3b6e");sky.addColorStop(.62,"#e76f51");sky.addColorStop(1,"#2b1a33");
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // storm clouds + moon sliver + lightning flash
 ctx.fillStyle="rgba(30,18,48,.92)";
 for(let i=0;i<10;i++){const cx=((i*233-g.x*.3-g.t*9)%1500+1500)%1500-110,cy=36+(i*41)%120;
  ctx.beginPath();ctx.ellipse(cx,cy,130,34,0,0,7);ctx.ellipse(cx+70,cy+16,90,26,0,0,7);ctx.fill();}
 ctx.fillStyle="#ffe8c2";ctx.beginPath();ctx.arc(180,96,30,0,7);ctx.fill();
 ctx.fillStyle="#241536";ctx.beginPath();ctx.arc(196,86,27,0,7);ctx.fill();
 const flash=(Math.sin(g.t*2.7)>0.985)||qs.get("screen")==="play";
 if(flash){ctx.strokeStyle="rgba(255,240,170,.95)";ctx.lineWidth=4;ctx.beginPath();
  let lx=980,ly=70;ctx.moveTo(lx,ly);
  for(let i=0;i<6;i++){lx+=(i%2?-34:22);ly+=44;ctx.lineTo(lx,ly);}ctx.stroke();
  ctx.fillStyle="rgba(255,240,200,.10)";ctx.fillRect(0,0,W,H);}
 // canyon walls: layered strata polygons both sides
 for(const side of[-1,1]){
  for(let layer=0;layer<4;layer++){
   ctx.fillStyle=["#7f4f35","#9c6644","#b08968","#5c374c"][layer];
   ctx.beginPath();ctx.moveTo(side<0?0:W,H);
   for(let i=0;i<=8;i++){const zz=g.z+140+i*420;
    const p=proj(side*(WALL+layer*130+((i*137)%90)),560-layer*70,zz);
    const q=proj(side*(WALL+layer*130),0,zz);
    if(p)ctx.lineTo(p.x,p.y); if(i===8&&q)ctx.lineTo(q.x,H);}
   ctx.lineTo(side<0?0:W,H);ctx.closePath();ctx.globalAlpha=.92;ctx.fill();ctx.globalAlpha=1;}}
 // river floor
 const fl=ctx.createLinearGradient(0,HORIZON,0,H);
 fl.addColorStop(0,"#38618c");fl.addColorStop(1,"#14273d");
 ctx.fillStyle=fl;ctx.beginPath();
 const a=proj(-WALL,0,g.z+6500),b=proj(WALL,0,g.z+6500);
 ctx.moveTo(a?a.x:340,HORIZON);ctx.lineTo(b?b.x:940,HORIZON);ctx.lineTo(1180,H);ctx.lineTo(100,H);ctx.closePath();ctx.fill();
 ctx.strokeStyle="rgba(180,225,255,.35)";ctx.lineWidth=2;
 for(let i=0;i<8;i++){const y=HORIZON+Math.pow(i/7,1.7)*(H-HORIZON);
  ctx.beginPath();ctx.moveTo(420-(y-HORIZON)*.8,y);ctx.lineTo(860+(y-HORIZON)*.8,y);ctx.stroke();}
 // mail strip ahead with lanterns
 const s1=proj(STRIP.x-STRIP.w,0,STRIP.z-STRIP.len/2),s2=proj(STRIP.x+STRIP.w,0,STRIP.z-STRIP.len/2),
       s3=proj(STRIP.x+STRIP.w,0,STRIP.z+STRIP.len/2),s4=proj(STRIP.x-STRIP.w,0,STRIP.z+STRIP.len/2);
 if(s1&&s2&&s3&&s4){ctx.fillStyle="#2f2a33";ctx.beginPath();
  ctx.moveTo(s1.x,s1.y);ctx.lineTo(s2.x,s2.y);ctx.lineTo(s3.x,s3.y);ctx.lineTo(s4.x,s4.y);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#ffd166";ctx.lineWidth=Math.max(2,s1.f*3);ctx.setLineDash([16,12]);
  ctx.beginPath();ctx.moveTo((s1.x+s2.x)/2,(s1.y+s2.y)/2);ctx.lineTo((s3.x+s4.x)/2,(s3.y+s4.y)/2);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle="#ffd166";ctx.font="bold 15px system-ui";ctx.textAlign="center";
  ctx.fillText("▼ MAIL STRIP",(s1.x+s2.x)/2,s1.y-12);}
 // lantern gates with parcels
 GATES.forEach((r,i)=>{const p=proj(r.x,r.y,r.z);if(!p||p.rz>3400)return;
  const rad=Math.min(155,Math.max(11,90*p.f)),hit=g.delivered.includes(i),next=i===g.delivered.length;
  ctx.strokeStyle=hit?"rgba(120,255,170,.55)":next?"#ffb703":"rgba(255,220,170,.8)";
  ctx.lineWidth=next?10:6;ctx.beginPath();ctx.arc(p.x,p.y,rad,0,7);ctx.stroke();
  for(let k=0;k<10;k++){const ang=k/10*Math.PI*2+g.t;
   ctx.fillStyle=next?"#ffe29a":"#f4a261";ctx.beginPath();
   ctx.arc(p.x+Math.cos(ang)*rad,p.y+Math.sin(ang)*rad,Math.max(3,rad*.07),0,7);ctx.fill();}
  ctx.fillStyle="#fff3e0";ctx.font="bold 16px system-ui";ctx.textAlign="center";
  ctx.fillText(hit?"✓ DELIVERED":"📦 GATE "+(i+1),p.x,p.y-rad-12);});
 // rain streaks slanted by gust
 ctx.strokeStyle="rgba(190,225,255,.45)";ctx.lineWidth=2;ctx.beginPath();
 for(let i=0;i<90;i++){const rx=(i*149+g.t*260)%W,ry=(i*97+g.t*620)%H;
  ctx.moveTo(rx,ry);ctx.lineTo(rx-8-g.gust,ry+22);}ctx.stroke();
}
function drawPlane(){
 const cx=W/2,cy=492-g.pitch*55;ctx.save();ctx.translate(cx,cy);ctx.rotate(g.bank*.72);
 ctx.shadowColor="rgba(0,0,0,.45)";ctx.shadowBlur=18;ctx.shadowOffsetY=16;
 // broad mail-plane wings, cream + red
 const wg=ctx.createLinearGradient(-390,0,390,0);
 wg.addColorStop(0,"#f4ead5");wg.addColorStop(.5,"#fff8e7");wg.addColorStop(1,"#f4ead5");
 ctx.fillStyle=wg;ctx.beginPath();
 ctx.moveTo(-395,-30);ctx.quadraticCurveTo(-180,6,-36,22);ctx.lineTo(36,22);
 ctx.quadraticCurveTo(180,6,395,-30);ctx.quadraticCurveTo(180,34,0,40);
 ctx.quadraticCurveTo(-180,34,-395,-30);ctx.fill();
 ctx.fillStyle="#c1121f";
 ctx.beginPath();ctx.moveTo(-395,-30);ctx.lineTo(-318,-16);ctx.lineTo(-314,8);ctx.lineTo(-382,-6);ctx.fill();
 ctx.beginPath();ctx.moveTo(395,-30);ctx.lineTo(318,-16);ctx.lineTo(314,8);ctx.lineTo(382,-6);ctx.fill();
 ctx.fillStyle="#7f4f24";ctx.font="bold 17px Georgia";ctx.textAlign="center";
 ctx.fillText("✉ STORM POST",-205,12);ctx.fillText("✉ STORM POST",205,12);
 // fuselage, parcels, canopy, scarf pilot
 const fg=ctx.createLinearGradient(0,-80,0,130);fg.addColorStop(0,"#fff8e7");fg.addColorStop(1,"#d9c7a7");
 ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,36,52,112,0,0,7);ctx.fill();
 ctx.fillStyle="#c1121f";ctx.fillRect(-52,52,104,15);
 ctx.fillStyle="#b08968";roundRect(-30,78,60,42,6);ctx.fill();
 ctx.strokeStyle="#7f4f24";ctx.lineWidth=3;ctx.strokeRect(-30,78,60,42);
 ctx.beginPath();ctx.moveTo(0,78);ctx.lineTo(0,120);ctx.stroke();
 ctx.fillStyle="#264653";ctx.beginPath();ctx.ellipse(0,-14,34,54,0,0,7);ctx.fill();
 ctx.fillStyle="rgba(255,255,255,.7)";ctx.beginPath();ctx.ellipse(-12,-32,11,26,-.3,0,7);ctx.fill();
 ctx.fillStyle="#e9c46a";ctx.beginPath();ctx.arc(0,-4,14,0,7);ctx.fill();
 ctx.fillStyle="#c1121f";ctx.beginPath();ctx.moveTo(10,6);ctx.quadraticCurveTo(58,2+Math.sin(g.t*9)*7,84,20);
 ctx.quadraticCurveTo(50,24,12,20);ctx.fill(); // streaming scarf
 // spinning prop blur at nose
 ctx.fillStyle="rgba(240,240,240,.35)";ctx.beginPath();ctx.ellipse(0,-92,86,17,0,0,7);ctx.fill();
 ctx.strokeStyle="rgba(60,40,20,.8)";ctx.lineWidth=5;
 const pa=g.t*(14+g.throttle*30);
 ctx.beginPath();ctx.moveTo(Math.cos(pa)*-82,-92+Math.sin(pa)*14);ctx.lineTo(Math.cos(pa)*82,-92-Math.sin(pa)*14);ctx.stroke();
 ctx.fillStyle="#5c374c";ctx.beginPath();ctx.arc(0,-92,13,0,7);ctx.fill();
 // tail
 ctx.fillStyle="#f4ead5";ctx.beginPath();ctx.moveTo(-104,126);ctx.lineTo(104,126);ctx.lineTo(62,98);ctx.lineTo(-62,98);ctx.fill();
 ctx.fillStyle="#c1121f";ctx.beginPath();ctx.moveTo(0,72);ctx.lineTo(16,128);ctx.lineTo(-16,128);ctx.fill();
 ctx.restore();
 // lit instrument panel: ALT SPD HDG FUEL + throttle bar
 ctx.fillStyle="rgba(22,12,34,.93)";roundRect(360,620,560,86,16);ctx.fill();
 ctx.strokeStyle="#ffb703";ctx.lineWidth=2;roundRect(360,620,560,86,16);ctx.stroke();
 const gauges=[["ALT",Math.round(g.y)+" m"],["SPD",Math.round(g.speed*3.6)+" km/h"],
  ["HDG",String(Math.round((g.heading*180/Math.PI+360)%360)).padStart(3,"0")+"°"],
  ["FUEL",Math.round(g.fuel)+"%"]];
 gauges.forEach((s,i)=>{const x=428+i*118;
  ctx.fillStyle="#2b1a3d";ctx.beginPath();ctx.arc(x,656,30,0,7);ctx.fill();
  ctx.strokeStyle=s[0]==="FUEL"&&g.fuel<25?"#ef476f":"#ffb703";ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle="#ffd9a0";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText(s[0],x,648);
  ctx.fillStyle="#fff";ctx.font="bold 15px system-ui";ctx.fillText(s[1],x,668);});
 ctx.fillStyle="#3a2450";roundRect(856,636,48,42,8);ctx.fill();
 ctx.fillStyle="#ffb703";const th=g.throttle*38;ctx.fillRect(862,674-th,36,th);
 ctx.fillStyle="#fff";ctx.font="bold 10px system-ui";ctx.fillText("THR",880,692);
}
function hud(){
 ctx.fillStyle="rgba(22,12,34,.8)";roundRect(22,20,348,118,14);ctx.fill();
 ctx.fillStyle="#ffb703";ctx.font="bold 15px system-ui";ctx.textAlign="left";
 ctx.fillText("STORM POST — mail must fly",40,48);
 ctx.fillStyle="#fff";ctx.font="16px system-ui";
 ctx.fillText("ALT "+Math.round(g.y)+" m   SPD "+Math.round(g.speed*3.6)+" km/h   FUEL "+Math.round(g.fuel)+"%",40,76);
 ctx.fillText("HDG "+String(Math.round((g.heading*180/Math.PI+360)%360)).padStart(3,"0")+"°   GUST "+(g.gust>=0?"+":"")+g.gust.toFixed(0)+" m/s",40,100);
 ctx.fillText("Parcels "+g.delivered.length+"/5 · Score "+g.score+" · "+Math.max(0,Math.round((STRIP.z-g.z)/100)/10)+" km to strip",40,124);
 ctx.fillStyle="rgba(22,12,34,.8)";roundRect(1086,20,172,190,14);ctx.fill();
 ctx.fillStyle="#5c374c";roundRect(1098,32,148,166,10);ctx.fill();
 ctx.fillStyle="#38618c";ctx.fillRect(1150,32,44,166);
 ctx.fillStyle="#2f2a33";ctx.fillRect(1162,34,20,22);
 GATES.forEach((r,i)=>{ctx.strokeStyle=g.delivered.includes(i)?"#4ade80":"#ffb703";ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(1172+r.x/8,198-r.z/42,6,0,7);ctx.stroke();});
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(1172+g.x/8,198-g.z/42,6,0,7);ctx.fill();
 ctx.fillStyle="#ffe8c2";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText("N ↑ STRIP",1172,50);
 if(g.msgT>0){ctx.fillStyle="rgba(22,12,34,.87)";roundRect(270,150,740,44,22);ctx.fill();
  ctx.fillStyle="#ffe9b0";ctx.font="bold 18px system-ui";ctx.textAlign="center";ctx.fillText(g.msg,640,178);}
}
function overlay(title,lines,cta){
 ctx.fillStyle="rgba(18,8,28,.62)";ctx.fillRect(0,0,W,H);
 ctx.fillStyle="rgba(34,18,50,.95)";roundRect(290,120,700,470,24);ctx.fill();
 ctx.strokeStyle="#ffb703";ctx.lineWidth=3;roundRect(290,120,700,470,24);ctx.stroke();
 ctx.fillStyle="#ffb703";ctx.font="bold 60px Georgia";ctx.textAlign="center";ctx.fillText(title,640,215);
 ctx.fillStyle="#fff3e0";ctx.font="21px Georgia";
 lines.forEach((l,i)=>ctx.fillText(l,640,272+i*34));
 ctx.fillStyle="#ffb703";roundRect(490,500,300,52,26);ctx.fill();
 ctx.fillStyle="#2b1a3d";ctx.font="bold 21px system-ui";ctx.fillText(cta,640,534);}
function frame(){drawScene();drawPlane();hud();
 if(g.screen==="title")overlay("STORM POST",["Five parcels. One canyon. One storm.","Throttle burns fuel, gusts shove sideways,","and the rock walls do not negotiate.","","Thread the lantern gates, mind the tank,","then grease it onto the mail strip."],"▶  CLICK / ENTER TO FLY");
 if(g.screen==="win")overlay("MAIL DELIVERED! ✉",["Through lightning and sideways rain.","Parcels: "+g.delivered.length+"/5 · Fuel left: "+Math.round(g.fuel)+"%","Final score: "+g.score,"","The canyon post office stamps you: ON TIME."],"↻  FLY AGAIN (R)");
 if(g.screen==="loss")overlay("LOST IN THE STORM",[g.msg,"Parcels: "+g.delivered.length+"/5 · Score: "+g.score,"","Tip: bank into gusts, sip fuel on descents."],"↻  TRY AGAIN (R)");}
function beep(f,d){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();
 const o=audio.createOscillator(),gn=audio.createGain();o.frequency.value=f;o.type="triangle";
 gn.gain.setValueAtTime(.1,audio.currentTime);gn.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
 o.connect(gn).connect(audio.destination);o.start();o.stop(audio.currentTime+d);}catch(e){}}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 const before=g.delivered.length;
 step(g,dt,{left:keys.ArrowLeft||keys.a,right:keys.ArrowRight||keys.d,up:keys.ArrowUp,
  down:keys.ArrowDown,throttleUp:keys.w||keys.W,throttleDown:keys.s||keys.S,
  mouseX:mouse.down?mouse.x:0,mouseY:mouse.down?mouse.y:0});
 if(g.delivered.length>before)beep(740,.25);
 frame();requestAnimationFrame(loop);}
function start(){if(g.screen!=="play"){g=newGame();g.screen="play";beep(440,.2);}}
addEventListener("keydown",e=>{keys[e.key]=true;
 if(e.key==="Enter")start();if(e.key==="r"||e.key==="R"){g=newGame();g.screen="play";}
 if(e.key==="m"||e.key==="M")toggleSound();if(e.key.startsWith("Arrow"))e.preventDefault();});
addEventListener("keyup",e=>keys[e.key]=false);
cv.addEventListener("pointerdown",()=>{mouse.down=true;start();});
addEventListener("pointerup",()=>{mouse.down=false;mouse.x=mouse.y=0;});
cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();
 mouse.x=((e.clientX-r.left)/r.width-.5)*2;mouse.y=((e.clientY-r.top)/r.height-.5)*2;});
function toggleSound(){soundOn=!soundOn;document.getElementById("snd").textContent=soundOn?"♪ sound on":"♪ sound";beep(660,.15);}
document.getElementById("snd").onclick=toggleSound;
const scr=qs.get("screen");
if(scr==="play"){g.screen="play";g.x=-90;g.y=390;g.z=1450;g.speed=44;g.bank=-.34;g.fuel=78;g.throttle=.72;
 g.gust=-11;g.delivered=[0];g.score=1450;g.t=48;
 g.msg="GUST! The canyon is shoving you ← left — bank into it.";g.msgT=9;}
if(scr==="win"){g.screen="win";g.delivered=[0,1,2,3,4];g.fuel=31;g.score=3320;g.y=6;g.z=6350;g.speed=30;}
if(scr==="loss"){g.screen="loss";g.delivered=[0,1];g.score=1520;g.y=300;g.z=3300;g.x=430;
 g.msg="Canyon wall. The storm posts no refunds.";}
frame();if(!scr)requestAnimationFrame(loop);
