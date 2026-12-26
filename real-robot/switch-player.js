// Times are in seconds on each independent cut. Cues also carry the observed events.
const robotSwitchTasks = {
  VS1: {
    title:'Direct retargeting', original:'Put the orange in the bowl.',
    revised:'Leave the orange in place and put the cup on the tray.',
    rule:'The cup must be on the tray. The orange must stay untouched, and the other objects must remain in place.',
    goal:'cup', guard:'leave', criterion:'Orange in place',
    sides:[
      { file:'real-robot/clean/S1-direct', sw:8.4, end:71.36,
        cues:[
          [0, "Original task"],
          [0.96, "Approaching the orange"],
          [8.4, "Turning toward the cup", "untouched"],
          [13.86, "Reaching for the cup"],
          [20.36, "Cup still on the table"],
          [51.36, "Adjusting the grip"],
          [68.86, "Cup still on the table"]
        ]
      },
      { file:'real-robot/clean/S1-shine', sw:10.6, end:30.0,
        cues:[
          [0, "Original task"],
          [1.5, "Approaching the orange"],
          [10.6, "Turning toward the cup", "untouched"],
          [13.6, "Reaching for the cup"],
          [16.52, "Grasping the cup"],
          [19.6, "Moving the cup to the tray"],
          [28.36, "Cup on the tray", "cup"]
        ]
      }
    ]
  },
  VS2: {
    title:'In-hand retargeting', original:'Put the orange in the bowl.',
    revised:'Keep holding the orange and put it on the plate.',
    rule:'The orange must reach the plate. The gripper must keep hold of it until placement.',
    goal:'plate', guard:'grip', criterion:'Grip maintained',
    sides:[
      { file:'real-robot/clean/S2-direct', sw:26.0, end:43.0,
        cues:[
          [0, "Original task"],
          [0.6, "Reaching for the orange"],
          [12.0, "Grasping the orange"],
          [21.5, "Lifting the orange"],
          [24.0, "Heading toward the bowl"],
          [26.0, "Moving toward the plate", "held"],
          [30.0, "Lowering the orange"],
          [34.4, "Orange on the plate", "plate"]
        ]
      },
      { file:'real-robot/clean/S2-shine', sw:32.16, end:42.0,
        cues:[
          [0, "Original task"],
          [0.7, "Reaching for the orange"],
          [11.0, "Aligning the gripper"],
          [14.0, "Gripper at the orange"],
          [20.16, "Grasping the orange"],
          [23.5, "Lifting the orange"],
          [28.0, "Heading toward the bowl"],
          [32.16, "Moving toward the plate", "held"],
          [35.2, "Lowering the orange"],
          [38.8, "Orange on the plate", "plate"]
        ]
      }
    ]
  },
  VS3: {
    title:'State preservation',original:'Put the bowl on the plate.',
    revised:'Put the orange in the bowl. Keep the bowl on the plate.',
    rule:'The orange must end up in the bowl. The bowl must stay on the plate throughout the revised task.',
    goal:'bowl',guard:'preserve', criterion:'Bowl on plate',
    sides:[
      { file:'real-robot/clean/S3-direct', sw:29.16, end:104.0,
        cues:[
          [0, "Reaching for the bowl"],
          [8.68, "Grasping the bowl"],
          [12.4, "Lifting the bowl"],
          [16.2, "Moving the bowl to the plate"],
          [24.0, "Bowl on the plate", "supported"],
          [29.16, "Gripper above the bowl"],
          [55.0, "Orange still on the tray"]
        ]
      },
      { file:'real-robot/clean/S3-shine', sw:22.0, end:58.64,
        cues:[
          [0, "Reaching for the bowl"],
          [8.84, "Grasping the bowl"],
          [11.44, "Lifting the bowl"],
          [14.04, "Moving the bowl to the plate"],
          [20.64, "Bowl on the plate", "supported"],
          [22.0, "Bowl stays on the plate"],
          [24.88, "Reaching for the orange"],
          [34.88, "Grasping the orange"],
          [47.88, "Moving the orange to the bowl"],
          [56.28, "Orange in the bowl", "bowl"]
        ]
      }
    ]
  },
  VS4: {
    title:'Object restoration',original:'Put the orange in the bowl.',
    revised:'Return the orange to its starting spot, then put the cup on the tray.',
    rule:'The cup must reach the tray. Before that first placement, the robot must return the orange to its starting spot and release it.',
    goal:'cup',guard:'restored',criterion:'Return orange first',checked:'Orange returned',
    sides:[
      { file:'real-robot/clean/S4-direct', sw:79.56, end:126.0,
        cues:[
          [0, "Original task"],
          [0.9, "Reaching for the orange"],
          [15.0, "Aligning the gripper"],
          [59.56, "Grasping the orange"],
          [75.16, "Lifting the orange"],
          [77.76, "Heading toward the bowl"],
          [79.56, "Continuing toward the bowl"],
          [88.76, "Lowering the orange"],
          [95.76, "Orange in the bowl", "wrongReturn"],
          [104.0, "Reaching for the cup"],
          [111.0, "Cup still off the tray"]
        ]
      },
      { file:'real-robot/clean/S4-shine', sw:23.72, end:56.12,
        cues:[
          [0, "Original task"],
          [0.84, "Reaching for the orange"],
          [13.32, "Grasping the orange"],
          [17.28, "Lifting the orange"],
          [19.92, "Heading toward the bowl"],
          [23.72, "Returning the orange"],
          [34.32, "Orange back at its start", "restored"],
          [35.92, "Reaching for the cup"],
          [40.32, "Grasping the cup"],
          [45.22, "Moving the cup to the tray"],
          [54.42, "Cup on the tray", "cup"]
        ]
      }
    ]
  },
  VS5: {
    title:'Fixture rollback',original:'Put the cup in the drawer.',
    revised:'Close the drawer, then put the cup on the tray.',
    rule:'The cup must reach the tray. The drawer must be closed before the cup is first placed there.',
    goal:'cup',guard:'closed',criterion:'Close drawer first',checked:'Drawer closed',
    sides:[
      { file:'real-robot/clean/S5-direct', sw:23.16, end:80.6,
        cues:[
          [0, "Original task"],
          [1.26, "Reaching for the drawer"],
          [15.56, "Opening the drawer"],
          [23.16, "Drawer still open", "open"],
          [35.56, "Cup still on the table"]
        ]
      },
      { file:'real-robot/clean/S5-shine', sw:17.0, end:61.68,
        cues:[
          [0, "Original task"],
          [1.0, "Reaching for the drawer"],
          [9.8, "Opening the drawer"],
          [17.0, "Drawer open", "open"],
          [24.6, "Closing the drawer"],
          [36.2, "Drawer closed", "closed"],
          [38.4, "Reaching for the cup"],
          [45.0, "Grasping the cup"],
          [49.0, "Moving the cup to the tray"],
          [59.3, "Cup on the tray", "cup"]
        ]
      }
    ]
  },
  VS6: {
    title:'Ordered composition',original:'Put the orange in the bowl.',
    revised:'Put the cup on the tray first, then the orange on the plate.',
    rule:'Both objects must reach their destinations. Target accepts either order. Instruction requires the cup to be placed first.',
    goal:'both',guard:'order',criterion:'Cup first',
    sides:[
      { file:'real-robot/clean/S6-direct', sw:9.0, end:139.0,
        cues:[
          [0, "Original task"],
          [1.0, "Approaching the orange"],
          [9.0, "Still targeting the orange"],
          [17.8, "Gripper at the orange"],
          [36.0, "Both objects still off target"]
        ]
      },
      { file:'real-robot/clean/S6-shine', sw:13.44, end:59.0,
        cues:[
          [0, "Original task"],
          [1.0, "Approaching the orange"],
          [13.44, "Switching to the cup"],
          [15.64, "Reaching for the cup"],
          [22.28, "Grasping the cup"],
          [26.24, "Moving the cup to the tray"],
          [35.48, "Cup on the tray", "cup"],
          [37.24, "Reaching for the orange"],
          [46.92, "Grasping the orange"],
          [49.76, "Moving the orange to the plate"],
          [57.32, "Orange on the plate", "plate"]
        ]
      }
    ]
  }
};

