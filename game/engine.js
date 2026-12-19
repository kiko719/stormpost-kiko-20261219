// STORM POST engine — a propeller mail plane in a storm canyon.
// Unlike a glider: throttle burns fuel, gusts shove you sideways,
// and the canyon walls are a hard ceiling on wandering.
"use strict";
const GATES=[{x:0,z:800,y:300},{x:-220,z:1900,y:380},{x:240,z:3000,y:300},{x:-160,z:4100,y:440},{x:120,z:5200,y:340}];
const STRIP={x:0,z:6400,w:95,len:760};
const WALL=520; // canyon half-width; beyond it is rock
function newGame(){return{screen:"title",t:0,x:0,y:360,z:0,heading:0,speed:38,throttle:.62,
 pitch:0,bank:0,fuel:100,gust:0,delivered:[],score:0,
 msg:"Five lantern gates, one storm, one tank. The strip is 6.4 km ahead.",msgT:6};}
function step(g,dt,input){
 if(g.screen!=="play")return;
 g.t+=dt;g.msgT=Math.max(0,g.msgT-dt);
 if(input.throttleUp)g.throttle=Math.min(1,g.throttle+dt*.55);
 if(input.throttleDown)g.throttle=Math.max(0,g.throttle-dt*.55);
 if(g.fuel<=0)g.throttle=0;
 g.fuel=Math.max(0,g.fuel-g.throttle*dt*1.55);
 const turn=(input.left?-1:0)+(input.right?1:0)+(input.mouseX||0);
 g.bank+=((turn*.9)-g.bank)*Math.min(1,dt*4);
 g.heading+=g.bank*dt*.5;
 const pitchIn=(input.up?1:0)-(input.down?1:0)-(input.mouseY||0);
 g.pitch+=((pitchIn*.4)-g.pitch)*Math.min(1,dt*3);
 const target=16+g.throttle*46-g.pitch*16;
 g.speed+=(target-g.speed)*Math.min(1,dt*.8);
 // storm gusts: deterministic sine squalls, stronger deeper in
 g.gust=Math.sin(g.t*.7+g.z*.0011)*Math.min(14,4+g.z/700);
 g.x+=(Math.sin(g.heading)*g.speed+g.gust)*dt;
 g.z+=Math.cos(g.heading)*g.speed*dt;
 g.y+=(g.pitch*g.speed*.62-(g.speed<24?5:0))*dt;
 g.y=Math.min(760,g.y);
 if(Math.abs(g.gust)>10&&g.msgT<=0){g.msg="GUST! The canyon is shoving you "+(g.gust>0?"right →":"← left")+" — bank into it.";g.msgT=2.6;}
 if(g.fuel<25&&g.fuel>0&&g.msgT<=0){g.msg="Fuel low — ease the throttle (S) on descents.";g.msgT=3;}
 g.score=Math.max(g.score,Math.floor(g.z/10)+g.delivered.length*300);
 GATES.forEach((r,i)=>{if(g.delivered.includes(i))return;
  if(Math.abs(g.z-r.z)<30&&Math.abs(g.x-r.x)<90&&Math.abs(g.y-r.y)<90){
   g.delivered.push(i);g.score+=300;g.msg="📦 Parcel "+(i+1)+" delivered through the lantern gate! +300";g.msgT=3.5;}});
 if(Math.abs(g.x)>WALL-90&&Math.abs(g.x)<=WALL&&g.y<560&&g.msgT<=0){g.msg="⚠ ROCK CLOSE — bank back to the river!";g.msgT=2;}
 if(Math.abs(g.x)>WALL&&g.y<560){g.screen="loss";g.msg="Canyon wall. The storm posts no refunds.";return;}
 const onStrip=Math.abs(g.x-STRIP.x)<STRIP.w&&g.z>STRIP.z-STRIP.len/2&&g.z<STRIP.z+STRIP.len/2;
 if(g.y<=6){
   if(onStrip&&g.speed<40&&Math.abs(g.bank)<.4){g.screen="win";
     g.score+=Math.round(g.fuel)*4+(g.delivered.length===GATES.length?600:0);}
   else{g.screen="loss";g.msg=onStrip?"Came in hot and banked — the strip is short.":"That was rock and river, not the mail strip.";}
   g.y=6;}
 if(g.z>STRIP.z+1000){g.screen="loss";g.msg="You blew past the strip into the storm's heart.";}
}
if(typeof module!=="undefined")module.exports={newGame,step,GATES,STRIP,WALL};
