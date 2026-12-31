/* ===== ذخیره و اشتراک‌گذاری فاکتور ===== */
(function(){
var card=document.createElement('div');card.className='card';
card.innerHTML='<div class="f"><b>ذخیره و اشتراک‌گذاری</b></div>'
+'<button class="btn" id="shImg">ارسال به صورت عکس</button>'
+'<button class="btn" id="shPdf">ارسال به صورت PDF</button>'
+'<button class="btn" id="shTxt">ارسال متن با پیامک</button>'
+'<button class="btn" id="shPrn">چاپ فاکتور</button>'
+'<div class="note" id="shMsg"></div>';
var note=document.querySelector('#main .note');note.parentNode.insertBefore(card,note);

function loadImg(src){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src})}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
var FONT='Vazirmatn,Tahoma,sans-serif';

/* طرح‌ها: hb=زمینه‌ی سربرگ، ht=متن سربرگ، ac=رنگ تأکید، bx=زمینه‌ی کادرها، th=سرستون، tt=متن سرستون، ln=خطوط، z=ردیف یک‌درمیان، r=گردی گوشه */
var TPL=[
 {id:'classic',name:'کلاسیک (آبی)',hb:'#215078',ht:'#fff',ac:'#e6b800',bx:'#f0f3f7',th:'#e8eef5',tt:'#5b6773',ln:'#dde3ea',z:'',r:28,pay:'#c26f00',sum:'#2a7fd4'},
 {id:'gold',name:'شیک (سرمه‌ای و طلایی)',hb:'#14213a',ht:'#fff',ac:'#ffd620',bx:'#fbf7e8',th:'#14213a',tt:'#ffd620',ln:'#e8ddb5',z:'#fdfbf2',r:6,pay:'#8a6d00',sum:'#14213a'},
 {id:'green',name:'مدرن (سبز)',hb:'#11695a',ht:'#fff',ac:'#b8f2d8',bx:'#edf7f3',th:'#11695a',tt:'#fff',ln:'#cfe6dd',z:'#f4faf8',r:44,pay:'#11695a',sum:'#11695a'},
 {id:'mono',name:'ساده (سیاه‌وسفید، مناسب چاپ)',hb:'#fff',ht:'#000',ac:'#000',bx:'#fff',th:'#eee',tt:'#000',ln:'#555',z:'',r:0,pay:'#000',sum:'#000',edge:true}
];
function tplOf(id){return TPL.filter(function(t){return t.id===id})[0]||TPL[0]}

