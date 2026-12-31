/* Saves the log to data.json in the owner's private GitHub repository.
   Used only when the page runs outside Claude. The token stays in this browser. */
{
const KEY='tracker.github',PEND='tracker.pending',FILE='data.json';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const enc=t=>{const b=new TextEncoder().encode(t);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const dec=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const pill=document.createElement('div');pill.id='ghs';pill.setAttribute('role','status');
const status=t=>{pill.textContent=t;if(!pill.isConnected)document.body.append(pill)};

const api=async(c,path,opt={})=>{
  let r;try{r=await fetch('https://api.github.com/repos/'+encodeURIComponent(c.owner)+'/'+encodeURIComponent(c.repo)+path,{cache:'no-store',...opt,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+c.token,'X-GitHub-Api-Version':'2022-11-28'}})}
  catch(e){throw{offline:true}}
  if(!r.ok)throw{status:r.status};
  return r.json();
};

function store(c,onAuth){
  let docs={},sha,pend=read(PEND,{}),cb,loaded=false,timer,busy=false;
  const emit=()=>{const all={...docs};for(const i in pend)pend[i]===null?delete all[i]:all[i]=pend[i];
    cb({docs:Object.keys(all).map(id=>({id,data:()=>JSON.parse(JSON.stringify(all[id]))})),metadata:{fromCache:!loaded}})};
  const load=async()=>{try{const f=await api(c,'/contents/'+FILE);docs=JSON.parse(dec(f.content));sha=f.sha}catch(e){if(e.status!==404)throw e;await api(c,'');docs={};sha=undefined}loaded=true};
  const fail=e=>{if(e.status===401||e.status===403)return onAuth(e);status(Object.keys(pend).length?'Not on GitHub yet. Kept on this device, trying again.':'Cannot reach GitHub. Trying again.');clearTimeout(timer);timer=setTimeout(sync,15000)};
  async function sync(){
    if(busy)return;busy=true;clearTimeout(timer);
    try{
      if(!loaded||!Object.keys(pend).length){await load();emit()}
      for(let n=0;Object.keys(pend).length&&n<5;n++){
        const was=JSON.stringify(pend),next={...docs};for(const i in pend)pend[i]===null?delete next[i]:next[i]=pend[i];
        status('Saving to GitHub…');
        try{const r=await api(c,'/contents/'+FILE,{method:'PUT',body:JSON.stringify({message:'Update log '+new Date().toLocaleString('en-GB'),content:enc(JSON.stringify(next,null,1)),sha})});
          docs=next;sha=r.content.sha;const old=JSON.parse(was);for(const i in old)if(JSON.stringify(pend[i])===JSON.stringify(old[i]))delete pend[i];write(PEND,pend)}
        catch(e){if(e.status!==409&&e.status!==422)throw e;await load();emit()}/* another device saved first: take its version, then add ours */
      }
      if(Object.keys(pend).length)throw{};
      status('Saved to GitHub '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));
    }catch(e){fail(e)}finally{busy=false}
    if(Object.keys(pend).length&&!timerOn())later(2000);
  }
  let due=0;const timerOn=()=>due>Date.now(),later=ms=>{clearTimeout(timer);due=Date.now()+ms;timer=setTimeout(sync,ms)};
  const keep=(id,v)=>{pend[id]=v;const ok=write(PEND,pend);status('Saving to GitHub…');later(2000);if(!ok)status('This browser blocks storage. Keep the page open until it says saved.')};
  setInterval(()=>{if(!document.hidden&&!busy&&!timerOn())sync()},60000);
  addEventListener('visibilitychange',()=>{if(!busy)document.hidden?Object.keys(pend).length&&sync():sync()});
  return{doc:id=>({set:async v=>keep(id,JSON.parse(JSON.stringify(v))),delete:async()=>keep(id,null)}),limit(){return this},onSnapshot(f){cb=f;sync()}};
}

/* asks for the repository once, then starts the page */
window.githubStore=start=>{
  const box=document.createElement('section');box.className='w panel';box.id='gate';
  const ask=(note)=>{
    const c=read(KEY,{});
    box.innerHTML=`<h2>Connect your GitHub</h2><p>Your log is saved in your own private repository. Do this once on each device.</p><p id="gn" role="alert"></p>
    <form class="form" id="gf"><label class="f">GitHub username<input id="go" required autocomplete="username"></label><label class="f">Private data repository<input id="gr" required></label><label class="f">Access token<input id="gt" type="password" required autocomplete="off"></label><button id="gb">Connect</button></form>
    <p class="sm">Make a <a href="https://github.com/settings/personal-access-tokens/new">fine-grained token</a>: choose only the data repository, then Contents: read and write. Never share it. It stays in this browser.</p>`;
    document.getElementById('main').before(box);
    const $=i=>document.getElementById(i);$('go').value=c.owner||'';$('gr').value=c.repo||'tracker-data';$('gn').textContent=note||'';
    $('gf').addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();
      const n={owner:$('go').value.trim(),repo:$('gr').value.trim(),token:$('gt').value.trim()};$('gb').disabled=true;$('gn').textContent='Checking…';
      try{const r=await api(n,'');
        if(!r.private)throw{open:true};
        if(!write(KEY,n))throw{block:true};
        location.reload();
      }catch(x){$('gb').disabled=false;$('gn').textContent=x.open?'That repository is public, so anyone could read your log. Make it private first.':x.block?'This browser blocks storage, so it cannot remember the connection.':x.offline?'Cannot reach GitHub. Check your internet.':x.status===401?'GitHub did not accept the token. Copy it again.':'Repository not found. Check the names, and that the token includes this repository.'}
    });
  };
  const c=read(KEY,null);
  if(!c?.token){ask();return start(null)}
  const out=document.createElement('button');out.className='q';out.textContent='Disconnect GitHub on this device';out.style.margin='0 0 90px max(16px,4vw)';
  out.onclick=()=>{if(Object.keys(read(PEND,{})).length)return status('Wait until your last change is saved, then disconnect.');try{localStorage.removeItem(KEY)}catch(e){}location.reload()};document.body.append(out);
  start(store(c,e=>{status('Not connected to GitHub');if(!box.isConnected)ask(e.status===401?'Your token has expired or was removed. Make a new one; nothing is lost.':'The token may not write to this repository. Give it Contents: read and write.')}));
};
}
