import * as db from './db.js';
import {toCents,cump,fmt} from './cump.js';
const $=s=>document.querySelector(s);
function row(title,detail){
  const li=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span');
  b.textContent=title;s.textContent=detail;li.append(b,s);return li;
}
function fill(list,rows,empty){list.replaceChildren(...(rows.length?rows:[row(empty,'')]))}
async function render(){
  const [products,batches]=await Promise.all([db.all('Products'),db.all('PurchaseBatches')]);
  $('#total').textContent=fmt(products.reduce((a,p)=>a+p.stockValue,0));
  fill($('#products'),products.map(p=>row(p.name,`الكمية ${p.qty}، CUMP ${fmt(cump(p))}، البيع ${fmt(p.price)}`)),'أضف أول منتج');
  $('#pid').replaceChildren(...products.map(p=>new Option(p.name,p.id)));
  fill($('#batches'),batches.reverse().map(b=>row(products.find(p=>p.id===b.productId).name,`${b.qty} × ${fmt(b.unitCost)}، ${new Date(b.date).toLocaleDateString('fr-DZ')}`)),'لا توجد مشتريات بعد');
}
function handle(form,action){
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const btn=form.querySelector('button');btn.disabled=true;$('#msg').textContent='';
    try{await action(new FormData(form));form.reset();await render();$('#msg').textContent='تم الحفظ'}
    catch(err){$('#msg').textContent=err.message}
    btn.disabled=false;
  });
}
handle($('#addProduct'),f=>{
  const name=f.get('name').trim();
  if(!name) throw new Error('أدخل اسم المنتج');
  return db.addProduct(name,toCents(f.get('price')));
});
handle($('#addPurchase'),f=>{
  if(!f.get('pid')) throw new Error('أضف منتجاً أولاً');
  return db.addPurchase(Number(f.get('pid')),Number(f.get('qty')),toCents(f.get('cost')));
});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('main section').forEach(s=>s.hidden=s.id!==b.dataset.page);
  document.querySelectorAll('nav button').forEach(x=>x.ariaCurrent=x===b?'page':null);
});
db.open().then(()=>{navigator.storage?.persist?.();return render()}).catch(e=>$('#msg').textContent=e.message);