async function render(tid,demo){
 if(!demo)calc();
 var th=tplOf(tid||S.tpl),iv=demo||inv;
 return draw(th,iv);
}
async function draw(th,inv){
 var cn=String(inv.cust||'').trim(),custNo=(cn&&S.custs[cn])||S.nextCust;
 var s=S.shop,items=inv.items.filter(function(x){return x.n||x.p});
 var sub=0;items.forEach(function(x){sub+=x.q*x.p});
 var d=Math.min(inv.disc,sub),total=sub-d;
 var bk=s.bank||{};
 var bl=[['شماره کارت',bk.c],['شماره حساب',bk.a],['شماره شبا',bk.s],['به نام',bk.n]].filter(function(r){return r[1]});
 var contact=[];if(s.tel)contact.push('تلفن: '+pd(s.tel));if(s.mob)contact.push('موبایل: '+pd(s.mob));var dy=contact.length?38:0;
 var W=1000,RH=48,n=items.length;
 var tableEnd=460+n*RH,totEnd=tableEnd+20+3*56;
 var bankH=bl.length?(70+bl.length*46+10):0;
 var H=totEnd+(bankH?20+bankH:0)+30+dy;
 var K=2,cv=document.createElement('canvas');cv.width=W*K;cv.height=H*K;
 var c=cv.getContext('2d');c.scale(K,K);c.direction='rtl';c.textBaseline='middle';
 function box(x,y,w,h,fill){rr(c,x,y,w,h,Math.min(th.r,h/2));c.fillStyle=fill;c.fill();if(th.edge){c.strokeStyle=th.ln;c.lineWidth=2;c.stroke()}}
 function T(t,x,y,al,sz,col,bold,mw){c.font=(bold?'bold ':'')+sz+'px '+(window.APPFONT||FONT);c.fillStyle=col;c.textAlign=al;if(mw)c.fillText(String(t),x,y,mw);else c.fillText(String(t),x,y)}
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 // هدر
 box(20,20,960,190+dy,th.hb);
 var lx=880,ly=115+dy/2;
 var lim=S.logo?await loadImg(S.logo):null;
 c.save();if(th.edge)c.filter='brightness(0)';
 if(lim){var k=Math.min(164/lim.width,164/lim.height);c.drawImage(lim,lx-lim.width*k/2,ly-lim.height*k/2,lim.width*k,lim.height*k)}
 c.restore();
 if(!lim){c.beginPath();c.arc(lx,ly,70,0,Math.PI*2);c.lineWidth=5;c.strokeStyle=th.ac;c.stroke();T(s.l||'',lx,ly,'center',34,th.ac,true)}
 var ys=[60,102,140,178];
 for(var i=0;i<4;i++){if(s.t[i])T(s.t[i],790,ys[i],'right',i?21:27,i?th.ht:(th.id==='gold'?th.ac:th.ht),i===0,720)}
 if(dy)T(contact.join('     '),790,216,'right',21,th.ht,false,720);
 c.translate(0,dy);
 // مشتری
 box(20,230,960,160,th.bx);
 T('نام مشتری: '+(inv.cust||'-'),960,265,'right',24,'#1d2733',false,560);
 T('شماره مشتری: '+fa(custNo),40,265,'left',22,'#1d2733');
 T('شماره فاکتور: '+fa(inv.no),960,315,'right',24,'#1d2733');
 if(inv.phone)T('تلفن مشتری: '+pd(inv.phone),40,315,'left',22,'#1d2733',false,420);
 if(inv.plate)T('پلاک خودرو: '+pd(inv.plate),40,362,'left',22,'#1d2733',false,520);
 T('تاریخ: '+inv.date,960,362,'right',22,'#1d2733',false,900);
 // جدول
 var cols=[[620,980],[530,620],[430,530],[240,430],[20,240]];
 var hd=['عنوان','مقدار','واحد','قیمت واحد','قیمت کل'];
 c.fillStyle=th.th;c.fillRect(20,410,960,50);
 if(th.z){c.fillStyle=th.z;for(var z=1;z<n;z+=2)c.fillRect(20,460+z*RH,960,RH)}
 c.strokeStyle=th.ln;c.lineWidth=1.5;
 function line(x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
 for(var j=0;j<5;j++){T(hd[j],(cols[j][0]+cols[j][1])/2,435,'center',21,th.tt,true)}
 items.forEach(function(it,r){
  var y=460+r*RH,cy=y+RH/2;
  var vals=[fa(r+1)+'- '+it.n,fa(it.q),it.u,it.p?fa(it.p):'۰',fa(it.q*it.p)];
  for(var j=0;j<5;j++){
   if(j===0)T(vals[j],cols[0][1]-10,cy,'right',21,'#1d2733',false,cols[0][1]-cols[0][0]-20);
   else T(vals[j],(cols[j][0]+cols[j][1])/2,cy,'center',21,'#1d2733',false,cols[j][1]-cols[j][0]-12);
  }
  line(20,y,980,y);
 });
 line(20,tableEnd,980,tableEnd);
 cols.forEach(function(cl){line(cl[0],410,cl[0],tableEnd)});line(980,410,980,tableEnd);line(20,410,980,410);
 // جمع‌ها
 var y0=tableEnd+20;
 T('جمع آیتم‌ها',960,y0+28,'right',24,'#1d2733');T(fa(sub)+' ریال',40,y0+28,'left',24,'#1d2733');
 T('تخفیف',960,y0+84,'right',24,'#1d2733');T(fa(d)+' ریال',40,y0+84,'left',24,'#1d2733');
 line(20,y0+112,980,y0+112);
 T('مبلغ قابل پرداخت',960,y0+140,'right',28,'#1d2733',true);T(fa(total)+' ریال',40,y0+140,'left',28,th.sum,true);
 // بانک
 if(bl.length){
  var by=totEnd+20;box(20,by,960,bankH,th.bx);
  T('اطلاعات پرداخت',960,by+35,'right',24,th.pay,true);
  bl.forEach(function(r,i){T(r[0]+': '+r[1],960,by+80+i*46,'right',23,'#1d2733',false,920)});
 }
 return cv;
}

function buildText(){
 calc();var s=S.shop,sub=0,items=inv.items.filter(function(x){return x.n||x.p});
 var L=['🧾 '+(s.t[0]||'فاکتور'),'فاکتور '+fa(inv.no)+' | '+inv.date];
 if(inv.cust)L.push('👤 '+inv.cust);
 if(inv.plate)L.push('🚗 '+pd(inv.plate));
 L.push('┄┄┄┄┄┄┄┄');
 items.forEach(function(x,i){sub+=x.q*x.p;L.push(fa(i+1)+') '+x.n+(x.q!==1?' ×'+fa(x.q):'')+': '+fa(x.q*x.p))});
 var d=Math.min(inv.disc,sub);
 L.push('┄┄┄┄┄┄┄┄');
 if(d)L.push('جمع: '+fa(sub),'🎁 تخفیف: '+fa(d));
 L.push('💰 قابل پرداخت: '+fa(sub-d)+' ریال');
 var k=s.bank||{};
 if(k.c)L.push('💳 '+k.c+(k.n?' ('+k.n+')':''));
 if(s.mob||s.tel)L.push('📞 '+pd(s.mob||s.tel));
 L.push('🙏 سپاس از خرید شما');
 return L.join('\n');
}

function s2u(t){var u=new Uint8Array(t.length);for(var i=0;i<t.length;i++)u[i]=t.charCodeAt(i)&255;return u}
function makePdf(jpg,w,h,a4){
 var pw=595,ph=a4?842:Math.round(595*h/w),k=a4?Math.min(pw/w,ph/h):pw/w,iw=+(w*k).toFixed(2),ih=+(h*k).toFixed(2),parts=[],off=[],len=0;
 function add(x){var u=typeof x==='string'?s2u(x):x;parts.push(u);len+=u.length}
 function obj(i,b){off[i]=len;add(i+' 0 obj\n'+b+'\nendobj\n')}
 add('%PDF-1.4\n');
 obj(1,'<</Type/Catalog/Pages 2 0 R>>');
 obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
 obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+pw+' '+ph+']/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>');
 off[4]=len;add('4 0 obj\n<</Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>\nstream\n');add(jpg);add('\nendstream\nendobj\n');
 var cs='q '+iw+' 0 0 '+ih+' '+((pw-iw)/2).toFixed(2)+' '+(ph-ih).toFixed(2)+' cm /Im0 Do Q';
 obj(5,'<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream');
 var xr=len,x='xref\n0 6\n0000000000 65535 f \n';
 for(var i=1;i<=5;i++)x+=('0000000000'+off[i]).slice(-10)+' 00000 n \n';
 x+='trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF';add(x);
 var out=new Uint8Array(len),p=0;parts.forEach(function(u){out.set(u,p);p+=u.length});return out;
}

