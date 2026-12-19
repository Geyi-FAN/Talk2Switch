// The switch comparisons use independently recorded camera excerpts.
// The single-camera cuts use the corresponding SHINE session audio.
function setupRobotGallery({cases, clock, roles, collections}) {
  const root=document.querySelector('#real-robot');
  const find=s=>root.querySelector(s);
  const ids=['VS1','VS2','VS3','VS4','VS5','VS6'];
  // The gallery follows the benchmark panels. Test scenarios have their own score rows.
  const examples={
    execution:'A1', qa:'A8', deferred:'A6', 'non-command':'A7',
    reference:'A9', clarify:'clarify', pause:'A2', revision:'VS2'
  };
  const panels=[...document.querySelectorAll('#audio-switch .gallery [data-case]')];
  const groups=[
    ['Switch',ids],
    ['Audio',panels.map(panel=>examples[panel.dataset.case])]
  ];
  const audioLabels=panels.map(panel=>panel.dataset.title);
  const variations=[
    {VS2:[['VS2','Orange → Plate'],['E2','Orange → Bowl']],VS4:[['VS4','Cup → Tray'],['E1','Bowl → Plate']]},
    {VS2:[['VS2','In-hand revision'],['VS4','Restoration revision'],['E2','Plate to bowl']],
     clarify:[['clarify','Clarify the object'],['A5','Plate confirmation']]}
  ];

  // Reuse the timed speech and action cues from the same takes in Featured demos.
  const clips={};
  for(const item of [...collections[1], ...collections[2]]) {
    const speech=item.cues.map(([t,speaker,text,end])=>[t,speaker==='You'?'u':'s',text,end]);
    const goals=item.points.map(([t,label])=>[t,'g',label]);
    clips[item.id]={ev:[...speech,...goals].sort((a,b)=>a[0]-b[0]),
      dur:item.duration,title:item.title,voice:item.voice,placed:item.placed};
  }
  clips.clarify={dur:14.2,title:'Clarify the object',voice:'real-robot/clean/clarify',ev:[
    [.95,'u','Put it in the bowl.',2.04],[3.04,'s','Which object do you mean?',4.31],
    [4.76,'u','Orange.',5.24],[6.36,'s',"Okay, I'll put the orange in the bowl.",8.15]
  ]};
  // Durations in seconds, task descriptions and visible outcomes of these clips.
  const pairs={
    VS1:[36,25,'Leave the orange in place and put the cup on the tray.',false,'The cup stays off the tray.'],
    VS2:[21,27,'Keep holding the orange and put it on the plate.',true,'The orange reaches the plate.'],
    VS3:[50,38,'Put the orange in the bowl. Keep the bowl on the plate.',false,'The orange stays on the tray.'],
    VS4:[35,39,'Return the orange, then put the cup on the tray.',false,'The cup stays off the tray.'],
    VS5:[35,49,'Close the drawer, then put the cup on the tray.',false,'The drawer stays open.'],
    VS6:[31,53,'Put the cup on the tray first, then the orange on the plate.',false,'Neither placement is completed.'],
    E1:[28,38,'Return the orange, then put the bowl on the plate.',false,'The bowl stays off the plate.'],
    E2:[24,18,'Keep holding the orange and put it in the bowl.',false,'Stalls over the bowl without releasing.']
  };
  const drawings={
    play:'M7 4l13 8-13 8Z', pause:'M6 4h4v16H6zM14 4h4v16h-4z',
    restart:'M3 4v6h6M3.6 10a8.5 8.5 0 1 1 1.3 7',
    expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
    audio:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
    muted:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
    target:'M20.5 10a9 9 0 1 1-7-7M16.5 11a5 5 0 1 1-5-4M12 12l9-9m-4 0v4h4',
    instruction:'M8 5H5v16h14V5h-3M8 3h8v4H8zM8.5 14l2.4 2.5 5-5.5',
    yes:'M5 12l5 5 9-10', no:'M6 6l12 12M6 18 18 6', unknown:'M8 9a4 4 0 1 1 6 3.5Q12 13 12 15m0 3v.1',
    change:'M3 5v7a3 3 0 0 0 3 3h14m-5-5 5 5-5 5',
    pair:'M3 5h18v14H3zM12 5v14', camera:'M3 6h12v12H3zM15 10l6-3v10l-6-3'
  };
  function icon(key) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" class="rr-'+key+'-icon"><path d="'+drawings[key]+'"/></svg>';
  }
  function action(el, name, label) {
    el.innerHTML=icon(name);
    el.title=label;
    el.setAttribute('aria-label',label);
  }
  const stage=find('#rr-stage'), cinema=find('.rr-cinema'), seek=find('.rr-controls input');
  const play=find('.rr-play'), speed=find('.rr-speed'), audio=find('.rr-audio'), mode=find('.rr-mode');
  const take=find('.rr-take'), shortcut=find('.rr-shortcut');
  const last=groups.map(([,items])=>items[0]);
  let dispose=()=>{}, pairRate=2, soloRate=1, silent=false;
  function choices(box,labels,index,onPick) {
    box.replaceChildren();
    labels.forEach((label,i)=>{
      const button=document.createElement('button');
      button.innerHTML=label;
      button.setAttribute('aria-pressed',i===index);
      button.onclick=()=>{
        if(button.getAttribute('aria-pressed')==='true')return;
        Array.from(box.children).forEach(b=>b.setAttribute('aria-pressed',b===button));
        onPick(i);
      };
      box.append(button);
    });
  }
  function group(index) {
    const list=groups[index][1], box=find('.rr-cases');
    const labels=[ids.map(id=>cases[id][1]),audioLabels][index];
    box.dataset.group=['switch','audio'][index];
    function choose(id) {
      last[index]=id;
      const takes=variations[index][id] || [];
      take.hidden=!takes.length;
      take.replaceChildren(...takes.map(([value,name])=>new Option(name,value)));
      take.onchange=()=>load(take.value,index,index===0);
      load(id,index,index===0);
    }
    choices(box,labels,list.indexOf(last[index]),i=>choose(list[i]));
    choose(last[index]);
  }
  function score(label,status) {
    const style=status===null?'unknown':status?'yes':'no';
    const word=status===null?'unconfirmed':status?'success':'failure';
    return '<span class="rr-verdict '+style+'" aria-label="'+label+' '+word+'">'+icon(label.toLowerCase())+label+'<i>'+icon(style)+'</i></span>';
  }
  function load(id,index,paired) {
    dispose();
    const pair=pairs[id], {ev,dur,title:clipTitle}=clips[id], user=ev.filter(e=>e[1]==='u');
    const key=id.replace(/^VS/,'S');
    const jumpCue=user[({A9:2,A2:3,A8:2,A7:2})[id]??1]?.[0]??0;
    shortcut.hidden=paired || jumpCue<7;
    shortcut.textContent=({A8:'Question',A7:'Remark',A6:'Queue',A2:'Pause',A9:'Reference'}[id]||'Switch')+' · '+clock(jumpCue);
    shortcut.onclick=()=>{jump(Math.max(0,jumpCue-1.5));run()};
    const streams=[];
    let active=true, main, opening=true, round=0, lastEvent=-1;
    stage.className=paired?'rr-split':index?'rr-solo rr-conversation':'rr-solo';
    let showDialogue,chatResize;
    mode.before(take);
    stage.replaceChildren();
    mode.hidden=index!==0;
    audio.hidden=paired;
    mode.innerHTML=paired?icon('camera')+'SHINE demo':icon('pair')+'Compare';
    mode.title=paired?'Watch the full SHINE recording with audio':'Compare with Direct π0.5';
    mode.onclick=()=>load(id,index,!paired);
    speed.value=String(paired?pairRate:soloRate);
    function add(file,poster,name,markup) {
      const pane=document.createElement('div');
      pane.className='rr-pane';
      pane.innerHTML=markup;
      const v=document.createElement('video');
      v.src=file+'.mp4';
      v.poster=poster+'.jpg';
      v.preload='none';
      v.playsInline=true;
      v.muted=paired || silent;
      v.setAttribute('aria-label',name+' · '+clipTitle);
      pane.prepend(v);
      stage.append(pane);
      streams.push(v);
      return v;
    }
    if(paired) {
      ['direct','shine'].forEach((model,i)=>{
        const file='real-robot/clean/'+key+'-'+model;
        const name=i?'SHINE-π0.5':'Direct π0.5';
        const outcome=i?true:pair[3];
        const title=i?'<img alt="" src="brand/shine-mark.svg">':'';
        const verdicts=score('Target',outcome)+score('Instruction',outcome);
        add(file,file,name,'<div class="rr-label"><b>'+title+name+'</b>'+verdicts+'</div><span class="rr-finish'+(outcome===null?' rr-unsure':'')+'">'+(i?'Revised task completed.':pair[4])+'</span>');
      });
      main=streams[pair[0]>pair[1]?0:1];
    } else {
      const file='real-robot/clean/'+id;
      const label=index===0?cases[id][1]:audioLabels[groups[1][1].indexOf(last[1])];
      main=add(clips[id].voice,file,'SHINE',
        '<div class="rr-label"><b><img src="brand/shine-mark.svg" alt="">SHINE</b><span class="rr-topic">'+label+'</span></div><div class="rr-subtitle"><b></b><span></span></div>');
      if(!take.hidden)find('.rr-topic').replaceWith(take);
      if(index===1) {
        const lines=ev.filter(([,who])=>who==='u'||who==='s');
        find('.rr-subtitle').remove();
        const chat=document.createElement('div');
        chat.className='rr-chat';
        chat.setAttribute('role','region');
        chat.setAttribute('aria-label','Spoken dialogue');
        const turns=lines.map(([time,who,text])=>{
          const person=who==='u', button=document.createElement('button');
          button.type='button';
          button.className='rr-turn '+(person?'rr-person':'rr-shine');
          button.innerHTML='<img alt="" src="brand/'+(person?'chat-user':'shine-mark')+'.svg">'+
            '<span><b>'+(person?'You':'SHINE')+'<time>'+clock(time)+'</time></b></span>';
          button.lastChild.append(text);
          button.onclick=()=>{jump(Math.max(0,time-(person ? .48 : .18)));run()};
          chat.append(button);
          return button;
        });
        stage.append(chat);
        chatResize=new ResizeObserver(()=>{chat.scrollTop=chat.scrollHeight});
        chatResize.observe(chat);
        showDialogue=t=>{
          const current=Math.max(0,lines.findLastIndex(([time])=>time<=t+.025));
          if(current===lastEvent)return;
          lastEvent=current;
          turns.forEach((b,i)=>{
            b.hidden=i>current;
            if(i===current)b.setAttribute('aria-current','true');
            else b.removeAttribute('aria-current');
          });
          chat.scrollTop=chat.scrollHeight;
        };
      }
      // QA and the short clarification exchange have no manipulation verdict.
      if(!['A8','clarify'].includes(id)) {
        const badges=document.createElement('div');
        badges.className='rr-solo-score';
        badges.innerHTML=score('Target',true)+(pair || id==='A6' ? score('Instruction',true) : '');
        main.parentElement.append(badges);
      }
    }
    if(index===0) {
      const caption=document.createElement('div');
      caption.className='rr-contract';
      caption.innerHTML='<div><b>Original</b><span></span><b>Revised</b><strong></strong></div>';
      caption.querySelector('span').textContent=user[0][2];
      caption.querySelector('strong').textContent=pair[2];
      stage.append(caption);
    }
    const duration=paired?Math.max(pair[0],pair[1]):dur;
    seek.max=duration; seek.value=0;
    streams.forEach(v=>{
      v.toggleAttribute('data-aux',v!==main);
      v.playbackRate=+speed.value;
    });
    const center=document.createElement('button');
    center.className='rr-center';
    (paired ? stage : main.parentElement).append(center);
    function showPaused() {
      const end=main.ended;
      action(play,end?'restart':'play',end?'Replay':'Play');
      action(center,end?'restart':'play',end?'Replay':'Play');
      center.hidden=false;
    }
    function paint() {
      if(!active)return;
      const t=opening?0:main.currentTime;
      const length=main.duration||duration;
      seek.max=length; seek.value=t;
      seek.style.setProperty('--pct',100*t/length+'%');
      find('.rr-controls time').textContent=clock(t)+' / '+clock(length);
      if(paired) {
        streams.forEach((v,i)=>v.parentElement.classList.toggle('rr-done',v.ended || t>=pair[i]-.05));
        return;
      }
      main.parentElement.classList.toggle('rr-done', t>=clips[id].placed);
      if(showDialogue){showDialogue(t);return}
      // Keep a spoken line visible if a near-simultaneous subgoal arrives.
      let n=opening?0:ev.findLastIndex(([start,who,,end])=>who!=='g' && start<=t && t<end);
      if(n<0 && t<clips[id].placed)n=ev.findLastIndex(([start,who])=>who==='g' && start<=t);
      find('.rr-subtitle').hidden=n<0;
      if(n<0)return;
      if(n===lastEvent)return;
      lastEvent=n;
      find('.rr-subtitle b').textContent=roles[ev[n][1]];
      find('.rr-subtitle span').textContent=ev[n][2];
    }
    function jump(t) {
      opening=false;
      streams.forEach((v,i)=>{v.currentTime=Math.min(t,v.duration||(paired?pair[i]:dur))});
      paint();
    }
    function sync() {
      if(!active || !paired || opening)return;
      const other=streams.find(v=>v!==main);
      const t=main.currentTime;
      if(t>=other.duration){
        if(!other.ended && other.duration-other.currentTime>.06)other.currentTime=other.duration;
        other.pause();return;
      }
      if(Math.abs(t-other.currentTime)>.18)other.currentTime=t;
      if(!main.paused && !main.seeking && main.readyState>=3 && other.paused)other.play().catch(()=>{});
    }
    function run() {
      if(opening || main.ended)jump(0);
      const request=++round;
      streams.forEach((v,i)=>{
        v.playbackRate=+speed.value;
        if(paired && v!==main && main.currentTime>=pair[i])return;
        v.play().catch(error=>{
          if(active && request===round && error.name!=='AbortError'){v.controls=true;showPaused()}
        });
      });
    }
    function toggle() {
      if(main.paused)run();
      else streams.forEach(v=>v.pause());
    }
    stage.onclick=e=>{if(!e.target.closest('select,.rr-chat'))toggle()};
    play.onclick=toggle;
    main.onplay=()=>{center.hidden=true;action(play,'pause','Pause')};
    main.onpause=()=>{
      if(!active)return;
      streams.forEach(v=>v.pause());
      showPaused();
    };
    main.onwaiting=()=>streams.forEach(v=>{if(v!==main)v.pause()});
    main.onplaying=main.onseeked=main.ontimeupdate=()=>{paint();sync()};
    main.onended=()=>{paint();showPaused()};
    seek.oninput=()=>{jump(+seek.value);sync();if(main.paused)showPaused()};
    speed.onchange=()=>{
      if(paired)pairRate=+speed.value;else soloRate=+speed.value;
      streams.forEach(v=>v.playbackRate=+speed.value);
    };
    function sound(){action(audio,silent?'muted':'audio',silent?'Unmute':'Mute')}
    audio.onclick=()=>{silent=!silent; main.muted=silent;sound()};
    const restart=find('.rr-restart');
    action(restart,'restart','Play from start');
    restart.onclick=()=>{jump(0);run()};
    showPaused();sound();paint();
    dispose=()=>{
      active=false;
      chatResize?.disconnect();
      streams.forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
    };
  }
  const expand=find('.rr-expand');
  action(expand,'expand','Full screen');
  expand.onclick=()=>{
    if(cinema.classList.contains('rr-wide'))cinema.classList.remove('rr-wide');
    else if(document.fullscreenElement)document.exitFullscreen();
    else if(cinema.requestFullscreen)cinema.requestFullscreen().catch(()=>cinema.classList.toggle('rr-wide'));
    else cinema.classList.toggle('rr-wide');
  };
  document.addEventListener('fullscreenchange',()=>action(expand,document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Exit full screen':'Full screen'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cinema.classList.remove('rr-wide')});
  choices(find('.rr-groups'),groups.map(([label,items])=>label+' <small>'+items.length+'</small>'),0,group);
  group(0);

  // Table 5. Each row lists Direct and SHINE for instruction, then target SR.
  const results=[[60,75,70,80],[40,85,50,85],[35,70,40,80],[10,65,20,70],[0,35,0,40],[0,30,5,40]];
  const toggle=find('.rr-toggle');
  function metric(k) {
    Array.from(toggle.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
    const macro=j=>(results.reduce((s,r)=>s+r[k*2+j],0)/results.length).toFixed(1);
    find('.rr-summary').innerHTML='<span>Macro SR</span><div>Direct π0.5 <b>'+macro(0)+'%</b></div><div>SHINE-π0.5 <b>'+macro(1)+'%</b></div>';
    find('.rr-bars').innerHTML=results.map((row,i)=>{
      const a=row[k*2],b=row[k*2+1];
      return '<div><span>'+cases[ids[i]][1]+'</span><div class="rr-range" aria-hidden="true"><i style="left:'+a+'%;width:'+(b-a)+'%"></i></div><span aria-label="Direct '+a+' percent">'+a+'%</span><b aria-label="SHINE '+b+' percent">'+b+'%</b></div>';
    }).join('');
    find('.rr-def').textContent=k?'Target SR counts episodes that reach the revised goal, regardless of additional constraints.':'Instruction SR requires both the revised goal and every stated constraint, including action order.';
  }
  Array.from(toggle.children).forEach((b,i)=>b.onclick=()=>metric(i));
  metric(0);

  // Physical robot trials, five per row. Only the last row measures QA.
  const scenarios=[
    ['Spoken execution',5,4,null],
    ['Pause and resume',5,4,null],
    ['In-hand revision',5,4,4],
    ['Restoration revision',5,3,3],
    ['Clarify and confirm',4,3,null],
    ['Deferred execution',3,2,2],
    ['Non-command handling',4,4,null],
    ['Concurrent QA',5,null,null]
  ];
  const trials=5;
  const manipulation=scenarios.filter(row=>row[2]!==null);
  const total=col=>manipulation.reduce((sum,row)=>sum+row[col],0);
  const count=manipulation.length*trials;
  find('.rr-totals').innerHTML=[
    ['Interaction',total(1),count],['Target',total(2),count],
    ['Concurrent QA',scenarios.find(row=>row[2]===null)[1],trials]
  ].map(([label,hits,n])=>`<div>${label}<b>${hits}<small>/${n}</small></b></div>`).join('');
  find('.rr-spoken tbody').innerHTML=scenarios.map(([name,...scores])=>
    '<tr><th scope="row">'+name+'</th>'+scores.map(value=>value===null?
      '<td>—</td>':`<td><b style="--hit:${value/trials*100}%">${value}/${trials}</b></td>`).join('')+'</tr>'
  ).join('');
}
