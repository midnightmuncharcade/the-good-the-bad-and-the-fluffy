// Original 24-pixel sprites drawn in code from visual references; no photographs shipped.
(() => {
  const C={ink:'#291a24',hat:'#784127',hilite:'#cf8750',band:'#422431',hair:'#2e202a',skin:'#d29770',light:'#f4be8b',beard:'#605254',silver:'#b5a09a',shirt:'#fff2d9',shade:'#cfb89d',denim:'#34495b',blue:'#52677a',boot:'#261d29',fur:'#fff6dc',curl:'#e5ceb0',shadow:'#af8b79',white:'#fffdf1',tongue:'#eb7c81'};
  function painter(ctx,x,y,s,mirror,cb){
    ctx.save(); const p=s/24;
    ctx.translate(x+(mirror?s:0),y); ctx.scale(mirror?-p:p,p);
    const r=(i,j,w,h,k)=>{ctx.fillStyle=C[k]||k;ctx.fillRect(i,j,w,h)};
    cb(r); ctx.restore();
  }
  function drawHamish(ctx,x,y,size,direction='down',step=0){
    const side=direction==='left'||direction==='right', back=direction==='up';
    const stride=step%3===0?0:step%2?1:-1;
    painter(ctx,x,y,size,direction==='left',r=>{
      r(6,22,12,1,'#8e563f');
      for(const [a,k] of [[7,stride],[12,-stride]]){
        r(a,15,5,6+k,'ink');r(a+1,16,3,4+k,'denim');r(a+1,16,1,4+k,'blue');
        r(a-(side?0:1),20+k,5+(side?1:0),2,'boot');r(a,21+k,4,1,'#4b3540');
      }
      r(7,10,10,7,'ink');r(8,11,8,5,'shirt');r(8,13,1,3,'shade');r(15,12,1,4,'shade');
      r(9,16,6,1,'band');r(11,16,2,1,'hilite');
      r(5,11,3,5+(side?stride:0),'ink');r(6,11,2,4+(side?stride:0),'skin');
      r(16,11,3,5-(side?stride:0),'ink');r(16,11,2,4-(side?stride:0),'light');
      if(!back){r(10,11,1,1,'shade');r(13,11,1,1,'shade');r(11,12,2,1,'skin');}
      r(7,5,10,6,'ink');r(8,6,8,4,back?'hair':'skin');r(8,7,1,2,'hair');
      if(!back){
        if(side){r(15,7,2,1,'light');r(16,8,2,1,'skin');r(14,7,1,1,'ink');}
        else{r(9,7,2,1,'ink');r(13,7,2,1,'ink');r(11,8,2,1,'light');}
        r(9,9,7,2,'beard');r(10,10,5,1,'silver');r(11,9,3,1,'ink');
      } else{r(10,8,1,2,'beard');r(14,7,1,2,'beard');}
      r(8,1,8,5,'ink');r(9,2,2,1,'hilite');r(13,2,2,1,'hilite');r(9,3,6,3,'hat');
      r(9,4,6,1,'band');r(4,4,2,2,'ink');r(18,4,2,2,'ink');
      r(5,5,14,2,'ink');r(5,5,14,1,'hilite');r(7,6,10,1,'hat');
    });
  }
  function drawBrucie(ctx,x,y,size,frame=0,celebrating=false){
    const phase=frame%4, jump=celebrating?[0,2,4,2][phase]:0;
    painter(ctx,x,y,size,false,r=>r(3,20,18,1,'#986042'));
    painter(ctx,x,y-jump*size/24,size,false,r=>{
      const tail=[-2,-1,0,-1][phase];r(2,12+tail,3,4-tail,'shadow');r(1,11+tail,3,3,'fur');r(3,13+tail,2,3,'curl');
      r(4,12,12,6,'shadow');r(5,11,10,6,'fur');r(6,10,3,2,'white');r(10,10,3,2,'white');
      r(5,16,3,3,'shadow');r(5,16,2,3,'curl');r(8,16,3,4,'shadow');r(8,16,2,3,'fur');
      r(14,15,3,4,'shadow');r(14,15,2,3,'curl');r(17,15,3,5,'shadow');r(17,15,2,4,'fur');
      r(12,7,9,8,'shadow');r(13,6,7,8,'fur');r(15,5,4,3,'white');r(12,7,2,5,'curl');r(19,7,2,3,'curl');
      r(15,8,1,1,'curl');r(17,6,1,1,'curl');r(7,13,1,1,'curl');r(10,14,1,1,'curl');
      r(15,10,1,1,'ink');r(18,10,1,1,'ink');r(16,11,5,3,'white');r(19,11,2,1,'ink');
      r(18,13,2,1,'beard');if(celebrating||phase===2)r(18,14,1,1,'tongue');
    });
  }
  window.BrucieSprites={drawHamish,drawBrucie};
})();