function toBlob(cv,type,q){return new Promise(function(res){cv.toBlob(res,type,q)})}
function b64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1])};r.onerror=rej;r.readAsDataURL(blob)})}
function native(){var C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.Share&&C.Plugins.Filesystem}

async function sendFile(blob,name,mime){
 if(native()){
  var P=window.Capacitor.Plugins;
  var r=await P.Filesystem.writeFile({path:name,data:await b64(blob),directory:'CACHE'});
  await P.Share.share({title:'فاکتور',url:r.uri,dialogTitle:'ارسال فاکتور'});return;
 }
 var f=new File([blob],name,{type:mime});
 if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'فاکتور'});return}
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
}
async function sendText(t){
 // مستقیم برنامه‌ی پیامک، با شماره‌ی مشتری اگر وارد شده باشد
 var n=nd(inv.phone||'').replace(/[^0-9+]/g,'');
 window.location.href='sms:'+n+'?body='+encodeURIComponent(t);
 document.getElementById('shMsg').textContent='';
}

/* چاپ در ویندوز و مرورگر */
function printPage(src){
 var f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.appendChild(f);
 var d=f.contentDocument;d.open();d.write('<style>@page{size:A4;margin:8mm}body{margin:0;text-align:center}img{max-width:100%;max-height:100vh}</style><img>');d.close();
 var im=d.querySelector('img');im.onload=function(){f.contentWindow.focus();f.contentWindow.print();setTimeout(function(){f.remove()},60000)};im.src=src;
}
async function run(kind){
 var m=document.getElementById('shMsg');
 var C=window.Capacitor,pr=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.Printer;
 if(kind==='r'&&!pr&&C&&C.isNativePlatform&&C.isNativePlatform()){m.textContent='چاپ فقط در نسخه‌ی جدید اپ اندروید کار می‌کند';return}
 if(!inv.items.some(function(x){return x.n||x.p})){m.textContent='ابتدا کالا وارد کنید';return}
 m.textContent='در حال آماده‌سازی…';
 try{
  var name='faktor-'+inv.no;
  if(kind==='t'){await sendText(buildText())}
  else{
   var cv=await render();
   if(kind==='i'){await sendFile(await toBlob(cv,'image/png'),name+'.png','image/png')}
   else{
    var jb=await toBlob(cv,'image/jpeg',.92),u8=new Uint8Array(await jb.arrayBuffer());
    if(kind==='r'&&!pr)printPage(cv.toDataURL('image/png'));
    else if(kind==='r')await pr.printBase64({data:await b64(new Blob([makePdf(u8,cv.width,cv.height,true)])),mimeType:'application/pdf',name:name});
    else
    await sendFile(new Blob([makePdf(u8,cv.width,cv.height)],{type:'application/pdf'}),name+'.pdf','application/pdf');
   }
  }
  if(m.textContent==='در حال آماده‌سازی…')m.textContent='';
 }catch(e){
  m.textContent=(e&&(e.name==='AbortError'||/cancel/i.test(e.message||'')))?'':'خطا: '+((e&&e.message)||e);
 }
}
document.getElementById('shImg').onclick=function(){run('i')};
document.getElementById('shPdf').onclick=function(){run('p')};
document.getElementById('shTxt').onclick=function(){run('t')};
document.getElementById('shPrn').onclick=function(){run('r')};

