const $=id=>document.getElementById(id);
const published=!!window.LINNY_PUBLISHED;
const pages=[['home','⌂','Home'],['profile','♡','Profile'],['calendar','▦','ปฏิทินปล่อยบอท'],['messages','✉','Message'],['donate','🎀','โดเนทให้ลิน'],['admin','⚙','Admin']].filter(([id])=>!published||!['messages','admin'].includes(id));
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
  showSaveStatus('บันทึกลงฐานข้อมูลแล้ว ♡');
 }).catch(()=>showSaveStatus('บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง'));
 return true;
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
refreshHomeHearts();
let guestbook=el('section',null,'section home-guestbook');
guestbook.append(el('p','✧ Dear Lin ✧','eyebrow'),el('h2','มีอะไรอยากฝากบอกลินไหม ♡'),el('p','ฝากข้อความหรือกำลังใจให้ลินได้ตรงนี้เลยนะ','muted'));
if(published){
 guestbook.lastChild.textContent='ช่องรับข้อความออนไลน์ยังไม่เปิดใช้งาน';p.append(guestbook);
}else{
let homeForm=el('form',null,'fields');
let homeName=field(homeForm,'ชื่อ (ไม่บังคับ)','');
let homeMessage=field(homeForm,'ข้อความถึงลิน','','textarea');
homeMessage.required=true;homeMessage.maxLength=4000;homeName.maxLength=100;
homeMessage.placeholder='เขียนข้อความถึงลิน...';
let homeSend=el('button','ส่งข้อความถึงลิน ♡');homeForm.append(homeSend);
let homeStatus=el('p','','muted');homeStatus.setAttribute('role','status');
homeForm.onsubmit=async e=>{
 e.preventDefault();if(!homeMessage.value.trim())return;
 homeSend.disabled=true;homeStatus.textContent='';
 let ok=await sendMessage(homeName.value.trim(),homeMessage.value.trim());
 homeSend.disabled=false;
 if(ok){homeForm.reset();homeStatus.textContent='ฝากข้อความถึงลินเรียบร้อยแล้ว ♡'}
 else homeStatus.textContent='ส่งข้อความไม่สำเร็จ กรุณาลองใหม่';
};
guestbook.append(homeForm,homeStatus);p.append(guestbook);
}


}else if(current==='profile'){
heading('Welcome to Lin’s World','♡ Lin Operating Card');
let box=el('section',null,'lin-card');
box.append(el('p','✧ Welcome to Lin’s World ✧','eyebrow'),el('h2',data.profile.name+' ♡'),el('p',data.profile.about||''));
for(let [k,label] of [['full','Name'],['personality','Vibes'],['specialty','Specialty'],['mbti','MBTI'],['gender','Gender'],['birthday','Birthday'],['favorites','Favorite things'],['hobbies','Hobbies']]){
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
 const view=window.releaseMonth||new Date();
 let year=view.getFullYear(),month=view.getMonth();
 let bar=el('div',null,'calendar-bar');
 bar.append(btn('‹',()=>{window.releaseMonth=new Date(year,month-1,1);render()}),el('h3',new Date(year,month,1).toLocaleDateString('th-TH',{month:'long',year:'numeric'})),btn('›',()=>{window.releaseMonth=new Date(year,month+1,1);render()}));p.append(bar);
 let grid=el('div',null,'calendar-grid');
 for(let day of ['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'])grid.append(el('b',day,'calendar-day-name'));
 for(let i=0;i<new Date(year,month,1).getDay();i++)grid.append(el('div',null,'calendar-cell empty'));
 let releases=data.releases||[];
 for(let d=1;d<=new Date(year,month+1,0).getDate();d++){
  let cell=el('div',null,'calendar-cell');cell.append(el('b',String(d)));
  let date=year+'-'+String(month+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  let daily=releases.filter(r=>r.date===date);
  if(daily.length){
   let mark=el('span','❤️','release-heart');mark.setAttribute('aria-label','วันปล่อยบอท');mark.title='วันปล่อยบอท';cell.append(mark);cell.classList.add('release-day');
  }
  for(let r of daily)cell.append(el('span',r.name,'release-tag'));
  grid.append(cell);
 }
 p.append(grid);
 let upcoming=el('section',null,'section');upcoming.append(el('h2','✧ รายการปล่อยบอท'));
 if(!releases.length)upcoming.append(el('p','ยังไม่มีรายการ เพิ่มได้ที่ Admin','muted'));
 for(let r of [...releases].sort((a,b)=>a.date.localeCompare(b.date))){
  let item=el('div',null,'entry');item.append(el('b',r.name),el('p',r.date,'muted'));if(r.description)item.append(el('p',r.description));upcoming.append(item)
 }
 p.append(upcoming);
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

}else admin(p);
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
let activeAdminSection='profile';
function admin(p){
heading('Owner workspace','⚙ Admin');
p.append(el('p','จัดการเนื้อหาและปฏิทินของ LINNY RUK TIM','muted'));
let tabs=el('nav',null,'admin-tabs');tabs.setAttribute('aria-label','หมวดจัดการ');
for(let [key,label] of [['profile','♡ โปรไฟล์'],['media','♫ รูปและเพลง'],['calendar','▦ ปฏิทิน'],['messages','✉ ข้อความ']]){
 let tab=btn(label,()=>{activeAdminSection=key;render()});
 if(activeAdminSection===key){tab.className='active';tab.setAttribute('aria-current','page')}
 tabs.append(tab)
}
let panel=el('section',null,'admin-panel');p.append(tabs,panel);p=panel;
if(activeAdminSection==='profile'){
let form=el('form',null,'fields'),inputs={};form.append(el('h3','แก้ไขโปรไฟล์'));for(let [k,l] of profileFields)inputs[k]=field(form,l,data.profile[k],['about','personality','favorites','hobbies'].includes(k)?'textarea':'input');let welcome=field(form,'ข้อความต้อนรับ',data.welcome);form.append(el('button','บันทึกโปรไฟล์'));form.onsubmit=e=>{e.preventDefault();for(let k in inputs)data.profile[k]=inputs[k].value;data.welcome=welcome.value;save();render()};p.append(form);
let socialForm=el('form',null,'fields entry');socialForm.append(el('h3','Connect with Lin'));
let socialInputs=(data.socials||socials).map(([label,user,url,note])=>{
 let group=el('div',null,'note');let fields=[field(group,'ชื่อช่องทาง',label),field(group,'ชื่อบัญชี',user),field(group,'ลิงก์',url),field(group,'ข้อความ',note)];
 socialForm.append(group);return fields;
});
socialForm.append(el('button','บันทึกช่องทาง'));
socialForm.onsubmit=e=>{e.preventDefault();let rows=socialInputs.map(row=>row.map(i=>i.value.trim()));
 if(rows.some(row=>!/^https?:\/\//i.test(row[2]))){alert('กรุณาใส่ลิงก์ https:// หรือ http://');return}
 data.socials=rows;save();render()
};p.append(socialForm);
}
if(activeAdminSection==='media'){
let media=el('section',null,'entry');media.append(el('h3','รูปภาพและเพลง'),upload('ภาพหน้าแรก','image/*',v=>data.hero=v),upload('GIF จิบิ','image/gif',v=>data.chibi=v),upload('QR PromptPay','image/*',v=>data.qr=v),upload('เพิ่มเพลง','audio/*',(v,f)=>data.tracks.push({src:v,name:f.name})));p.append(media);
}
if(activeAdminSection==='calendar'){
manage(p,'ปฏิทินปล่อยบอท','releases',[['name','ชื่อบอท'],['date','วันที่ปล่อย (YYYY-MM-DD)'],['description','รายละเอียด','textarea']]);
}
if(activeAdminSection==='messages'){
let m=el('section',null,'entry');m.append(el('h3','ข้อความผู้เข้าชม'));data.messages.forEach((x,i)=>{m.append(el('p',x.name+' · '+x.date),el('p',x.text),btn('ลบข้อความ',async()=>{if(!confirm('ลบข้อความนี้?'))return;if(online){let r=await fetch('/messages/'+x.id,{method:'DELETE'});if(!r.ok){showSaveStatus('ลบข้อความไม่สำเร็จ');return}await loadMessages()}else{data.messages.splice(i,1);save()}render()}))});p.append(m);
}
}
function manage(parent,title,key,fields){
let s=el('section',null,'entry');s.append(el('h3',title));let editor=el('div',null,'fields');function edit(index){editor.replaceChildren();let obj=index==null?{}:{...data[key][index]},form=el('form',null,'fields'),inputs={};for(let [k,l,t] of fields){if(t==='image'){let i=el('input');i.type='file';i.accept='image/*';let lab=el('label',l);lab.append(i);form.append(lab);i.onchange=()=>{let f=i.files[0];if(!f)return;if(f.size>3*1024*1024){alert('ไฟล์ใหญ่เกิน 3 MB');i.value='';return}let r=new FileReader();r.onload=()=>{obj[k]=r.result};r.readAsDataURL(f)}}else {inputs[k]=field(form,l,obj[k],t==='color'?'input':t||'input');if(t==='color'){inputs[k].type='color';inputs[k].value=obj[k]||'#d5edff'}}}
form.append(el('button','บันทึกรายการ'),btn('ยกเลิก',()=>editor.replaceChildren()));form.onsubmit=e=>{e.preventDefault();for(let k in inputs)obj[k]=inputs[k].value.trim();if(key==='gallery'&&!obj.image){alert('กรุณาเลือกรูปภาพ');return}if(index==null)data[key].push(obj);else data[key][index]=obj;save();render()};editor.append(form)}
data[key].forEach((x,i)=>{let row=el('div',null,'note');row.append(el('p',x.name||x.caption||'รูปภาพ'),btn('แก้ไข',()=>edit(i)),btn('ลบ',()=>{if(confirm('ลบรายการนี้?')){data[key].splice(i,1);save();render()}}));s.append(row)});s.append(btn('＋ เพิ่มรายการ',()=>edit(null)),editor);parent.append(s)
}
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
 render();
})();
