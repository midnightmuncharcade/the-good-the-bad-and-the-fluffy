(function(g){
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
function generate(n,random=Math.random,challenge=false){
 if(![15,21,25,31,51].includes(n))throw Error('Bad maze size');
 const a=new Uint8Array(n*n).fill(1),start=n+1,stack=[start];a[start]=0;
 while(stack.length){let p=stack[stack.length-1],x=p%n,y=p/n|0;
 let opts=dirs.filter(([dx,dy])=>x+2*dx>0&&x+2*dx<n-1&&y+2*dy>0&&y+2*dy<n-1&&a[p+2*(dy*n+dx)]);
 if(!opts.length){stack.pop();continue}
 let [dx,dy]=opts[Math.floor(random()*opts.length)],off=dy*n+dx;a[p+off]=a[p+2*off]=0;stack.push(p+2*off);}
 const dist=new Int32Array(n*n).fill(-1),q=[start];dist[start]=0;
 for(let j=0;j<q.length;j++){let p=q[j];for(let [x,y] of dirs){let t=p+y*n+x;if(a[t]===0&&dist[t]<0){dist[t]=dist[p]+1;q.push(t)}}}
 let far=q.filter(p=>p%n>=Math.floor(n/2)&&Math.floor(p/n)>=Math.floor(n/2)).at(-1);
 if(challenge){
  const routes=q.filter(p=>dist[p]>=220&&dist[p]<=270);
  const deadEnds=routes.filter(p=>dirs.filter(([x,y])=>a[p+y*n+x]===0).length===1);
  const candidates=deadEnds.length?deadEnds:routes;
  const distant=candidates.filter(p=>p%n+Math.floor(p/n)>=n);
  const pool=distant.length?distant:candidates;
  if(pool.length)far=pool[Math.floor(random()*pool.length)];
 }
 return {n,a,start,end:far,distance:dist[far]};
}
if(typeof module!=='undefined')module.exports={generate};else g.Maze={generate};
})(globalThis);