/* ===== الگوی فاکتور ===== */
var tpCard=document.createElement('div');tpCard.className='card';
tpCard.innerHTML='<button class="btn" id="tpBtn" style="margin:0">الگو</button>';
var fc=document.getElementById('fontBtn').parentNode;fc.parentNode.insertBefore(tpCard,fc.nextSibling);
var ov=document.createElement('div');ov.className='hide';
ov.style.cssText='position:fixed;inset:0;z-index:90;background:var(--bg);overflow:auto;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(20px + env(safe-area-inset-bottom,0px))';
ov.innerHTML='<div style="max-width:560px;margin:auto">'
+'<div id="tpList"><h1>الگوی فاکتور</h1><div id="tpItems"></div><button class="btn" id="tpClose">بازگشت</button></div>'
+'<div id="tpView" class="hide"><h1 id="tpTitle"></h1><img id="tpImg" alt="پیش‌نمایش فاکتور" style="width:100%;border:1px solid var(--bd);border-radius:12px">'
+'<div style="position:sticky;bottom:0;display:flex;gap:8px;background:var(--bg);padding-bottom:8px"><button class="btn" id="tpOk">تأیید</button><button class="btn" id="tpNo">انصراف</button></div></div>'
+'<div class="note" id="tpMsg"></div></div>';
document.body.appendChild(ov);
var $t=function(i){return document.getElementById(i)},pick='',seq=0;
function sample(){return{no:S.next,date:today(),cust:'مشتری نمونه',phone:'09120000000',plate:'',disc:100000,items:[{n:'لنت ترمز',q:2,u:'عدد',p:850000},{n:'فیلتر روغن',q:1,u:'عدد',p:320000},{n:'شمع موتور',q:4,u:'عدد',p:180000}]}}
function tpList(){
 seq++;pick='';$t('tpList').classList.remove('hide');$t('tpView').classList.add('hide');$t('tpMsg').textContent='';
 var cur=tplOf(S.tpl).id;
 $t('tpItems').innerHTML=TPL.map(function(t){return '<button class="btn" data-t="'+t.id+'"><i style="width:22px;height:22px;border-radius:6px;border:1px solid var(--bd);background:linear-gradient(135deg,'+t.hb+' 60%,'+t.ac+' 60%)"></i>'+t.name+(t.id===cur?' ✓':'')+'</button>'}).join('');
}
window.tplClose=function(){
 if(ov.classList.contains('hide'))return false;
 if(pick)tpList();else{seq++;ov.classList.add('hide')}
 return true;
};
$t('tpBtn').onclick=function(){tpList();ov.classList.remove('hide');ov.scrollTop=0};
$t('tpClose').onclick=$t('tpNo').onclick=function(){window.tplClose()};
$t('tpItems').onclick=async function(e){
 var b=e.target.closest('button');if(!b)return;
 var id=b.getAttribute('data-t'),my=++seq;
 $t('tpMsg').textContent='در حال ساخت پیش‌نمایش…';
 try{
  var has=inv.items.some(function(x){return x.n||x.p});
  var cv=await render(id,has?inv:sample());
  if(my!==seq)return;
  pick=id;$t('tpImg').src=cv.toDataURL('image/png');$t('tpTitle').textContent=tplOf(id).name;
  $t('tpList').classList.add('hide');$t('tpView').classList.remove('hide');$t('tpMsg').textContent='';ov.scrollTop=0;
 }catch(err){$t('tpMsg').textContent='پیش‌نمایش ساخته نشد'}
};
$t('tpOk').onclick=function(){
 if(!pick)return;var old=S.tpl;S.tpl=pick;
 if(!store()){S.tpl=old;return}
 tpList();$t('tpMsg').textContent='✓ الگوی جدید فعال شد';
};

