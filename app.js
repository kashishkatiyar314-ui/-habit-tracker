const KEY='habit-tracker-v1',form=document.querySelector('#form'),input=document.querySelector('#habit'),list=document.querySelector('#list'),empty=document.querySelector('#empty');let habits=JSON.parse(localStorage.getItem(KEY)||'[]');const today=()=>new Date().toISOString().slice(0,10);function save(){localStorage.setItem(KEY,JSON.stringify(habits));render()}function streak(h){let count=0,d=new Date();for(let i=0;i<365;i++){const key=d.toISOString().slice(0,10);if(!h.history?.includes(key))break;count++;d.setDate(d.getDate()-1)}return count}function render(){const n=habits.filter(h=>h.history?.includes(today())).length;document.querySelector('#done').textContent=n;document.querySelector('#total').textContent=habits.length;document.querySelector('#rate').textContent=habits.length?Math.round(n/habits.length*100)+'%':'0%';empty.hidden=habits.length>0;list.innerHTML=habits.map(h=>{const done=h.history?.includes(today());return '<li class="habit '+(done?'done':'')+'"><input type="checkbox" data-id="'+h.id+'" '+(done?'checked':'')+' aria-label="Complete '+escapeHtml(h.name)+'"><label>'+escapeHtml(h.name)+'<small> · 🔥 '+streak(h)+' day streak</small></label><button class="remove" data-remove="'+h.id+'">Remove</button></li>'}).join('')}function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}form.addEventListener('submit',e=>{e.preventDefault();const name=input.value.trim();if(!name)return;habits.push({id:Date.now(),name,history:[]});input.value='';save()});list.addEventListener('change',e=>{if(e.target.matches('input[type=checkbox]')){const h=habits.find(x=>x.id==e.target.dataset.id);if(h){h.history=h.history||[];h.history=e.target.checked?[...new Set([...h.history,today()])]:h.history.filter(d=>d!==today());save()}}});list.addEventListener('click',e=>{if(e.target.dataset.remove){habits=habits.filter(h=>h.id!=e.target.dataset.remove);save()}});render();
// Data portability and a safe daily reset for habit check-ins.
(function(){
  const actions=document.createElement('div'); actions.className='habit-actions';
  actions.innerHTML='<button type="button" id="export-habits">Export progress CSV</button><button type="button" id="clear-today" class="remove">Clear today\'s check-ins</button>';
  form.insertAdjacentElement('afterend',actions);
  const style=document.createElement('style');style.textContent='.habit-actions{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.habit-actions button{font:inherit;cursor:pointer}@media(max-width:520px){.habit-actions button{width:100%}}';document.head.append(style);
  document.querySelector('#export-habits').addEventListener('click',()=>{
    const rows=[['Habit','Current streak','Completed dates'],...habits.map(h=>[h.name,streak(h),(h.history||[]).join(' ')])];
    const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='habit-progress.csv';a.click();URL.revokeObjectURL(url);
  });
  document.querySelector('#clear-today').addEventListener('click',()=>{
    if(!confirm('Clear today\'s completion marks for all habits? Past dates will be kept.'))return;
    habits=habits.map(h=>({...h,history:(h.history||[]).filter(d=>d!==today())}));save();
  });
})();
(function(){
 const panel=document.createElement('section');panel.className='weekly-summary';panel.setAttribute('aria-live','polite');panel.innerHTML='<strong>Last 7 days</strong><p id="weekly-checkins">0 check-ins</p>';document.querySelector('.summary').insertAdjacentElement('afterend',panel);
 const css=document.createElement('style');css.textContent='.weekly-summary{background:#f5faf6;border:1px solid #e1eee6;border-radius:13px;padding:14px 18px;margin:12px 0}.weekly-summary p{margin:5px 0 0;color:#24805c}';document.head.append(css);
 const oldRender=render;render=function(){oldRender();const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return d.toISOString().slice(0,10)});const total=habits.reduce((sum,h)=>sum+(h.history||[]).filter(d=>dates.includes(d)).length,0);document.querySelector('#weekly-checkins').textContent=total+' check-ins across the last 7 days';};
 render();
})();

(function(){
 const goalKey='habit-weekly-goal',panel=document.createElement('section');panel.className='weekly-goal';
 panel.innerHTML='<label for="weekly-goal-input">Weekly check-in goal</label><input id="weekly-goal-input" type="number" min="1" max="500" value="'+(Number(localStorage.getItem(goalKey))||21)+'"><p id="weekly-goal-progress" aria-live="polite"></p><progress id="weekly-goal-bar" max="100" value="0"></progress>';
 document.querySelector('.weekly-summary').insertAdjacentElement('afterend',panel);
 const css=document.createElement('style');css.textContent='.weekly-goal{padding:14px 18px;border:1px solid #dce8f5;border-radius:12px;margin:12px 0}.weekly-goal input{width:70px;margin-left:10px;padding:6px}.weekly-goal progress{width:100%;height:12px}';document.head.append(css);
 const input=panel.querySelector('input'),progress=panel.querySelector('progress'),label=panel.querySelector('p'),previous=render;
 render=function(){previous();const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return d.toISOString().slice(0,10)});const done=habits.reduce((sum,h)=>sum+(h.history||[]).filter(d=>days.includes(d)).length,0),goal=Math.max(1,Number(input.value)||21),percent=Math.min(100,Math.round(done/goal*100));progress.value=percent;label.textContent=done+' / '+goal+' check-ins · '+percent+'% of goal';};
 input.addEventListener('change',()=>{input.value=Math.max(1,Math.min(500,Number(input.value)||1));localStorage.setItem(goalKey,input.value);render();});render();
})();