/* Lead forms + redaction bars + document viewer.
   Forms only send from alchemistmind.pro. Anywhere else (previews, local files) they say nothing was sent.
   Add ?amp_test=1 to the page address to send a lead marked TEST that only alerts Tre and never counts in Meta. */
(function(){
  const ENDPOINT=window.AMP_LEAD_ENDPOINT||(/(^|\.)alchemistmind\.pro$/.test(location.hostname)?'https://hooks.zapier.com/hooks/catch/22341941/CGG7Ks02493TQBOiz/':'');
  const send=async(f,d)=>{
    d.page=location.pathname;d.lead_id=f._id=f._id||'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
    try{const u=new URLSearchParams(location.search);u.forEach((v,k)=>{if(/^utm_|^fbclid$|^gclid$/.test(k))d[k]=v});if(u.get('amp_test')==='1')d.test='1'}catch(_){}
    const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
    try{const r=await fetch(ENDPOINT,{method:'POST',body:new URLSearchParams(d),signal:c.signal});if(!r.ok)throw 0}finally{clearTimeout(t)}
  };
  const cal=(f,d)=>{const b=$('.cal',f);b&&(b.onclick=ev=>{const u=window.AMP_BOOKING_URL;if(u&&window.Calendly){ev.preventDefault();window.Calendly.initPopupWidget({url:u,prefill:{name:d.name,email:d.email}})}})};
  const check=(f,d,keys)=>{const N={name:'name',firm:'firm name',email:'work email',phone:'phone number',market:'main market'};
    for(const k of keys)if(!(d[k]||'').trim())return['Add your '+N[k]+'.',k];
    if(!/^\S+@\S+\.\S+$/.test(d.email))return['That email address looks incomplete.','email'];
    if(d.phone.replace(/\D/g,'').length<10)return['Add the area code to your phone number.','phone']};
  const OOPS='That didn\'t go through. Try again, or email team@alchemistmind.pro.';
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const push=o=>{window.dataLayer=window.dataLayer||[];window.dataLayer.push(o)};
  const lines=['Nice try, counselor','Still sealed','Objection sustained'];
  $$('.redact').forEach(b=>{let n=0;b.addEventListener('click',()=>{$('i',b).textContent=lines[n++%lines.length];b.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('on'),1900);push({event:'redaction_click'})})});
  const dlg=$('dialog.doc');
  if(dlg){$$('[data-doc]').forEach(b=>b.addEventListener('click',()=>{const im=$('img',dlg);im.src=b.dataset.doc;im.alt=b.dataset.alt;$('.dt',dlg).textContent=b.dataset.title;dlg.showModal();push({event:'case_study_open',case_study:b.dataset.title})}));
    $('button',dlg).addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})}
  $$('form.audit:not(.demo)').forEach(f=>{
    const s1=$('.s1',f),s2=$('.s2',f),done=$('.done',f),low=$('.low',f),err=$('.err',f);
    const show=el=>{[s1,s2,done,low].forEach(x=>x.hidden=x!==el);err.hidden=true};
    const fail=(m,el)=>{err.textContent=m;err.hidden=false;el&&el.focus()};
    $('.next',f).addEventListener('click',()=>{
      const sp=$('input[name=spend]:checked',f);
      if(!sp)return fail('Pick your monthly ad spend so we know what to audit.',$('input[name=spend]',f));
      const ok=sp.value!=='under-10k'; $('.yes',f).hidden=!ok; $('.no',f).hidden=ok; $('[type=submit]',f).textContent=ok?'Get my free audit':'Request the $750 audit';
      push({event:'audit_step_1',spend_tier:sp.value,qualified:ok}); show(s2); $('input[name=name]',f).focus({preventScroll:true});
    });
    $('.back',f).addEventListener('click',()=>show(s1));
    f.addEventListener('submit',async e=>{
      e.preventDefault(); const d=Object.fromEntries(new FormData(f)), bad=check(f,d,['name','firm','email','phone','market']);
      if(bad)return fail(bad[0],$(`[name=${bad[1]}]`,f));
      const btn=$('[type=submit]',f), label=btn.textContent, paid=d.spend==='under-10k'; d.offer='audit';
      if(ENDPOINT){btn.disabled=true;btn.textContent='Sending';
        try{await send(f,d)}catch(_){btn.disabled=false;btn.textContent=label;return fail(OOPS)}
        push({event:(paid?'audit_lead_paid':'audit_lead')+(d.test?'_test':''),spend_tier:d.spend});}
      show(paid?low:done); $$('.test',f).forEach(t=>t.hidden=!!ENDPOINT); cal(f,d);
    });
    $$('input,select',f).forEach(i=>i.addEventListener('input',()=>err.hidden=true));
  });
  /* one-step product demo forms */
  $$('form.demo').forEach(f=>{
    const err=$('.err',f),ask=$('.s1',f),done=$('.done',f);
    f.addEventListener('submit',async e=>{
      e.preventDefault(); const d=Object.fromEntries(new FormData(f)), bad=check(f,d,['name','firm','email','phone']);
      const fail=(m,k)=>{err.textContent=m;err.hidden=false;k&&$(`[name=${k}]`,f).focus()};
      if(bad)return fail(...bad);
      d.offer=f.dataset.offer; const s=$('select[name=detail]',f); if(s)d.detail=s.value?s.dataset.label+': '+s.value:'';
      const btn=$('[type=submit]',f), label=btn.textContent;
      if(ENDPOINT){btn.disabled=true;btn.textContent='Sending';
        try{await send(f,d)}catch(_){btn.disabled=false;btn.textContent=label;return fail(OOPS)}
        push({event:'demo_lead'+(d.test?'_test':''),product:d.offer});}
      ask.hidden=true;done.hidden=false;err.hidden=true;$$('.test',f).forEach(t=>t.hidden=!!ENDPOINT);cal(f,d);
    });
    $$('input,select',f).forEach(i=>i.addEventListener('input',()=>err.hidden=true));
  });
})();
