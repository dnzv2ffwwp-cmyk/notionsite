// 생활잡화 아이템 발굴
(()=>{
const root=document.getElementById('mintFinder'), $=id=>root.querySelector('#mf'+id)
const form=$('Form'), f=form.elements, key='applemint.finder.v1'
const groups=[
 ['국내 시장',{'쿠팡':'https://www.coupang.com/np/search?q=','네이버쇼핑':'https://search.shopping.naver.com/search/all?query=','오늘의집':'https://ohou.se/store/search?query=','다이소몰':'https://www.daisomall.co.kr/ssn/search/SearchGoods?searchTerm='}],
 ['트렌드',{'네이버 데이터랩':'site:datalab.naver.com','Google Trends':'https://trends.google.com/trends/explore?geo=KR&q=','유튜브':'https://www.youtube.com/results?search_query=','핀터레스트':'https://www.pinterest.com/search/pins/?q='}],
 ['일본 · 미국',{'3COINS':'site:palcloset.jp/3coins','핸즈':'site:hands.net','로프트':'site:loft.co.jp','니토리':'site:nitori-net.jp','라쿠텐':'https://search.rakuten.co.jp/search/mall/','아마존 JP':'https://www.amazon.co.jp/s?k=','아마존 US':'https://www.amazon.com/s?k='}],
 ['해외 소싱',{'1688':'https://s.1688.com/selloffer/offer_search.htm?keywords=','타오바오':'https://s.taobao.com/search?q=','알리':'https://www.aliexpress.com/wholesale?SearchText=','테무':'https://www.temu.com/search_result.html?search_key=','샤오홍슈':'https://www.xiaohongshu.com/search_result?keyword='}],
 ['국내 도매',{'도매꾹':'site:domeggook.com','도매매':'site:domemedb.domeggook.com','오너클랜':'site:ownerclan.com','온채널':'site:onch3.co.kr'}]
]
function add(parent,tag,text,cls=''){
 const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e
}
function link(parent,label,url){
 const a=add(parent,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
}
const kw=()=>$('Key').value.trim()
const landingPages={
 '쿠팡':'https://www.coupang.com/',
 '네이버쇼핑':'https://shopping.naver.com/',
 '네이버 데이터랩':'https://datalab.naver.com/shoppingInsight/sCategory.naver',
 'Google Trends':'https://trends.google.com/trends/explore?geo=KR',
 '3COINS':'https://www.palcloset.jp/3coins/',
 '핸즈':'https://hands.net/',
 '로프트':'https://www.loft.co.jp/',
 '니토리':'https://www.nitori-net.jp/',
 '라쿠텐':'https://www.rakuten.co.jp/',
 '1688':'https://www.1688.com/',
 '타오바오':'https://www.taobao.com/'
}
const updates=[]
groups.forEach(([label,sites],i)=>{
 const row=add($('Sites'),'div','','row');add(row,'span',label,'site')
 for(const [name,path] of Object.entries(sites)){
  f.source.add(new Option(name,name))
  const home=landingPages[name] || (path.startsWith('site:') ? 'https://'+path.slice(5)+'/' : new URL('/',path).href)
  const a=link(row,name,home)
  updates.push(()=>{
   const term=([2,3].includes(i)&&$('Foreign').value.trim())||kw()
   a.href=term && !path.startsWith('site:') ? path+encodeURIComponent(term) : home
  })
  a.onclick=()=>{if(edit===null&&!f.title.value){f.source.value=name;refresh()}}
 }
})
f.source.add(new Option('기타','기타'))
for(const seed of ['틈새 수납','욕실 정리','청소 도구','세탁망','책상 정리','여행 파우치']){
 add($('Seeds'),'button',seed).onclick=()=>{$('Key').value=seed;$('Foreign').value='';refresh()}
}
for(let i=1;i<=4;i++){
 const input=add($('Ranks'),'input','');input.type='number';input.min=0;input.placeholder=i+'위';input.name='r'+i;input.setAttribute('aria-label',i+'위 리뷰 수')
}
let items=[], edit=null, blocked=false
try{items=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(items))throw Error()}
catch{blocked=true;items=[];$('Msg').textContent='저장소를 읽을 수 없습니다. 브라우저 설정을 확인하세요.'}
const nums=['price','buyers','reviews','r1','r2','r3','r4']
function read(){
 const x=Object.fromEntries(new FormData(form));x.keyword=kw()
 for(const n of nums)x[n]=x[n]===''?null:Number(x[n])
 if(x.source!=='쿠팡')for(const n of nums.slice(3))x[n]=null
 return x
}
function analyze(x){
 const ranks=[x.r1,x.r2,x.r3,x.r4]
 const avg=ranks.every(Number.isFinite)?ranks.reduce((a,b)=>a+b,0)/4:null
 const excluded=x.exclude||/코멧|comet|주방|텀블러|프라이팬|후라이팬|식기건조|냄비|도마세트/i.test((x.brand+x.title+x.keyword).replace(/\s/g,''))
 const status=excluded?'제외':x.source!=='쿠팡'?'참고 상품':[x.reviews,x.buyers].some(v=>v!==null&&v<100)?'기준 미달':x.reviews===null||x.buyers===null?'미확인':'쿠팡 조건 충족'
 return {status,avg,high:x.price>=20000,top:avg>=500}
}
function refresh(){
 updates.forEach(fn=>fn())
 const x=read(),a=analyze(x)
 $('Paste').hidden=$('Top').hidden=x.source!=='쿠팡'
 $('Avg').textContent=a.avg===null?'4개 수치를 모두 입력하면 평균을 계산합니다.':'평균 '+a.avg+'개'+(a.top?' · 500개 이상':'')
 $('Check').textContent=a.status+(a.high?' · 2만원 이상':'')
}
$('Key').oninput=$('Foreign').oninput=form.oninput=refresh
$('Parse').onclick=()=>{
 const t=$('Paste').querySelector('textarea').value.replace(/,/g,'').replace(/(\d)\s+(?=\d)/g,'$1|').replace(/\s+/g,'')
 const number=m=>m?Math.round(parseFloat(m[1])*(m[2]==='만'?10000:m[2]==='천'?1000:1)):''
 const hits=re=>{const matches=[...t.matchAll(re)];return matches.length===1?number(matches[0]):''}
 f.buyers.value=hits(/(?:한달간|한달동안|최근한달간?|최근30일간?|지난한달간?|월간)(\d+(?:\.\d+)?)(천|만)?명(?:이상|이상이|이)?구매했어요/g)
 f.reviews.value=hits(/(?:상품평|리뷰)[:(]?(\d+)(천|만)?/g)
 f.price.value=hits(/(\d+)원/g)
 $('Msg').textContent='숫자와 단위를 확인하세요. 인식되지 않거나 여러 값이 나온 칸은 직접 입력하세요.'
 refresh()
}
function save(next){
 try{
  if(blocked||JSON.stringify(JSON.parse(localStorage.getItem(key)||'[]'))!==JSON.stringify(items))throw Error()
  localStorage.setItem(key,JSON.stringify(next));items=next;render();return true
 }catch{$('Msg').textContent='저장 실패 · 다른 탭의 변경 또는 저장 공간을 확인하세요.';alert($('Msg').textContent);return false}
}
function clear(){
 edit=null;form.reset();$('Save').textContent='관심 상품 저장';$('Msg').textContent='';refresh()
}
$('Clear').onclick=clear
form.onsubmit=e=>{
 e.preventDefault()
 if(!kw())return $('Key').focus()
 if(!f.title.value.trim())return f.title.focus()
 const x=read();x.date=new Date().toLocaleDateString('sv-SE')
 const next=items.slice()
 if(edit===null)next.unshift(x);else next[edit]=x
 if(save(next)){clear();$('Find').value='';$('Filter').selectedIndex=0;render();$('Msg').textContent=x.title+' 저장 완료'}
}
function visible(){
 const term=$('Find').value.trim().toLowerCase()
 return items.filter(x=>{
  const a=analyze(x)
  return [true,a.status==='쿠팡 조건 충족',a.high&&a.status!=='제외',a.top&&a.status!=='제외',a.status==='미확인',a.status==='제외'][$('Filter').selectedIndex]&&[x.keyword,x.title,x.brand].join(' ').toLowerCase().includes(term)
 })
}
function render(){
 const rows=$('Rows'),list=visible();rows.replaceChildren()
 $('Count').textContent=list.length+' / '+items.length+'개'
 if(!list.length)add(rows,'p',items.length?'조건에 맞는 상품이 없습니다.':'저장한 상품이 여기에 표시됩니다.','hint')
 for(const x of list){
  const a=analyze(x),box=add(rows,'div','','item'),row=add(box,'div','','row')
  add(row,'strong',x.title);add(row,'span',a.status,'tag')
  if(a.high)add(row,'span','2만원 이상','tag')
  if(a.top)add(row,'span','평균 500 이상','tag')
  const fmt=(n,u)=>n===null?'미확인':n.toLocaleString('ko-KR')+u
  add(box,'div',[x.date,x.keyword,x.source,x.brand,fmt(x.price,'원'),'월 구매 '+fmt(x.buyers,'명'),'리뷰 '+fmt(x.reviews,'개'),'상위 평균 '+fmt(a.avg,'개')].filter(Boolean).join(' · '),'hint')
  if(x.memo)add(box,'p',x.memo)
  const actions=add(box,'div','','row')
  if(/^https?:\/\//i.test(x.url))link(actions,'상품 보기',x.url)
  add(actions,'button','수정').onclick=()=>{
   clear();edit=items.indexOf(x);$('Key').value=x.keyword;$('Foreign').value=''
   for(const n of Object.keys(x))if(f.namedItem(n))f.namedItem(n).value=x[n]??''
   $('Save').textContent='수정 저장';refresh();root.scrollIntoView()
  }
  add(actions,'button','삭제').onclick=()=>{if(confirm(x.title+' 상품을 삭제할까요?')&&save(items.filter(y=>y!==x)))clear()}
 }
}
$('Find').oninput=$('Filter').onchange=render
refresh();render()
// 외부 라이브러리 없이 한 시트짜리 XLSX 생성
function archive(files){
 const enc=new TextEncoder(),parts=[],directory=[]
 const bytes=(...fields)=>new Uint8Array(fields.flatMap(([n,len])=>Array.from({length:len},(_,i)=>(n>>>(8*i))&255)))
 let offset=0,size=0
 for(const [path,xml] of Object.entries(files)){
  const data=enc.encode(xml),name=enc.encode(path)
  let crc=-1
  for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const common=[[20,2],[0,2],[0,2],[0,2],[33,2],[~crc,4],[data.length,4],[data.length,4],[name.length,2],[0,2]]
  const local=bytes([0x04034b50,4],...common)
  const central=bytes([0x02014b50,4],[20,2],...common,[0,2],[0,2],[0,2],[0,4],[offset,4])
  parts.push(local,name,data);directory.push(central,name)
  offset+=local.length+name.length+data.length;size+=central.length+name.length
 }
 const count=directory.length/2
 return new Blob([...parts,...directory,bytes([0x06054b50,4],[0,4],[count,2],[count,2],[size,4],[offset,4],[0,2])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
$('Excel').onclick=()=>{
 const rows=[['조사일','키워드','조사처','상품명','브랜드','판매가(원)','월 구매자','리뷰','1위','2위','3위','4위','평균','판정','2만원 이상','평균 500 이상','제외 사유','링크','메모']]
 for(const x of visible()){
  const a=analyze(x)
  rows.push([x.date,x.keyword,x.source,x.title,x.brand,...nums.map(n=>x[n]),a.avg,a.status,x.price===null?'':a.high?'Y':'N',a.avg===null?'':a.top?'Y':'N',x.exclude||(a.status==='제외'?'기본 제외어':''),x.url,x.memo])
 }
 if(rows.length===1)return alert('저장할 상품이 없습니다.')
 const esc=x=>String(x??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const xml=rows.map(r=>'<row>'+r.map(x=>typeof x==='number'?'<c><v>'+x+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+esc(x)+'</t></is></c>').join('')+'</row>').join('')
 const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships'
 const relation=(type,target)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+type+'" Target="'+target+'"/></Relationships>'
 const file=archive({
 '[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':relation('officeDocument','xl/workbook.xml'),
 'xl/workbook.xml':'<workbook xmlns="'+ns+'spreadsheetml/2006/main" xmlns:r="'+rel+'"><sheets><sheet name="상품 조사" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':relation('worksheet','worksheets/sheet1.xml'),
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ns+'spreadsheetml/2006/main"><cols><col min="1" max="19" width="17" customWidth="1"/></cols><sheetData>'+xml+'</sheetData><autoFilter ref="A1:S'+rows.length+'"/></worksheet>'
 })
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='생활잡화_상품조사.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
})()