/* ===== پشتیبان‌گیری و بازیابی ===== */
var bkCard=document.createElement('div');bkCard.className='card';
bkCard.innerHTML='<div class="f"><b>پشتیبان‌گیری</b></div>'
+'<div class="note" style="text-align:start;margin-top:4px">همه‌ی فاکتورها و تنظیمات در یک فایل ذخیره می‌شود. آن را در تلگرام، Drive یا جای دیگری نگه دارید.</div>'
+'<button class="btn" id="bkSave">ذخیره / ارسال فایل پشتیبان</button>'
+'<button class="btn" id="bkLoad">بازیابی از فایل پشتیبان</button>'
+'<input type="file" id="bkFile" class="hide">'
+'<div class="note" id="bkMsg"></div>';
var bkBack=document.getElementById('back');bkBack.parentNode.insertBefore(bkCard,bkBack);
function bmsg(t){document.getElementById('bkMsg').textContent=t}
document.getElementById('bkSave').onclick=async function(){
 try{
  bmsg('در حال آماده‌سازی…');
  var blob=new Blob([JSON.stringify(S)],{type:'application/json'});
  await sendFile(blob,'faktor-backup-'+new Date().toISOString().slice(0,10)+'.json','application/json');
  bmsg('');
 }catch(e){bmsg((e&&(e.name==='AbortError'||/cancel/i.test(e.message||'')))?'':'خطا: '+((e&&e.message)||e))}
};
document.getElementById('bkLoad').onclick=function(){document.getElementById('bkFile').click()};
document.getElementById('bkFile').onchange=function(){
 var inp=this,f=inp.files[0];if(!f)return;
 var r=new FileReader();
 r.onload=function(){
  try{
   var o=JSON.parse(r.result);
   if(!o||!o.shop||!Array.isArray(o.hist))throw new Error('فایل پشتیبان معتبر نیست');
   if(!confirm('بازیابی '+fa(o.hist.length)+' فاکتور؟ داده‌های فعلی برنامه جایگزین می‌شود.'))return;
   if(!(o.next>0))o.next=o.hist.reduce(function(m,h){return Math.max(m,h.no||0)},0)+1;
   var old=S;S=o;migrate();if(!store()){S=old;return}draft=null;fresh();initSettings();head();fill();
   bmsg('✓ بازیابی شد ('+fa(S.hist.length)+' فاکتور)');
  }catch(e){bmsg('خطا: '+((e&&e.message)||e))}
  finally{inp.value=''}
 };
 r.onerror=function(){bmsg('خواندن فایل ممکن نشد');inp.value=''};
 r.readAsText(f);
};
})();
