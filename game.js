'use strict';
const $=id=>document.getElementById(id), b=$('board'),ctx=b.getContext('2d'), D={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const LIMIT=90_000, SIZE=51;
const mobile=matchMedia('(max-width: 599px)');
let best=read('brucie-51-sprint-best',null), timedOut=false,mute=read('fluffy-mute',false),maze,pos,steps,dir,elapsed,started,paused,won,overview,frame=0,wonAt=0,ac;
const shout=document.createElement('span');
shout.textContent='BRUCIEEE!';
shout.hidden=true;
shout.style.cssText='position:absolute;left:0;top:0;transform:translate(-50%,-100%);white-space:nowrap;z-index:1;pointer-events:none;border:2px solid #38232b;border-radius:4px;padding:4px 7px;background:#fff1d1;color:#38232b;font:900 clamp(11px,3.5vw,18px) ui-monospace,monospace;box-shadow:2px 2px #38232b';
const shoutTail=document.createElement('i');
shoutTail.setAttribute('aria-hidden','true');
shoutTail.style.cssText='position:absolute;top:100%;transform:translateX(-50%);width:0;height:0;border:5px solid transparent;border-top-color:#38232b';
shout.append(shoutTail);
b.after(shout);
function placeShout(x,y,s,dim){
 if(shout.hidden)return;
 const width=b.clientWidth, height=b.clientHeight;
 const anchor=(x+s/2)*width/dim, half=shout.offsetWidth/2;
 const center=Math.max(half+4,Math.min(width-half-4,anchor));
 shout.style.left=center+'px';
 shout.style.top=((y+s/2-(overview?30:12))*height/dim-6)+'px';
 shoutTail.style.left=(half+anchor-center-2)+'px';
}
let shoutUntil=0;
function updateShout(){shout.hidden=paused||won||timedOut||shoutUntil<=time()||remaining()===0}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=v=>[Math.floor(v/60000),Math.floor(v/1000)%60].map(x=>String(x).padStart(2,'0')).join(':');
const time=()=>elapsed+(started===null?0:performance.now()-started);
const remaining=()=>Math.max(0,LIMIT-time());
function challenge(){return Maze.generate(SIZE,Math.random,true)}
function state(){updateShout(); const left=remaining();$('time').textContent=fmt(Math.ceil(left/1000)*1000);$('time').classList.toggle('urgent',left<=15000);$('steps').textContent=steps;$('best').textContent=best!=null?fmt(best):'—';$('mute').textContent=mute?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',mute);$('map').setAttribute('aria-pressed',overview);$('map').textContent=overview?'Follow Cowboy Haim':'Full map';$('pause').textContent=paused?'Resume':'Pause';$('pause').disabled=won||timedOut }
function reset(fresh){if(fresh)maze=challenge();pos=maze.start;steps=0;shoutUntil=0;dir='down';elapsed=0;started=null;paused=won=timedOut=false;overview=!mobile.matches;$('overlay').hidden=true;$('trail').textContent='90 seconds. The clock starts on your first move.';state();draw()}
function sound(kind){if(mute)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});const events=kind==='win'?[[0,135,.09,'sawtooth'],[.14,175,.09,'sawtooth'],[.29,262,.14,'triangle'],[.44,392,.15,'triangle'],[.59,523,.32,'triangle']]:kind==='on'?[[0,440,.12,'triangle']]:[[0,108,.045,'triangle']];events.forEach(([off,hz,dur,type])=>{const t=ac.currentTime+off,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);if(type==='sawtooth')o.frequency.exponentialRampToValueAtTime(hz*.57,t+dur);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(kind==='move'?.025:.085,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+dur+.01)})}catch{}}
function expire(){ if(!won&&!timedOut&&!paused&&started!==null&&remaining()===0){elapsed=LIMIT;started=null;timedOut=true;stop();$('trail').textContent='Brucie has officially lost patience.';show('TIME’S UP, COWBOY.','Brucie is questioning your navigation skills.','Try again');state();return true}return false }
function pause(){if(expire()||won||timedOut)return;paused=!paused;if(paused){elapsed=time();started=null;show('HOLD YOUR HORSES.','Brucie can wait a little longer.','Resume')}else{if(steps)started=performance.now();$('overlay').hidden=true}state()}
function show(title,body,label){$('headline').textContent=title;$('outcome').textContent=body;$('continue').textContent=label;$('overlay').hidden=false;$('continue').focus()}
function move(d){if(expire()||paused||won||timedOut)return;dir=d;let [dx,dy]=D[d],p=pos+dy*maze.n+dx;if(maze.a[p]!==0){draw();return}if(started===null)started=performance.now();pos=p;steps++;if(steps%31===0)shoutUntil=time()+2000;sound('move');if(pos===maze.end){elapsed=time();started=null;won=true;wonAt=performance.now();let record=best==null||elapsed<best;if(record){best=elapsed;save('brucie-51-sprint-best',best)}sound('win');$('trail').textContent='Brucie found his human!';const stamp=wonAt;setTimeout(()=>{if(won&&wonAt===stamp) show('BRUCIE FOUND HIS HUMAN!',fmt(elapsed)+' · '+steps+' steps'+(record?' · New personal best!':''),'Ride again')},reduced?0:1200)}else if(steps%37===0){$('trail').textContent=['Brucie is questioning your navigation skills.','This is why dogs usually lead the way.','The hat is not a compass.'][Math.floor(steps/37)%3]}state();draw()}
const block=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
function draw(){
 const {n,a,end}=maze;const tiles=overview?n:(mobile.matches?11:19),s=24,dim=tiles*s;if(b.width!==dim)b.width=b.height=dim;
 const px=pos%n,py=pos/n|0,ex=end%n,ey=end/n|0,ox=Math.max(0,Math.min(n-tiles,px-(tiles>>1))),oy=Math.max(0,Math.min(n-tiles,py-(tiles>>1)));ctx.imageSmoothingEnabled=false;
 for(let j=0;j<tiles;j++)for(let i=0;i<tiles;i++){let x=i*s,y=j*s,p=(oy+j)*n+ox+i,k=(p*1664525+1013904223)>>>8;
 if(a[p]){block('#663c31',x,y,s,s);block('#8f593d',x,y+3,s,6);block('#a86b46',x,y+3,s,2);block('#91563c',x,y+15,s,6);block('#ab7046',x,y+15,s,2);block('#b98454',x+2,y+1,5,s-2);block('#694032',x+5,y+2,2,s-4);if(k%21===0){block('#334d3a',x+12,y+5,4,16);block('#4e6846',x+9,y+10,10,4)}}else{block(p===end?'#dfa16b':(k%2?'#e5ae75':'#ebba80'),x,y,s,s);block('#c98d62',x+k%19,y+k%17,2,1);if(p===end){block('#f9d393',x+1,y+1,s-2,2);block('#f9d393',x+1,y+s-3,s-2,2)}}}
 let bx=(ex-ox)*s,by=(ey-oy)*s,xx=(px-ox)*s,yy=(py-oy)*s,S=window.BrucieSprites;
 if(ex>=ox&&ey>=oy&&ex<ox+tiles&&ey<oy+tiles){if(S)S.drawBrucie(ctx,bx,by,s,reduced?0:frame,won&&!reduced);else{block('#fff1d1',bx+5,by+11,15,8);block('#fff1d1',bx+3,by+7,8,8);block('#2d2528',bx+4,by+9,2,2)}}
 if(!won){if(S)S.drawHamish(ctx,xx,yy,s,dir,reduced?0:steps);else{block('#473134',xx+7,yy+14,10,9);block('#fff3cf',xx+7,yy+10,10,6);block('#de9868',xx+8,yy+4,8,7);block('#854920',xx+4,yy+3,16,3);block('#854920',xx+8,yy,8,3)}}
 if(!overview && tiles<n){block('#38232b',0,0,s*5,13);ctx.font='9px monospace';ctx.fillStyle='#ffdf9a';ctx.fillText('BRUCIE '+(ey<oy?'↑':ey>=oy+tiles?'↓':ex<ox?'←':ex>=ox+tiles?'→':'NEARBY'),4,10)}
 if(overview){
  const marker=(x,y,dog)=>{
   const cx=x+s/2,cy=y+s/2,scale=5,r=29;
   ctx.fillStyle='#38232b';ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=dog?'#fff6ca':'#ffad6c';ctx.lineWidth=4;ctx.stroke();
   const px=(color,x,y,w,h)=>block(color,cx+x*scale,cy+y*scale,w*scale,h*scale);
   if(dog){
    // Two floppy ears, a fluffy white fringe, and a dark little nose.
    px('#dbc9be',-4,-2,8,5);px('#dbc9be',-4,-3,2,7);px('#dbc9be',2,-3,2,7);
    px('#fff6e4',-3,-3,6,6);px('#fff6e4',-2,-4,4,1);px('#fff6e4',-2,3,4,1);
    px('#38232b',-2,-1,1,1);px('#38232b',1,-1,1,1);px('#38232b',-1,1,2,1);
   }else{
    // Broad brim, tall ochre crown, and a dark hatband.
    px('#d09156',-3,-3,6,5);px('#ffc279',-2,-4,4,2);px('#ab593a',-3,0,6,1);
    px('#ffc279',-5,1,10,1);px('#d09156',-4,2,8,1);
   }
  };
  marker(bx,by,true);if(!won)marker(xx,yy,false);
 }
 placeShout(xx,yy,s,dim);
 if(won&&!reduced){let dt=(performance.now()-wonAt)/1000;for(let i=0;i<20;i++){let x=dim/2+Math.sin(i*5)*dt*dim*.47,y=dim*.62-dt*(25+i*5)+Math.cos(i*7)*44;ctx.fillStyle=['#ffcf78','#ff8d84','#fff6ca'][i%3];ctx.font='18px monospace';ctx.fillText(i%2?'♥':'✦',x,y)}}
}
$('new').onclick=()=>reset(true);$('restart').onclick=()=>reset(false);$('pause').onclick=pause;$('map').onclick=()=>{overview=!overview;state();draw()};$('mute').onclick=()=>{mute=!mute;save('fluffy-mute',mute);state();if(!mute)sound('on')};$('continue').onclick=()=>{if(won)reset(true);else if(timedOut)reset(false);else pause();b.focus()};
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
window.addEventListener('keydown',e=>{if(e.target.matches('select')||e.altKey||e.ctrlKey||e.metaKey)return;let d=keys[e.key]||keys[e.key.toLowerCase()];if(d){e.preventDefault();move(d)}else if(e.key==='Escape'&&!e.repeat){pause()}});
let repeat,hold,pressed;
const stop=()=>{clearTimeout(hold);clearInterval(repeat);pressed=null};
document.querySelectorAll('[data-dir]').forEach(el=>{el.addEventListener('pointerdown',e=>{if(e.button!==0)return;stop();pressed=el;el.setPointerCapture(e.pointerId);move(el.dataset.dir);hold=setTimeout(()=>{move(el.dataset.dir);repeat=setInterval(()=>move(el.dataset.dir),75)},155)});el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('lostpointercapture',stop);el.addEventListener('click',e=>{if(e.detail===0)move(el.dataset.dir)})});
window.addEventListener('blur',stop);
let swipe;
b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;swipe=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)});
b.addEventListener('pointerup',e=>{if(!swipe)return;let x=e.clientX-swipe[0],y=e.clientY-swipe[1];swipe=null;if(Math.max(Math.abs(x),Math.abs(y))<15)return;move(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'))});b.addEventListener('pointercancel',()=>swipe=null);
reset(true);mobile.addEventListener?.('change',()=>{overview=!mobile.matches;state();draw()});setInterval(()=>{frame++;if(!paused){expire();draw();if(started!==null)state()}},125);
