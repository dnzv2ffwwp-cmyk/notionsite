const all=[...document.querySelectorAll('details.toggle')],nav=document.querySelector('nav'),q=document.querySelector('input')
const links=all.map(d=>{
 const a=document.createElement('a')
 a.textContent=d.querySelector('summary').textContent
 if(d.parentElement.closest('.toggle'))a.className='sub'
 a.href='#'+d.id
 a.onclick=e=>{e.preventDefault();for(let el=d;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
 d.scrollIntoView();links.forEach(l=>l.classList.toggle('on',l===a))}
 nav.append(a);return a
})
q.oninput=()=>{
 const term=q.value.trim().toLowerCase()
 links.forEach((a,i)=>a.hidden=!all[i].textContent.toLowerCase().includes(term))
 document.querySelector('[role=status]').textContent=links.every(a=>a.hidden)?'검색 결과가 없습니다':''
}
q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)links.find(a=>!a.hidden)?.click()}
const modal=document.querySelector('dialog')
document.querySelectorAll('.zoom').forEach(b=>b.onclick=()=>{modal.querySelector('img').src=b.firstElementChild.src;modal.showModal();modal.scrollTo(0,0)})
modal.querySelector('button').onclick=()=>modal.close()
all.filter(d=>!d.parentElement.closest('.toggle')).forEach(d=>d.open=true)

