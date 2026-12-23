const $=id=>document.getElementById(id);
let clickAudio;
document.addEventListener('click',event=>{
 if(!event.isTrusted || !(event.target instanceof Element) || event.target.closest('[data-star-action]') || !event.target.closest('button, a[href], [role="button"]'))return;
 try{
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass)return;
  clickAudio=clickAudio||new AudioContextClass();
  const play=()=>{
   const start=clickAudio.currentTime;
   for(const [offset,frequency] of [[0,880],[0.035,1175]]){
    const tone=clickAudio.createOscillator(),volume=clickAudio.createGain();
    tone.type='sine';tone.frequency.value=frequency;
    volume.gain.setValueAtTime(0.0001,start+offset);
    volume.gain.exponentialRampToValueAtTime(0.045,start+offset+0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001,start+offset+0.065);
    tone.connect(volume);volume.connect(clickAudio.destination);
    tone.start(start+offset);tone.stop(start+offset+0.07);
   }
  };
  if(clickAudio.state==='suspended')clickAudio.resume().then(play).catch(()=>{});else play();
 }catch{}
});
const published=!!window.LINNY_PUBLISHED;
const pages=[['home','⌂','Home'],['profile','♡','Profile'],['calendar','▦','ปฏิทินปล่อยบอท'],['fortune','🎋','เสี่ยงเซียมซี'],['messages','✉','Message'],['donate','🎀','โดเนทให้ลิน']].filter(([id])=>!published||!['messages','admin'].includes(id));
const initial={profile:{name:'ลิน',full:'ลิลิน ลดา (Homelin)',nickname:'ลินนี่',birthday:'',about:'ลินนี่ค่ะลินนี่ที่รักติ๋ม',personality:'ยิ้มง่าย ใจดี พลังบวกเต็มร้อย ⁺◟✿',specialty:'สายคราฟต์บอทสุดเท่ห์ ✨',mbti:'ENTJ',gender:'เพศหญิง',favorites:'',hobbies:'',social:''},family:[],releases:[],gallery:[],cards:[],messages:[],hero:'',chibi:'',qr:'',tracks:[],welcome:'Welcome to my little world ♡'};
let data=structuredClone(initial);
let current='home',track=0;
const online=!published&&(location.protocol==='http:'||location.protocol==='https:');
let saveQueue=Promise.resolve();
function save(){
 const snapshot=structuredClone(data);
 if(!online){
  try{localStorage.setItem('linny-world',JSON.stringify(snapshot));return true}
  catch{alert('พื้นที่จัดเก็บเต็ม');return false}
 }
 delete snapshot.messages;
 saveQueue=saveQueue.then(async()=>{
  let r=await fetch('/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(snapshot)});
  if(!r.ok)throw Error('save');
  const result=await r.json();
  showPublicationStatus(result.publication);
 }).catch(()=>showSaveStatus('บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง'));
 return true;
}
function showPublicationStatus(publication){
 if(publication?.state==='published')showSaveStatus('บันทึกและส่งไป GitHub แล้ว ♡ เว็บจะอัปเดตหลัง Pages สร้างเสร็จ');
 else if(publication?.state==='unconfigured')showSaveStatus('บันทึกในเครื่องแล้ว ยังไม่ได้เชื่อม GitHub');
 else showSaveStatus('บันทึกในเครื่องแล้ว แต่ส่งไป GitHub ไม่สำเร็จ');
}
async function publishLatest(){
 try{
  const response=await fetch('/publish',{method:'POST'});
  if(!response.ok)throw Error();
  showPublicationStatus((await response.json()).publication);
 }catch{showSaveStatus('เผยแพร่ไม่สำเร็จ กรุณาลองใหม่')}
}
function showSaveStatus(message){
 let status=document.getElementById('save-status');
 if(!status){status=el('div',null,'save-status');status.id='save-status';status.setAttribute('role','status');document.body.append(status)}
 status.textContent=message;status.hidden=false;
 clearTimeout(showSaveStatus.timer);showSaveStatus.timer=setTimeout(()=>status.hidden=true,3500);
}
async function loadMessages(){
 if(!online)return;
 let r=await fetch('/messages');if(!r.ok)throw Error('messages');
 data.messages=await r.json();
}
async function sendMessage(name,text){
 const item={name:name||'Anonymous',text,date:new Date().toLocaleString('th-TH')};
 if(!online){data.messages.unshift(item);return save()}
 try{
  let r=await fetch('/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)});
  if(!r.ok)throw Error();
  await loadMessages();return true;
 }catch{showSaveStatus('ส่งข้อความไม่สำเร็จ กรุณาลองใหม่');return false}
}
function el(tag,txt,cls){let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
function btn(txt,fn){let b=el('button',txt);b.type='button';b.onclick=fn;return b}
function go(id){current=id;if(id==='family')window.familyIndex=null;render()}
function heading(k,t){$('page').append(el('p',k,'eyebrow'),el('h2',t))}
function zoom(src){$('zoom').querySelector('img').src=src;$('zoom').showModal()}
$('closeZoom').onclick=()=>$('zoom').close();
function burstHearts(){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let overlay=el('div',null,'heart-burst');overlay.setAttribute('aria-hidden','true');
 for(let i=0;i<65;i++){
  let h=el('span',['♥','♡','💗','💕','💖'][Math.floor(Math.random()*5)]);
  h.style.left=Math.random()*100+'%';h.style.top=Math.random()*100+'%';
  h.style.fontSize=(16+Math.random()*35)+'px';
  h.style.setProperty('--drift',(Math.random()*100-50)+'px');
  h.style.animationDelay=(Math.random()*.35)+'s';overlay.append(h);
 }
 document.body.append(overlay);setTimeout(()=>overlay.remove(),1800);
}
function sparkleStars(origin){
 const rect=origin.getBoundingClientRect();
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const burst=el('div',null,'star-burst');burst.setAttribute('aria-hidden','true');
  for(let i=0;i<24;i++){
   const star=el('span',['✦','✧','★','⋆'][i%4]);
   const angle=Math.random()*Math.PI*2, distance=65+Math.random()*155;
   star.style.left=(rect.left+rect.width/2)+'px';star.style.top=(rect.top+rect.height/2)+'px';
   star.style.setProperty('--dx',Math.cos(angle)*distance+'px');star.style.setProperty('--dy',Math.sin(angle)*distance+'px');
   star.style.fontSize=(12+Math.random()*19)+'px';star.style.animationDelay=Math.random()*0.15+'s';burst.append(star);
  }
  document.body.append(burst);setTimeout(()=>burst.remove(),1400);
 }
 try{
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;
  clickAudio=clickAudio||new AudioContextClass();
  const play=()=>{
   const start=clickAudio.currentTime;
   for(const [offset,frequency] of [[0,1047],[0.09,1319],[0.18,1568]]){
    const tone=clickAudio.createOscillator(),volume=clickAudio.createGain();
    tone.type='sine';tone.frequency.value=frequency;
    volume.gain.setValueAtTime(0.0001,start+offset);
    volume.gain.exponentialRampToValueAtTime(0.045,start+offset+0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001,start+offset+0.22);
    tone.connect(volume);volume.connect(clickAudio.destination);tone.start(start+offset);tone.stop(start+offset+0.23);
   }
  };
  if(clickAudio.state==='suspended')clickAudio.resume().then(play).catch(()=>{});else play();
 }catch{}
}
function openHeartNote(origin){
 sparkleStars(origin);
 const dialog=el('dialog',null,'heart-note');
 dialog.append(el('p','✧ Dear Lin ✧','eyebrow'),el('h2','ฝากบอกความในใจ ♡'));
 const form=el('div',null,'fields');
 const sender=field(form,'ชื่อ (ไม่บังคับ)','');sender.maxLength=100;sender.placeholder='ชื่อของคุณ';
 const message=field(form,'ข้อความถึงลิน','', 'textarea');message.maxLength=4000;message.placeholder='เขียนความในใจถึงลิน...';
 const notice=el('p','ระบบส่งข้อความเข้าแอดมินยังไม่เปิดใช้งานค่ะ ข้อความที่พิมพ์จะยังไม่ถูกส่ง','muted');notice.setAttribute('role','status');
 const send=el('button','ส่งดาวบอกความในใจ ✦');send.type='button';send.disabled=true;
 const close=btn('ปิด',()=>dialog.close());form.append(notice,send,close);dialog.append(form);
 dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
}
let fortuneCharacters=null,fortuneMemory=null,fortuneRevealing=false;
const fortuneStorage='linny-daily-fortune';
let fortuneDay=fortuneToday();
setInterval(()=>{const day=fortuneToday();if(day!==fortuneDay){fortuneDay=day;if(current==='fortune')render()}},30000);
function fortuneToday(){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const value=type=>parts.find(p=>p.type===type).value;
 return [value('year'),value('month'),value('day')].join('-');
}
function dailyFortune(){
 try{const saved=JSON.parse(localStorage.getItem(fortuneStorage)||'null');if(saved)fortuneMemory=saved}catch{}
 return fortuneMemory?.date===fortuneToday()?fortuneMemory:null;
}
async function loadFortuneCharacters(){
 try{
  const response=await fetch('characters.json',{cache:'no-cache'});if(!response.ok)throw Error();
  const list=await response.json();fortuneCharacters=Array.isArray(list)?list.filter(c=>c.name&&c.code&&c.image):[];
 }catch{fortuneCharacters=[]}
 if(current==='fortune')render();
}
function drawFortune(button){
 if(fortuneRevealing||dailyFortune()||!fortuneCharacters?.length)return;
 const chosen=fortuneCharacters[Math.floor(Math.random()*fortuneCharacters.length)];
 fortuneMemory={date:fortuneToday(),character:chosen};
 try{localStorage.setItem(fortuneStorage,JSON.stringify(fortuneMemory))}catch{}
 fortuneRevealing=true;sparkleStars(button);render();
 setTimeout(()=>{fortuneRevealing=false;if(current==='fortune')render()},900);
}
function renderFortune(page){
 heading('Daily fortune','🎋 เสี่ยงเซียมซี');
 page.append(el('p','สุ่มผัวของคุณในวันนี้ วันละ 1 ครั้ง ♡','muted'));
 const panel=el('section',null,'fortune-panel');
 const decoration=el('div',null,'fortune-decoration');decoration.setAttribute('aria-hidden','true');
 for(const [index,tilt] of [-20,-10,0,10,20].entries()){
  const stick=el('i',null,'fortune-stick');stick.style.setProperty('--tilt',tilt+'deg');stick.style.setProperty('--stick-height',(77+(index%3)*12)+'px');decoration.append(stick);
 }
 decoration.append(el('div',null,'fortune-cup'));if(fortuneRevealing)decoration.classList.add('shaking');panel.append(decoration);
 const saved=dailyFortune();
 if(fortuneRevealing){panel.append(el('p','กำลังเขย่าเซียมซี… ✨','fortune-caption'))}
 else if(saved){
  const c=saved.character,card=el('div',null,'fortune-result');
  const image=el('img');image.src=c.image;image.alt='ภาพ '+c.name;card.append(image);
  const details=el('div');details.append(el('p',c.sample?'✧ ตัวอย่างตัวละคร ✧':'✧ คำทำนายวันนี้ ✧','eyebrow'),el('h3',c.name),el('p','เบอร์ตัวละคร '+(c.number||'—'),'fortune-number'),el('p','รหัสตัวละคร '+c.code,'muted'),el('p',c.description||'','fortune-description'));
  card.append(details);panel.append(card,el('p','กลับมาเสี่ยงใหม่ได้วันถัดไปค่ะ ♡','muted'));
 }else if(fortuneCharacters===null){
  panel.append(el('p','กำลังโหลดตัวละคร…','muted'));
 }else if(!fortuneCharacters.length){
  panel.append(el('p','ยังไม่มีตัวละครในเซียมซีค่ะ','muted'));
 }else{
  const draw=btn('✦ เสี่ยงเซียมซีวันนี้',()=>drawFortune(draw));draw.dataset.starAction='';draw.className='fortune-draw';
  panel.append(draw,el('p','แตะเพื่อสุ่มตัวละครของคุณวันนี้','muted'));
 }
 page.append(panel);
 if(fortuneCharacters===null)loadFortuneCharacters();
}
async function refreshHomeHearts(){
 let counter=document.getElementById('lin-heart-total');if(!counter)return;
 try{
  let total;
  if(!online)total=Number(localStorage.getItem('linny-home-hearts')||0);
  else{let r=await fetch('/hearts');if(!r.ok)return;total=(await r.json()).total}
  counter.textContent=total.toLocaleString('th-TH')+' หัวใจ';
 }catch{}
}
setInterval(refreshHomeHearts,5000);
function photo(src,caption){let n=el('div',null,'photo');if(src){let i=el('img');i.src=src;i.alt=caption||'ภาพ';i.onclick=()=>zoom(src);i.style.cursor='pointer';n.append(i)}n.append(el('p',caption||'♡'));return n}
const calendarStorage='linny-calendar:'+location.origin+location.pathname.replace(/index\.html$/,'');
function saveCalendar(entries){
 try{localStorage.setItem(calendarStorage,JSON.stringify(entries))}
 catch{showSaveStatus('บันทึกไม่ได้ กรุณาลองใหม่');return false}
 data.releases=entries;return true;
}
function downloadCalendar(){
 const file=new Blob([JSON.stringify(data.releases||[],null,2)],{type:'application/json'});
 const url=URL.createObjectURL(file),link=el('a');
 link.href=url;link.download='linny-calendar.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function editReleaseDay(date){
 const dialog=el('dialog',null,'calendar-editor');
 function close(){dialog.close();dialog.remove()}
 function commit(entries){if(saveCalendar(entries)){close();render();showSaveStatus('บันทึกปฏิทินในเบราว์เซอร์นี้แล้ว ♡')}}
 dialog.append(el('h3','♡ '+new Date(date+'T12:00:00').toLocaleDateString('th-TH',{dateStyle:'long'})));
 const entries=data.releases||[];
 entries.forEach((release,index)=>{
  if(release.date!==date)return;
  const row=el('form',null,'calendar-edit-row');
  const name=el('input');name.value=release.name;name.required=true;name.maxLength=120;name.setAttribute('aria-label','ชื่อบอท');
  const update=el('button','บันทึก');update.type='submit';
  row.append(name,update,btn('ลบ',()=>commit(entries.filter((_,i)=>i!==index))));
  row.onsubmit=e=>{e.preventDefault();if(!name.value.trim())return;commit(entries.map((r,i)=>i===index?{...r,name:name.value.trim()}:r))};
  dialog.append(row);
 });
 const form=el('form',null,'fields');
 const name=field(form,'เพิ่มชื่อบอท','');name.required=true;name.maxLength=120;name.placeholder='พิมพ์ชื่อบอท';
 const add=el('button','＋ เพิ่มชื่อ');add.type='submit';form.append(add);
 form.onsubmit=e=>{e.preventDefault();if(name.value.trim())commit([...entries,{date,name:name.value.trim()}])};
 dialog.append(form,el('p','บันทึกเฉพาะเบราว์เซอร์นี้','muted'),btn('ปิด',close));
 dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();name.focus();
}
function render(){
$('nav').replaceChildren();for(const [id,icon,name] of pages){let b=btn(icon+'  '+name,()=>go(id));if(id===current)b.className='active';$('nav').append(b)}
let p=$('page');p.replaceChildren();
$('chibi').style.backgroundImage=data.chibi?'url("'+data.chibi+'")':'';$('chibi').textContent=data.chibi?'':'୨ৎ  LINNY';
if(current==='home'){
let hero=el('div',null,'hero'),copy=el('div');copy.append(el('p','✧  Personal desktop  ✧','eyebrow'),el('h1','LINNY RUK TIM'),el('p',data.welcome),el('p','พื้นที่เล็ก ๆ ของลิน ♡','muted'));let sticker=el('img');sticker.src='personal-sticker.gif';sticker.alt='สติกเกอร์น้องแมวน่ารัก';sticker.className='personal-sticker';
let stickerScene=el('div',null,'sticker-scene');stickerScene.append(sticker);
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<7;i++){
  let star=el('span',['✦','✧','⋆'][i%3],'sticker-star');
  star.setAttribute('aria-hidden','true');
  star.style.setProperty('--rise',(-25+(i%4)*13)+'px');
  star.style.setProperty('--travel',(32+(i%3)*15)+'px');
  star.style.animationDelay=(i*.22)+'s';stickerScene.append(star);
 }
}
copy.append(stickerScene);
 let a=el('div',null,'actions');a.append(btn('รู้จักลิน ♡',()=>go('profile')));copy.append(a);let portrait=el('figure',null,'home-frame');
let homeImage=el('img');homeImage.src=data.hero||'lin-home.png';homeImage.alt='ภาพลิน';homeImage.onclick=()=>zoom(homeImage.src);
portrait.append(homeImage,el('figcaption','୨ৎ Lin’s portrait ♡'));
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 portrait.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const r=portrait.getBoundingClientRect();
  portrait.style.setProperty('--tilt-x',((e.clientX-r.left)/r.width*8-4)+'deg');
  portrait.style.setProperty('--tilt-y',(-((e.clientY-r.top)/r.height)*6+3)+'deg');
  portrait.classList.add('tilting');
 });
 portrait.addEventListener('pointerleave',()=>{portrait.classList.remove('tilting')});
}

