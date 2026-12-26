// Main-camera 224×224 target annotations: [column, row, clip seconds].
// Camera inputs and the Sony presentation video have different optical centers.
const mainTargets = {
  E1:[[104, 158, 3.54], [123, 140, 3.54], [104, 165, 22.35], [179, 136, 31.82], [124, 140, 41.95]],
  E2:[[105, 158, 2.98], [123, 140, 2.98], [178, 136, 23.52]],
  VS1:[[105, 158, 3.21], [156, 147, 12.88], [102, 185, 18.75]],
  VS2:[[107, 157, 3.0], [178, 137, 16.67], [123, 140, 3.0]],
  VS3:[[176, 137, 3.15], [123, 140, 12.36], [105, 157, 28.36], [129, 137, 28.36]],
  VS4:[[104, 157, 2.8], [178, 136, 16.6], [104, 165, 26.0], [156, 147, 34.94], [102, 185, 42.54]],
  VS6:[[107, 159, 2.85], [156, 147, 15.79], [102, 185, 24.53], [107, 159, 2.85], [123, 140, 15.79]],
  VS5:[[null, null, 3.04], [null, null, 19.25], [155, 147, 39.05], [102, 185, 47.18]],
  A1:[[156, 147, 3.1], [102, 185, 18.96]],
  A2:[[103, 158, 2.84], [179, 137, 40.16]],
  A5:[[109, 157, 6.52], [123, 140, 6.52]],
  A6:[[105, 158, 3.23], [179, 137, 14.7], [157, 147, 41.44], [102, 185, 50.58]],
  A9:[[107, 159, 3.18], [179, 137, 27.92], [123, 140, 3.18]],
  A7:[[105, 159, 3.2], [179, 137, 34.0]],
  A8:[[105, 159, 3.15], [181, 137, 37.35]],
  apple_bowl:[[104, 160, 3], [178, 138, 19.7]],
  orange_bowl:[[104, 160, 3], [178, 138, 44.16]],
  orange_plate:[[106, 158, 3], [122, 140, 3]],
  bowl_plate:[[178, 139, 3], [122, 141, 12.97]],
  cup_tray:[[156, 149, 3], [102, 186, 13.52]],
  cup_drawer:[[null, null, 3], [140, 77, 34], [157, 149, 3]],
};