const get=id=>document.getElementById(id)
const amount=get('amount'),fields=get('fields'),reply=get('reply'),feedback=get('feedback')
const values=()=>Array.from(fields.children,x=>x.value.trim())
function preview(){
 feedback.textContent=''
 reply.querySelectorAll('.qty').forEach(x=>x.textContent=amount.valueAsNumber>0&&amount.validity.valid?String(amount.valueAsNumber):'#')
 get('numbers').textContent=values().map((n,i)=>(i+1)+'. '+(n||'\uc1a1\uc7a5\ubc88\ud638 \uc785\ub825 \uc804')).join('\n')
}
function resizeFields(){
 const n=amount.valueAsNumber
 if(!amount.validity.valid||!n||n>1000){preview();feedback.textContent='\uc218\ub7c9\uc744 1~1,000 \uc0ac\uc774\uc758 \uc815\uc218\ub85c \uc785\ub825\ud558\uc138\uc694.';return}
 while(fields.children.length>n)fields.lastElementChild.remove()
 while(fields.children.length<n){
 const input=document.createElement('input')
 input.placeholder=(fields.children.length+1)+'\ubc88 \uc1a1\uc7a5\ubc88\ud638'
 input.setAttribute('aria-label',input.placeholder)
 input.autocomplete='off'
 fields.append(input)
 }
 preview()
}
amount.oninput=resizeFields
fields.oninput=preview
fields.onpaste=e=>{
 const list=e.clipboardData.getData('text').trim().split(/[\r\n\t,]+/).map(x=>x.trim()).filter(Boolean)
 if(list.length<2)return
 e.preventDefault()
 const start=Array.from(fields.children).indexOf(e.target)
 if(start+list.length>1000){feedback.textContent='\ud55c \ubc88\uc5d0 \ucd5c\ub300 1,000\uac1c\uae4c\uc9c0 \uc785\ub825\ud560 \uc218 \uc788\uc5b4\uc694.';return}
 amount.value=Math.max(fields.children.length,start+list.length)
 resizeFields()
 list.forEach((x,i)=>fields.children[start+i].value=x)
 preview()
}
get('clearReply').onclick=()=>{fields.replaceChildren();amount.value=2;resizeFields();amount.select()}
get('copyReply').onclick=async()=>{
 const nums=values()
 if(amount.valueAsNumber!==nums.length){feedback.textContent='\uc218\ub7c9\uc744 \ud655\uc778\ud558\uc138\uc694.';return}
 if(nums.some(x=>!/^\d+(?:[ -]\d+)*$/.test(x))){feedback.textContent='\uac01 \uce78\uc5d0 \uc1a1\uc7a5\ubc88\ud638\ub97c \uc22b\uc790\uc640 \ud558\uc774\ud508 \ub610\ub294 \uacf5\ubc31\uc73c\ub85c \uc785\ub825\ud558\uc138\uc694.';return}
 if(new Set(nums.map(n=>n.replace(/\D/g,''))).size!==nums.length){feedback.textContent='\uc911\ubcf5\ub41c \uc1a1\uc7a5\ubc88\ud638\ub97c \ud655\uc778\ud558\uc138\uc694.';return}
 const text=Array.from(reply.querySelectorAll('p'),p=>p.innerText).join('\n\n')
 try{await navigator.clipboard.writeText(text);feedback.textContent='\ub2f5\ubcc0\uc744 \ubcf5\uc0ac\ud588\uc2b5\ub2c8\ub2e4.'}
 catch{const range=document.createRange();range.selectNodeContents(reply);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);feedback.textContent='\uc120\ud0dd\ub41c \ub2f5\ubcc0\uc744 Ctrl+C\ub85c \ubcf5\uc0ac\ud558\uc138\uc694.'}
}
resizeFields()
{
const idTable=document.getElementById('ids0'),rows=idTable.tBodies[0],notice=document.getElementById('mailStatus0')
function addIDRow(){
 const row=rows.insertRow()
 for(let i=0;i<idTable.rows[1].cells.length;i++){
 const field=document.createElement('input')
 field.autocomplete='off'
 field.placeholder='ID 입력'
 field.setAttribute('aria-label',rows.rows.length+'행 '+(i<2?'Target':'Source')+' '+idTable.rows[1].cells[i].textContent)
 row.insertCell().append(field)
 }
 notice.textContent=''
}
addIDRow()
document.getElementById('addID0').onclick=()=>{addIDRow();rows.lastElementChild.querySelector('input').focus()}
document.getElementById('removeID0').onclick=()=>{
 if(rows.rows.length===1){notice.textContent='한 행은 남겨 둡니다. 내용을 지우려면 초기화를 눌러 주세요.';return}
 if([...rows.lastElementChild.querySelectorAll('input')].some(x=>x.value)&&!confirm('마지막 행의 입력값을 삭제할까요?'))return
 rows.deleteRow(-1);notice.textContent=''
}
document.getElementById('resetID0').onclick=()=>{if(confirm('문의 메일 표를 비울까요?')){rows.replaceChildren();addIDRow()}}
idTable.oninput=()=>notice.textContent=''
document.getElementById('copyID0').onclick=()=>copyExcelRows(rows,notice)

}
{
const idTable=document.getElementById('ids'),rows=idTable.tBodies[0],notice=document.getElementById('mailStatus')
function addIDRow(){
 const row=rows.insertRow()
 for(let i=0;i<5;i++){
 const field=document.createElement('input')
 field.autocomplete='off'
 field.placeholder='ID 입력'
 field.setAttribute('aria-label',rows.rows.length+'행 '+((i<3?'유지':'분리 대상'))+' '+idTable.rows[1].cells[i].textContent)
 row.insertCell().append(field)
 }
 notice.textContent=''
}
addIDRow()
document.getElementById('addID').onclick=()=>{addIDRow();rows.lastElementChild.querySelector('input').focus()}
document.getElementById('removeID').onclick=()=>{
 if(rows.rows.length===1){notice.textContent='한 행은 남겨 둡니다. 내용을 지우려면 초기화를 눌러 주세요.';return}
 if([...rows.lastElementChild.querySelectorAll('input')].some(x=>x.value)&&!confirm('마지막 행의 입력값을 삭제할까요?'))return
 rows.deleteRow(-1);notice.textContent=''
}
document.getElementById('resetID').onclick=()=>{if(confirm('문의 메일 표를 비울까요?')){rows.replaceChildren();addIDRow()}}
idTable.oninput=()=>notice.textContent=''
document.getElementById('copyID').onclick=()=>copyExcelRows(rows,notice)

}
function excelRows(rows){
 return Array.from(rows.rows,row=>Array.from(row.querySelectorAll('input'),field=>field.value.trim().replace(/[\r\n\t]+/g,' '))).filter(row=>row.some(Boolean))
}
async function copyExcelRows(rows,notice){
 const data=excelRows(rows)
 if(!data.length){notice.textContent='복사할 ID를 입력해 주세요.';return}
 const text=data.map(row=>row.join('\t')).join('\r\n')
 const table=document.createElement('table')
 for(const values of data){
  const row=table.insertRow()
  for(const value of values){
   const cell=row.insertCell()
   cell.setAttribute('style','mso-number-format:"\\@";')
   cell.textContent=value
  }
 }
 try{
  try{
   await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([table.outerHTML],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})])
  }catch{await navigator.clipboard.writeText(text)}
  notice.textContent=data.length+'행을 복사했습니다. 엑셀에서 첫 셀을 선택하고 Ctrl+V를 누르세요.'
 }catch{
  notice.replaceChildren('선택된 행을 Ctrl+C로 복사한 뒤 엑셀에 붙여넣으세요.',table)
  const range=document.createRange();range.selectNode(table)
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
 }
}
const mailTabs=document.querySelectorAll('.mailTabs button')
mailTabs.forEach(tab=>tab.onclick=()=>mailTabs.forEach(other=>{
 other.setAttribute('aria-pressed',String(other===tab))
 document.getElementById(other.getAttribute('aria-controls')).hidden=other!==tab
}))

