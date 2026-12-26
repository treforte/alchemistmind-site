/* Interactive exhibits on the product pages. All data here is illustrative and labeled that way on the page. */
(function(){
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const press=(all,b)=>all.forEach(x=>x.setAttribute('aria-pressed',x===b));
  // tabs that swap a block (lead histories, coaching notes)
  $$('[data-swap]').forEach(w=>{const bs=$$('[data-show]',w);bs.forEach(b=>b.addEventListener('click',()=>{press(bs,b);$$('[data-pane]',w).forEach(p=>p.hidden=p.dataset.pane!==b.dataset.show)}))});
  // channel ranking
  const r=$('.rank');
  if(r){const D=[['Google LSA',21300,268,51],['Meta Ads',39700,356,44],['Reddit Ads',8900,74,11],['Google Search',58400,412,92],['ChatGPT Ads',6200,41,7]].map(([n,s,l,c])=>({n,lead:Math.round(s/l),case:Math.round(s/c)}));
    const say={lead:'By cost per lead, Meta looks like a bargain. It comes in second.',case:'By cost per signed case, Meta is the most expensive channel on the list. Same ads, same month.'};
    const bs=$$('.cf-seg button',r),draw=k=>{const m=Math.max(...D.map(d=>d[k]));$('ol',r).innerHTML=[...D].sort((a,b)=>a[k]-b[k]).map(d=>`<li class="${d.n==='Meta Ads'?'cf-hot':''}"><span>${d.n}</span><i style="width:${d[k]/m*100}%"></i><em>$${d[k]}</em></li>`).join('');$('.say',r).textContent=say[k]};
    bs.forEach(b=>b.addEventListener('click',()=>{press(bs,b);draw(b.dataset.k)}));draw('lead')}
  // live check-in
  const c=$('.ci');
  if(c){const v=n=>$(`[name=${n}]`,c).value.trim(),set=(k,t)=>$$(`[data-f=${k}]`).forEach(e=>e.textContent=t);
    const up=()=>{const n=v('ci_name')||'Your client';set('name',n);set('phone',v('ci_phone')||'no phone yet');set('why',v('ci_why'));set('src',v('ci_src'))};
    c.addEventListener('input',up);c.addEventListener('submit',e=>e.preventDefault());up()}
})();
