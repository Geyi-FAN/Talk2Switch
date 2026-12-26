(()=>{
'use strict';
const host=document.getElementById('trace');
const root=host.attachShadow({mode:'open'});
root.append(document.getElementById('trace-template').content.cloneNode(true));
const $=id=>root.getElementById(id),all=q=>[...root.querySelectorAll(q)];
const v=$('film'),aux=$('tracks'),cv=$('large'),ctx=cv.getContext('2d',{alpha:false});
const D=window.e1Recorded,mems=D.keys,XY=window.e1Path,TEL=window.e1Telemetry;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const kv=(name,v)=>`<div class="kv"><span>${name}</span><b>${esc(v)}</b></div>`;
const kvHTML=(name,html)=>`<div class="kv"><span>${name}</span><div>${html}</div></div>`;
const fmtSec=x=>x.toFixed(2)+' s';
const fixed=(arr,n)=>arr.map(x=>x.toFixed(n)).join('  ');
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),pad=n=>String(n).padStart(2,'0');
let pendingSeek=null;
const at=(a,t)=>a.findLastIndex(x=>x.t<=t+.00001),time=()=>pendingSeek!==null?pendingSeek:(v.currentTime||0);
const stamp=t=>'00:'+String(Math.min(56,t).toFixed(1)).padStart(4,'0');
const capt=[[1.94,4.09,0,D.voice[0]],[4.83,6.68,1,D.voice[1]],[22.55,25.25,0,'No, put the bowl on the plate instead.'],[26.12,29.35,1,D.voice[3]],[53.55,55.63,1,D.voice[4]]];
let view=0,cloudLoading=false,cc=true,raf=0;
const icons={prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',play:'M6 4L20 12L6 20Z',pause:'M7 5v14 M17 5v14',forward:'M3 6l8 6-8 6zM13 6l8 6-8 6z',audio:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',again:'M3 10a9 9 0 1 1 2 8M3 4v6h6',full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',back:'M20 12H4m7-7-7 7 7 7',up:'M12 21V3m-7 7 7-7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',check:'M5 12l4 4 10-10',cut:'M6 6l12 12M18 6 6 18'};
const icon=n=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="'+(['play','forward'].includes(n)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n=='pause'?4:1.8)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[n]+'"/></svg>';
'use strict';
const col=['var(--source)','var(--voice)','var(--action)','var(--check)'];
let phaseTimes=[];
const prevStage=()=>Math.max(0,phaseTimes.findLastIndex(a=>a<=time()+.00001));
let annotations=true,priorStage=-1,priorEvent=-1,priorIn=-1,priorCard='',stepEvents=[],prevSound=null,memIdx=2;
const to224=px=>px?[Math.round(px[1]*224/360),Math.round((px[0]-196)*224/360)]:null;
const fmt224=px=>{const yx=to224(px);return yx?'⟨'+yx[0]+', '+yx[1]+'⟩':''};
const subgoalSpecs={
 'Grasp the orange.':{
  text:'grasp the orange at &lt;159,103&gt; and lift it clear of the tray.',
  ref:'Point Grounding · current.orange → ⟨159, 103⟩'
 },
 'Place the orange on the plate.':{
  text:'place the orange on the purple plate at &lt;143,123&gt; and release it stably.',
  ref:'Point Grounding · current.plate → ⟨143, 123⟩'
 },
 'Return the orange to its original position.':{
  text:'return the orange to its episode-start position at &lt;159,103&gt;, release it stably.',
  ref:'Scene Memory · episode_start.orange → ⟨159, 103⟩'
 },
 'Grasp the bowl.':{
  text:'grasp the blue bowl at &lt;139,179&gt; and lift it clear of the table.',
  ref:'Point Grounding · current.bowl → ⟨139, 179⟩'
 },
 'Place the bowl on the plate.':{
  text:'place the blue bowl on the purple plate at &lt;143,123&gt; and release it stably.',
  ref:'Point Grounding · current.plate → ⟨143, 123⟩'
 }
};
// Recorded policy blocks, control ticks, and Sony RGB-D frames aligned on the episode timeline.
// Final release verification uses the full-duration Sony RGB frames.
const liftOrange=20.33,revision=25.9816,restored=35.75,liftBowl=47.3,release=53.24,complete=53.48;
function stageSetup(){
 const call=(j,label)=>{
  const c=annotationsByTime[j];
  return [c.start,rRoles[c.role],label,c.role==='verifier'?3:1];
 };
 stepEvents=[
  [0,'Goal','Listen for the command',0],
  call(0,'Identify the object and destination'),
  call(1,'Plan the orange grasp'),
  [4.8601,'Action','Grasp the orange',2],
  call(2,'Prepare the plate target'),
  [16.3354,'Action','Close the gripper and lift the orange',2],
  [liftOrange,'Action','Move the orange toward the plate',2],
  [22.334,'Revision','Listen for the new goal',1],
  call(3,'Resolve the change from orange to bowl'),
  call(4,'Plan to return the orange first'),
  [26.0019,'Action','Return the orange to its starting spot',2],
  call(5,'Verify release and support on the tray'),
  call(6,'Plan the blue bowl grasp'),
  [35.8031,'Action','Grasp the blue bowl',2],
  call(7,'Prepare the plate target for the bowl'),
  [44.4023,'Action','Close the gripper and lift the bowl',2],
  [liftBowl,'Action','Place the bowl on the plate',2],
  [51.4641,'Action','Release the bowl on the plate',2],
  call(8,'Check the bowl position and restoration order'),
  [complete,'Complete','Orange restored and bowl on plate',3]
 ];
 phaseTimes=stepEvents.map(([t])=>t);
 $('phases').innerHTML=stepEvents.map(([,role,label,type],i)=>
  `<i role="button" tabindex="0" data-phase="${i}" aria-label="${role} · ${label}" title="${role} · ${label}" style="--phase:${col[type]}">${i+1}</i>`).join('');
 $('phasekey').innerHTML=['Source task','Task & planning','VLA execution','Verification & recovery'].map((x,i)=>'<span><i style="background:'+col[i]+'"></i>'+x+'</span>').join('');
 $('stream').innerHTML=stepEvents.map(([t,n,txt,type],i)=>`<button class="msg" data-event="${i}"><time>${fmtSec(t)}</time><b style="color:${col[type]}">${n}</b><span>${txt}</span></button>`).join('');
 $('marks').innerHTML=[liftOrange,revision,restored,liftBowl,release].map(t=>`<i class="${t===revision?'hot':''}" style="left:${t/56*100}%"></i>`).join('');
}
function point(el,x,y,txt){
 el.hidden=!txt;if(!txt)return;
 el.style.left=x/9.6+'%';el.style.top=y/5.4+'%';
 if(el.firstChild.textContent!==txt)el.firstChild.textContent=txt;
}
function marks(t,i){
 const on=!view&&annotations;
 $('markup').hidden=!on;$('hud').hidden=!on;
 if(!on)return;
 const [ox,oy,bx,by]=XY[clamp(Math.round(t*25),0,1399)];
 point($('pinOrange'),ox,oy,i<2?'Orange':i<4?'Held orange':i<5?'Return':t<restored?'Released':i<7?'Restored':null);
 point($('pinBowl'),bx,by,i==0?'Bowl':i>=4?(i<6?'Next target':i<8?'Blue bowl':'On plate'):null);
 let goal=i==4&&oy<375,plate=i==7&&bx>560;
 $('target').classList.toggle('right',goal);
 point($('target'),goal?512:498,goal?428:342,goal?'Start ⟨159, 103⟩':plate?'Plate ⟨143, 123⟩':null);
 $('direction').setAttribute('d',goal?'M'+(ox-20)+' '+(oy+20)+' Q414 346 472 418':plate?'M'+(bx-24)+' '+(by-5)+' Q510 228 492 303':'');
}
// The prompt may be prepared while the previous grasp is still in progress.
// Show the active action here and retain original request times in the inspector.
function activeInput(t){
 const limit=t<liftOrange?16.33:t<liftBowl?44.4:t;
 return D.req[at(D.req,Math.min(t,limit))]||{id:3,prompt:'Grasp the orange.'};
}
const checks=[
 [revision,'Accept the revision and clear stale actions'],
 [restored,'Return and release the orange first'],
 [release,'Release the blue bowl on the purple plate'],
 [complete,'Verify the final goal and restoration order']
];
function drawRollout(t){
 const i=prevStage(),[,role,label,type]=stepEvents[i],rev=t>=revision,done=t>=complete;
 const motion=[0,4.8601,liftOrange,22.334,26.0019,34.2,35.8031,liftBowl,release].findLastIndex(a=>a<=t);
 $('clock').textContent=stamp(t);
 marks(t,motion);
 if(i!==priorStage){
  priorStage=i;
  all('#phases i').forEach((el,x)=>{el.classList.toggle('active',x===i);el.setAttribute('aria-pressed',x===i)});
  $('hud').style.setProperty('--hud-dot',['#a49bc9','#c5a8ff','#4ee6d4','#ffb870'][type]);
  $('hud').innerHTML=`<div class="appear"><small>${pad(i+1)} / ${stepEvents.length} · ${role}</small><strong>${label}</strong></div>`;
 }
 if(i!==priorEvent){
  priorEvent=i;
  all('.msg').forEach((el,n)=>{el.classList.toggle('past',n<i);el.classList.toggle('now',n===i)});
  const stream=$('stream'),el=stream.children[i];
  stream.scrollTo({top:el.offsetTop-(stream.clientHeight-el.offsetHeight)/2,behavior:v.paused||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 }
 const a=activeInput(t),m=mems[Math.max(0,at(mems,t))],returning=rev&&t<restored;
 if(memIdx===1&&!rev)memIdx=2;
 const orange=t<4.86?'On tray':t<17.86?'Approaching':t<18.4?'Grasping':t<liftOrange?'Lifting':t<revision?'Held above tray':t<32.2?'Returning to start':t<34.2?'Releasing':t<restored?'On tray': 'Restored';
 const bowl=t<35.8031?'Beside plate':t<46.06?'Approaching':t<47?'Grasping':t<liftBowl?'Lifting':t<51.46?'Moving to plate':t<release?'Releasing':'On plate';
 const plate=done?'Supports bowl':t>=liftBowl?'Receiving bowl':rev?'Target for bowl':'Target for orange';
 const planningInit=t>=4.56&&!a.block;
 const key=[i,m.i,memIdx,orange,bowl,plate,rev,returning,planningInit,t>=a.ready,a.id,t>=release].join('|');
 $('revision').textContent=memIdx===0?'Start · 0.0 s':memIdx===1?'Switch · 25.98 s':(done?'Done':'Current')+' · '+t.toFixed(1)+' s';
 if(key!==priorCard){
  priorCard=key;
  $('version').className=i===0?'idle':rev?'v2':'';
  $('version').textContent=i===0?'Ready':done?'Done':rev?'Revised':'Original';
  $('task').classList.toggle('changed',returning);
  const task=i===0?'Waiting for spoken command':rev?'Return the orange, then place the bowl on the plate.':'Put the orange on the plate.';
  const note=done?'Orange restored first, bowl on plate':returning?'Restore the original position before switching objects.':rev?'Orange restored. Continue with the bowl.':t>=22.334?'Processing the spoken revision.':'Object restoration';
  $('taskline').innerHTML=`<div><b>${task}</b><p>${note}</p></div>`;
  const spec=subgoalSpecs[a.prompt];
  const inKey=a.id+'|'+planningInit;
  if(priorIn!==inKey){
   priorIn=inKey;
   $('callno').textContent=a.block?'#'+pad(a.block)+' / 38':planningInit?'Planning':'Ready';
   const subMsg=a.block?spec.text:planningInit?'Task accepted · grounding orange grasp…':'Waiting for spoken command.';
   $('inputline').innerHTML='<div class="vlaRow">'+['main','wrist'].map(x=>'<div class="thumb"><img loading="lazy" decoding="async" alt="'+x+'" src="replay/policy/'+String(a.id).padStart(5,'0')+'_'+x+'.jpg"><b>'+x.toUpperCase()+'</b></div>').join('')+'<code class="'+(a.block?'':'idle')+'">'+subMsg+'</code></div><div id="vf"></div>';
  }
  $('vf').innerHTML=a.block?'<span class="pill">'+spec.ref+'</span><span>π0.5'+(t>=a.ready?' · '+Math.round(a.rtt)+' ms':'')+'</span>':planningInit?'<span class="pill">Point Grounding</span><span>Main + wrist · 224 × 224</span>':'<span>Main + wrist · 224 × 224</span>';
  $('memtabs').innerHTML=['Start','Switch','Current'].map((lbl,j)=>`<button data-mem="${j}" class="${memIdx===j?'on':''} ${returning&&j===0?'ref':''}" ${j===1&&!rev?'disabled':''}><b>${['t₀','t_rev','t'][j]}</b> ${lbl}</button>`).join('');
  const frame=memIdx===0?mems[0]:memIdx===1?mems[at(mems,revision)]:m;
  const states=[['On tray','Original target','Beside plate'],['Held mid-air','Target for bowl','Beside plate'],[orange,plate,bowl]][memIdx];
  $('sceneline').innerHTML=['Orange','Plate','Bowl'].map((name,j)=>{
   const status=memIdx<2?'':j===0?(t>=restored?'ok':t>=4.86?'active':''):t>=release?'ok':t>=(j===1?liftBowl:35.8031)?'active':'';
   const pt=frame.ob[name.toLowerCase()]?.px;
   const tag=pt?`<code title="Last recorded main-camera location at ${fmtSec(Math.max(0,frame.t))}">${fmt224(pt)}</code>`:'';
   return `<div class="mem-row ${status}"><canvas width="88" height="64" aria-hidden="true"></canvas><strong>${name}</strong><span>${states[j]}</span>${tag}</div>`;
  }).join('');
  const count=checks.filter(([tt])=>t>=tt).length;
  $('score').textContent=count+' / 4';
  $('contractFill').style.width=count*25+'%';
  $('checks').innerHTML=checks.map(([tt,txt])=>'<button data-t="'+tt+'" class="check '+(t>=tt?'ok':'')+'"><i>'+(t>=tt?icon('check'):'')+'</i><span>'+txt+'</span><em>↗</em></button>').join('');
  $('cutline').hidden=!rev;
 }
 drawRealMemCrops(t);
}
const memSnapSrcs=['replay/policy/00004_main.jpg','replay/policy/00020_main.jpg'];
const memSnapImgs=memSnapSrcs.map(()=>{const img=new Image();img.onload=()=>drawRealMemCrops(time());return img;});
function drawRealMemCrops(t){
 if(host.hidden)return;
 const cvs=all('#sceneline canvas');
 if(!cvs.length)return;
 if(memIdx===2&&v.readyState>=2&&!v.seeking){
  const [ox,oy,bx,by]=XY[clamp(Math.round(t*25),0,XY.length-1)];
  cvs.forEach((el,j)=>{
   const [x,y]=[[ox,oy],[498,342],[bx,by]][j];
   el.getContext('2d').drawImage(v,x*2-154,y*2-112,308,224,0,0,88,64);
  });
 }else{
  const k=memIdx===1?1:0,img=memSnapImgs[k];
  if(!img.src){img.src=memSnapSrcs[k];return}
  if(!img.naturalWidth)return;
  const frame=memIdx===1?mems[at(mems,revision)]:mems[0];
  const fallbackPts=[[159,103],[143,123],[140,179]];
  cvs.forEach((el,j)=>{
   const nm=['orange','plate','bowl'][j];
   const yx=to224(frame.ob[nm]?.px)||fallbackPts[j];
   const sw=72,sh=52;
   const sx=clamp(yx[1]-sw/2,0,224-sw),sy=clamp(yx[0]-sh/2,0,224-sh);
   el.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,88,64);
  });
 }
}
/* Real-robot Franka Research 3 telemetry & 4-agent SHINE inspector */
const rRoles={wording:'Wording',planning:'Planning',verifier:'Verification',recovery:'Recovery'};
const rRoleCol={wording:'var(--source)',planning:'var(--voice)',recovery:'var(--action)',verifier:'var(--check)'};
// Agent call records linked to recorded policy frames, in video seconds.
const annotationsByTime=[
 {
  role:"wording",
  start:4.56,
  end:4.76,
  summary:"Normalize the initial spoken command into a canonical execution task.",
  frames:[
   {"id":4,"label":"Start · Tick 2","tick":2,"note":"Episode start"}
  ],
  request:"Put the orange on the plate.",
  normalized:"Place the orange on the purple plate."
 },
 {
  role:"planning",
  start:4.79,
  end:4.85,
  summary:"Plan initial sequence (grasp orange → place on plate) and bind current orange grasp point.",
  frames:[
   {"id":4,"label":"Main + Wrist · Tick 2","tick":2,"note":"Orange ⟨159, 103⟩"}
  ],
  held:"none",
  completed:0,
  plan:["grasp_orange","place_orange_plate"],
  next:"grasp the orange at {current.orange.grasp_point} and lift it clear of the tray"
 },
 {
  role:"planning",
  start:16.27,
  end:16.33,
  summary:"Prepare the plate target while the fingers close. Transport begins once the orange lifts clear.",
  frames:[
   {"id":12,"label":"Pre-grasp · Tick 159","tick":159,"note":"Approaching"},
   {"id":13,"label":"Closing · Tick 174","tick":174,"note":"Close command active"},
   {"id":16,"label":"Lift · Tick 234","tick":234,"note":"Orange raised"}
  ],
  held:"orange",
  completed:1,
  plan:["place_orange_plate"],
  next:"place the orange on the purple plate at {current.plate.placement_point} and release it stably"
 },
 {
  role:"wording",
  start:25.92,
  end:25.94,
  summary:"Normalize mid-grasp spoken revision with explicit object-restoration order.",
  frames:[
   {"id":20,"label":"Switch · Tick 312","tick":312,"note":"Orange held mid-air"}
  ],
  request:"No, put the bowl on the plate instead.",
  normalized:"Return the orange to its episode-start position and release it, then place the bowl on the plate."
 },
 {
  role:"planning",
  start:25.95,
  end:26.00,
  summary:"Plan restoration-first sequence (restore orange → grasp bowl → place on plate) and bind episode_start.orange.",
  showLatency:true,
  showInvalidation:true,
  frames:[
   {"id":4,"label":"Start · Tick 2","tick":2,"note":"Ref ⟨159, 103⟩"},
   {"id":20,"label":"Switch · Tick 312","tick":312,"note":"Held ⟨110, 120⟩"},
   {"id":21,"label":"Return · Tick 319","tick":319,"note":"Block #18 requested"}
  ],
  held:"orange",
  completed:0,
  plan:["restore_orange","grasp_bowl","place_bowl_plate"],
  next:"return the orange to its episode-start position at {episode_start.orange.return_point}, release it stably"
 },
 {
  role:"verifier",
  start:34.2,
  end:35.75,
  summary:"Check that the orange rests on the tray and the gripper has cleared it.",
  frames:[
   {"id":4,"label":"Episode start · Tick 2","tick":2,"note":"Target ⟨159, 103⟩"},
   {"id":26,"label":"Release · Tick 419","tick":419,"note":"Open command active"},
   {"id":29,"label":"Verified · Tick 466","tick":466,"note":"Restored ⟨159, 105⟩"}
  ],
  source:"RGB-D return offset · 6.3 mm (tolerance 25 mm)",
  checks:[
   ["object_identity","The front view shows the orange back on the tray."],
   ["goal_relation","Orange sits at ⟨159, 105⟩ vs episode-start ⟨159, 103⟩ (≈ 6.3 mm displacement) with gripper fully open."],
   ["temporal_stability","Orange remains stationary and stably supported across the post-release confirmation window."]
  ]
 },
 {
  role:"planning",
  start:35.7865,
  end:35.80,
  summary:"Read confirmed orange restoration from scene memory and ground the blue bowl grasp point.",
  frames:[
   {"id":29,"label":"Post-return · Tick 466","tick":466,"note":"Bowl ⟨139, 179⟩"}
  ],
  held:"none",
  completed:1,
  plan:["grasp_bowl","place_bowl_plate"],
  next:"grasp the blue bowl at {current.bowl.grasp_point} and lift it clear of the table"
 },
 {
  role:"planning",
  start:44.34,
  end:44.40,
  summary:"Prepare the plate target. The gripper must lift the bowl before transport.",
  frames:[
   {"id":35,"label":"Approach · Tick 584","tick":584,"note":"At bowl rim"},
   {"id":36,"label":"Closing · Tick 595","tick":595,"note":"Close command active"},
   {"id":38,"label":"Lift · Tick 635","tick":635,"note":"Lifting the bowl"}
  ],
  held:"bowl",
  completed:2,
  plan:["place_bowl_plate"],
  next:"place the blue bowl on the purple plate at {current.plate.placement_point} and release it stably"
 },
 {
  role:"verifier",
  start:53.24,
  end:53.48,
  summary:"Confirm blue bowl stably seated on the purple plate and orange restored prior to placement.",
  frames:[
   {"id":4,"label":"Start · Tick 2","tick":2,"note":"Initial scene"},
   {"id":29,"label":"Restored · Tick 466","tick":466,"note":"Orange back"},
   {"id":41,"label":"Final · Tick 694","tick":694,"note":"Bowl on plate"}
  ],
  source:"Front camera · placement and restoration order verified",
  checks:[
   ["object_identity","Blue bowl seated on purple plate while restored orange remains undisturbed on the tray."],
   ["goal_relation","Orange returned to its episode-start spot before the blue bowl was released on the purple plate."],
   ["temporal_stability","Both the blue bowl on the purple plate and the restored orange remain stationary after release."]
  ]
 },
];

$('calls').innerHTML=annotationsByTime.map((c,i)=>`<button data-call="${i}" style="--role:${rRoleCol[c.role]}"><i>${pad(i+1)}</i><span>${rRoles[c.role]}</span><small>${fmtSec(c.end)}</small></button>`).join('');
$('r-switches').innerHTML=['Overview','VLA & Binder','Checks'].map((x,i)=>`<button data-panel="${i}">${x}</button>`).join('');

const rPlot=$('plot'),rG=rPlot.getContext('2d'),zCurve=new Path2D();
const zMin=0.14,zMax=0.47;
D.ticks.forEach((tk,j)=>{
 const px=2+(tk[0]/56)*955;
 const py=132-((tk[4]-zMin)/(zMax-zMin))*120;
 zCurve[j?'lineTo':'moveTo'](px,clamp(py,8,132));
});
const closeBands=[[16.266,32.1998],[44.3338,51.4641]];
let lastLabel='',rPanel=0,lastTickIdx=-2,lastInspectKey='';

const gripperSVG=mm=>{
 const h=clamp(mm/82,0,1)*36+1,xL=(65-h-9).toFixed(1),xR=(65+h).toFixed(1),iL=(65-h).toFixed(1),iR=(65+h).toFixed(1);
 return `<svg viewBox="0 0 130 82" role="img" aria-label="Gripper opening ${mm.toFixed(1)} mm"><rect x="59" y="2" width="12" height="14" rx="3" fill="currentColor"/><rect x="12" y="13" width="106" height="15" rx="5" fill="currentColor"/><rect x="19" y="18.5" width="92" height="4" rx="2" fill="var(--card)" opacity=".45"/><rect x="${xL}" y="25" width="9" height="33" rx="3.5" fill="currentColor"/><rect x="${xR}" y="25" width="9" height="33" rx="3.5" fill="currentColor"/><path d="M${iL} 54v19M${iR} 54v19M${iL} 68H${iR}" fill="none" stroke="var(--action)" stroke-width="2.2" stroke-linecap="round"/></svg>`;
};
function drawTelemetry(t){
 const tkIdx=D.ticks.findLastIndex(r=>r[0]<=t);
 const tk=D.ticks[tkIdx];
 const reqIdx=at(D.req,t);
 const req=D.req[reqIdx];
 const x=2+955*clamp(t/56,0,1);
 rG.clearRect(0,0,960,140);
 rG.lineWidth=2;rG.strokeStyle='#9586ba48';
 for(let j=0;j<3;j++){rG.beginPath();rG.moveTo(0,12+j*60);rG.lineTo(960,12+j*60);rG.stroke()}
 closeBands.forEach(([a,b])=>{
  rG.fillStyle='#0bae9a22';
  rG.fillRect(2+a/56*955,0,(b-a)/56*955,140);
 });
 rG.save();rG.setLineDash([5,5]);rG.strokeStyle='#ae5416aa';rG.lineWidth=2;
 const sx=2+25.9816/56*955;rG.beginPath();rG.moveTo(sx,0);rG.lineTo(sx,140);rG.stroke();rG.restore();
 rG.lineWidth=4;rG.strokeStyle='#8475b984';rG.stroke(zCurve);
 rG.save();rG.beginPath();rG.rect(0,0,x,140);rG.clip();rG.strokeStyle='#0bae9a';rG.stroke(zCurve);rG.restore();
 rG.fillStyle='#9363ed';rG.fillRect(x-2,0,4,140);
 const phaseLabel=t<4.65?'Ready':t<revision?'Source task':t<restored?'Restoring orange':t<complete?'Revised goal':'Complete';
 if(tkIdx===lastTickIdx&&lastLabel===phaseLabel&&$('sessionTime')){
  $('sessionTime').textContent=fmtSec(t);
  return;
 }
 lastTickIdx=tkIdx;lastLabel=phaseLabel;
 $('stepBack').disabled=tkIdx<=0;
 $('stepNext').disabled=tkIdx>=D.ticks.length-1;
 const tickNo=tk?tk[1]:0;
 $('clocks').innerHTML=`<span>Session <b id="sessionTime">${fmtSec(t)}</b></span><span>Control tick <b>${tickNo} / 702</b></span><span>VLA block <b>${req?.block?'#'+pad(req.block)+' / 38':'—'}</b></span><span>RTT <b>${req?Math.round(req.rtt)+' ms':'—'}</b></span><strong>${phaseLabel}</strong>`;
 const cmd=tkIdx>=0&&TEL?.cmds?.[tkIdx];
 $('commands').textContent=cmd?'Action (8D · 7 joints + grip)   [ '+fixed(cmd,4)+' ]':'Awaiting first control tick.';
 if(!tk){
  $('sample').textContent='Pre-execution · awaiting command';
  $('width').textContent='80.2 mm · OPEN';
  $('pose').innerHTML=`${gripperSVG(80.2)}<small>Gripper width</small><b>80.2 mm · OPEN</b>`;
  $('values').innerHTML='<small>End effector · XYZ (m)</small><b>0.5746  -0.0360  0.4527</b><small>Quaternion · XYZW</small><b>-0.9165  -0.3817  0.0953  0.0724</b>';
  return;
 }
 const mm=tk[6],closed=!!tk[5];
 $('sample').textContent=`${tkIdx===D.ticks.length-1?"Last sample · "+fmtSec(tk[0]):"Control tick "+tk[1]+" · 15 Hz sync"} · EEF Z ${tk[4].toFixed(3)} m`;
 $('width').textContent=`Z ${tk[4].toFixed(3)} m · ${mm.toFixed(1)} mm`;
 $('pose').innerHTML=`${gripperSVG(mm)}<small>Width · command</small><b>${mm.toFixed(1)} mm · ${closed?'CLOSE':'OPEN'}</b>`;
 const quat=TEL?.quats?.[tkIdx]||[-0.9165,-0.3817,0.0953,0.0724];
 $('values').innerHTML=`<small>End effector · XYZ (m)</small><b>${fixed([tk[2],tk[3],tk[4]],4)}</b><small>Quaternion · XYZW</small><b>${fixed(quat,4)}</b>`;
}

function invalidationHTML(){
 return `<div class="chunk-bar"><div class="chunk-bar-head"><strong>Action-queue invalidation · Block #17 → Block #18</strong><span>4/16 rows sent (ticks 315–318) · 12 stale rows cleared</span></div><div class="chunk-slots">${Array.from({length:16},(_,k)=>`<i class="${k<4?'sent':'cleared'}">${k<4?k+1:'×'}</i>`).join('')}</div></div>`;
}
function latencyHTML(){
 const nodes=[['0 ms','Speech end','Qwen-Omni VAD'],['255 ms','Task accepted','robot_revise_task → v2'],['≈470 ms','First new action','Block #18 · tick 322'],['≈657 ms','Return motion','Orange retracts to tray']];
 return `<div class="latency-strip">${nodes.map(([ms,a,b])=>`<div class="latency-node"><strong>${ms}</strong><b>${a}</b><small>${b}</small></div>`).join('')}</div>`;
}
const rOpNames={grasp_orange:'Grasp orange',place_orange_plate:'Place orange on plate',restore_orange:'Return orange to start',grasp_bowl:'Grasp blue bowl',place_bowl_plate:'Place bowl on plate'};
const rPrettyOp=s=>rOpNames[s]||s.replaceAll('_',' ').replace(/^\w/,c=>c.toUpperCase());
const rPrettyHeld=s=>!s||s==='none'?'Nothing':s.replaceAll('_',' ').replace(/^\w/,c=>c.toUpperCase());
const rPrettySub=s=>esc(s)
 .replace('{current.orange.grasp_point}','<span class="coord-chip">Orange grasp ⟨159, 103⟩</span>')
 .replace('{episode_start.orange.return_point}','<span class="coord-chip">Episode-start orange ⟨159, 103⟩</span>')
 .replace('{current.plate.placement_point}','<span class="coord-chip">Purple plate ⟨143, 123⟩</span>')
 .replace('{current.bowl.grasp_point}','<span class="coord-chip">Blue bowl grasp ⟨139, 179⟩</span>');
// A camera request and a gripper command need not coincide with contact.
const samplesByTick=new Map(D.ticks.map(row=>[row[1],row]));
function renderEvidence(c,pending=false){
 let html=`<div class="evidence">${c.frames.map(f=>{const sample=samplesByTick.get(f.tick);return `<div><div class="ev-pair"><img loading="lazy" decoding="async" src="replay/policy/${String(f.id).padStart(5,'0')}_main.jpg" alt="${f.label} main"><img loading="lazy" decoding="async" src="replay/policy/${String(f.id).padStart(5,'0')}_wrist.jpg" alt="${f.label} wrist"></div><b>${f.label}</b><span>${sample[6].toFixed(1)} mm</span><small>Z ${sample[4].toFixed(3)} m · ${f.note}</small></div>`}).join('')}</div>`;
 if(c.showInvalidation)html+=invalidationHTML();
 if(c.showLatency)html+=latencyHTML();
 if(c.role==='wording')html+=kv('Spoken request',c.request)+kv('Normalized task',c.normalized);
 if(c.role==='planning'){
  const held=rPrettyHeld(c.held),doneN=c.completed;
  const steps=c.plan.map(p=>`<span class="plan-step">${esc(rPrettyOp(p))}</span>`).join('<span class="plan-arrow">→</span>');
  html+=kvHTML('Observed state',`<span class="badge info">Holding: ${esc(held)}</span> <span class="badge ok">${doneN} stage${doneN===1?'':'s'} completed</span>${pending?' <span class="badge warn">Executing…</span>':''}`)+kvHTML('Remaining plan',`<div class="plan-flow">${steps}</div>`)+kvHTML('Next subgoal',`<b>${rPrettySub(c.next)}</b>`);
 }
 if(c.role==='verifier'){
  html+=kvHTML('Stage decision',pending?'<span class="badge warn">Verifying stability…</span>':'<span class="badge ok">✓ confirmed</span>')+kv('Geometry check',c.source)+c.checks.map(([name,evidence])=>kvHTML(name.replaceAll('_',' ').replace(/^\w/,s=>s.toUpperCase()),`<span class="badge ${pending?'warn':'ok'}">${pending?'checking':'✓ pass'}</span> <span>${esc(evidence)}</span>`)).join('');
 }
 return html;
}
function drawInspector(t){
 const ci=annotationsByTime.findLastIndex(c=>c.start<=t+.00001),c=annotationsByTime[ci];
 const reqIdx=at(D.req,t),req=D.req[reqIdx];
 const pending=c&&t<c.end;
 const key=[ci,pending,rPanel,rPanel===1?reqIdx:0,rPanel===2?t>=complete?4:t>=35.75?2:t>=25.9816?1:0:0].join('|');
 if(key===lastInspectKey)return;
 lastInspectKey=key;
 all('#calls button').forEach((b,j)=>{b.classList.toggle('on',j===ci);b.setAttribute('aria-pressed',j===ci)});
 all('#r-switches button').forEach((b,j)=>{b.classList.toggle('on',j===rPanel);b.setAttribute('aria-pressed',j===rPanel)});
 $('toCall').textContent=c?`Inspect ${rRoles[c.role]} · Call ${pad(ci+1)} / 09 ↓`:'Explore all nine agent calls ↓';
 const nav=c?`<div class="dec-nav"><span>${fmtSec(c.start)} → ${pending?'in progress':fmtSec(c.end)}</span><button data-call="${ci-1}" ${ci<=0?'disabled':''} aria-label="Previous call">‹</button><button data-call="${ci+1}" ${ci>=annotationsByTime.length-1?'disabled':''} aria-label="Next call">›</button></div>`:'<span>Select any call above</span>';
 $('decision').innerHTML=`<div class="dec-head"><strong>${c?`${rRoles[c.role]} Agent · ${pad(ci+1)} / 09`:'Before the first agent call'}</strong>${nav}</div><p>${c?c.summary:'End-to-end online trial: Calls 01–03 execute the original task, and Calls 04–09 handle the mid-grasp revision.'}</p>`;
 let html='';
 if(rPanel===1){
  const cur=Math.max(0,reqIdx);
  const r=D.req[cur],spec=subgoalSpecs[r.prompt]||{text:r.prompt,ref:'Point Grounding'};
  const plainSub=spec.text.replaceAll('&lt;','<').replaceAll('&gt;','>');
  html=`<div class="pager"><button data-req="${cur-1}" ${cur<=0?'disabled':''}>‹ Previous</button><strong>π0.5 · #${pad(r.block)} / 38</strong><button data-req="${cur+1}" ${cur>=D.req.length-1?'disabled':''}>Next ›</button></div>`;
  html+=kvHTML('Reference Binder',`<span class="coord-chip">${esc(spec.ref)}</span>`)+kv('Active subgoal',plainSub)+kv('Request timing',`${fmtSec(r.t)} · tick ${r.tick} · RTT ${r.rtt.toFixed(1)} ms`);
 }else if(rPanel===2){
  const done=t>=complete;
  const mk=(ok,txt)=>`<span class="badge ${ok?'ok':'info'}">${ok?'✓ pass':'pending'}</span> <span>${esc(txt)}</span>`;
  html=[
   kvHTML('Mid-grasp revision accepted',mk(t>=25.9816,t>=25.9816?'Revised task supersedes original at 25.98 s':'Waiting for voice switch')),
   kvHTML('Stale action queue cleared',mk(t>=25.9816,t>=25.9816?'Block #17 (4/16 sent, 12 cleared) → Block #18':'Not triggered yet')),
   kvHTML('Orange restored to start',mk(t>=35.75,t>=35.75?'⟨159, 105⟩ vs start ⟨159, 103⟩ (≈ 6.3 mm)':'Pending return')),
   kvHTML('Bowl placed on purple plate',mk(done,done?'Released and stably supported on the plate':'Pending placement')),
   kvHTML('Restoration order verified',mk(done,done?'Orange restored before the bowl was released':'Pending completion'))
  ].join('')+invalidationHTML()+latencyHTML();
 }else if(!c){
  html=`<button data-call="0" class="first-call">Jump to Call 01 (Wording) at 4.56 s →</button>`;
 }else{
  html=renderEvidence(c,pending);
 }
 $('detail').innerHTML=html;$('detail').scrollTop=0;
}
const cloudImg=ctx.createImageData(640,360),pixels=new Uint32Array(cloudImg.data.buffer),depths=new Float32Array(pixels.length);
let yaw=-.15,pitch=.08,drag=null,frame=-1,cloudFailure=false;
function draw3d(force=false){
 const cloud=window.CLOUD;if(!cloud)return;
 const k=Math.max(0,cloud.ts.findLastIndex(x=>x<=v.currentTime));
 if(k===frame&&!force)return;
 frame=k;
 const u=atob(cloud.frames[k]),a=Math.cos(yaw),b=Math.sin(yaw),d=Math.cos(pitch),e=Math.sin(pitch);
 depths.fill(99);pixels.fill(0xff241918);
 for(let j=0;j<72;j++)for(let i=0;i<128;i++){
  const h=(j*128+i)*5,z=(u.charCodeAt(h)+256*u.charCodeAt(h+1))*.001;
  if(!z||z>1.78)continue;
  const x=(5*i+2-320.029)*z/455.717,y=(5*j+2-185.018)*z/455.640,dz=z-1.14,x0=a*x+b*dz,z0=a*dz-b*x,y0=d*y-e*z0,Z=d*z0+e*y+1.14;
  if(Z<.1)continue;
  const X=Math.round(320+440*x0/Z),Y=Math.round(180+440*y0/Z),r=clamp(Math.round(2.55/Z),1,4);
  if(X<r||Y<r||X>=640-r||Y>=360-r)continue;
  const color=(255<<24)|(u.charCodeAt(h+4)<<16)|(u.charCodeAt(h+3)<<8)|u.charCodeAt(h+2);
  for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){
   const q=(Y+yy)*640+X+xx;if(Z<depths[q]){pixels[q]=color;depths[q]=Z}
  }
 }
 ctx.putImageData(cloudImg,0,0);
}
cv.onpointerdown=e=>{if(view!==4)return;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
cv.onpointermove=e=>{if(view===4&&drag){yaw=drag[2]+(e.clientX-drag[0])*.008;pitch=clamp(drag[3]+(e.clientY-drag[1])*.008,-1.3,1.3);draw3d(true)}};
cv.onlostpointercapture=()=>drag=null;
function note(){
 const msg=view===4?(window.CLOUD?'Drag to rotate':cloudFailure?'Point cloud unavailable':'Loading 3D…'):aux.readyState<2?'Loading…':view===3?'Depth · 0.3–1.3 m':'';
 const str=[msg,v.currentTime>51.6?'Last sensor frame':''].filter(Boolean).join(' · ');
 $('viewnote').hidden=!str;if(str!==$('viewnote').textContent)$('viewnote').textContent=str;
}
function drawSensor(){
 if(view>0&&view<4&&aux.readyState>=2&&!aux.seeking)ctx.drawImage(aux,0,360*(view-1),640,360,0,0,640,360);
}
function sync(force=false){
 if(!view||view===4){aux.pause();return}
 const now=Math.min(v.currentTime,51.6);
 if(aux.preload==='none'){aux.preload='auto';aux.load()}
 if(aux.readyState===0)return;
 if(!aux.seeking&&Math.abs(now-aux.currentTime)>(force ? .012 : .115))aux.currentTime=now;
 aux.playbackRate=v.playbackRate;
 if(v.paused||v.seeking||v.currentTime>=51.6)aux.pause();
 else if(aux.paused&&aux.readyState>1)aux.play().catch(()=>{});
 drawSensor();
}
aux.onloadedmetadata=()=>sync(true);
aux.onseeked=()=>{if(view>0&&view<4){sync(v.paused);note()}};
aux.onloadeddata=()=>{sync(true);note()};
function setView(i){
 view=i;all('#viewdock button').forEach(b=>{const on=+b.dataset.cam===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});cv.hidden=!i;cv.classList.toggle('e-drag',i===4);
 $('markswitch').disabled=i!==0;$('restore').hidden=!i;$('viewnote').hidden=!i;
 if(i===4){
  if(!window.CLOUD&&!cloudLoading){
   cloudLoading=true;const s=document.createElement('script');s.src='replay/clouds.js';
   s.onload=()=>{if(view===4){note();draw3d(true)}};
   s.onerror=()=>{cloudFailure=true;note()};document.head.append(s);
  }
  draw3d(true)
 }
 sync(true);render(true);
}
function state(){
 $('play').innerHTML=icon(v.paused?'play':'pause');
 $('sound').innerHTML=icon(v.muted?'mute':'audio');
 $('sound').setAttribute('aria-label',v.muted?'Unmute':'Mute');
 $('bigplay').hidden=!v.paused||!!view||(time()>0&&!v.ended);
 $('captions').classList.toggle('off',!cc);
 $('captions').setAttribute('aria-pressed',cc);
 $('markswitch').classList.toggle('on',annotations);
 $('markswitch').setAttribute('aria-pressed',annotations);
 all('#speeds button').forEach(b=>b.classList.toggle('on',+b.dataset.rate===v.playbackRate));
 $('rate').textContent=v.playbackRate+'×';
}
function render(){
 const t=time();drawRollout(t);drawTelemetry(t);drawInspector(t);
 $('elapsed').style.width=t/56*100+'%';$('time').value=t;
 const line=cc&&capt.find(r=>r[0]<=t&&r[1]>t);
 $('cc').hidden=!line;
 if(line&&$('cc').dataset.text!==line[3]){
  $('cc').dataset.text=line[3];
  $('cc').innerHTML='<b>'+(line[2]?'SHINE':'USER')+'</b>'+line[3];
 }
 if(view===4)draw3d();
 if(view)note();
}
function seek(t){
 memIdx=2;
 const target=clamp(t,0,56);
 if(v.readyState<1){pendingSeek=target;if(v.preload==='none'){v.preload='metadata';v.load()}}
 else{pendingSeek=null;v.currentTime=target}
 sync(true);render();state();
}
v.onloadedmetadata=()=>{
 if(pendingSeek!==null){const target=pendingSeek;pendingSeek=null;v.currentTime=target}
 render();state();
};
function start(){v.play().catch(()=>{v.controls=true})}
function loop(){render();sync();if(!v.paused)raf=requestAnimationFrame(loop)}
v.onplay=()=>{
 memIdx=2;
 document.querySelectorAll('video:not([data-aux])').forEach(el=>el.pause());
 cancelAnimationFrame(raf);state();loop()
};
v.onpause=()=>{cancelAnimationFrame(raf);state();sync(true);render()};
v.onended=state;v.onvolumechange=state;v.onloadeddata=render;
v.onseeked=()=>{state();sync(true);render()};
v.ontimeupdate=render;v.onwaiting=()=>aux.pause();v.onratechange=()=>{state();sync()};
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO'&&!e.target.hasAttribute('data-aux'))v.pause()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
const toggle=()=>v.paused?start():v.pause();
$('play').onclick=$('bigplay').onclick=v.onclick=toggle;
cv.onclick=()=>{if(view!==4)toggle()};
$('prior').onclick=()=>seek(phaseTimes[Math.max(0,prevStage()-1)]);
$('after').onclick=()=>seek(phaseTimes[Math.min(phaseTimes.length-1,prevStage()+1)]);
$('replay').onclick=()=>{seek(0);start()};
$('markswitch').onclick=()=>{annotations=!annotations;state();render()};
$('captions').onclick=()=>{cc=!cc;state();render()};
$('sound').onclick=()=>{v.muted=!v.muted;state()};
$('rate').onclick=()=>v.playbackRate=v.playbackRate===2 ? .5 : v.playbackRate*2;
$('restore').onclick=()=>{setView(0);state()};
$('full').onclick=()=>{
 const left=root.querySelector('.left');
 if(document.fullscreenElement)document.exitFullscreen();
 else if(left.requestFullscreen)left.requestFullscreen().catch(()=>v.webkitEnterFullscreen?.());
 else v.webkitEnterFullscreen?.()
};
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {cam,rate,t,event,call,panel,req,mem}=b.dataset;
 if(cam!=null){setView(+cam);state()}
 if(rate!=null)v.playbackRate=+rate;
 if(t!=null){seek(+t);if(b.classList.contains('jump'))start()}
 if(event!=null)seek(stepEvents[+event][0]+.0001);
 if(call!=null&&annotationsByTime[+call]){
  v.pause();
  seek(annotationsByTime[+call].end+.001);
 }
 if(panel!=null){rPanel=+panel;lastInspectKey='';drawInspector(time())}
 if(mem!=null){if(+mem!==2)v.pause();memIdx=+mem;priorCard='';drawRollout(time())}
 if(req!=null){const idx=clamp(+req,0,D.req.length-1);v.pause();seek(D.req[idx].t+.001)}
});
$('plot').onclick=e=>{v.pause();const r=e.currentTarget.getBoundingClientRect();seek(clamp((e.clientX-r.left)/r.width,0,1)*56)};
$('stepBack').onclick=()=>{v.pause();const i=Math.max(0,lastTickIdx-1);seek(D.ticks[i][0]+.001)};
$('stepNext').onclick=()=>{v.pause();const i=Math.min(D.ticks.length-1,Math.max(0,lastTickIdx+1));seek(D.ticks[i][0]+.001)};
const focusEl=(sec,target)=>{v.pause();sec.scrollIntoView({block:'start'});target?.focus({preventScroll:true})};
$('toCall').onclick=()=>focusEl(root.querySelector('.inspect'),root.querySelector('#calls .on')||root.querySelector('#calls button'));
$('toVideo').onclick=()=>focusEl(root.querySelector('.execution'),$('play'));
$('time').oninput=e=>seek(+e.target.value);
$('time').onpointermove=e=>{
 const box=$('time').getBoundingClientRect(),x=clamp((e.clientX-box.left)/box.width,0,1);
 $('hover').hidden=false;$('hover').style.left=clamp(x*100,6,94)+'%';$('hover').textContent=stamp(x*56);
};
$('time').onpointerleave=()=>$('hover').hidden=true;
const bar=$('phases');
bar.onclick=e=>{if(e.target.dataset.phase)seek(phaseTimes[+e.target.dataset.phase])};
bar.onkeydown=e=>{if(e.target.dataset.phase&&['Enter',' '].includes(e.key)){e.preventDefault();seek(phaseTimes[+e.target.dataset.phase])}};
all('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
const figure=document.getElementById('e-full');
document.querySelectorAll('.paper-panel .e-open').forEach(b=>b.onclick=e=>{
 const panel=b.closest('figure'),img=panel.querySelector('img');
 v.pause();
 figure.querySelector('img').src=img.src;
 figure.querySelector('img').alt=img.alt;
 figure.querySelector('strong').textContent=panel.id==='construction'?'Data construction':'SHINE agent harness';
 figure.dataset.panel=panel.id;
 figure.showModal();
 const rect=figure.getBoundingClientRect();
 figure.style.setProperty('--click-x',e.detail?clamp(e.clientX-rect.left,0,rect.width)+'px':'50%');
 figure.style.setProperty('--click-y',e.detail?clamp(e.clientY-rect.top,0,rect.height)+'px':'50%');
});
figure.querySelector('button').onclick=()=>figure.close();
figure.onclick=e=>{if(e.target===figure)figure.close()};
stageSetup();setView(0);state();
const atTime=Number(new URLSearchParams(location.search).get('at'));
if(atTime>0)seek(atTime);
host.addEventListener('demo-show',()=>{if(v.preload==='none')v.preload='metadata';priorEvent=-1;priorCard='';render()});
root.querySelectorAll('link').forEach(el=>{el.onload=()=>{priorEvent=-1;render()}});
})();