{
const el=id=>document.getElementById(id),pick=el('productPick'),form=el('productForm'),note=el('productNote'),apply=el('applyProduct'),msg=el('applyNote')
const cases=[...document.querySelectorAll('.caseLine button')],key='work.coupang.products.v1'
let products=[],editing=-1,mode=-1
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))products=saved.filter(a=>Array.isArray(a)&&a.length===4&&a.every(x=>typeof x==='string'))}catch{}
const matTitle='[두툼한 27년형]일신 한일의료기 전기장판 탄소매트 전자파없는 워셔블 전기매트'
const matProductId='9726218691'
const matOptions=[
 ['1.베이지 슈퍼싱글(110x200 cm)',matProductId,'','96030944882'],
 ['1.베이지 퀸(150x200 cm)',matProductId,'','96030944877'],
 ['2.그레이 슈퍼싱글(110x200 cm)',matProductId,'','96030944879'],
 ['2.그레이 퀸(150x200 cm)',matProductId,'','96030944878']
]
const seedKey=key+'.mat16376710556'
let seeded=false
try{seeded=localStorage.getItem(seedKey)==='1'}catch{}
if(!seeded){
 for(const [name,p,i,v] of matOptions){
  const existing=products.find(row=>row[3]===v)
  if(existing){if(!existing[1])existing[1]=p}
  else products.push(['전기매트 · '+name,p,i,v])
 }
 try{localStorage.setItem(key,JSON.stringify(products));localStorage.setItem(seedKey,'1')}catch{}
}
const correctionKey=seedKey+'.productId.v2'
try{
 if(localStorage.getItem(correctionKey)!=='1'){
  for(const row of products){
   if(matOptions.some(opt=>opt[3]===row[3]))row[1]=matProductId
  }
  localStorage.setItem(key,JSON.stringify(products))
  localStorage.setItem(correctionKey,'1')
 }
}catch{}
const selected=()=>pick.value===''?null:products[Number(pick.value)]
const family=el('familyPick')
function productGroups(list){
 const groups=new Map()
 list.forEach(([name,p],i)=>{
  const key=p?'id:'+p:'single:'+i
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(i)
 })
 return groups
}
function refresh(index=-1,groupKey=''){
 family.length=1
 pick.length=1
 const groups=productGroups(products)
 for(const [key,indices] of groups){
  const [name,p]=products[indices[0]]
  const title=p===matProductId?'전기매트':name.split(' · ')[0]
  family.add(new Option([title,p,indices.length>1?indices.length+'개 옵션':''].filter(Boolean).join(' · '),key))
  if(indices.includes(index))groupKey=key
 }
 family.value=groups.has(groupKey)?groupKey:''
 const members=groups.get(family.value)||[]
 for(const n of members){
  const [name,p,i,v]=products[n]
  pick.add(new Option([name.replace(/^전기매트 · /,''),i,v].filter(Boolean).join(' · '),String(n)))
 }
 if(members.length===1)index=members[0]
 pick.hidden=true
 pick.value=index<0?'':String(index)
 form.hidden=true
 family.disabled=false
 pick.disabled=false
 el('editProduct').disabled=!members.length
 note.textContent=products.length?'상품 목록은 이 브라우저에 저장됩니다.':'상품명과 알고 있는 ID를 등록해 두세요.'
 const current=selected()
 if(current&&matOptions.some(row=>row[3]===current[3])){
  note.textContent=matTitle+' · 로켓그로스 · 등록상품 ID 16376710556 · 노출상품 ID '+current[1]+' · 옵션 ID '+current[3]+(current[2]?' · Item ID '+current[2]:' · Item ID 미입력')
 }
 guide()
}
function editor(index){
 editing=index
 form.hidden=false
 family.disabled=true;pick.disabled=true
 el('deleteProduct').hidden=index<0
 for(let i=0;i<4;i++)form.elements['p'+i].value=products[index]?.[i]||''
 form.elements.p0.focus()
}
el('newProduct').onclick=()=>editor(-1)
el('editProduct').onclick=()=>{
 if(pick.length>2){pick.hidden=false;pick.value='';pick.focus();note.textContent='수정할 옵션을 선택하세요.'}
 else if(selected())editor(Number(pick.value))
}
el('cancelProduct').onclick=()=>refresh(selected()?Number(pick.value):-1)
function save(list,index){
 let ok=true
 try{localStorage.setItem(key,JSON.stringify(list))}catch{ok=false}
 products=list;refresh(index)
 if(!ok)note.textContent='브라우저 저장이 차단되어 변경 사항은 현재 화면에만 적용됩니다.'
}
form.onsubmit=e=>{
 e.preventDefault()
 const entry=Array.from({length:4},(_,i)=>form.elements['p'+i].value.trim())
 if(!entry[0]||!entry.slice(1).some(Boolean)){note.textContent='상품명과 ID를 한 개 이상 입력하세요.';return}
 const list=products.slice(),idx=editing<0?list.length:editing
 list[idx]=entry;save(list,idx)
}
el('deleteProduct').onclick=()=>{if(editing>=0&&confirm('선택한 상품을 목록에서 삭제할까요?'))save(products.filter((_,i)=>i!==editing),-1)}
const split=()=>!el('sheet1').hidden
function mapping(){
 if(mode<0)return []
 if(split())return mode===0?[[3,2],[4,3]]:[[0,1],[1,2],[2,3]]
 return mode===0?[[3,2]]:[[0,1],[1,2]]
}
function groupItems(){
 return (productGroups(products).get(family.value)||[]).map(i=>products[i])
}
function guide(){
 msg.textContent=''
 const map=mapping(),items=groupItems()
 const hint=split()?['분리 대상에 우리 Item ID와 Vendoritem ID를 넣습니다. 왼쪽 유지 칸에는 상대 상품 정보를 입력하세요.','유지 칸에 우리 상품의 ID를 넣습니다. 오른쪽 분리 대상에는 다른 상품의 Item ID와 Vendoritem ID를 입력하세요.']:['Source에 우리 Item ID를 넣습니다. Source Product ID에는 현재 붙어 있는 노출상품 ID를, Target에는 결합할 대표 상품 정보를 입력하세요.','Target에 우리 상품 정보를 넣습니다. 다른 상품을 떼어 내려면 상품 분리 탭을 선택하세요.']
 if(mode>=0)el('caseGuide').textContent=hint[mode]
 apply.textContent=items.length?'전체 옵션 '+items.length+'개 표에 넣기':'전체 옵션 표에 넣기'
 apply.disabled=!items.length||mode<0||items.some(item=>!map.some(([,i])=>item[i]))
 if(items.length&&mode>=0&&apply.disabled)msg.textContent='입력할 ID가 없는 옵션이 있습니다. 수정에서 해당 ID를 추가하세요.'
 document.querySelectorAll('#ids tbody td,#ids0 tbody td').forEach(td=>td.classList.toggle('ours',map.some(([col])=>col===td.cellIndex)&&td.closest('table').id===(split()?'ids':'ids0')))
}
family.onchange=()=>refresh(-1,family.value)
pick.onchange=()=>{if(selected())editor(Number(pick.value))}
cases.forEach((btn,i)=>btn.onclick=()=>{
 mode=i
 cases.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 mailTabs[1].click()
})
mailTabs.forEach(tab=>tab.addEventListener('click',guide))
apply.onclick=()=>{
 const suffix=split()?'':'0',body=el('ids'+suffix).tBodies[0],items=groupItems(),map=mapping()
 const empty=[...body.rows].filter(r=>[...r.querySelectorAll('input')].every(x=>!x.value.trim()))
 let first
 for(const item of items){
  let row=empty.shift()
  if(!row){el('addID'+suffix).click();row=body.lastElementChild}
  if(!first)first=row
  for(const [col,i] of map)row.cells[col].querySelector('input').value=item[i]
 }
 el('mailStatus'+suffix).textContent=''
 guide()
 msg.textContent=items.length+'개 옵션을 각각 한 행에 넣었습니다. 빈칸을 확인하세요.'
 first.scrollIntoView({block:'nearest'})
}
for(const suffix of ['','0'])for(const action of ['addID','removeID','resetID'])el(action+suffix).addEventListener('click',guide)
refresh()
}