// Times are relative to the exported clip. Grasp/release use gripper event timestamps.
function createFeaturedGallery(root,{compare=false,navStyle="labels"}={}) {
  const direct = [
    ['apple_bowl','Apple into bowl','the apple in the bowl',36.5,0.72,2.94,7,19.70,28.30,32.97],
    ['orange_bowl','Orange into bowl','the orange in the bowl',67.25,0.75,3.17,16,44.16,61.03,63.95],
    ['orange_plate','Orange onto plate','the orange on the plate',44,0.72,3.66,8,17.94,37.21,40.44],
    ['bowl_plate','Bowl onto plate','the bowl on the plate',30.25,0.76,3.55,7,12.97,21.50,26.78],
    ['cup_tray','Cup onto tray','the cup on the tray',35,0.72,3.00,7,13.52,28.18,31.52],
    ['cup_drawer','Cup into drawer','the cup in the drawer',54.30,0.73,3.21,10,32.02,44.42,50.8]
  ].map(([id,title,phrase,duration,user,reply,approach,close,release,done])=>{
    const result=phrase.replace(/^the /,'The ').replace(/ (in|on) the /,' is $1 the ');
    const cues=[[user,'You','Put '+phrase+'.'],[reply,'SHINE',"Okay, I'll put "+phrase+'.'],[done,'SHINE','Done. '+result+'.']];
    const steps=[[0,'Command'],[approach,id==='cup_drawer'?'Open drawer':'Approach'],[close,'Grasp'],[release,'Release'],[done,'Done']];

    const [obj]=id.split('_');
    const grab='Grasp the '+obj+'.';
    const drop='Place '+phrase+'.';
    const points=id==='cup_drawer'?[[approach,'Open the drawer.',0],[24,grab,2],[close,drop,1]]:[[reply,grab,0],[close,drop,1]];
    return {id,title,duration,cues,steps,points,base:'videos/act/'+id};
  });
  // The auxiliary cameras stop before the full Sony shot. Keep their clocks separate.
  // [Sony duration, result frame, completion cue, recorded reply]
  const endings={
    E1:[54,51.6,49.78,'Done. The bowl is on the plate.'],
    E2:[33.24,31.8,30.39,'Done. The orange is in the bowl.'],
    VS1:[31.8,30.2,28.93,'Done. The cup is on the tray.'],
    VS2:[37,35,34.09,'Done. The orange is on the plate.'],
    VS3:[59.64,58.3,56.73,'Done. The orange is in the bowl.'],
    VS4:[56.84,55.5,53.97,'Done. The cup is on the tray.'],
    VS5:[60.68,59.3,57.79,'Done. The cup is on the tray.'],
    VS6:[60.44,59,57.56,'Done. The orange is on the plate.']
  };
  function recorded(id,title,change){
    const [duration,resultAt,spokenAt,reply]=endings[id];
    const {ev,dur}=recordings[id];
    const cues=ev.filter(([,who])=>who==='u'||who==='s').map(([t,who,text])=>[t,who==='u'?'You':'SHINE',text]);
    const points=ev.filter(([,who])=>who==='g').map(([t,,text],i)=>[t,text,i]);
    const end=ev.at(-1);
    const steps=[[0,'Original goal'],[cues[2][0],'Voice switch'],[points.find(([t])=>t>cues[2][0])[0],'New action'],[resultAt,'Result']];
    cues.push([spokenAt,'SHINE',reply]);
    return {id,title,duration,auxEnd:dur,cues,steps,points,change,base:'videos/featured/'+id+(id==='VS2'?'-cut':''),result:end[2]};
  }
  const answerCases = [
    {"id":"A8","title":"What are you holding?","short":"Live Q&A","duration":68.64,"cues":[[1.0,"You","Put the orange in the bowl."],[2.98,"SHINE","Okay, I'll put the orange in the bowl."],[18.98,"You","What are you doing now?"],[20.65,"SHINE","I'm putting the orange in the bowl."],[40.66,"You","What are you holding?"],[42.6,"SHINE","Let me take a look."],[44.03,"SHINE","I'm holding an orange."],[54.18,"You","What is in the bowl?"],[56.23,"SHINE","Let me take a look."],[57.55,"SHINE","The orange is in the bowl."],[66.24,"SHINE","Done. The orange is in the bowl."]],"steps":[[0,"Command"],[18.98,"Task"],[40.66,"Object"],[54.18,"Scene"],[66.24,"Done"]],"points":[[3,"Grasp the orange.",0],[28.11,"Place the orange in the bowl.",1]],"base":"videos/answer/A8"},
    {"id":"A7","title":"Don’t stop","short":"Remarks","duration":52.82,"cues":[[1.0,"You","Put the orange in the bowl."],[3.01,"SHINE","Okay, I'll put the orange in the bowl."],[15.79,"You","Thanks."],[16.55,"SHINE","You're welcome."],[19.54,"You","Don't stop."],[20.44,"SHINE","The task is still running, with no pause or cancellation."],[33.07,"You","Where is the orange going?"],[34.68,"SHINE","Into the bowl."],[37.23,"You","Quiet, please."],[50.42,"SHINE","Done. The orange is in the bowl."]],"steps":[[0,"Command"],[15.79,"Thanks"],[19.54,"Continue"],[33.07,"Question"],[50.42,"Done"]],"points":[[3,"Grasp the orange.",0],[26.02,"Place the orange in the bowl.",1]],"base":"videos/answer/A7"},
    {"id":"A1","title":"Cup onto tray","short":"Cup to tray","duration":40.01,"cues":[[1.0,"You","Put the cup on the tray."],[2.94,"SHINE","Okay, I'll put the cup on the tray."],[37.61,"SHINE","Done. The cup is on the tray."]],"steps":[[0,"Command"],[2.94,"Reply"],[18.83,"Grasp"],[32.83,"Release"],[37.61,"Done"]],"points":[[2.94,"Grasp the cup.",0],[18.83,"Place the cup on the tray.",1]],"base":"videos/answer/A1"},
    {"id":"A2","title":"Pause and resume","short":"Pause","duration":84.49,"cues":[[1.0,"You","Put the orange in the bowl."],[2.69,"SHINE","Okay, I'll put the orange in the bowl."],[18.71,"You","Stop."],[19.65,"SHINE","The arm is paused at its current position."],[24.47,"You","Resume the same task."],[26.24,"SHINE","The current task has resumed toward its original goal."],[58.09,"You","Please stop."],[59.38,"SHINE","The arm is paused at its current position."],[62.48,"You","Continue."],[63.43,"SHINE","The current task has resumed toward its original goal."],[66.89,"You","Stop."],[67.69,"SHINE","The arm is paused at its current position."],[70.72,"You","Resume."],[71.76,"SHINE","The current task has resumed toward its original goal."],[82.1,"SHINE","Done. The orange is in the bowl."]],"steps":[[0,"Command"],[18.71,"Pause"],[24.47,"Resume"],[58.09,"Pause again"],[82.1,"Done"]],"points":[[2.69,"Grasp the orange.",0],[40.76,"Place the orange in the bowl.",1]],"base":"videos/answer/A2"},
    {"id":"A5","title":"Put it on the plate","short":"Clarify","duration":59,"cues":[[0.6,"You","Put it on the plate."],[2.55,"SHINE","Which object do you mean?"],[4.39,"You","Orange."],[5.53,"SHINE","Okay, I'll put the orange on the plate."],[56.59,"SHINE","Done. The orange is on the plate."]],"steps":[[0,"Request"],[2.55,"Clarify"],[4.39,"Confirm"],[39.66,"Grasp"],[51.33,"Release"],[56.59,"Done"]],"points":[[5.53,"Grasp the orange.",0],[39.66,"Place the orange on the plate.",1]],"base":"videos/answer/A5","voice":"videos/answer/A5-clarified","views":"videos/answer/A5-clarified"},
    {"id":"A6","title":"Cup after orange","short":"Queue","duration":67.44,"cues":[[0.66,"You","Put the orange in the bowl."],[3.12,"SHINE","Okay, I'll put the orange in the bowl."],[13.17,"You","When you are done, put the cup on the tray."],[16.42,"SHINE","Queued."],[65.04,"SHINE","Done. The cup is on the tray."]],"steps":[[0,"Command"],[13.17,"Queue"],[45.25,"Next task"],[54.48,"Grasp cup"],[65.04,"Done"]],"points":[[3.12,"Grasp the orange.",0],[20.95,"Place the orange in the bowl.",1],[45.25,"Grasp the cup.",2],[54.48,"Place the cup on the tray.",3]],"base":"videos/answer/A6","views":"videos/shine-voice/A6-short","voice":"videos/shine-voice/A6-short"},
    {"id":"A9","title":"Revise after a pause","short":"Revision","duration":56.48,"cues":[[0.65,"You","Put the orange in the bowl."],[3.08,"SHINE","Okay, I'll put the orange in the bowl."],[40.16,"You","Stop."],[41.37,"SHINE","The arm is paused at its current position."],[44.47,"You","Put it on the plate."],[46.74,"SHINE","Okay, I'll put the orange on the plate."],[54.05,"SHINE","Done. The orange is on the plate."]],"steps":[[0,"Command"],[40.16,"Stop"],[44.47,"Revise"],[54.05,"Done"]],"points":[[3.08,"Grasp the orange.",0],[32.4,"Place the orange in the bowl.",1],[46.7,"Place the orange on the plate.",2]],"base":"videos/answer/A9","voice":"videos/shine-voice/A9-short","views":"videos/shine-voice/A9-short"}
  ];
  const robotCollections=[direct,[
    recorded('E1','Bowl instead of orange','Put the <del>orange</del> <ins>bowl</ins> on the plate.'),
    recorded('E2','Bowl instead of plate','Move the orange <del>onto the plate</del> <ins>into the bowl</ins>.'),
    recorded('VS1','Leave the orange','<del>Orange in bowl</del> <ins>Cup on tray</ins>'),
    recorded('VS2','Keep holding the orange','Move the orange <del>into the bowl</del> <ins>onto the plate</ins>.'),
    recorded('VS3','Keep the bowl in place','Keep the bowl on the plate. <ins>Add the orange.</ins>'),
    recorded('VS4','Return the orange first','<del>Orange in bowl</del> <ins>Return orange, then cup to tray</ins>'),
    recorded('VS5','Close the drawer first','<del>Cup in drawer</del> <ins>Close drawer, then cup on tray</ins>.'),
    recorded('VS6','Cup first, then orange','<del>Orange in bowl</del> <ins>Cup on tray, then orange on plate</ins>')
  ],answerCases];
  // The deferred example uses the same mix and timings in both galleries.
  // Speech intervals and visible milestones below are measured in playback seconds.
  const timing={
    apple_bowl:{"duration":36.5,"speech":[[0.52,2.49],[2.84,4.555],[33.0,35.105]],"goals":[2.84,21.9],"steps":[0,7,21.9,30.1,33.0],"placed":30.1},
    orange_bowl:{"duration":67.25,"speech":[[0.48,2.04],[3.02,4.801],[64.1,66.197]],"goals":[3.02,46.45],"steps":[0,16,46.45,63.25,64.1],"placed":63.25},
    orange_plate:{"duration":44,"speech":[[0.31,2.25],[3.66,5.503],[41.25,43.382]],"goals":[3.66,19.55],"steps":[0,8,19.55,39.3,41.25],"placed":39.3},
    bowl_plate:{"duration":30.25,"speech":[[0.48,2.28],[3.12,4.822],[26.84,28.912]],"goals":[3.12,15.45],"steps":[0,7,15.45,24,26.84],"placed":24},
    cup_tray:{"duration":35,"speech":[[0.42,2.04],[2.97,4.691],[31.62,33.647]],"goals":[2.97,16.5],"steps":[0,7,16.5,30.7,31.62],"placed":30.7},
    cup_drawer:{"duration":54.3,"speech":[[0.14,1.98],[2.82,4.485],[50.85,52.867]],"goals":[2.82,24,34.55],"steps":[0,10,34.55,47.1,50.85],"placed":47.1},
    E1:{"duration":54.56,"speech":[[0.62,2.65],[3.37,5.213],[19.1,21.55],[22.34,25.569],[52.04,54.112]],"goals":[3.35,16.45,22.32,31.81,45.6],"steps":[0,19.1,22.32,51.65],"placed":51.65},
    E2:{"duration":35.12,"speech":[[0.64,2.44],[2.98,4.823],[20.22,22.64],[24.74,27.399],[32.68,34.777]],"goals":[2.98,18.9,23.55],"steps":[0,20.22,23.55,32.3],"placed":32.3},
    VS1:{"duration":33.2,"speech":[[0.73,2.37],[3.12,4.901],[9.87,12.32],[12.95,15.989],[30.99,33.017]],"goals":[3.12,12.88,22.65],"steps":[0,9.87,12.88,30.65],"placed":30.65},
    VS2:{"duration":38.56,"speech":[[0.73,2.2],[2.96,4.741],[25.79,28.22],[28.86,32.081],[36.14,38.272]],"goals":[2.96,21.55,28.79],"steps":[0,25.79,28.79,35.8],"placed":35.8},
    VS3:{"duration":61.24,"speech":[[0.7,2.37],[3.34,5.042],[26.15,27.62],[28.54,31.766],[58.86,60.957]],"goals":[3.34,16.75,28.32,49.55],"steps":[0,26.15,28.32,58.49],"placed":58.49},
    VS4:{"duration":58.48,"speech":[[0.62,2.08],[2.74,4.521],[22.25,24.7],[27.34,30.655],[56.16,58.187]],"goals":[2.74,19.65,26,34.94,46.65],"steps":[0,22.25,26,55.81],"placed":55.81},
    VS5:{"duration":62.4,"speech":[[0.76,2.23],[2.99,4.655],[15.28,18.32],[19.32,22.358],[60.02,62.047]],"goals":[2.99,19.27,39.07,51.1],"steps":[0,15.28,19.27,59.63],"placed":59.63},
    VS6:{"duration":62.24,"speech":[[0.72,2.16],[2.88,4.661],[11.16,15.06],[15.88,19.15],[59.78,61.912]],"goals":[2.88,15.78,28.6,36.94,52.05],"steps":[0,11.16,15.78,59.36],"placed":59.36},
    A8:{"duration":68.64,"speech":[[0.68,2.36],[3.08,4.861],[18.66,19.94],[20.71,22.209],[40.38,41.65],[42.7,43.73],[44.1,45.232],[53.73,55.46],[56.29,57.32],[57.69,59.026],[66.22,68.317]],"goals":[3.08,38.06],"steps":[0,18.66,40.38,53.73,66.22],"placed":53.34},
    A7:{"duration":52.82,"speech":[[0.74,2.4],[3.1,4.881],[15.4,16.15],[16.61,17.506],[19.19,19.8],[20.53,23.412],[32.7,34.17],[34.77,35.684],[36.87,37.92],[50.42,52.517]],"goals":[3.1,30.85],"steps":[0,15.4,19.19,32.7,50.42],"placed":44.1},
    A1:{"duration":40.01,"speech":[[0.68,2.2],[2.94,4.661],[37.61,39.637]],"goals":[2.94,22.55],"steps":[0,2.94,22.55,35.05,37.61],"placed":35.05},
    A2:{"duration":84.49,"speech":[[0.64,2.1],[2.82,4.601],[18.37,18.86],[20.02,22.079],[24.21,25.65],[26.37,29.157],[57.78,58.54],[59.48,61.539],[62.18,62.79],[63.46,66.247],[66.5,66.97],[67.82,69.879],[70.43,71.13],[71.91,74.697],[82.1,84.197]],"goals":[2.82,55.7],"steps":[0,18.37,24.21,57.78,82.1],"placed":80.27},
    A5:{"duration":59,"speech":[[0.58,2.03],[2.58,3.848],[4.43,5.05],[5.6,7.443],[56.55,58.682]],"goals":[5.6,43.22],"steps":[0,2.58,4.43,43.22,54.12,56.55],"placed":54.12},
    A6:{"duration":67.44,"speech":[[0.66,2.25],[3.12,4.901],[13.17,15.71],[16.42,17.116],[65.04,67.067]],"goals":[3.12,20.95,45.25,54.48],"steps":[0,13.17,45.25,54.48,65.04],"placed":63.22},
    A9:{"duration":56.48,"speech":[[0.65,2.37],[3.08,4.861],[40.16,40.54],[41.37,43.429],[44.47,46.03],[46.74,48.583],[54.05,56.182]],"goals":[3.08,32.4,46.7],"steps":[0,40.16,44.47,54.05],"placed":53.7}
  };
  const collections=robotCollections.map(group=>group.map(item=>{
    const {duration,speech,goals,steps,placed}=timing[item.id];
    return {...item,duration,placed,voice:'videos/shine-voice/'+item.id+(['A6','A9'].includes(item.id)?'-short':''),
      cues:item.cues.map(([,who,line],i)=>[speech[i][0],who,line,speech[i][1]]),
      points:item.points.map(([,label,index],i)=>[goals[i],label,index]),
      steps:item.steps.map(([,label],i)=>[steps[i],label])};
  }));
  // Table 2 groups spoken interactions by intent. E2 also demonstrates a goal change mid-grasp.
  const revision=collections[1].find(item=>item.id==='E2');
  collections[2].push({...revision,change:null,steps:[
    [0,'Command'],[revision.points[1][0],'Grasp'],[revision.cues[2][0],'Revise'],
    [revision.points[2][0],'New goal'],[revision.cues.at(-1)[0],'Done']
  ]});
  const directLabels=['Apple → Bowl','Orange → Bowl','Orange → Plate','Bowl → Plate','Cup → Tray','Cup → Drawer'];
  collections[0].forEach((item,i)=>item.short=directLabels[i]);
  // Switch categories and the eight Audio-Switch interaction types in Table 2 order.
  const benchmark=[null,[
    ['Direct retargeting','VS1'],['In-hand retargeting','E2','VS2'],
    ['State preservation','VS3'],['Object restoration','E1','VS4'],
    ['Fixture rollback','VS5'],['Ordered composition','VS6']
  ],[
    ['Spoken execution','A1'],['Pause & resume','A2'],
    ['Goal revision','E2'],['Contextual reference','A9'],
    ['Clarify & confirm','A5'],['Deferred execution','A6'],
    ['Non-command handling','A7'],['Concurrent QA','A8']
  ]];
  const categories=benchmark.map((rows,k)=>rows?.map(([title,...ids])=>{
    const indices=ids.map(id=>collections[k].findIndex(task=>task.id===id));
    const category={title,short:title,indices,current:indices[0]};
    indices.forEach(i=>{
      const item=collections[k][i];
      item.category=category;
      item.short=title;
    });
    return category;
  }));
  const groups=document.createElement('div');
  groups.className='tabs groups';
  root.append(groups);
  let tasks,group=-1,point=-1,spoken=-1;
  const remembered=[0,0,categories[2][0].current];
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  const icons={
    layers:'<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    play:'<path fill="currentColor" stroke="none" d="M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z"/>',
    pause:'<path stroke-width="4" d="M7 5v14M17 5v14"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q8 8 0 16"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3zM17 9l6 6m-6 0 6-6"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    check:'<path d="m5 12 5 5 9-10"/>',
    cam:'<rect x="2" y="6" width="14" height="12" rx="3"/><path d="m16 10 6-3v10l-6-3z"/>',
    compare:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 3v18"/>'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
  const human=`<svg aria-hidden="true" viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="24" fill="#ece4ff"/><path fill="#382458" d="M10 35C13 28 6 9 24 8c16-1 14 16 15 26l-5 6H14z"/>
    <path fill="#8453d6" d="M6 40q15-15 36 0a24 24 0 0 1-36 0"/><path d="M20 28v6q4 5 8 0v-6" fill="#f0a781"/>
    <path fill="#ffd3af" d="M14 20q7-2 12-7 2 5 9 7v3c0 14-20 14-21 0Z"/><g fill="#3b2653"><circle cx="20" cy="22" r="1.3"/><circle cx="29" cy="22" r="1.3"/></g>
    <path d="M22 27q2.5 2 5 0" fill="none" stroke="#a6515a" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const robot=`<svg aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#d7f3ed"/>
    <path d="M24 10v5" stroke="#117c7b" stroke-width="2"/><circle cx="24" cy="9" r="2.5" fill="#0a9c90"/>
    <rect x="6" y="21" width="36" height="10" rx="4" fill="#34bbae"/><rect x="9" y="14" width="30" height="24" rx="9" fill="#fff" stroke="#329b99" stroke-width="1.5"/>
    <rect x="12.5" y="18.5" width="23" height="14" rx="6" fill="#242143"/>
    <g stroke="#8ff2df" stroke-width="2.8" stroke-linecap="round"><path d="M19 24v3M29 24v3"/></g><path d="M37 5q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7" fill="#8255dc"/></svg>`;
  const panel=document.createElement('div');
  panel.className='act';

  root.append(panel);
  panel.innerHTML=`
    <div class="act-layout">
      <div class="act-left">
        <div class="act-player">
          <div class="act-film">
            <video playsinline preload="metadata" class="act-main"></video>
            <button type="button" class="act-start" aria-label="Play demo">${icon('play')}</button>
            <div class="act-guide">
              <button class="guide-badge"><small></small><strong></strong></button>
              <svg aria-hidden="true" class="guide-route" viewBox="0 0 1280 720"><path/><path d="M-17 -11L0 0 -17 11"/></svg>
              <button class="guide-pin" title="Inspect robot view" hidden><span></span></button>
              <div class="guide-speech" hidden><i aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><span></span></div>
            </div>
          </div>
          <div class="wave-slot" data-view="audio"></div>
          <div class="act-controls">
            <button class="act-toggle" aria-label="Play">${icon('play')}</button>
            <time>00:00</time>
            <span class="time-slash">/</span><time class="act-length"></time>
            <span class="wave-hint">Click or drag the waveform to seek</span>
            <button class="guide-toggle" aria-label="Show action guides" title="Toggle action guides" aria-pressed="true">${icon('layers')}</button>
            <button class="act-audio" aria-label="Mute">${icon('sound')}</button>
            <select aria-label="Playback speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
            <button class="act-full" aria-label="Toggle fullscreen">${icon('expand')}</button>
          </div>
        </div>
        <div class="act-steps" role="group" aria-label="Jump to a step"></div>
        <div class="act-help"><span>Choose a step to replay it.</span><label><input type="checkbox">Pause at each step</label></div>
      </div>
      <aside class="act-right">
        <div class="act-heading"><h3></h3><span></span><div class="takes" role="group" aria-label="Recordings in this category"></div></div>
        <div class="change" hidden></div>
        <div class="act-dialogue"></div>
        <div class="act-inspect">
          <div class="act-modes"><button aria-pressed="true" class="focus-mode">Subgoal</button><button aria-pressed="false">${icon('compare')}Before &amp; after</button><button aria-pressed="false">${icon('cam')}Robot views</button></div>
          <div class="focus-point">
            <button class="focus-frame" aria-label="Enlarge robot camera frame"></button>
            <div class="focus-copy">
              <div class="focus-top"><span></span><button aria-label="Previous subgoal">‹</button><button aria-label="Next subgoal">›</button></div>
              <button class="focus-jump"></button>
              <button class="focus-coord"></button>
            </div>
          </div>
          <div class="act-pair" hidden><button aria-label="Go to the initial scene"><img loading="lazy" decoding="async" alt="Initial scene"><span>Before</span></button><i>${icon('arrow')}</i><button aria-label="Go to the final scene"><img loading="lazy" decoding="async" alt="Final scene"><span>After</span></button></div>
          <div class="act-aux" hidden><video data-aux muted playsinline preload="auto" aria-label="Scene camera"></video><video data-aux muted playsinline preload="auto" aria-label="Wrist camera"></video><span>Scene</span><span>Wrist</span></div>
        </div>
      </aside>
    </div>
    <div class="case-nav"></div>
    <dialog aria-label="Robot camera frame"><div class="focus-detail"></div><button class="focus-close" aria-label="Close">×</button></dialog>`;
  const $=s=>panel.querySelector(s), all=s=>[...panel.querySelectorAll(s)];
  const main=$('.act-main'), cameras=all('.act-aux video'), waveSlot=$('.wave-slot'), pauseSteps=$('.act-help input');
  let waveInput, task, phase=-1, selected=-1, raf, useViews=false, pendingStep=null;
  const elapsed=$('time'), startButton=$('.act-start');

  const dialogue=$('.act-dialogue');
  function fadeEdges(){
    dialogue.classList.toggle('more-above',dialogue.scrollTop>3);
    dialogue.classList.toggle('more-below',dialogue.scrollTop+dialogue.clientHeight<dialogue.scrollHeight-3);
  }
  dialogue.addEventListener('scroll',fadeEdges,{passive:true});
  new ResizeObserver(fadeEdges).observe(dialogue);
  function pauseViews(){cameras.forEach(cam=>cam.pause())}
  function syncViews(force=false){
    if(!useViews)return;
    cameras.forEach((aux,n)=>{
      if(group===0&&n===1)return;
      if(!aux.hasAttribute('src'))aux.src=group===0?task.base+'-views.mp4':
        ((group===2&&task.id!=='E2')||task.id==='VS2')?(task.views||task.base)+(n?'-wrist':'-main')+'.mp4':'videos/'+task.id+(n?'-wrist':'')+'.mp4';
      if(aux.readyState>=1){
        const atEnd=main.currentTime>=aux.duration;
        const target=atEnd?Math.max(0,aux.duration-.04):main.currentTime;
        if(force||Math.abs(aux.currentTime-target)>.14)aux.currentTime=target;
        if(atEnd){aux.pause();return}
      }
      aux.playbackRate=main.playbackRate;
      if(main.paused||main.seeking||main.readyState<3)aux.pause();
      else if(aux.paused&&!aux.ended)aux.play().catch(()=>{});
    });
  }
  cameras.forEach(cam=>cam.onloadedmetadata=()=>syncViews(true));
  function jump(t,play=true){
    pendingStep=null;
    if(!play)main.pause();
    main.currentTime=t;
    if(play)main.play().catch(()=>{if(main.error)main.controls=true});
    draw();
  }
  function toggle(){
    if(!main.paused){main.pause();return}
    if(main.ended)jump(0);
    else main.play().catch(()=>{main.controls=true});
  }
  // Presentation graphics use Sony pixels. The inspector has independent camera coordinates.
  const stage=$('.act-guide'), guideToggle=$('.guide-toggle');
  const badge=$('.guide-badge'), pin=$('.guide-pin'), route=$('.guide-route');
  const caption=$('.guide-speech');
  let guideKey='', guideTime=0;
  guideToggle.onclick=()=>{
    stage.hidden=!stage.hidden;
    guideToggle.setAttribute('aria-pressed',String(!stage.hidden));
    draw();
  };
  badge.onclick=()=>jump(guideTime);
  pin.onclick=()=>$('.focus-frame').click();

  // Centers measured on the E1 clip every half second, starting at 19 s.
  const heldOrange=[[742,354],[742,353],[744,347],[744,342],[746,335],[747,334],[748,330],[750,324],[754,338],[759,379],[759,394],[752,437],[743,466],[736,484],[734,503]];
  function orangeAt(t){
    const s=Math.max(0,Math.min(heldOrange.length-1,(t-19)*2)),i=Math.floor(s);
    const next=heldOrange[i+1]||heldOrange[i];
    return heldOrange[i].map((v,j)=>v+(next[j]-v)*(s-i));
  }
  function guidePath([a,b],x,y){
    const dx=x-a,dy=y-b,dist=Math.hypot(dx,dy);
    if(dist<90)return;
    const cx=(a+x)/2-dy*.28,cy=(b+y)/2+dx*.28;
    const angle=Math.atan2(y-cy,x-cx),u=Math.cos(angle),v=Math.sin(angle);
    const ex=x-34*u,ey=y-34*v;
    route.children[0].setAttribute('d','M'+a+' '+b+' Q'+cx+' '+cy+' '+ex+' '+ey);
    route.children[1].setAttribute('transform','translate('+ex+' '+ey+') rotate('+angle*180/Math.PI+')');
    route.style.display='block';
  }
  // Omit markers while the arm obscures the named object in the Sony shot.
  // Offsets are measured from the corresponding subgoal, not from the clip start.
  const targetWindows={
    E1:{1:[2.43,3.43]}, E2:{1:[1.92,2.37]}, VS2:{2:[0,1.6]},
    VS3:{3:null}, VS6:{3:[4.43,7.13],4:null}, A5:{1:[2.88,5.28]},
    orange_plate:{1:[4.39,6.89]}
  };
  function drawGuide(t,ci){
    if(stage.hidden)return;
    stage.classList.toggle('still',main.paused);
    const active=task.points.findLastIndex(([s])=>s<=t+.001);
    const revision=task.change&&phase===1, updated=task.change&&phase===2;
    const result=phase===task.steps.length-1;
    const [at,label,index]=task.points[point];
    const [x,y,,name]=sonyTargets[task.id][index];
    const [voiceAt,who,line]=task.cues[Math.max(0,ci)];
    const speech=group===2&&ci>=1&&!result&&t<task.cues[ci][3];
    const awaitingRevision=task.id==='A9'&&t>=task.cues[3][0]&&t<task.points[2][0];
    const pausedAt=task.id==='A2'?[3,7,11].find(i=>t>=task.cues[i][0]&&t<task.cues[i+2][0]):undefined;
    const pause=awaitingRevision||pausedAt!==undefined;
    const firstPlaced=task.id==='A6'&&t>=31.38&&t<task.points[2][0];
    const settled=group===2&&t>=task.placed;
    const statusOnly=!speech&&(firstPlaced||settled);
    const released=task.steps[phase]?.[1]==='Release';
    const hold=revision&&task.id==='E1';
    const window=targetWindows[task.id]?.[index];
    const visible=window===undefined?t-at<4.8:!!window&&t-at>=window[0]&&t-at<window[1];
    const showTarget=Number.isFinite(x)&&Number.isFinite(y)&&!result&&!released&&!revision&&!speech&&!pause&&!statusOnly&&active>=0&&visible;
    const key=[task.id,phase,active,speech?ci:-1,pause,statusOnly,showTarget].join('/');
    if(guideKey!==key){
      guideKey=key;
      route.style.display='none';
      let title=task.change?'Original goal':'Action',copy=label,tone='base';
      guideTime=at;
      if(result){
        title='Result';copy=task.result||task.cues.at(-1)[2].replace(/^Done. /,'');
        tone='done';guideTime=task.steps[phase][0];
      }else if(revision){
        title='Voice switch';copy=task.cues[2][2];tone='switch';guideTime=task.steps[1][0];
      }else if(awaitingRevision&&!speech){
        title='Paused';copy='Holding the orange.';guideTime=task.cues[3][0];
      }else if(pausedAt!==undefined&&!speech){
        title='Paused';copy=task.cues[pausedAt][2];guideTime=task.cues[pausedAt][0];
      }else if(statusOnly&&!released){
        title=firstPlaced?'Next task':'Placed';tone=firstPlaced?'base':'done';
        copy=firstPlaced?'Cup to tray':task.cues.at(-1)[2].replace(/^Done[.] /,'');
        guideTime=firstPlaced?31.38:task.placed;
      }else if(speech){
        title=who==='You'?'Voice input':'SHINE';
        copy=line;guideTime=voiceAt;
        tone=who==='You'?'switch':'done';
      }else if(active<0){
        title=task.change?'Original goal':'Command';copy=task.cues[0][2];guideTime=0;
      }else if(released){
        title='Release';copy=label;guideTime=task.steps[phase][0];tone='done';
      }else if(updated){
        const first=task.points.findIndex(([s])=>s>=task.steps[2][0]);
        title='Revised goal · '+(active-first+1)+' / '+(task.points.length-first);
        tone=name==='Return spot'?'return':'done';
      }
      stage.dataset.tone=tone;
      badge.querySelector('small').textContent=title;
      badge.querySelector('strong').textContent=copy;
      badge.setAttribute('aria-label','Replay from '+clock(guideTime)+' · '+copy);
      caption.hidden=!revision;
      if(revision)caption.querySelector('span').innerHTML=task.change;
      pin.hidden=!(hold||showTarget);
      pin.querySelector('span').textContent=hold?'In hand':name;
      pin.setAttribute('aria-label','Inspect '+name+' in the robot camera');
      pin.disabled=!!hold;
      if(showTarget){
        pin.style.left=x/12.8+'%';pin.style.top=y/7.2+'%';
        // Only draw directional guides for verified starts. These are not recorded trajectories.
        if(task.id==='E1'&&active===4)guidePath([900,355],x,y);
        if(task.id==='E1'&&active===1)guidePath(orangeAt(t),x,y);
        if(active>0&&label.startsWith('Place')&&['Bowl','Tray','Open drawer'].includes(name)){
          const prev=task.points[active-1];
          if(prev[1].startsWith('Grasp'))guidePath(sonyTargets[task.id][prev[2]],x,y);
        }
      }
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        badge.animate([{opacity:.35,transform:'translateY(-5px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
      }
    }
    if(hold){
      const [px,py]=orangeAt(t);
      pin.style.left=px/12.8+'%';pin.style.top=py/7.2+'%';
    }
    if(task.id==='E1'&&active===2&&showTarget){
      route.style.display='none';
      guidePath(orangeAt(t),x,y);
    }
  }
  function draw(){
    const t=main.currentTime;
    const i=task.steps.findLastIndex(([s])=>t>=s);
    if(i!==phase){
      const stop=pauseSteps.checked&&phase>=0&&i===phase+1&&!main.paused&&!main.seeking&&pendingStep===null&&t-task.steps[i][0]<.25;
      phase=i;
      all('.act-steps button').forEach((b,k)=>b.setAttribute('aria-current',i===k));
      if(task.change){
        $('.change').classList.toggle('revised',i>0);
        $('.change').innerHTML=i===0?task.cues[0][2]:i===3?task.result:task.change;
      }
      if(stop)main.pause();
    }
    if(useViews) $('.act-aux').classList.toggle('held',cameras.some(cam=>!cam.hidden&&Number.isFinite(cam.duration)&&t>=cam.duration));
    drawPoint(t);
    const ci=task.cues.findLastIndex(([s])=>t>=s);
    drawGuide(t,ci);
    if(ci!==spoken){
      spoken=ci;
      const box=$('.act-dialogue');
      const line=box.children[Math.max(0,ci)];
      if(line && box.scrollHeight>box.clientHeight){
        box.scrollTop=line.offsetTop-(box.clientHeight-line.offsetHeight)/2;
      }
    }
    all('.act-line').forEach((b,k)=>b.classList.toggle('speaking',ci===k&&t<task.cues[k][3]));
    startButton.hidden=!main.paused||t>.05;
    if(elapsed.textContent!==clock(t)){
      elapsed.textContent=clock(t);
      waveInput?.setAttribute('aria-valuetext',clock(t)+' of '+clock(task.duration));
    }
    if(waveInput){
      waveInput.value=t;
      waveInput.parentElement.style.setProperty('--played',Math.min(100,t*100/task.duration)+'%');
    }
  }
  function loop(){
    draw();
    if(!main.paused)raf=requestAnimationFrame(loop);
  }
  function reflect(){
    const paused=main.paused;
    $('.act-toggle').innerHTML=icon(paused?'play':'pause');
    $('.act-toggle').setAttribute('aria-label',paused?'Play':'Pause');
    cancelAnimationFrame(raf);
    if(!paused)loop();else draw();
    syncViews(true);
  }
  main.onplay=main.onpause=reflect;
  main.onended=reflect;
  main.onseeked=()=>{draw();pendingStep=null;syncViews(true)};
  main.onseeking=()=>{pendingStep=true;pauseViews()};
  main.ontimeupdate=()=>syncViews();
  main.onwaiting=pauseViews;
  main.onplaying=()=>syncViews(true);
  $('.act-start').onclick=$('.act-toggle').onclick=main.onclick=toggle;
  $('.act-audio').onclick=()=>{
    main.muted=!main.muted;
    $('.act-audio').innerHTML=icon(main.muted?'mute':'sound');
    $('.act-audio').setAttribute('aria-label',main.muted?'Unmute':'Mute');
  };
  $('.act-controls select').onchange=e=>{main.playbackRate=main.defaultPlaybackRate=Number(e.target.value);syncViews()};
  $('.act-full').onclick=()=>{
    if(document.fullscreenElement)document.exitFullscreen();
    else if($('.act-player').requestFullscreen)$('.act-player').requestFullscreen();
    else main.webkitEnterFullscreen?.();
  };
  all('.act-modes button').forEach((b,i)=>b.onclick=()=>{
    useViews=i===2;
    all('.act-modes button').forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
    $('.focus-point').hidden=i!==0;
    $('.act-pair').hidden=i!==1;
    $('.act-aux').hidden=!useViews;
    if(useViews){syncViews(true);draw()}else pauseViews();
  });
  all('.act-pair button').forEach((b,i)=>b.onclick=()=>jump(i?task.duration-(group ? .22 : 1):0,false));
  const modal=$('dialog');
  let status='';
  function drawPoint(t){
    const n=Math.max(0,task.points.findLastIndex(([s])=>t+.001>=s));
    const state=t<task.points[0][0]?'Next':task.change&&phase===1?'Prior':phase===task.steps.length-1?'Last':'';
    if(point===n&&state===status)return;
    point=n;status=state;
    const [at,label,index]=task.points[n];
    const [x,y,frame]=mainTargets[task.id][index];
    const name=sonyTargets[task.id][index][3];
    const width=224,height=224,hasPoint=[x,y].every(v=>Number.isInteger(v)&&v>=0&&v<224);
    const html='<img loading="lazy" decoding="async" width="'+width+'" height="'+height+'" alt="'+name+' · Main camera · 224 × 224 · '+frame.toFixed(2)+' s" src="videos/policy/'+task.id+'-'+index+'.jpg">'+
      (hasPoint?'<i class="reticle" data-pos="('+x+', '+y+') px" style="left:'+100*(x+.5)/width+'%;top:'+100*(y+.5)/height+'%"></i>':'');
    $('.focus-frame').innerHTML=html+icon('expand');
    $('.focus-top span').textContent=(state?state+' ':'')+(n+1)+' / '+task.points.length+' · '+clock(at);
    all('.focus-top button').forEach((b,k)=>{
      const next=task.points[n+(k?1:-1)];
      b.disabled=!next;b.onclick=next?()=>jump(next[0],!main.paused):null;
    });
    $('.focus-jump').textContent=label;
    $('.focus-jump').onclick=()=>jump(at);
    const coords='('+x+', '+y+') px';
    $('.focus-coord').hidden=!hasPoint;
    $('.focus-coord').textContent=hasPoint?name+'  '+coords+' · 224 × 224':'';
    $('.focus-frame').onclick=$('.focus-coord').onclick=()=>{
      main.pause();
      $('.focus-detail').innerHTML='<div>'+html+'</div><strong>'+label+'</strong>'+
        (hasPoint?'<p>'+name+' · '+coords+' · 224 × 224</p>':'');
      modal.showModal();
    };
  }
  modal.onclose=()=>$('.focus-detail').replaceChildren();
  $('.focus-close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  let nav;
  function load(i){
    if(selected===i)return;
    main.pause();pauseViews();
    selected=remembered[group]=i;
    task=tasks[i];guideKey='';phase=point=spoken=-1;pendingStep=null;
    cameras.forEach((cam,n)=>{cam.hidden=!group&&n===1;cam.removeAttribute('src');cam.load()});
    main.poster=task.base+'.jpg';main.src=(task.voice||task.base)+'.mp4';
    main.setAttribute('aria-label',task.title+' · Sony camera');
    main.load();
    $('.act-length').textContent=clock(Math.round(task.duration));
    const category=task.category;
    if(category)category.current=i;
    $('.act-heading h3').textContent=category?.title||task.title;
    const takes=$('.takes');
    takes.replaceChildren();
    takes.hidden=!category||category.indices.length<2;
    $('.act-heading>span').hidden=!!category;
    $('.act-heading>span').textContent='0'+(i+1)+' / 0'+tasks.length;
    if(!takes.hidden){
      takes.append('Case');
      category.indices.forEach((index,n)=>{
        const b=document.createElement('button');
        b.textContent=String(n+1);
        b.title=tasks[index].title;
        b.setAttribute('aria-label','Case '+(n+1)+' · '+b.title);
        b.setAttribute('aria-pressed',index===i);
        b.onclick=()=>{
          if(index===selected)return;
          selectCase(index);
          $('.takes button[aria-pressed=true]').focus({preventScroll:true});
        };
        takes.append(b);
      });
    }
    $('.change').hidden=!task.change;
    $('.focus-mode').textContent=task.change?'Subgoal':'Action';
    $('.act-aux').classList.remove('held');
    $('.act-dialogue').replaceChildren();
    task.cues.forEach(([t,who,text],n)=>{
      const b=document.createElement('button');
      const person=who==='You',revision=task.change&&n===2;
      b.className='act-line '+(person?'person':'bot')+(revision?' revision':'');
      b.innerHTML='<span class="portrait">'+(person?human:robot)+'</span><span class="act-bubble"><span class="speaker">'+who+(revision?' · Revision':'')+' <time>'+clock(t)+'</time></span>'+text+'</span>';
      b.onclick=()=>jump(Math.max(0,t-.12));
      $('.act-dialogue').append(b);
    });
    dialogue.scrollTop=0;
    fadeEdges();
    all('.act-pair img').forEach((img,n)=>img.src=(group&&task.id!=='VS2'?'videos/targets/'+task.id:task.base)+(n?'-after':'-before')+'.jpg');
    const steps=$('.act-steps');
    steps.replaceChildren();steps.style.setProperty('--total',task.steps.length);
    waveSlot.replaceChildren();
    task.steps.forEach(([t,label],n)=>{
      const b=document.createElement('button');
      b.innerHTML='<i>'+String(n+1).padStart(2,'0')+'</i><span>'+label+'</span><time>'+clock(t)+'</time>';
      b.onclick=()=>jump(t);
      steps.append(b);
    });
    waveSlot.hidden=compare;
    if(!compare){
      steps.dataset.view='audio';
      waveInput=mountWave(waveSlot,task,t=>jump(t,!main.paused));
      waveInput.setAttribute('aria-valuetext','00:00 of '+clock(task.duration));
    }

    reflect();
    root.dispatchEvent(new CustomEvent('taskchange',{detail:task}));
  }
  function choose(k){
    if(k===group)return;
    group=k;tasks=collections[k];selected=-1;
    panel.dataset.kind=['act','switch','answer'][k];
    [...groups.children].forEach((b,n)=>b.setAttribute('aria-pressed',k===n));
    buildNav();
    $('.focus-mode').click();
    load(remembered[k]);
  }
  ['Talk-to-Act','Talk-to-Switch','Talk-to-Answer'].forEach((name,k)=>{
    const b=document.createElement('button');
    b.textContent=name;b.onclick=()=>choose(k);groups.append(b);
  });
  const grouped=()=>navStyle==='labels'&&categories[group];
  const navIndex=i=>grouped()?categories[group].indexOf(tasks[i].category):i;
  function selectCase(i){
    nav.show(navIndex(i));
    load(i);
  }
  function buildNav(){
    nav?.destroy();
    const rows=grouped()||tasks;
    nav=mountCaseNav($('.case-nav'),rows,navStyle,i=>{
      load(grouped()?rows[i].current:i);
      if(matchMedia('(max-width:850px)').matches)panel.scrollIntoView({block:'start'});
    },navIndex(remembered[group]));
  }
  if(typeof enhanceDemoTabs==='function')enhanceDemoTabs(groups);
  choose(1);
  return {selectCase,setNav(style){navStyle=style;buildNav()},collections,seek:t=>jump(t,!main.paused)};
}

// Shared by the gallery and the standalone interaction comparison.
function mountCaseNav(host,items,style,choose,initial=0){
  const pad=n=>String(n).padStart(2,'0');
  const arrow='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="m8 5 5 5-5 5"/></svg>';
  host.className='case-nav';
  host.dataset.style=style;
  host.innerHTML=`<span class="nav-label"></span><button class="case-prev" aria-label="Previous task">${arrow}</button>
    <div class="act-cases" role="group" aria-label="Choose a task"><i class="task-slider"></i></div>
    <select class="nav-options" aria-label="Choose a task"></select>
    <button class="case-next" aria-label="Next task">${arrow}</button>
    `;
  const find=s=>host.querySelector(s);
  const rail=find('.act-cases'),slider=find('.task-slider'),menu=find('select');
  let position=initial;
  const buttons=items.map((item,i)=>{
    const b=document.createElement('button');
    b.title=item.title;b.setAttribute('aria-label',item.title);
    b.textContent=style==='numbers'?pad(i+1):item.short;
    b.onclick=()=>pick(i);
    b.onkeydown=e=>{
      const d={ArrowLeft:-1,ArrowRight:1,Home:-i,End:items.length-1-i}[e.key];
      if(d===undefined)return;
      e.preventDefault();
      const next=buttons[(i+d+items.length)%items.length];next.focus({preventScroll:true});next.click();
    };
    rail.append(b);
    menu.add(new Option(pad(i+1)+'   '+item.title,i));
    return b;
  });
  function place(animate=false){
    const b=buttons[position];
    if(!b||!rail.clientWidth)return;
    slider.style.width=b.offsetWidth+'px';
    slider.style.height=b.offsetHeight+'px';
    slider.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)';
    const compact=style==='labels' && matchMedia('(max-width:560px)').matches;
    const left=compact?buttons[position-position%2].offsetLeft-4:b.offsetLeft+(b.offsetWidth-rail.clientWidth)/2;
    rail.scrollTo({left,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  }
  function show(i,animate=true){
    position=i;
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    menu.selectedIndex=i;
    find('.nav-label').textContent=style==='menu'?pad(i+1)+' / '+pad(items.length):items[i].title;
    place(animate);
  }
  function pick(i){
    show(i);choose(i);
  }
  menu.onchange=()=>pick(menu.selectedIndex);
  find('.case-prev').onclick=()=>pick((position+items.length-1)%items.length);
  find('.case-next').onclick=()=>pick((position+1)%items.length);
  const observer=new ResizeObserver(()=>place());
  observer.observe(rail);show(initial,false);
  return {show,destroy:()=>observer.disconnect()};
}