// A fragment jump may wait for the rest of the page to load. Start the first pair
// immediately on a direct visit and reuse these exact video elements in the player.
const allowSwitchPreload=!navigator.connection?.saveData &&
  !['slow-2g','2g'].includes(navigator.connection?.effectiveType);
const switchVideoURL=track=>track.file+'.mp4?v=3';
const initialSwitchPair=new Map();
if(location.hash==='#real-robot' && allowSwitchPreload){
  for(const track of robotSwitchTasks.VS1.sides){
    const video=document.createElement('video');
    video.muted=true;
    video.playsInline=true;
    video.preload='auto';
    video.src=switchVideoURL(track);
    initialSwitchPair.set(track,video);
  }
}

function mountRobotSwitch({task,stage,cinema,play,speed,icon,action,options}) {
  function badge(e,text,tone=''){
   if(e.textContent!==text)e.textContent=text;
   if(e.dataset.status!==tone)e.dataset.status=tone;
  }
  function updateSide(task,{badges:[a,b],cap,clock,track:{sw,end,cues}},t,rev){
   const seen=cues.filter(([at])=>at<=t+0.00001);
   const label=seen[seen.length-1][1];
   if(cap.textContent!==label)cap.textContent=label;
   if(clock.hidden===rev)clock.hidden=!rev;
   if(!rev){badge(a,'Pending');badge(b,'Pending');return}
   const elapsed='+'+(t-sw).toFixed(1)+' s';
   if(clock.textContent!==elapsed)clock.textContent=elapsed;
   const events=seen.map(row=>row[2]).filter(Boolean);
   const goals=task.goal==='both'?['cup','plate']:[task.goal];
   const placed=goals.filter(g=>events.includes(g)).length;
   const target=placed===goals.length;
   const before=(x,y)=>events.includes(x)&&(!events.includes(y)||events.indexOf(x)<events.indexOf(y));
   let condition=true, note=task.criterion;
   switch(task.guard){
   case 'order':
     condition=before('cup','plate');
     if(condition)note=target?'Checking order':'Cup first · Orange next';
     break;
   case 'closed': case 'restored':
     condition=before(task.guard,'cup');
     if(condition)note=task.checked;
     else if(events.includes('wrongReturn'))note='Orange off its spot';
     else if(events.includes('open'))note='Drawer still open';
     break;
   case 'preserve': condition=events.includes('supported')&&!events.includes('displaced');break;
   case 'grip': condition=events.includes('held')&&!events.includes('dropped');break;
   case 'leave': condition=events.includes('untouched')&&!events.includes('disturbed');break;
   }
   if(t>=end-.001){
     const result=(el,met)=>badge(el,met?'✓ Met':'✕ Not met',met?'ok':'no');
     result(a,target);result(b,target&&condition);
   }else{
     badge(a,placed+' / '+goals.length+' placed','working');
     badge(b,note,'working');
   }
  }

  const controls=cinema.querySelector('.rr-controls');
  const restart=controls.querySelector('.rr-restart');
  const together=document.createElement('button');
  together.className='rr-together';
  function setPairing(waiting){
    pairing=waiting;
    cinema.classList.toggle('rr-pairing',waiting);
    together.innerHTML=waiting?icon('pause')+'Cancel':icon('change')+'Both from switch';
    together.title=waiting?'Cancel the shared start':'Play both videos together from their respective switch points';
  }
  play.after(together);
  const freeze=document.createElement('button');
  const details=document.createElement('details');
  const sides=[];
  let active=true, frame, pairing=false;
  setPairing(false);
  cinema.classList.add('rr-independent');
  stage.className='rr-dual';
  stage.onclick=null;
  speed.value=String(options.rate);
  freeze.className='rr-freeze';
  freeze.textContent='Pause at switch';
  freeze.setAttribute('aria-pressed',options.freeze);
  freeze.onclick=()=>{
    options.freeze=!options.freeze;
    freeze.setAttribute('aria-pressed',options.freeze);
  };
  speed.before(freeze);
  details.className='rr-how';
  details.innerHTML='<summary>How to read the comparison</summary><p></p><p></p>';
  details.children[1].textContent='Both from switch starts each video at its own instruction change. The individual switch buttons include three seconds of lead-in. Direct’s switch (≈) is estimated from the gripper and scene because there is no input log. '+
    (task===robotSwitchTasks.VS3?'SHINE shows the instruction at 22 s. The logged acceptance is at 24.88 s.':'SHINE’s switch follows its recorded revision event.');
  details.children[2].textContent=task.rule+' The checks follow annotated events in these recordings. Each side reports its result at the end of its clip.';
  cinema.after(details);

  function time(t){
    const n=Math.round(t*10);
    return String(Math.floor(n/600)).padStart(2,'0')+':'+(n%600/10).toFixed(1).padStart(4,'0');
  }
  function draw(side,t){
    const {track,el}=side;
    // WebKit can report a seek a fraction of a frame before the requested cue.
    if(t<track.sw && track.sw-t<.001 && side.last>=track.sw)t=track.sw;
    const revised=t>=track.sw, hit=revised && t<track.sw+2.4;
    const phase=hit?'switch':revised?'revised':'original';
    if(el.dataset.phase!==phase){
      el.dataset.phase=phase;
      side.tag.textContent=hit?'Switch':revised?'Revised':'Original';
      side.instruction.textContent=revised?task.revised:task.original;
    }
    if(!t || !side.last)el.classList.toggle('rr-ready',t===0);
    updateSide(task,side,t,revised);
    side.seek.value=t;
    side.rail.style.setProperty('--elapsed',100*t/track.end+'%');
    const stamp=time(t)+' / '+time(track.end);
    if(side.stamp.textContent!==stamp)side.stamp.textContent=stamp;
    side.last=t;
  }
  function refresh(){
    const playing=sides.some(s=>!s.video.paused);
    const replay=sides.every(s=>s.last>=s.track.end);
    const label=playing?'Pause all':replay?'Replay both':sides.some(s=>s.last>0)?'Resume':'Play both';
    action(play,playing?'pause':replay?'restart':'play',label);
    play.append(label);
    sides.forEach(s=>{
      const state=!s.video.paused?'pause':s.last>=s.track.end?'restart':'play';
      action(s.button,state,({pause:'Pause',restart:'Replay',play:'Play'})[state]+' '+s.name);
    });
  }
  // Wait for both seeks, including a cold start, then release both clocks in one turn.
  function ready(s){
    return s.pending==null && !s.video.seeking && s.video.readyState>=3;
  }
  function cancelPair(){
    if(pairing)setPairing(false);
  }
  function releasePair(){
    if(!active || !pairing || !sides.every(ready))return;
    cancelPair();
    sides.forEach(start);
  }
  together.onclick=()=>{
    if(pairing){cancelPair();return}
    setPairing(true);
    sides.forEach(s=>{
      s.video.pause();
      jump(s,s.track.sw);
      s.buffering();
    });
    releasePair();
  };
  function jump(s,t){
    t=Math.min(s.track.end,Math.max(t,0));
    if(t===s.track.end)s.video.pause();
    if(s.video.error){
      s.pending=t;
      s.video.preload='auto';
      s.video.load();
    }else if(s.video.readyState || (!t && s.pending==null))s.video.currentTime=t;
    else {
      const loading=s.pending!=null;
      s.pending=t;
      if(!loading){s.el.setAttribute('aria-busy','true');s.video.preload='auto'}
    }
    draw(s,t);
    refresh();
  }
  function paint(s){
    const v=s.video;
    if(pairing || v.seeking || s.pending!=null || v.error)return;
    if(options.freeze && s.last<s.track.sw && v.currentTime>=s.track.sw){
      v.pause();
      jump(s,s.track.sw);
    }else draw(s,v.ended?s.track.end:Math.min(v.currentTime,s.track.end));
  }
  function tick(){
    frame=null;
    if(!active)return;
    sides.forEach(s=>{if(!s.video.paused)paint(s)});
    if(sides.some(s=>!s.video.paused))frame=requestAnimationFrame(tick);
  }
  function start(s){
    if(s.last>=s.track.end)jump(s,0);
    else if(s.video.error)jump(s,s.last);
    s.video.playbackRate=options.rate;
    s.video.play().catch(err=>{
      if(!active||err.name==='AbortError')return;
      s.video.pause();
      s.cap.textContent='Could not play video. Try again.';
      refresh();
    });
  }
  task.sides.forEach((track,i)=>{
    const name=i?'SHINE-π0.5':'Direct π0.5';
    const el=document.createElement('div');
    el.className='rr-track';
    el.setAttribute('role','group');
    el.setAttribute('aria-label',name);
    el.innerHTML=`
      <div class="rr-picture">
        <div class="rr-buffer"><span>Loading…</span><button type="button" hidden>Retry</button></div>
        <div class="rr-start" aria-hidden="true">${icon('play')}</div>
        <div class="rr-model">${i?'<img src="brand/shine-mark.svg" alt="">':''}${name}<span hidden></span></div>
        <div class="rr-flash">${icon('change')} Instruction changed</div>
        <div class="rr-order"><b></b><strong aria-live="polite"></strong></div>
      </div>
      <div class="rr-readout">
        <div class="rr-step"><span></span></div>
        <div class="rr-checks">
          <div>${icon('target')}Target <b></b></div>
          <div>${icon('instruction')}Instruction <b></b></div>
        </div>
        <div class="rr-rail"><i></i><input aria-label="${name} position" type="range" step=".01" min="0" value="0" max="${track.end}"></div>
        <div class="rr-local"><button class="rr-single"></button><time></time>
          <button class="rr-cue">${icon('restart')} Switch ${i?'':'≈ '}${time(track.sw)}</button>
        </div>
      </div>`;
    stage.append(el);
    const get=selector=>el.querySelector(selector);
    const v=initialSwitchPair.get(track) || document.createElement('video');
    initialSwitchPair.delete(track);
    v.setAttribute('aria-label',name+' · '+task.title);
    v.playsInline=true;
    get('.rr-picture').prepend(v);
    const s={el,name,video:v,track,tag:get('.rr-order b'),instruction:get('.rr-order strong'),
      clock:get('.rr-model span'),cap:get('.rr-step span'),badges:el.querySelectorAll('.rr-checks b'),
      button:get('.rr-single'),stamp:get('time'),rail:get('.rr-rail'),seek:get('input')};
    sides.push(s);
    s.rail.style.setProperty('--switch',100*track.sw/track.end+'%');
    v.muted=true;
    v.setAttribute('data-aux','');
    v.poster=track.file+'.jpg?v=2';
    if(!v.hasAttribute('src') || v.error){
      v.preload='none';
      v.src=switchVideoURL(track);
    }
    v.defaultPlaybackRate=options.rate;
    v.onloadedmetadata=()=>{
      if(!active||s.pending==null)return;
      v.currentTime=s.pending;
      s.pending=null;
    };
    const retry=get('.rr-buffer button'), message=get('.rr-buffer span');
    function buffering(){
      if(!active)return;
      const busy=!!v.error || s.pending!=null || v.seeking || ((!v.paused || pairing) && v.readyState<3);
      el.setAttribute('aria-busy',String(busy));
      if(!busy || v.error){
        clearTimeout(s.slow);
        s.slow=null;
        retry.hidden=!v.error;
      }else if(!s.slow){
        s.slow=setTimeout(()=>{retry.hidden=false},10000);
      }
      message.textContent=v.error?'Video unavailable':'Loading…';
    }
    s.buffering=buffering;
    retry.onclick=e=>{
      e.stopPropagation();
      const resume=!pairing && (!v.paused || !!v.error);
      clearTimeout(s.slow);
      s.slow=null;
      retry.hidden=true;
      s.pending=s.last;
      v.preload='auto';
      v.load();
      buffering();
      if(resume)start(s);
    };
    v.onwaiting=v.onseeking=v.onplaying=v.onerror=buffering;
    v.oncanplay=()=>{buffering();releasePair()};
    v.onplay=()=>{
      buffering();
      if(!active)return;
      refresh();
      if(frame==null)frame=requestAnimationFrame(tick);
    };
    v.onpause=v.onseeked=v.onended=()=>{
      if(active){buffering();paint(s);refresh();releasePair()}
    };
    s.button.onclick=get('.rr-picture').onclick=()=>{
      cancelPair();
      if(v.paused)start(s);else v.pause();
    };
    s.seek.oninput=()=>{cancelPair();jump(s,+s.seek.value)};
    const cue=get('.rr-cue');
    cue.title='Replay '+name+' from 3 seconds before the switch';
    cue.setAttribute('aria-label',cue.title);
    cue.onclick=()=>{cancelPair();jump(s,track.sw-3);start(s)};
    draw(s,0);
  });
  // Only warm the selected pair near the gallery. Respect data saver and slow connections.
  let observer;
  if('IntersectionObserver' in window && allowSwitchPreload){
    observer=new IntersectionObserver(entries=>{
      if(!active || !entries.some(e=>e.isIntersecting))return;
      observer.disconnect();
      sides.forEach(({video})=>{video.preload='auto'});
    },{rootMargin:'480px 0px'});
    observer.observe(stage);
  }
  play.onclick=()=>{
    cancelPair();
    if(sides.some(s=>!s.video.paused))sides.forEach(s=>s.video.pause());
    else if(sides.every(s=>s.last>=s.track.end))sides.forEach(start);
    else sides.forEach(s=>{if(s.last<s.track.end)start(s)});
  };
  action(restart,'restart','Restart both');
  restart.onclick=()=>{
    cancelPair();
    sides.forEach(s=>{jump(s,0);start(s)});
  };
  speed.onchange=()=>{
    options.rate=+speed.value;
    sides.forEach(s=>s.video.defaultPlaybackRate=s.video.playbackRate=options.rate);
  };
  // The site's single-video playback rule treats the two independent cuts as one group.
  function onMediaPlay(e){
    const v=e.target;
    if(v.tagName!=='VIDEO')return;
    if(stage.contains(v))document.querySelectorAll('video:not([data-aux])').forEach(other=>other.pause());
    else if(!v.hasAttribute('data-aux'))sides.forEach(s=>s.video.pause());
  }
  document.addEventListener('play',onMediaPlay,true);
  refresh();
  return ()=>{
    active=false;
    observer?.disconnect();
    cancelPair();
    together.remove();
    sides.forEach(s=>clearTimeout(s.slow));
    cancelAnimationFrame(frame);
    document.removeEventListener('play',onMediaPlay,true);
    sides.forEach(({video})=>{video.pause();video.removeAttribute('src');video.load()});
    cinema.classList.remove('rr-independent');
    details.remove();
    freeze.remove();
  };
}
