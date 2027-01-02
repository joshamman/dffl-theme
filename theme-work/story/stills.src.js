// Not part of the site. Draws the finished pictures of the GoPro post from the 3D rig: node story/stills.mjs
import {makeStage} from './stage.js';
const ALL='all',deep=['#04202b','#0a4f5e','#1d7f80'],pov={az:0,el:.16,d:9.6,y:.3,sy:.10,ty:.12,tall:1.9};
const fit={az:3.14,el:.05,d:9.5,y:.62,sx:.2,sy:0,ty:0,tall:1.5},bare={reef:0,bg:deep,spread:.62,cam:fit};
window.SHOTS={
 dark:{amb:.34,scrim:[-1,-.5,.5],lamps:[-.62,-.25,.55,-.45]},
 lit:{amb:.5,pL:1,pR:1,pw:.62,scrim:[-1,-.6,.62],lamps:[-.35,-.3,.55,-.4]},
 two:{amb:.4,pL:1,pR:1,pw:.8,fish:'gone',scrim:[0,-1,.75],lamps:[-.3,.25,.3,.3],zoom:1},
 hold:{parts:ALL,cam:{...pov,d:9.4,y:.62,sy:0,ty:0,tall:1.5},spread:.72,amb:.45},
 turn:{parts:ALL,cam:{az:.5,el:.3,d:9.6,x:.1,y:.62,sx:.2,sy:0,ty:0,tall:1.5},spread:.72,pL:1,pR:1,pw:.5,amb:.42,scrim:[-1,0,.75]},
 b0:{...bare,parts:[]},b1:{...bare,parts:['tray']},b2:{...bare,parts:['tray','handleL','handleR']},b3:{...bare,parts:['tray','handleL','handleR','gopro']},
 b4:{...bare,parts:['tray','handleL','handleR','gopro','armL','armR','floatL','floatR','lampL','lampR']},b5:{...bare,parts:ALL,pL:.5,pR:.5},
 low:{parts:ALL,cam:{...pov,y:.62,sx:.2,sy:0,ty:0,tall:1.5,d:9.8},spread:.8,amb:.4,pL:1,pR:1,pw:.3,scrim:[-1,0,.72]},
 full:{parts:ALL,cam:{...pov,y:.62,sx:.2,sy:0,ty:0,tall:1.5,d:9.8},spread:.8,amb:.4,pL:1,pR:1,pw:1.3,fish:'gone',scrim:[-1,0,.3]},
 camB:{reef:0,bg:['#000000','#000000','#000000'],parts:['gopro'],spread:.62,amb:.9,cam:{az:3.14+.42,el:.14,d:2.35,x:.02,y:-.52,sx:0,sy:0,ty:0,tall:1}},
 camW:{reef:0,bg:['#FFFFFF','#FFFFFF','#FFFFFF'],parts:['gopro'],spread:.62,amb:.9,cam:{az:3.14+.42,el:.14,d:2.35,x:.02,y:-.52,sx:0,sy:0,ty:0,tall:1}},
 end:{amb:.5,pL:1,pR:1,pw:.35,scrim:[-1,-.3,.7],lamps:[-.35,-.35,.5,-.42]}
};
const stage=window.stage=makeStage(document.querySelector('canvas'),{still:()=>true,base:'/img/',quality:1.15,busy:()=>false,later(s){(async()=>{for(let n=s.next();!n.done;n=s.next())await(n.value||new Promise(r=>setTimeout(r)));})()},onrig(){window.ready=true}});
stage.start();window.shoot=async n=>{stage.set(SHOTS[n]);for(let i=0;i<6;i++){stage.set(SHOTS[n]);await new Promise(r=>setTimeout(r,120))}const o={};if(stage.rig)for(const k in stage.rig.A){const p=stage.project(stage.rig.A[k]);o[k]=[+(p.x/stage.size[0]*100).toFixed(1),+(p.y/stage.size[1]*100).toFixed(1)]}const f=stage.fishScreen();o.fish=[+(f.x/stage.size[0]*100).toFixed(1),+(f.y/stage.size[1]*100).toFixed(1)];return o};
