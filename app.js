const STORAGE_KEY = "real-life-rpg-v1";
const defaults = [
  {id:"d1",type:"main",name:"Günlük sorumluluklarını tamamla",xp:30,note:"Bugünün öncelikli işlerini bitir."},
  {id:"d2",type:"main",name:"30 dakika yeni bir şey öğren",xp:25,note:"Merak ettiğin bir konuya zaman ayır."},
  {id:"d3",type:"main",name:"20 dakika kitap oku",xp:20,note:"Kısa da olsa okuma zamanı."},
  {id:"d4",type:"main",name:"Günlük planını oluştur",xp:15,note:"Bugünün üç önceliğini belirle."},
  {id:"d5",type:"side",name:"Daha önce gitmediğin bir yeri keşfet",xp:40,note:"Yakın çevrende yeni bir nokta bul."},
  {id:"d6",type:"side",name:"Yeni bir yemek dene",xp:20,note:"Yeni bir tat veya tarif keşfet."},
  {id:"d7",type:"side",name:"Daha önce dinlemediğin bir albüm dinle",xp:20,note:"Yeni bir müzik dünyası keşfet."},
  {id:"d8",type:"side",name:"İlginç bir nesnenin hikâyesini araştır",xp:25,note:"Bir eşya, bina veya obje seç."}
];
const levels = [
  {xp:0,name:"Beginner"},{xp:100,name:"Explorer"},{xp:250,name:"Adventurer"},
  {xp:450,name:"Challenger"},{xp:700,name:"Specialist"},{xp:1000,name:"Master"},{xp:1500,name:"Legend"}
];
const achievements = [
  {id:"first",name:"İlk adım",desc:"İlk görevini tamamla.",icon:"✦",test:s=>s.history.length>=1},
  {id:"five",name:"Görev avcısı",desc:"5 görev tamamla.",icon:"⚑",test:s=>s.history.length>=5},
  {id:"ten",name:"İstikrarlı oyuncu",desc:"10 görev tamamla.",icon:"◈",test:s=>s.history.length>=10},
  {id:"main",name:"Ana karakter",desc:"5 Main Quest tamamla.",icon:"◆",test:s=>s.history.filter(x=>x.type==="main").length>=5},
  {id:"side",name:"Kaşif ruhu",desc:"5 Side Quest tamamla.",icon:"✧",test:s=>s.history.filter(x=>x.type==="side").length>=5},
  {id:"xp500",name:"XP biriktiricisi",desc:"500 XP kazan.",icon:"⬡",test:s=>s.xp>=500},
  {id:"level3",name:"Yeni ufuklar",desc:"Level 3'e ulaş.",icon:"♜",test:s=>getLevel(s.xp).level>=3}
];
function freshState(){return {xp:0,coins:0,quests:defaults.map(q=>({...q})),history:[],createdAt:new Date().toISOString()};}
function loadState(){
  try { const raw=localStorage.getItem(STORAGE_KEY); if(!raw)return freshState(); const s=JSON.parse(raw); if(!s||!Array.isArray(s.quests)||!Array.isArray(s.history))return freshState(); return s; }
  catch{return freshState();}
}
let state=loadState(), filter="all";
const $=id=>document.getElementById(id);
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function getLevel(xp){let idx=0;for(let i=0;i<levels.length;i++)if(xp>=levels[i].xp)idx=i;const current=levels[idx],next=levels[idx+1];return {level:idx+1,name:current.name,current:current.xp,next:next?next.xp:null,progress:next?Math.min(100,((xp-current.xp)/(next.xp-current.xp))*100):100};}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2400);}
function render(){
  const level=getLevel(state.xp);
  $("rankName").textContent=level.name;$("levelNumber").textContent=level.level;
  $("levelLabel").textContent=`LEVEL ${level.level} · ${level.level===1?"Yeni başlangıç":"Yolculuğun devam ediyor"}`;
  $("totalXp").textContent=state.xp;$("coins").innerHTML=`${state.coins} <small>◈</small>`;
  $("completedCount").textContent=state.history.length;
  $("xpLabel").textContent=level.next?`${state.xp-level.current} / ${level.next-level.current} XP`:`${state.xp} XP · MAX LEVEL`;
  $("xpBar").style.width=level.progress+"%";
  const visible=state.quests.filter(q=>filter==="all"||q.type===filter);
  const pending=visible.filter(q=>!q.completed);
  const main=visible.filter(q=>q.type==="main"),side=visible.filter(q=>q.type==="side");
  $("mainCount").textContent=main.filter(q=>!q.completed).length;
  $("sideCount").textContent=side.filter(q=>!q.completed).length;
  $("mainList").innerHTML=main.map(cardHTML).join("")||((filter==="all"||filter==="main")?'<p class="muted">Henüz Main Quest yok.</p>':"");
  $("sideList").innerHTML=side.map(cardHTML).join("")||((filter==="all"||filter==="side")?'<p class="muted">Henüz Side Quest yok.</p>':"");
  $("mainList").parentElement.hidden=filter==="side";$("sideList").parentElement.hidden=filter==="main";
  $("emptyHint").hidden=visible.length>0;
  $("statsXp").textContent=state.xp;$("statsCoins").textContent=state.coins;
  $("statsMain").textContent=state.history.filter(x=>x.type==="main").length;
  $("statsSide").textContent=state.history.filter(x=>x.type==="side").length;
  $("statsXp").textContent=state.xp;
  $("historyList").innerHTML=state.history.length?[...state.history].reverse().slice(0,30).map(h=>`<div class="history-item"><span>${escapeHTML(h.name)} <small class="muted">· ${h.type==="main"?"Main":"Side"}</small></span><span>+${h.xp} XP</span></div>`).join(""):'<p class="muted">Henüz tamamlanan görev yok.</p>';
  $("achievementList").innerHTML=achievements.map(a=>{const unlocked=a.test(state);return `<div class="achievement ${unlocked?"":"locked"}"><div class="achievement-icon">${a.icon}</div><div><strong>${a.name}</strong><p>${a.desc}</p></div><span class="achievement-status">${unlocked?"AÇILDI":"KİLİTLİ"}</span></div>`}).join("");
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===filter));
  save();
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function cardHTML(q){return `<article class="quest-card ${q.completed?"done":""}"><input class="quest-check" type="checkbox" aria-label="${q.completed?"Görevi geri al":"Görevi tamamla"}" data-complete="${q.id}" ${q.completed?"checked":""}><div class="quest-info"><div class="quest-name">${escapeHTML(q.name)}</div>${q.note?`<div class="quest-note">${escapeHTML(q.note)}</div>`:""}</div><span class="quest-reward">+${q.xp} XP</span><button class="delete-quest" data-delete="${q.id}" aria-label="Görevi sil" title="Görevi sil">×</button></article>`;}
function completeQuest(id,checked){
  const q=state.quests.find(x=>x.id===id);if(!q)return;
  if(checked&&!q.completed){q.completed=true;state.xp+=q.xp;state.coins+=Math.max(1,Math.floor(q.xp/10));state.history.push({id:q.id,name:q.name,type:q.type,xp:q.xp,date:new Date().toISOString()});toast(`Görev tamamlandı! +${q.xp} XP`);}
  else if(!checked&&q.completed){q.completed=false;state.xp=Math.max(0,state.xp-q.xp);state.coins=Math.max(0,state.coins-Math.max(1,Math.floor(q.xp/10)));const i=state.history.findIndex(x=>x.id===q.id);if(i>=0)state.history.splice(i,1);toast("Görev tekrar aktif.");}
  const lvl=getLevel(state.xp);render();if(checked&&lvl.level>completeQuest.lastLevel){toast(`LEVEL UP! Artık ${lvl.name} seviyesindesin.`);}completeQuest.lastLevel=lvl.level;
}
completeQuest.lastLevel=getLevel(state.xp).level;
document.addEventListener("change",e=>{if(e.target.matches("[data-complete]"))completeQuest(e.target.dataset.complete,e.target.checked);});
document.addEventListener("click",e=>{const del=e.target.closest("[data-delete]");if(del){const id=del.dataset.delete;const q=state.quests.find(x=>x.id===id);if(!q)return;if(q.completed){state.xp=Math.max(0,state.xp-q.xp);state.coins=Math.max(0,state.coins-Math.max(1,Math.floor(q.xp/10)));const i=state.history.findIndex(x=>x.id===id);if(i>=0)state.history.splice(i,1);}state.quests=state.quests.filter(x=>x.id!==id);render();toast("Görev silindi.");}});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(b.dataset.view+"View").classList.add("active");}));
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;render();}));
const questDialog=$("questDialog"),settingsDialog=$("settingsDialog");
$("addQuestBtn").addEventListener("click",()=>questDialog.showModal());
$("closeDialog").addEventListener("click",()=>questDialog.close());
$("questForm").addEventListener("submit",e=>{e.preventDefault();const name=$("questName").value.trim(),xp=Math.max(5,Math.min(500,Number($("questXp").value)||25));if(!name)return;state.quests.push({id:"q"+Date.now(),type:$("questType").value,name,xp,note:$("questNote").value.trim(),completed:false});questDialog.close();e.target.reset();$("questXp").value=25;render();toast("Yeni görev panoya eklendi.");});
$("settingsBtn").addEventListener("click",()=>settingsDialog.showModal());
$("closeSettings").addEventListener("click",()=>settingsDialog.close());
$("resetBtn").addEventListener("click",()=>{if(confirm("Tüm XP, görevler ve geçmiş silinsin mi? Bu işlem geri alınamaz.")){state=freshState();filter="all";render();settingsDialog.close();toast("Yeni oyun başlatıldı.");}});
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="real-life-rpg-yedek.json";a.click();URL.revokeObjectURL(a.href);toast("Yedek dosyan hazır.");});
$("importInput").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!Array.isArray(imported.quests)||!Array.isArray(imported.history)||typeof imported.xp!=="number")throw Error();state=imported;render();toast("Yedek başarıyla yüklendi.");}catch{toast("Bu dosya geçerli bir RPG yedeği değil.");}e.target.value="";});
let installPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!installPrompt){toast("Tarayıcı menüsünden Ana ekrana ekle seçeneğini kullan.");return;}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
