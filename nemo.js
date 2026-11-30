/* Nemo: friendly raccoon-robot guide for Aurora Lab. Uses the browser's built-in speech synthesis. */
(() => {
  const $ = (s) => document.querySelector(s);
  const toggle=$('#nemoToggle'), card=$('#nemoCard'), message=$('#nemoMessage');
  if(!toggle||!card||!message)return;
  let muted=false,lastText='Squeak! Hi, explorer! I am Nemo, your half-raccoon, half-robot science buddy. Tap me whenever you need help.';
  const tips={
    home:'Welcome to Aurora Lab! Choose Explore Lessons to learn a topic, Curriculum Map to find a chapter, Virtual Lab to experiment, or Quiz Zone to test yourself. Squeak!',
    learn:'In Explore Lessons, choose your class and science area. Use the search box to find a chapter or concept, then tap a lesson card to begin.',
    curriculum:'This is your curriculum map. Choose Class 8, 9 or 10, then search chapter titles, science topics or keywords. Mark chapters as studied to track your progress. I give it two robotic paws!',
    lesson:'This is the animated lesson player. Press Play to watch and hear the explanation. Use the timeline or the ten-second buttons to move through the lesson. Pause or replay whenever you like.',
    lab:'Welcome to the Virtual Lab! Select an experiment, choose an apparatus and use its controls to perform actions. Change values and watch how the simulation responds. Remember to reset before trying a new setup.',
    quiz:'Quiz time! Read each question, choose your answer and check the explanation. Wrong answers are clues for learning, not a reason to give up!',
    tutor:'This is your science tutor. Ask a question in simple words, request an example, or ask for a step-by-step explanation.'
  };
  function currentTip(){const active=document.querySelector('.view.active');const key=active?.id?.replace('View','')||'home';return tips[key]||tips.home;}
  function speak(text){lastText=text||lastText;message.textContent=lastText;if(muted||!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(lastText);u.lang='en-IN';u.rate=1.12;u.pitch=1.72;const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>/^en-IN/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(voice)u.voice=voice;window.speechSynthesis.speak(u);}
  function open(){card.hidden=false;toggle.setAttribute('aria-expanded','true');speak(currentTip());}
  function close(){card.hidden=true;toggle.setAttribute('aria-expanded','false');if('speechSynthesis'in window)window.speechSynthesis.cancel();}
  toggle.addEventListener('click',()=>card.hidden?open():close());$('#nemoClose')?.addEventListener('click',close);
  $('#nemoSpeak')?.addEventListener('click',()=>speak(currentTip()));$('#nemoRepeat')?.addEventListener('click',()=>speak(lastText));
  $('#nemoMute')?.addEventListener('click',e=>{muted=!muted;e.currentTarget.setAttribute('aria-pressed',String(muted));e.currentTarget.textContent=muted?'🔈 Unmute':'🔇 Mute';if(muted&&'speechSynthesis'in window)window.speechSynthesis.cancel();else speak(lastText);});
  document.addEventListener('click',e=>{const nav=e.target.closest('[data-view]');if(nav&&card.hidden===false){setTimeout(()=>{const t=currentTip();message.textContent=t;},80);}});
  document.addEventListener('aurora:lesson-open',()=>{if(!card.hidden)message.textContent=`Let's learn ${window.currentLesson?.title||'science'} together! Press Play to start the animated explanation.`;});
  window.Nemo={say:speak,help:()=>speak(currentTip()),mute:()=>{muted=true;window.speechSynthesis?.cancel();}};
})();