hero.append(copy,portrait);p.append(hero);
let support=el('div',null,'inline-hearts');
let counter=el('strong','0 หัวใจ','heart-total');counter.id='lin-heart-total';counter.setAttribute('aria-live','polite');
let heart=btn('♡ ส่งหัวใจให้ลิน',async()=>{
 burstHearts();
 heart.classList.remove('pulse-heart');void heart.offsetWidth;heart.classList.add('pulse-heart');
 try{
  if(!online){
   let n=Number(localStorage.getItem('linny-home-hearts')||0)+1;
   localStorage.setItem('linny-home-hearts',String(n));counter.textContent=n.toLocaleString('th-TH')+' หัวใจ';
  }else{
   let response=await fetch('/hearts',{method:'POST'});if(!response.ok)throw Error();
   let result=await response.json();counter.textContent=result.total.toLocaleString('th-TH')+' หัวใจ';
  }
 }catch{alert('ส่งหัวใจไม่สำเร็จ กรุณาลองใหม่')}
});
support.append(heart,counter);copy.append(support);
let noteButton=btn('✦ ส่งดาวบอกความในใจ',()=>openHeartNote(noteButton));noteButton.dataset.starAction='';noteButton.className='star-note-button';
let noteActions=el('div',null,'star-note-actions');noteActions.append(noteButton);hero.append(noteActions);
refreshHomeHearts();


}else if(current==='profile'){
heading('Welcome to Lin’s World','♡ Lin Operating Card');
let box=el('section',null,'lin-card');
box.append(el('p','✧ Welcome to Lin’s World ✧','eyebrow'),el('h2',data.profile.name+' ♡'));
for(let [k,label] of [['full','Name'],['personality','Vibes'],['specialty','Specialty'],['mbti','MBTI'],['gender','Gender']]){
 if(!data.profile[k])continue;
 let row=el('div',null,'profile-row');row.append(el('b','✧ '+label),el('span',data.profile[k]));box.append(row)
}
let profileLayout=el('div',null,'profile-layout');
let portrait=el('img');portrait.src='lin-profile.gif';portrait.alt='ลิน จิบิ';portrait.className='lin-gif';
profileLayout.append(box,portrait);p.append(profileLayout);
let connect=el('section',null,'section');connect.append(el('h2','♡ Connect with Lin'));
for(let [label,user,url,note] of (data.socials||socials)){
 let link=el('a',null,'social-link');link.href=url;link.target='_blank';link.rel='noopener noreferrer';
 link.append(el('b','✧ '+label+' · '+user),el('small',note));connect.append(link)
}
connect.append(el('p','💭 “ฝากกดติดตาม เอ็นดู และเติบโตไปด้วยกันในทุกๆ ช่องทางเลยนะคะ” 💖🐰✨','note'));p.append(connect);

}else if(current==='calendar'){
 heading('Release calendar','▦ ปฏิทินปล่อยบอท');
 p.append(el('p',published?'ดูวันปล่อยบอทได้ในปฏิทิน ♡':'กดวันที่เพื่อเพิ่มหรือแก้ชื่อบอท ♡ การแก้ไขเก็บในเบราว์เซอร์นี้','muted'));
 const view=window.releaseMonth||new Date();
 let year=view.getFullYear(),month=view.getMonth();
 let bar=el('div',null,'calendar-bar');
 bar.append(btn('‹',()=>{window.releaseMonth=new Date(year,month-1,1);render()}),el('h3',new Date(year,month,1).toLocaleDateString('th-TH',{month:'long',year:'numeric'})),btn('›',()=>{window.releaseMonth=new Date(year,month+1,1);render()}));p.append(bar);
 let grid=el('div',null,'calendar-grid');
 for(let day of ['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'])grid.append(el('b',day,'calendar-day-name'));
 for(let i=0;i<new Date(year,month,1).getDay();i++)grid.append(el('div',null,'calendar-cell empty'));
 let releases=data.releases||[];
 for(let d=1;d<=new Date(year,month+1,0).getDate();d++){
  let date=year+'-'+String(month+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  let cell=published?el('div'):btn('',()=>editReleaseDay(date));cell.className='calendar-cell';cell.append(el('b',String(d)));
  cell.setAttribute('aria-label',new Date(year,month,d).toLocaleDateString('th-TH',{dateStyle:'long'}));
  let daily=releases.filter(r=>r.date===date);
  if(daily.length){
   let mark=el('span','❤️','release-heart');mark.setAttribute('aria-label','วันปล่อยบอท');mark.title='วันปล่อยบอท';cell.append(mark);cell.classList.add('release-day');
  }
  for(let r of daily)cell.append(el('span',r.name,'release-tag'));
  grid.append(cell);
 }
 p.append(grid);
 if(!published)p.append(btn('ดาวน์โหลดรายการปฏิทิน',downloadCalendar));
 let upcoming=el('section',null,'section');upcoming.append(el('h2','✧ รายการปล่อยบอท'));
 if(!releases.length)upcoming.append(el('p',published?'ยังไม่มีรายการปล่อยบอท':'ยังไม่มีรายการ กดวันที่เพื่อเพิ่มชื่อบอท','muted'));
 for(let r of [...releases].sort((a,b)=>a.date.localeCompare(b.date))){
  let item=el('div',null,'entry');item.append(el('b',r.name),el('p',r.date,'muted'));if(r.description)item.append(el('p',r.description));upcoming.append(item)
 }
 p.append(upcoming);
}else if(current==='fortune'){
 renderFortune(p);
}else if(current==='messages'){
heading('Guestbook','Do you have something to tell Lin? ♡');let form=el('form',null,'fields');let name=field(form,'ชื่อ (ไม่บังคับ)',''),msg=field(form,'ข้อความ','','textarea');let submit=el('button','Send ♡');form.append(submit);form.onsubmit=async e=>{e.preventDefault();if(!msg.value.trim())return;submit.disabled=true;let ok=await sendMessage(name.value.trim(),msg.value.trim());submit.disabled=false;if(ok)render()};p.append(form);for(let m of data.messages){let n=el('div',null,'note');n.append(el('b',m.name),el('p',m.date,'muted'),el('p',m.text));p.append(n)}
}else if(current==='donate'){
heading('Support Lin','🎀 โดเนทให้ลิน');
let bank=el('section',null,'entry bank-card');
bank.append(el('p','♡ ช่องทางโอนเงิน','eyebrow'),el('h3','ธนาคารกสิกรไทย'),el('p','ณัฐธยาน์ ใจรักษ์'));
let guide=el('a','วิธีโอนผ่าน K PLUS ↗','social-link');
guide.href='https://www.kasikornbank.com/en/kplus/instruction/transfer';
guide.target='_blank';guide.rel='noopener noreferrer';
bank.append(guide,el('p','หากมี QR รับเงินด้านล่าง สามารถบันทึกภาพเพื่อสแกนผ่านแอปธนาคารได้ค่ะ','muted'));
p.append(bank);
p.append(el('p','เป็นกำลังใจให้ลิน ♡','note'),el('p','ขอบคุณทุกการสนับสนุนที่มอบให้ลินนะคะ 💖'));let qrSource=data.qr||'lin-payment-qr.png';
let qrBox=el('section',null,'entry qr-centered');qrBox.append(el('h3','สแกน QR เพื่อโอนให้ลิน ♡'));
let qrImage=el('img');qrImage.src=qrSource;qrImage.alt='QR รับเงิน';qrImage.style.cssText='width:min(340px,100%);display:block;height:auto;cursor:zoom-in';qrImage.onclick=()=>zoom(qrSource);qrBox.append(qrImage);
let download=el('a','บันทึกภาพ QR');download.href=qrSource;download.download='lin-payment-qr.png';qrBox.append(download);p.append(qrBox);
if(!published){
let messageBox=el('section',null,'section');messageBox.append(el('h2','♡ ฝากข้อความถึงลิน'));
let form=el('form',null,'fields');let sender=field(form,'ชื่อผู้ฝาก (ไม่บังคับ)',''),message=field(form,'ข้อความที่อยากฝากถึงลิน','', 'textarea');
message.required=true;let send=el('button','ส่งข้อความถึงลิน ♡');form.append(send);
form.onsubmit=async e=>{e.preventDefault();if(!message.value.trim())return;
 send.disabled=true;let ok=await sendMessage(sender.value.trim(),message.value.trim());send.disabled=false;
 if(ok){form.reset();status.textContent='ฝากข้อความเรียบร้อยแล้ว ♡'}
};
let status=el('p','','muted');status.setAttribute('role','status');messageBox.append(form,status);p.append(messageBox);
}

}
}
const socials=[
 ['Khui AI','@Lalalin3','https://www.khuiai.com/profile/Lalalin3','แวะมาคุยกับเด็กๆ ของลินกันได้น้า~'],
 ['Xoxona','@lalalin3','https://www.xoxona.ai/th/profile/lalalin3','ตามมาเล่นกับน้องบอทฝั่งนี้ได้เหมือนกันน้า 💖'],
 ['Instagram','homelin_lada','https://www.instagram.com/homelin_lada?igsh=MXRtY2ExaHhhNHg0OQ%3D%3D&utm_source=qr','ส่องความสดใสประจำวัน ☁️'],
 ['TikTok','lalalinnla','https://vt.tiktok.com/ZSC5W1VFx/','คลิปน่ารักๆ ฟีลดีๆ รออยู่เพียบ ✨'],
 ['Facebook','Lin Lalin','https://www.facebook.com/share/1B8eYtt94X/?mibextid=wwXIfr','อัปเดตงาน ละลายความเหงาไปด้วยกัน']
];
const profileFields=[['name','ชื่อ'],['full','ชื่อเต็ม'],['nickname','Nickname'],['birthday','Birthday'],['about','About me'],['personality','Personality'],['favorites','Favorite things'],['hobbies','Hobbies'],['specialty','Specialty'],['mbti','MBTI'],['gender','เพศ'],['social','Social media']];
function field(parent,label,value,type='input'){let l=el('label',label),i=el(type);if(label==='วันที่ปล่อย (YYYY-MM-DD)'){i.type='date';i.required=true}i.value=value||'';l.append(i);parent.append(l);return i}
function upload(label,accept,done){let i=el('input');i.type='file';i.accept=accept;i.onchange=()=>{let f=i.files[0];if(!f)return;if(f.size>3*1024*1024){alert('กรุณาเลือกไฟล์ไม่เกิน 3 MB สำหรับพื้นที่จัดเก็บในเครื่อง');return}let r=new FileReader();r.onload=()=>{done(r.result,f);save();render()};r.readAsDataURL(f)};let l=el('label',label);l.append(i);return l}
function clock(){$('clock').textContent=new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})}clock();setInterval(clock,1000);
$('fold').onclick=()=>{let c=document.querySelector('.window').classList.toggle('collapsed');$('fold').textContent=c?'+':'−'};
let audio=$('audio');audio.volume=.5;$('volume').oninput=e=>audio.volume=+e.target.value;
function loadTrack(){if(!data.tracks.length)return false;track%=data.tracks.length;audio.src=data.tracks[track].src;$('track').textContent=data.tracks[track].name;return true}
$('play').onclick=async()=>{if(!data.tracks.length){alert('เพิ่มเพลงจาก Admin ก่อน');return}if(!audio.src)loadTrack();if(audio.paused){try{await audio.play()}catch{alert('เล่นไฟล์นี้ไม่ได้')}}else audio.pause()};
$('next').onclick=()=>{if(!data.tracks.length)return;let playing=!audio.paused;track++;loadTrack();if(playing)audio.play()};audio.onplay=()=>$('play').textContent='Ⅱ';audio.onpause=()=>$('play').textContent='▶';audio.onended=()=>$('next').click();
for(let j=0;j<8;j++){
 let b=el('div',['✧','✦','♡','⋆','✧','♡','✦','⋆'][j],'magic-mote');
 b.style.left=(4+j*13)+'%';b.style.top=(8+(j*17)%80)+'%';
 b.style.animationDelay=(-j*1.4)+'s';document.body.append(b)
}
(async()=>{
 if(published){
  let saved=window.LINNY_PUBLISHED;
  data={...structuredClone(initial),...saved,profile:{...initial.profile,...saved.profile}};
 }else if(online){
  try{
   let r=await fetch('/content');if(!r.ok)throw Error('content');
   let saved=await r.json();
   data={...structuredClone(initial),...saved,profile:{...initial.profile,...saved.profile}};
   await loadMessages();
  }catch{showSaveStatus('เชื่อมต่อฐานข้อมูลไม่ได้ กรุณาเปิดผ่านเซิร์ฟเวอร์')}
 }else{
  try{data={...structuredClone(initial),...JSON.parse(localStorage.getItem('linny-world')||'{}')}}catch{}
 }
 if(!published)try{
  const localReleases=JSON.parse(localStorage.getItem(calendarStorage)||'null');
  if(Array.isArray(localReleases))data.releases=localReleases;
 }catch{}
 Object.assign(data.profile,{full:'ลิลิน ลดา (Homelin)',personality:'ยิ้มง่าย ใจดี พลังบวกเต็มร้อย พลังลบเต็มล้าน ⁺◟✿',specialty:'เคะที่อยากเท่ห์ ✨',mbti:'ENTJ - A',gender:'เพศหญิง'});
 if(!data.tracks.some(t=>t.src==='linny-song.mp3'))data.tracks.unshift({src:'linny-song.mp3',name:'เพลงของลิน'});
 loadTrack();
 render();
})();
