/* Turns one written line into a task: "kal rat 8 tay English practice 30 min protidin". Understands English, Banglish and Bangla. */
window.parseTask=line=>{
  let s=' '+line.replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/^\s*(?:[-•*]|\d+[.)](?=\s))\s*/,'').replace(/\s+/g,' ').trim()+' ',t='',m=null,r='',next=0;
  const raw=s.trim(),B='(?<=[\\s,(])',E='(?=[\\s,.)!।])';
  const take=(re,f)=>{const x=s.match(new RegExp(B+re+E,'i'));if(!x||f(x)===false)return false;s=s.replace(x[0],' ');return true};
  take('(?:every ?day|daily|protidin|প্রতিদিন|রোজ)',()=>{r='day'})||take('(?:every week|weekly|proti ?soptah[eo]?|প্রতি সপ্তাহে?)',()=>{r='week'});
  const d=s.match(/^ (?:kal(?:ke)?|agami ?kal|tomorrow|tmrw|কাল(?:কে)?|আগামীকাল)(?=[\s,])/i);if(d){next=1;s=s.slice(d[0].length)}else s=s.replace(/^ (?:aj|ajke|today|আজ|আজকে)(?=[\s,])/i,'');
  const set=(h,n,p)=>{h=+h;n=+(n||0);if(h>23||n>59)return false;if(p=='pm'&&h<12)h+=12;if(p=='am'&&h==12)h=0;t=String(h).padStart(2,'0')+':'+String(n).padStart(2,'0')};
  const part={sokal:'am',shokal:'am',morning:'am','সকাল':'am',dupur:'d','দুপুর':'d',bikal:'pm',bikel:'pm',afternoon:'pm','বিকাল':'pm','বিকেল':'pm',sondha:'pm',shondha:'pm',sondhya:'pm',evening:'pm','সন্ধ্যা':'pm',rat:'n',raat:'n',rate:'n',night:'n','রাত':'n','রাতে':'n'},P=Object.keys(part).sort((a,b)=>b.length-a.length).join('|');
  const said=(p,h,n)=>{h=+h;p=part[p.toLowerCase()];if(h>12)return set(h,n);if(p=='d')return set(h,n,h>=10&&h<12?'am':'pm');if(p=='n')return h==12?set(23,59):set(h,n,h>=6?'pm':'am');return set(h,n,p)};
  take('(?:at )?(\\d{1,2})(?:[:.](\\d\\d))? ?(am|pm)',x=>+x[1]>12||+x[1]<1?false:set(x[1],x[2],x[3].toLowerCase()))
  ||take(`(${P})(?:e|er|bela)? (\\d{1,2})(?:[:.](\\d\\d))?(?: ?(?:ta|tay|tar|টা|টায়|টায়))?`,x=>+x[2]<1?false:said(x[1],x[2],x[3]))
  ||take('(?:at )?(\\d{1,2}):(\\d\\d)(?: ?(?:ta|tay|টা|টায়|টায়))?',x=>set(x[1],x[2]));
  take('(?:for )?(\\d+(?:\\.\\d+)?) ?(?:h|hr|hrs|hours?|ghonta|ghanta|ঘণ্টা|ঘন্টা)',x=>+x[1]>10?false:void(m=Math.round(x[1]*60)));
  take('(?:for )?(\\d{1,3}) ?(?:m|min|mins|minutes?|minit|মিনিট)',x=>{m=(m||0)+ +x[1]});
  let n=s.replace(/\s+/g,' ').replace(/^[\s,:;\-–]+|[\s,:;\-–]+$/g,'');n=n||raw;
  return n?{n:(n[0].toUpperCase()+n.slice(1)).slice(0,200),t,m:Math.min(600,m??30),r,next}:null;
};
