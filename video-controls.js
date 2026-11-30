/* Scene-based lesson player controls. This is an animated HTML lesson, not a prerecorded video file. */
(() => {
 const $=s=>document.querySelector(s); let tick=null, playing=false, seconds=0, duration=60;
 const fmt=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
 function sync(){ const seek=$('#lessonSeek'); if(!seek)return; seek.value=String(seconds); $('#lessonTimeLabel').textContent=`${fmt(seconds)} / ${fmt(duration)}`; $('#lessonTimelineFill').style.width=`${Math.min(100,seconds/duration*100)}%`; }
 function sceneAt(t){ const total=window.currentLesson?.caption?.length||3; const idx=Math.min(total-1,Math.floor((t/duration)*total)); if(typeof window.setAuroraScene==='function')window.setAuroraScene(idx); else { const btn=$('#lessonPlay'); if(btn && !playing)btn.click(); } }
 function stopClock(){if(tick)clearInterval(tick);tick=null;playing=false;}
 function startClock(){stopClock();playing=true;tick=setInterval(()=>{if(seconds<duration){seconds=Math.min(duration,seconds+1);sync();sceneAt(seconds);}else{stopClock();}},1000);}
 function seekTo(t){if(playing){$('#lessonPause')?.click();}seconds=Math.max(0,Math.min(duration,t));sync();sceneAt(seconds);}
 $('#lessonSeek')?.addEventListener('input',e=>{seekTo(+e.target.value);});
 $('#lessonBack10')?.addEventListener('click',()=>seekTo(seconds-10)); $('#lessonForward10')?.addEventListener('click',()=>seekTo(seconds+10));
 $('#lessonPlay')?.addEventListener('click',()=>{if(!playing)startClock();}); $('#lessonPause')?.addEventListener('click',stopClock); $('#replayScene')?.addEventListener('click',()=>{seekTo(0);startClock();});
 document.addEventListener('aurora:lesson-open',()=>{stopClock();seconds=0;sync();});
 document.addEventListener('aurora:lesson-stop',stopClock);
})();
