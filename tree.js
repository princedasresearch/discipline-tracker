/* Draws a tree at growth p (0 seed, 1 full grown). The same seed always gives the same tree. */
window.growTree=(p,seed=1)=>{
  let s=seed%2147483647||1;const rnd=()=>(s=s*16807%2147483647)/2147483647,c=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),f=n=>n.toFixed(1);
  let tip;const wood=[],leaf=[],D=6,G=['#5fae5c','#7fca7b','#a5e8a0'];
  const limb=(x,y,a,l,d,late)=>{
    const turn=[rnd(),rnd(),rnd(),rnd(),rnd()],g=c((p-late)/.26);/* always draw the same numbers, so the shape never jumps */
    const x2=x+Math.sin(a)*l*g,y2=y-Math.cos(a)*l*g,bend=(turn[0]-.5)*l*.25;
    if(g>0)wood.push(`<path d="M${f(x)} ${f(y)}Q${f((x+x2)/2+bend)} ${f((y+y2)/2)} ${f(x2)} ${f(y2)}" stroke-width="${f(Math.max(.8,(D-d)*(D-d)*.42*(.25+.75*p)))}"/>`);
    if(!d)tip=[x2,y2];
    if(d==1||d==2){const b=6*Math.sin(Math.PI*c((p-late)/.5));if(b>.3)leaf.push([9,`<circle cx="${f(x2)}" cy="${f(y2)}" r="${f(b)}" fill="${G[2]}"/>`])}/* young leaves on growing tips */
    if(d>=2){const r=(5+turn[1]*6)*c((p-late-.12)/.3);if(r>.3)leaf.push([d,`<circle cx="${f(x2+(turn[2]-.5)*10)}" cy="${f(y2+(turn[3]-.5)*8)}" r="${f(r)}" fill="${G[Math.floor(turn[4]*3)]}"/>`])}
    if(d<D-1){const w=.34+turn[1]*.2,k=.72+turn[2]*.12;limb(x2,y2,a-w,l*k,d+1,late+.12);limb(x2,y2,a+w*(.8+turn[3]*.4),l*k,d+1,late+.12+turn[4]*.03);if(d==1||d==2)limb(x2,y2,a+(turn[0]-.5)*.3,l*k*.95,d+1,late+.13)}
  };
  limb(150,262,(rnd()-.5)*.08,62,0,.02);
  const sprout=p<.34?`<g transform="translate(${f(tip[0])} ${f(tip[1])}) scale(${f(Math.min(.6+p*7,(.34-p)*10))})" fill="#a5e8a0"><path d="M0 2C-3-6-12-8-15-7C-13 0-6 4 0 2Z"/><path d="M0 2C3-7 11-10 15-9C13-1 6 4 0 2Z"/></g>`:'';
  return`<path d="M40 268Q150 246 260 268L250 280Q150 290 50 280Z" fill="#2c2722"/><path d="M62 264Q150 250 238 264Q150 262 62 264Z" fill="#4d7a4a"/><g fill="none" stroke="#8d6b50" stroke-linecap="round">${wood.join('')}</g>${leaf.sort((a,b)=>a[0]-b[0]).map(l=>l[1]).join('')}${sprout}`;
};
