/* Aurora Lab V10: experiment missions, checkpoints and replayable science challenges. */
(() => {
  const $ = (s) => document.querySelector(s);
  const storageKey = 'auroraLabQuestV10';
  const missions = {
    friction:{question:'Which surface usually creates the greatest friction?',options:['Smooth glass','Rough carpet','Polished ice'],correct:1,why:'Rough surfaces have more microscopic irregularities that resist sliding.'},
    motion:{question:'A cart moves at 4 m/s for 3 seconds. How far does it travel?',options:['7 m','12 m','1.3 m'],correct:1,why:'Distance = speed × time = 4 × 3 = 12 m.'},
    pendulum:{question:'What happens to the time period when the pendulum string becomes longer?',options:['It becomes longer','It becomes shorter','It stays exactly the same'],correct:0,why:'A longer pendulum takes more time to complete one oscillation.'},
    density:{question:'An object has density 0.8 g/cm³. What will it generally do in water?',options:['Float','Sink','Turn into a gas'],correct:0,why:'Its average density is lower than water, so it can float.'},
    reflection:{question:'For a plane mirror, the angle of reflection is…',options:['Twice the incident angle','Equal to the incident angle','Always 90°'],correct:1,why:'The law of reflection states that angle i equals angle r, measured from the normal.'},
    refraction:{question:'When light enters glass from air at an angle, it usually bends…',options:['Towards the normal','Away from the normal','Into a circular path'],correct:0,why:'Glass has a higher refractive index than air, so the ray bends towards the normal.'},
    ohm:{question:'If voltage stays the same and resistance doubles, what happens to current?',options:['It doubles','It becomes half','It stays the same'],correct:1,why:'Ohm’s law is I = V/R. Doubling R halves I when V is constant.'},
    series:{question:'In a series circuit, what happens if one bulb is removed and the path breaks?',options:['Both bulbs go off','The other bulb gets brighter','Nothing changes'],correct:0,why:'A series circuit has one path. A break stops current everywhere in that path.'},
    magnet:{question:'If the current direction in a straight wire is reversed, what happens to its magnetic field direction?',options:['It reverses','It disappears permanently','It does not change'],correct:0,why:'The right-hand grip rule shows that reversing current reverses the circular magnetic field direction.'},
    acid:{question:'A universal indicator shows a pH below 7. The solution is…',options:['Acidic','Neutral','Basic'],correct:0,why:'Acids have pH values below 7; neutral solutions are around 7.'},
    displacement:{question:'What visible change occurs when iron is placed in copper sulphate solution?',options:['Copper deposits on the iron','Iron becomes gold','No reaction can occur'],correct:0,why:'Iron is more reactive than copper and displaces it, so copper metal deposits on the iron.'},
    separation:{question:'Why do ink colours separate in paper chromatography?',options:['They travel at different rates','The paper creates new colours','The ink evaporates completely'],correct:0,why:'Different dyes interact differently with the paper and solvent, so they move at different rates.'},
    particles:{question:'When a substance is heated, the average kinetic energy of its particles generally…',options:['Increases','Decreases','Becomes zero'],correct:0,why:'Heating usually increases the average kinetic energy, so particles move faster.'},
    volcano:{question:'Which gas causes the fizz when vinegar reacts with baking soda?',options:['Oxygen','Carbon dioxide','Nitrogen'],correct:1,why:'An acid reacting with a hydrogencarbonate releases carbon dioxide gas.'},
    watercycle:{question:'What provides most of the energy that drives evaporation in the water cycle?',options:['The Sun','The Moon','Earthquakes'],correct:0,why:'Solar energy warms surface water and drives evaporation.'},
    erosion:{question:'How do plant roots help reduce soil erosion?',options:['They bind soil particles','They make rain heavier','They remove all water'],correct:0,why:'Roots help hold soil together while vegetation slows surface runoff.'},
    greenhouse:{question:'What do greenhouse gases absorb and re-emit?',options:['Outgoing infrared radiation','All incoming sunlight','Only sound waves'],correct:0,why:'Greenhouse gases absorb and re-emit some outgoing infrared radiation, warming the lower atmosphere.'},
    filtration:{question:'Does a simple sand-and-gravel filter guarantee that water is safe to drink?',options:['Yes, always','No, it may not remove microbes or dissolved pollutants','Only if water looks clear'],correct:1,why:'Physical filtration can remove some particles, but it does not reliably disinfect water or remove every dissolved contaminant.'}
  };
  let currentId = null;
  let state = fresh();
  let history = {};
  try { history = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch { history = {}; }
  function fresh(){return {changed:false,step:false,firstRun:false,compareChanged:false,secondRun:false,wireCount:0,switchClosed:false,compass:false,checkpoint:false,answered:false};}
  function persist(){try{localStorage.setItem(storageKey,JSON.stringify(history));}catch{}}
  function taskList(){
    const common=[['changed','Tune a control'],['step','Explore a lab step'],['firstRun','Run your experiment'],['compareChanged','Change a value after observing'],['secondRun','Run again and compare']];
    if(currentId==='magnet') common.splice(2,0,['compass','Tap the compass']);
    if(currentId==='ohm'||currentId==='series') common.unshift(['built','Build and close the circuit']);
    return common;
  }
  function done(key){
    if(key==='built') return state.wireCount >= (currentId==='ohm'?4:3) && state.switchClosed;
    return !!state[key];
  }
  function render(){
    const panel=$('#labQuestPanel'); if(!panel) return;
    if(!currentId){$('#questProgressLabel').textContent='Choose an experiment to begin';$('#questMissionText').textContent='Every experiment is a mini science adventure. Complete the mission steps, then pass the scientist checkpoint.';$('#questTasks').innerHTML='';$('#questProgressFill').style.width='0%';$('#questCheckpoint').classList.add('hidden');return;}
    const data=missions[currentId]||missions.motion; const tasks=taskList(); const complete=tasks.filter(([k])=>done(k)).length; const pct=Math.round(complete/tasks.length*100);
    $('#questProgressLabel').textContent=`${complete}/${tasks.length} mission tasks`;
    $('#questProgressFill').style.width=pct+'%';
    $('#questMissionText').textContent=currentId==='magnet'?'Field mission: explore how current creates a magnetic field. Change the current, test the compass and reverse the current to compare the field.':(currentId==='ohm'||currentId==='series')?'Circuit mission: build a complete path, close the switch, observe the current and then change a value to compare the result.':'Mission: experiment like a scientist — make a change, explore the steps, observe, then change one variable and compare.';
    $('#questTasks').innerHTML=tasks.map(([key,label])=>`<span class="quest-task ${done(key)?'done':''}">${done(key)?'✓':'○'} ${label}</span>`).join('');
    if(complete===tasks.length){$('#questCheckpoint').classList.remove('hidden');renderCheckpoint(data);}else{$('#questCheckpoint').classList.add('hidden');}
  }
  function renderCheckpoint(data){
    const box=$('#questCheckpoint');
    if(state.answered){box.innerHTML=`<div class="checkpoint-result"><b>🏆 Checkpoint cleared!</b><p>${data.why}</p><small>${history[currentId]?.rewarded?'You have already earned this mission reward.':'Mission reward: +20 XP'}</small></div>`;return;}
    box.innerHTML=`<div class="checkpoint-title">🧠 SCIENTIST CHECKPOINT</div><b>${data.question}</b><div class="checkpoint-options">${data.options.map((o,i)=>`<button type="button" class="checkpoint-option" data-answer="${i}">${String.fromCharCode(65+i)} · ${o}</button>`).join('')}</div><p class="checkpoint-feedback" id="checkpointFeedback" aria-live="polite">Choose your answer to finish the mission.</p>`;
    box.querySelectorAll('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>{
      const selected=Number(btn.dataset.answer); if(selected!==data.correct){$('#checkpointFeedback').textContent='Not quite — try again. Hint: think about the relationship you just observed in the experiment.';btn.classList.add('wrong');return;}
      state.answered=true;const prior=history[currentId]||{};const first=!prior.rewarded;history[currentId]={rewarded:true,completedAt:new Date().toISOString()};persist();render();
      if(first) document.dispatchEvent(new CustomEvent('aurora:quest-complete',{detail:{id:currentId,title:document.querySelector('#labTitle')?.textContent||currentId,xp:20}}));
    }));
  }
  document.addEventListener('aurora:experiment-selected',e=>{currentId=e.detail.id;state=fresh();render();});
  document.addEventListener('aurora:control-change',e=>{if(e.detail.id!==currentId)return;if(state.firstRun)state.compareChanged=true;else state.changed=true;render();});
  document.addEventListener('aurora:step-advanced',e=>{if(e.detail.id!==currentId)return;state.step=true;render();});
  document.addEventListener('aurora:wire-connected',e=>{if(e.detail.id!==currentId)return;state.wireCount=e.detail.count;render();});
  document.addEventListener('aurora:switch-toggled',e=>{if(e.detail.id!==currentId)return;state.switchClosed=e.detail.closed;render();});
  document.addEventListener('aurora:apparatus-action',e=>{if(e.detail.id!==currentId)return;if(e.detail.action==='compass-tested')state.compass=true;render();});
  document.addEventListener('aurora:experiment-complete',e=>{if(e.detail.id!==currentId)return;if(state.firstRun&&state.compareChanged)state.secondRun=true;else state.firstRun=true;render();});
  render();
})();
