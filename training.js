'use strict';
const exercises={
 bridge:{name:'Glute Bridge',dose:'2 × 8–12',reps:'acht bis zwölf',cue:'Füße aufstellen. Becken langsam anheben, oben kurz halten und kontrolliert absenken.',short:'Rippen ruhig lassen.'},
 rdl:{name:'Rumänisches Kreuzheben',dose:'2 × 6–8',reps:'sechs bis acht',cue:'Knie leicht beugen. Hüfte nach hinten führen. Das Gewicht bleibt nah an den Beinen.',short:'Aus der Hüfte wieder aufrichten.'},
 split:{name:'Gestützter Split Squat',dose:'2 × 6–8 je Seite',reps:'sechs bis acht',side:true,cue:'Im Schrittstand festhalten. Langsam absenken und dich über das vordere Bein aufrichten.',short:'Der ganze vordere Fuß bleibt am Boden.'},
 step:{name:'Niedriger Step-up',dose:'2 × 6–8 je Seite',reps:'sechs bis acht',side:true,cue:'Ganzen Fuß auf die niedrige Stufe setzen. Über das obere Bein aufrichten und langsam absteigen.',short:'Drück dich möglichst wenig mit dem unteren Bein ab.'},
 squatBrake:{name:'Gestützte einbeinige Mini-Kniebeuge',dose:'2 × 6 je Seite',reps:'sechs',side:true,cue:'Mit den Fingerspitzen an die Wand. Standbein langsam beugen und dich kontrolliert aufrichten.',short:'Der Standfuß bleibt voll aufgesetzt.'},
 calfStraight:{name:'Wadenheben mit fast gestreckten Knien',dose:'2 × 8',reps:'acht',cue:'Füße hüftbreit auf den Boden stellen. Beide Fersen anheben und langsam absetzen.',short:'Gleichmäßig über beide Vorfüße drücken.'},
 calfBent:{name:'Wadenheben mit gebeugten Knien',dose:'2 × 8',reps:'acht',cue:'Beide Knie leicht beugen und dort halten. Die Fersen ruhig anheben und langsam absetzen.',short:'Die Knie bleiben gleichmäßig gebeugt.'},
 bandStep:{name:'Seitlicher Schritt mit Beinband',dose:'2 × 6 je Seite',reps:'sechs',side:true,cue:'Band knapp oberhalb der Knie. Seitlich hinaustreten und kontrolliert zum hüftbreiten Stand zurückkehren.',short:'Becken ruhig halten. Die Zehen zeigen nach vorn.'},
 sidePlank:{name:'Seitstütz auf den Knien',dose:'2 × 20 Sek. je Seite',side:true,core:true,cue:'Ellenbogen unter die Schulter, Knie beugen. Heb das Becken und atme ruhig weiter.'},
 deadBug:{name:'Dead Bug',dose:'2 × 5 je Seite',core:true,cue:'In Rückenlage Arm und Gegenbein langsam ausstrecken. Becken ruhig halten.'},
 birdDog:{name:'Bird Dog',dose:'2 × 5 je Seite',core:true,cue:'Im Vierfüßlerstand Arm und Gegenbein strecken. Becken waagerecht halten.'},
 carry:{name:'Einseitiges Tragen',dose:'3 × 35 Sek. je Seite',side:true,core:true,cue:'Gewicht in einer Hand halten, aufrecht gehen oder langsam am Platz marschieren.'},
 frontPlank:{name:'Unterarmstütz auf den Knien',dose:'3 × 25 Sek.',core:true,cue:'Unterarme und Knie absetzen. Becken anheben und gleichmäßig weiteratmen.'}
};
const lowerLegProgram=document.body.dataset.workout==='wade';
const programs={wade:{A:['squatBrake'],B:['calfStraight','calfBent'],C:['bandStep'],Full:['squatBrake','calfStraight','calfBent','bandStep']},huefte:{A:['bridge','rdl'],B:['bridge','split'],C:['step'],Full:['bridge','rdl','split','step']}};
const coreBase=['sidePlank','deadBug','birdDog'];
const coreExtra=['carry','frontPlank','carry','frontPlank','carry','frontPlank'];
programs.rumpf={Full:coreBase,Plus:[...coreBase,...coreExtra],Extra:coreExtra};
const coreProgram=document.body.dataset.workout==='rumpf';
const plans=programs[document.body.dataset.workout]??programs.huefte;
const ui=Object.fromEntries(['planA','planB','planC','planFull','planPlus','planExtra','fullNote','exercise','position','dose','cue','phase','timer','advance','pause','reset','motion','sound','rest','audioNote','demo'].map(id=>[id,document.getElementById(id)]));
const speech=window.speechSynthesis;
let audio=null,plan=lowerLegProgram||coreProgram?'Full':'A',index=0,set=1,side=1,phase='ready',hold=false,end=0,remaining=0,lastBeep=4;
let fullSteps=[],fullIndex=0,fullEnd=0,fullRemaining=0,fullRep=-1,fullTone=4,wakeLock=null;
let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const current=()=>exercises[plans[plan][index]];
const guidedMode=key=>key==='Full'||coreProgram;
ui.audioNote.hidden=Boolean(speech&&window.SpeechSynthesisUtterance);
function enableAudio(){if(!ui.sound.checked)return;const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audio??=new Audio();audio.resume().catch(()=>{});}}
function speak(line){if(!ui.sound.checked||!speech||!window.SpeechSynthesisUtterance)return;speech.cancel();const utterance=new SpeechSynthesisUtterance(line);utterance.lang='de-DE';utterance.rate=.92;const voices=speech.getVoices();const german=voices.find(voice=>voice.lang==='de-DE')||voices.find(voice=>voice.lang.startsWith('de'));if(german)utterance.voice=german;speech.speak(utterance);}
function beep(){if(!ui.sound.checked||!audio||audio.state!=='running')return;const tone=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;tone.frequency.value=780;gain.gain.setValueAtTime(.13,now);gain.gain.exponentialRampToValueAtTime(.001,now+.14);tone.connect(gain);gain.connect(audio.destination);tone.start();tone.stop(now+.16);}
function announce(first){const exercise=current();const sideLine=exercise.side?(side===1?' Erste Seite.':' Zweite Seite.'):'';speak((first?exercise.name+'. ':'')+'Satz '+set+'.'+sideLine+' '+exercise.reps+' Wiederholungen. '+(first?exercise.cue+' ':'')+exercise.short);}
function render(){if(guidedMode(plan)){renderFull();return;}ui.advance.hidden=false;ui.fullNote.hidden=true;const ex=current(),sideLine=ex.side?' · Seite '+side:'';ui.exercise.textContent=ex.name;ui.position.textContent='Übung '+(index+1)+' von '+plans[plan].length;ui.dose.textContent=ex.dose;ui.cue.textContent=ex.cue;ui.phase.textContent=hold?'Pausiert':({ready:'',work:'Satz '+set+' von 2'+sideLine,rest:'Satzpause',done:'Training abgeschlossen'})[phase];ui.advance.textContent=({ready:'Training starten',work:ex.side&&side===1?'Seite wechseln':'Satz fertig',rest:'Pause überspringen',done:'Neu starten'})[phase];ui.pause.textContent=hold?'Fortsetzen':'Pause';ui.pause.disabled=phase!=='work'&&phase!=='rest';ui.advance.disabled=hold;ui.timer.hidden=phase!=='rest';ui.rest.disabled=phase==='rest';for(const key of Object.keys(plans))ui['plan'+key].setAttribute('aria-pressed',String(plan===key));ui.motion.setAttribute('aria-pressed',String(motion));ui.motion.textContent=motion?'Demo anhalten':'Demo abspielen';}
function reset(){speech?.cancel();releaseWakeLock();fullSteps=[];fullIndex=0;index=0;set=1;side=1;hold=false;phase='ready';render();}
function startSet(first){phase='work';side=1;announce(first);render();}
function nextSet(){if(set===1){set=2;startSet(false);}else if(index+1<plans[plan].length){index++;set=1;startSet(true);}else{phase='done';speak('Training abgeschlossen.');render();}}
function startRest(){phase='rest';remaining=Number(ui.rest.value)*1000;end=Date.now()+remaining;lastBeep=4;ui.timer.textContent=String(remaining/1000);speak('Satzpause. Die nächsten drei Töne kündigen das Ende der Pause an.');render();}
ui.advance.addEventListener('click',()=>{enableAudio();if(guidedMode(plan)){startFull();return;}switch(phase){case 'ready':startSet(true);break;case 'work':if(current().side&&side===1){side=2;announce(false);render();}else if(set===2&&index+1===plans[plan].length){nextSet();}else{startRest();}break;case 'rest':nextSet();break;case 'done':reset();startSet(true);break;}});
ui.pause.addEventListener('click',()=>{enableAudio();if(guidedMode(plan)){toggleFullPause();return;}hold=!hold;if(hold){if(phase==='rest')remaining=Math.max(0,end-Date.now());speech?.cancel();}else if(phase==='rest'){end=Date.now()+remaining;}else{announce(false);}render();});
ui.reset.addEventListener('click',reset);
ui.sound.addEventListener('change',()=>{if(ui.sound.checked)enableAudio();else speech?.cancel();});
ui.rest.addEventListener('change',()=>{updateDurations();if(guidedMode(plan)&&phase==='ready')renderFull();});
ui.motion.addEventListener('click',()=>{motion=!motion;render();});
for(const key of Object.keys(plans))ui['plan'+key].addEventListener('click',()=>{plan=key;reset();});
setInterval(()=>{if(guidedMode(plan)){tickFull();return;}if(phase!=='rest'||hold)return;const seconds=Math.ceil((end-Date.now())/1000);if(seconds<=0){nextSet();return;}ui.timer.textContent=String(seconds);if(seconds<=3&&seconds<lastBeep){lastBeep=seconds;beep();}},85);
const ctx=ui.demo.getContext('2d');
const repLength=6000;
const repWords=['eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn'];
const fullGuidance={
 bridge:{reps:8,setup:'Leg dich auf den Rücken. Stell beide Füße etwa hüftbreit auf. Die Knie sind gebeugt, die Arme liegen neben dir. Heb dann das Becken ruhig an, halte kurz oben und senke es langsam.',start:'Becken anheben.',turn:'Langsam absenken.'},
 rdl:{reps:6,setup:'Steh etwa hüftbreit und nimm leichtes Gewicht. Lass die Knie leicht gebeugt. Schieb die Hüfte langsam nach hinten. Das Gewicht bleibt dicht an den Beinen. Richte dich dann aus der Hüfte wieder auf.',start:'Hüfte zurück.',turn:'Wieder aufrichten.'},
 split:{reps:6,setup:'Stell dich mit einem Fuß vorn und einem Fuß hinten in den Schrittstand. Stell die Füße mit etwas seitlichem Abstand auf. Halte dich fest. Der vordere Fuß bleibt ganz am Boden. Senke dich langsam ab und drück dich über das vordere Bein hoch.',start:'Langsam absenken.',turn:'Über das vordere Bein hoch.'},
 step:{reps:6,setup:'Stell dich vor eine niedrige, stabile Stufe. Setz den ganzen Fuß auf die Stufe und halte dich bei Bedarf fest. Richte dich über das obere Bein auf. Halte oben kurz. Steig langsam wieder ab.',start:'Kontrolliert aufsteigen.',turn:'Langsam absteigen.'},
 squatBrake:{reps:6,lead:3000,setup:'Stell dich seitlich an eine Wand und stütze dich leicht mit den Fingerspitzen ab. Verlagere dein Gewicht auf ein Bein. Der ganze Fuß bleibt am Boden. Beuge Hüfte und Knie ein kleines Stück und richte dich ruhig wieder auf.',start:'Langsam absenken.',turn:'Kontrolliert aufrichten.'},
 calfStraight:{reps:8,lead:2000,setup:'Stell beide Füße hüftbreit und parallel auf den ebenen Boden. Halte dich bei Bedarf leicht an der Wand fest. Lass die Knie fast gestreckt. Heb beide Fersen, halte oben kurz und setz langsam wieder ab.',start:'Fersen heben.',turn:'Langsam absetzen.'},
 calfBent:{reps:8,lead:2000,setup:'Bleib im hüftbreiten Stand und beuge beide Knie ein kleines Stück. Halte den Kniewinkel beim Anheben und Absenken der Fersen. Nimm die Wand bei Bedarf als leichte Stütze.',start:'Knie gebeugt lassen.',turn:'Langsam absetzen.'},
 bandStep:{reps:6,lead:2000,setup:'Lege das Band knapp oberhalb der Knie an. Stell die Füße hüftbreit und beuge die Knie leicht. Mach einen kurzen Schritt zur Seite und komm kontrolliert zurück. Die Zehen zeigen nach vorn und das Becken bleibt ruhig.',start:'Seitlich hinaustreten.',turn:'Kontrolliert zurück.'},
 sidePlank:{hold:20,setup:'Leg dich auf die Seite und stütze den Ellenbogen unter der Schulter auf. Beug die Knie. Heb das Becken, bis Schulter, Hüfte und Knie ungefähr eine Linie bilden. Halte ruhig und atme weiter.'},
 deadBug:{reps:10,cadence:4000,alternate:true,lead:1600,setup:'Leg dich auf den Rücken. Heb Arme und Beine. Beuge die Knie. Senke langsam einen Arm und das gegenüberliegende Bein ab. Komm zurück und wechsle. Lass das Becken ruhig.',start:'Arm und Gegenbein strecken.',turn:'Becken ruhig halten.'},
 birdDog:{reps:10,cadence:4000,alternate:true,lead:1600,setup:'Geh in den Vierfüßlerstand. Hände unter die Schultern, Knie unter die Hüften. Streck langsam einen Arm und das Gegenbein. Halte kurz und wechsle. Das Becken bleibt waagerecht.',start:'Arm und Gegenbein strecken.',turn:'Ruhig weiteratmen.'},
 carry:{hold:35,circuit:true,setup:'Nimm eine leichte Hantel oder gefüllte Wasserflasche in eine Hand. Steh aufrecht. Geh ruhig ein paar Schritte oder marschiere langsam am Platz. Lass die Schultern auf gleicher Höhe.'},
 frontPlank:{hold:25,circuit:true,setup:'Komm auf Unterarme und Knie. Die Ellenbogen sind unter den Schultern. Heb das Becken. Schulter, Hüfte und Knie bilden ungefähr eine Linie. Atme ruhig weiter.'}
};
const equipmentText=lowerLegProgram?'Lege ein Beinband bereit und suche dir einen ebenen Platz an einer Wand.':'Lege eine Matte, zwei leichte Hanteln oder zwei gleich gefüllte Wasserflaschen, eine feste Stütze und eine niedrige, rutschfeste Stufe bereit.';
const equipmentSpoken=lowerLegProgram?'Bevor es losgeht: Du brauchst ein Beinband, Platz für einen Seitenschritt und eine Wand zum leichten Abstützen. Trainiere auf ebenem Boden. Wenn du noch Zeit brauchst, drücke auf Pause.':'Bevor es losgeht: Lege eine Matte bereit. Für das Kreuzheben brauchst du zwei leichte Hanteln oder zwei gleich gefüllte Wasserflaschen. Dazu eine feste Stütze und eine niedrige, rutschfeste Stufe. Wenn dir noch etwas fehlt, drücke auf Pause.';
function equipmentFor(keys){
 if(exercises[keys[0]].core){
  const extra=keys.includes('carry');
  return extra?'Lege eine Matte und eine leichte Hantel oder gefüllte Wasserflasche bereit. Zum Tragen kannst du auch am Platz gehen.':'Lege eine Matte bereit. Die drei Übungen finden am Boden statt.';
 }
 return equipmentText;
}
function makeFullSteps(pauseSeconds,keys=plans[plan]){
 const isCore=exercises[keys[0]].core;
 const material=isCore?'Bevor es losgeht: '+equipmentFor(keys)+' Wenn du noch Zeit brauchst, drücke auf Pause.':equipmentSpoken;
 const steps=[{kind:'equipment',duration:25000,exerciseIndex:0,line:material}];
 for(const [exerciseIndex,key] of keys.entries()){
  const ex=exercises[key],guidance=fullGuidance[key],duration=guidance.hold?guidance.hold*1000:guidance.reps*(guidance.cadence??repLength);
  const previous=keys.slice(0,exerciseIndex).filter(item=>item===key).length;
  const sets=guidance.circuit?1:2;
  const setup=guidance.circuit&&previous?'Nimm wieder die Ausgangsposition ein.':guidance.setup;
  steps.push({kind:'setup',duration:guidance.circuit&&previous?8000:25000,exerciseIndex,line:ex.name+'. '+setup});
  for(let repetition=1;repetition<=sets;repetition++){
   const setNumber=guidance.circuit?previous+1:repetition,totalSets=guidance.circuit?3:2;
   const firstSide=ex.side?' Erste Seite.':'';
   const task=guidance.hold?(key==='carry'?' Gehen.':' Position halten.'):' Los.';
   steps.push({kind:'work',duration,exerciseIndex,setNumber,totalSets,side:1,line:(guidance.circuit?'Runde ':'Satz ')+setNumber+'.'+firstSide+task});
   if(ex.side){
    steps.push({kind:'swap',duration:10000,exerciseIndex,setNumber,line:'Seite wechseln. Nimm dir kurz Zeit für die Ausgangsposition.'});
    steps.push({kind:'work',duration,exerciseIndex,setNumber,totalSets,side:2,line:'Zweite Seite.'+task});
   }
   if(repetition<sets||exerciseIndex<keys.length-1){
    const next=repetition<sets?'Gleich folgt Satz zwei.':'Als Nächstes: '+exercises[keys[exerciseIndex+1]].name+'.';
    steps.push({kind:'rest',duration:(guidance.circuit?45:pauseSeconds)*1000,exerciseIndex,setNumber,line:'Satzpause. '+next});
   }
  }
 }
 return steps;
}
function guidedMinutes(pauseSeconds,keys=plans[plan]){
 return Math.ceil(makeFullSteps(pauseSeconds,keys).reduce((sum,step)=>sum+step.duration,0)/60000);
}
function manualMinutes(keys,pauseSeconds){
 const upperReps={bridge:12,rdl:8,split:8,step:8};
 const exerciseTime=keys.reduce((seconds,key)=>{
  const sides=exercises[key].side?2:1;
  const reps=upperReps[key]??fullGuidance[key].reps;
  return seconds+25+2*sides*reps*repLength/1000+(sides===2?20:0);
 },0);
 return Math.ceil((25+exerciseTime+(keys.length*2-1)*pauseSeconds)/60);
}
function updateDurations(){
 for(const label of document.querySelectorAll('[data-program-time]')){
  const keys=programs[label.dataset.programTime].Full;
  const core=label.dataset.programTime==='rumpf';
  const low=guidedMinutes(core?30:60,keys),high=guidedMinutes(core?45:90,core?programs.rumpf.Plus:keys);
  label.textContent=' · ca. '+low+'–'+high+' Min.';
 }
 const pauseSeconds=Number(ui.rest.value);
 for(const label of document.querySelectorAll('[data-plan-time]')){
  const key=label.dataset.planTime,minutes=guidedMode(key)?guidedMinutes(pauseSeconds,plans[key]):manualMinutes(plans[key],pauseSeconds);
  label.textContent=' · ca. '+minutes+' Min.';
 }
}
function releaseWakeLock(){if(wakeLock){void wakeLock.release().catch(()=>{});wakeLock=null;}}
async function keepScreenAwake(){
 if(!navigator.wakeLock)return;
 try{const lock=await navigator.wakeLock.request('screen');if(guidedMode(plan)&&phase==='playing'&&!hold){wakeLock=lock;}else{await lock.release();}}catch{}
}
function startFull(){
 fullSteps=makeFullSteps(Number(ui.rest.value));fullIndex=0;phase='playing';hold=false;void keepScreenAwake();beginFullStep();
}
function beginFullStep(){
 const step=fullSteps[fullIndex];
 if(!step){phase='done';releaseWakeLock();speak('Die komplette Einheit ist geschafft.');renderFull();return;}
 index=step.exerciseIndex;fullEnd=performance.now()+step.duration;fullRemaining=step.duration;fullRep=-1;fullTone=4;speak(step.line);renderFull();
}
function renderFull(){
 const ex=current(),cfg=fullGuidance[plans[plan][index]],step=fullSteps[fullIndex];
 const preparing=phase==='ready'||step?.kind==='equipment';
 const label=coreProgram?({Full:'Grundblock',Plus:'Grundblock plus Ergänzung',Extra:'Ergänzungsblock'})[plan]:'Komplette Einheit';
 ui.position.textContent=preparing?label+' · Vorbereitung':label+' · '+(cfg.circuit?'Runde '+(step?.setNumber??Math.floor((index-(plan==='Plus'?3:0))/2)+1)+' von 3':'Übung '+(index+1)+' von '+plans[plan].length);
 ui.exercise.textContent=preparing?'Das brauchst du':ex.name;
 ui.dose.textContent=preparing?'':coreProgram?ex.dose:('2 × '+cfg.reps+(ex.side?' je Seite':'')+' · 6 Sekunden pro Wiederholung');
 ui.cue.textContent=phase==='ready'||step?.kind==='equipment'?equipmentFor(plans[plan]):step?.kind==='setup'?cfg.setup:ex.cue;
 const sideLabel=ex.side&&step?.side?' · Seite '+step.side:'';
 ui.phase.textContent=hold?'Pausiert':phase==='done'?'Einheit abgeschlossen':({equipment:'Material bereitlegen',setup:'Ausgangsposition einnehmen',work:(cfg.circuit?'Runde ':'Satz ')+step?.setNumber+' von '+step?.totalSets+sideLabel,swap:'Seite wechseln',rest:'Satzpause'})[step?.kind]||'Bereit';
 ui.timer.hidden=phase!=='playing';if(!ui.timer.hidden)ui.timer.textContent=String(Math.ceil(fullRemaining/1000));
 ui.advance.hidden=phase==='playing';ui.advance.disabled=false;ui.advance.textContent=phase==='done'?'Neu starten':label+' starten';
 ui.pause.disabled=phase!=='playing';ui.pause.textContent=hold?'Fortsetzen':'Pause';ui.rest.disabled=phase==='playing';
 ui.fullNote.hidden=false;
 const minutes=guidedMinutes(Number(ui.rest.value));
 ui.fullNote.textContent='Ca. '+minutes+' Minuten. '+(coreProgram?'Die Pausen im Ergänzungsblock dauern 45 Sekunden. Zeitangabe ohne zusätzliches Anhalten.':lowerLegProgram?'Du kannst die Schwerpunkte auch einzeln anwählen.':'Der Step-up startet später in der Einheit. Wenn er heute noch nicht passt, kannst du Termin A oder B wählen.');
 for(const key of Object.keys(plans))ui['plan'+key].setAttribute('aria-pressed',String(plan===key));
 ui.motion.setAttribute('aria-pressed',String(motion));ui.motion.textContent=motion?'Demo anhalten':'Demo abspielen';
}
function toggleFullPause(){
 hold=!hold;
 if(hold){fullRemaining=Math.max(0,fullEnd-performance.now());speech?.cancel();releaseWakeLock();}
 else{fullEnd=performance.now()+fullRemaining;void keepScreenAwake();}
 renderFull();
}
function tickFull(){
 if(phase!=='playing'||hold)return;
 const step=fullSteps[fullIndex],left=fullEnd-performance.now();
 if(left<=0){fullIndex++;beginFullStep();return;}
 const seconds=Math.ceil(left/1000);
 const cfg=fullGuidance[plans[plan][index]],timed=step.kind==='work'&&cfg.hold;
 if((step.kind==='rest'||timed)&&seconds<=3&&seconds<fullTone){fullTone=seconds;beep();}
 if(step.kind==='work'&&!timed){
  const elapsed=step.duration-left,cadence=cfg.cadence??repLength,rep=Math.floor(elapsed/cadence),offset=elapsed%cadence;
  ui.timer.textContent=(rep+1)+' / '+cfg.reps;
  if(offset>=(rep===0?2400:100)&&rep!==fullRep){fullRep=rep;speak(repWords[rep]+'. '+(rep===0?cfg.start:rep===2?cfg.turn:''));}
 }else{ui.timer.textContent=String(seconds);}
}
function fullPose(now){
 const step=fullSteps[fullIndex];if(step?.kind!=='work')return 0;
 const elapsed=Math.max(0,step.duration-(hold?fullRemaining:fullEnd-now));
 const key=plans[plan][index],cfg=fullGuidance[key];
 if(cfg.hold)return key==='carry'?(1-Math.cos(elapsed/450))/2:Math.min(elapsed/1800,1);
 const cadence=cfg.cadence??repLength,offset=elapsed%cadence,lead=cfg.lead??(['bridge','step'].includes(key)?2000:3000);
 const holdLength=cfg.alternate?600:1000;
 const target=offset<lead?offset/lead:offset<lead+holdLength?1:1-(offset-lead-holdLength)/(cadence-lead-holdLength);
 return (1-Math.cos(Math.PI*target))/2;
}
// Pose points: head, shoulder, hip, near knee/ankle/toe, far knee/ankle/toe, near elbow/hand, far elbow/hand.
const poses={
 bridge:[[[157,319],[196,306],[321,315],[377,247],[406,327],[438,327],[388,258],[419,327],[447,327],[246,325],[279,329],[232,322],[263,322]],[[157,319],[196,306],[320,245],[380,237],[406,327],[438,327],[390,245],[419,327],[447,327],[244,325],[279,329],[232,322],[263,322]]],
 rdl:[[[312,95],[304,137],[306,236],[315,282],[305,335],[340,335],[298,280],[291,334],[322,334],[310,186],[315,231],[296,184],[301,230]],[[408,191],[375,191],[279,232],[310,278],[305,335],[340,335],[293,279],[291,334],[322,334],[360,244],[343,291],[344,238],[329,283]]],
 split:[[[303,100],[304,142],[297,228],[357,268],[383,335],[418,335],[241,274],[217,313],[246,335],[353,157],[426,172],[328,184],[326,220]],[[315,150],[310,193],[300,268],[374,270],[383,335],[418,335],[255,317],[217,313],[246,335],[362,184],[426,172],[334,228],[323,260]]],
 step:[[[265,103],[267,147],[275,235],[352,222],[376,273],[411,273],[263,285],[252,335],[283,335],[293,189],[326,204],[249,188],[234,223]],[[391,47],[383,88],[382,166],[385,222],[376,273],[411,273],[417,192],[405,265],[430,265],[410,120],[439,136],[354,123],[341,151]]],
 squatBrake:[[[308,92],[304,136],[294,221],[319,280],[317,335],[355,335],[263,263],[258,318],[283,318],[359,149],[437,171],[278,169],[278,211]],[[326,123],[320,164],[284,245],[343,278],[317,335],[355,335],[260,287],[244,316],[268,316],[371,167],[437,171],[277,195],[276,237]]],
 calfStraight:[[[304,94],[302,136],[302,226],[306,278],[306,333],[343,335],[289,277],[287,332],[326,334],[355,153],[437,172],[282,174],[283,220]],[[322,75],[316,117],[316,207],[317,260],[311,314],[343,335],[305,260],[293,313],[326,334],[362,137],[437,172],[292,160],[291,206]]],
 calfBent:[[[321,117],[315,151],[294,241],[331,280],[306,333],[343,335],[313,278],[287,332],[326,334],[369,161],[437,172],[285,194],[280,231]],[[338,99],[331,133],[308,221],[344,266],[315,314],[343,335],[327,264],[296,313],[326,334],[379,151],[437,172],[300,174],[296,213]]],
 bandStep:[[[316,105],[315,148],[315,223],[343,273],[347,333],[369,336],[283,272],[280,333],[257,336],[378,194],[387,232],[249,194],[244,232]],[[334,105],[333,148],[333,223],[390,271],[419,333],[442,336],[288,270],[280,333],[257,336],[396,192],[405,230],[268,195],[263,232]]],
 sidePlank:[[[279,285],[302,294],[381,316],[449,326],[449,336],[477,336],[443,330],[446,336],[477,336],[298,329],[249,334],[322,302],[362,313]],[[276,230],[303,255],[375,285],[448,322],[446,336],[477,336],[442,325],[445,336],[476,336],[296,329],[249,334],[326,268],[363,280]]],
 deadBug:[[[151,322],[194,311],[328,325],[333,218],[415,218],[434,220],[341,230],[423,228],[441,230],[200,260],[207,207],[185,267],[184,220]],[[151,322],[194,311],[328,325],[423,284],[497,306],[518,309],[341,230],[423,228],[441,230],[200,260],[207,207],[151,265],[116,239]]],
 birdDog:[[[244,237],[280,249],[386,248],[388,329],[443,333],[456,333],[399,328],[451,332],[465,332],[275,290],[277,333],[290,290],[292,332]],[[244,237],[280,249],[386,248],[455,247],[518,247],[530,254],[399,328],[451,332],[465,332],[275,290],[277,333],[234,246],[180,246]]],
 carry:[[[320,98],[320,141],[320,231],[337,286],[341,335],[359,335],[302,282],[300,335],[279,335],[371,188],[376,237],[272,189],[259,231]],[[320,98],[320,141],[320,231],[356,261],[348,309],[377,313],[302,282],[300,335],[279,335],[371,188],[376,237],[268,186],[251,215]]],
 frontPlank:[[[235,295],[270,302],[370,317],[448,328],[481,334],[505,334],[445,329],[479,335],[501,335],[269,331],[219,335],[283,331],[228,336]],[[233,238],[268,255],[361,285],[445,327],[479,333],[502,333],[442,328],[478,336],[499,336],[270,331],[219,335],[282,331],[228,336]]]
};
function segment(points,indices,weight,color){ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();indices.forEach((index,i)=>{const [x,y]=points[index];if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.stroke();}
function dot(x,y,r,color){ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function draw(now){const type=plans[plan][index],frames=poses[type];const blend=motion?(guidedMode(plan)?fullPose(now):hold?0:(1-Math.cos(now/860))/2):0;
 const active=fullSteps[fullIndex],cfg=fullGuidance[type];
 const mirror=['bandStep','carry'].includes(type)&&(guidedMode(plan)?active?.side:side)===2;
 const elapsed=active?.kind==='work'?Math.max(0,active.duration-(hold?fullRemaining:fullEnd-now)):0;
 const opposite=cfg.alternate&&Math.floor(elapsed/cfg.cadence)%2!==0;
 const other=[0,1,2,6,7,8,3,4,5,11,12,9,10];
 const points=frames[0].map(([x,y],i)=>{const source=opposite?other[i]:i;const [fromX,fromY]=frames[0][source];const [toX,toY]=frames[1][source];const poseX=fromX+(toX-fromX)*blend;return [mirror?640-poseX:poseX,fromY+(toY-fromY)*blend];});
 ctx.clearRect(0,0,640,420);
 ctx.strokeStyle='#668574';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(100,343);ctx.lineTo(540,343);ctx.stroke();
 ctx.fillStyle='#192e23';ctx.beginPath();ctx.ellipse(323,345,210,13,0,0,Math.PI*2);ctx.fill();
 if(['bridge','sidePlank','deadBug','birdDog','frontPlank'].includes(type)){ctx.fillStyle='#638571';ctx.fillRect(125,336,365,7);}
 if(['squatBrake','calfStraight','calfBent'].includes(type)){ctx.fillStyle='#849785';ctx.fillRect(438,101,6,238);}
 if(type==='split'){ctx.fillStyle='#809c88';ctx.fillRect(433,172,7,164);ctx.fillRect(419,169,41,7);ctx.fillRect(418,335,35,6);}
 if(type==='step'){ctx.fillStyle='#577d66';ctx.fillRect(341,283,117,57);ctx.fillStyle='#85a990';ctx.fillRect(334,280,130,6);}
 segment(points,[2,6,7,8],16,'#7ba292');segment(points,[1,11,12],13,'#83aa99');
 segment(points,[1,2],40,'#d8f78b');segment(points,[2,3],26,'#dce7dc');segment(points,[3,4],19,'#dce7dc');segment(points,[4,5],13,'#f2f4e4');
 segment(points,[1,9,10],15,'#ebc4a4');
 if(type==='bandStep'){const knees=[3,6].map(i=>[(points[2][0]+3*points[i][0])/4,(points[2][1]+3*points[i][1])/4]);segment(knees,[0,1],11,'#ffb285');}
 if(type==='rdl'||type==='carry'){for(const hand of type==='carry'?[10]:[10,12]){const [x,y]=points[hand];ctx.fillStyle='#25302c';ctx.fillRect(x-14,y-6,30,17);dot(x-11,y+2,9,'#788d83');dot(x+14,y+2,9,'#788d83');}}
 const [headX,headY]=points[0];dot(headX,headY,23,'#ebc4a4');dot(headX-8,headY-8,17,'#233c31');
 dot(points[2][0],points[2][1],7,'#fcfff0');
 requestAnimationFrame(draw);
}
updateDurations();render();requestAnimationFrame(draw);
