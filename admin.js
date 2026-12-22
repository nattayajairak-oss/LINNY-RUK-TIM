let activeAdminSection='profile';
function admin(p){
heading('Owner workspace','⚙ Admin');
p.append(el('p','จัดการเนื้อหาและปฏิทินของ LINNY RUK TIM','muted'));
let tabs=el('nav',null,'admin-tabs');tabs.setAttribute('aria-label','หมวดจัดการ');
for(let [key,label] of [['profile','♡ โปรไฟล์'],['media','♫ รูปและเพลง'],['calendar','▦ ปฏิทิน']]){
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
}
function manage(parent,title,key,fields){
let s=el('section',null,'entry');s.append(el('h3',title));let editor=el('div',null,'fields');function edit(index){editor.replaceChildren();let obj=index==null?{}:{...data[key][index]},form=el('form',null,'fields'),inputs={};for(let [k,l,t] of fields){if(t==='image'){let i=el('input');i.type='file';i.accept='image/*';let lab=el('label',l);lab.append(i);form.append(lab);i.onchange=()=>{let f=i.files[0];if(!f)return;if(f.size>3*1024*1024){alert('ไฟล์ใหญ่เกิน 3 MB');i.value='';return}let r=new FileReader();r.onload=()=>{obj[k]=r.result};r.readAsDataURL(f)}}else {inputs[k]=field(form,l,obj[k],t==='color'?'input':t||'input');if(t==='color'){inputs[k].type='color';inputs[k].value=obj[k]||'#d5edff'}}}
form.append(el('button','บันทึกรายการ'),btn('ยกเลิก',()=>editor.replaceChildren()));form.onsubmit=e=>{e.preventDefault();for(let k in inputs)obj[k]=inputs[k].value.trim();if(key==='gallery'&&!obj.image){alert('กรุณาเลือกรูปภาพ');return}if(index==null)data[key].push(obj);else data[key][index]=obj;save();render()};editor.append(form)}
data[key].forEach((x,i)=>{let row=el('div',null,'note');row.append(el('p',x.name||x.caption||'รูปภาพ'),btn('แก้ไข',()=>edit(i)),btn('ลบ',()=>{if(confirm('ลบรายการนี้?')){data[key].splice(i,1);save();render()}}));s.append(row)});s.append(btn('＋ เพิ่มรายการ',()=>edit(null)),editor);parent.append(s)
}
