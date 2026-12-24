import {addStock} from './cump.js';
const STORES=['Products','PurchaseBatches','Purchases','Sales','SaleItems','Expenses','CashTransactions','Customers','Suppliers','Invoices','StockMovements','PriceHistory','AuditLogs','Returns','Payments','Settings'];
let db;
export function open(){
  return new Promise((ok,no)=>{
    const r=indexedDB.open('zulu',1);
    r.onupgradeneeded=()=>STORES.forEach(s=>r.result.createObjectStore(s,{keyPath:'id',autoIncrement:true}));
    r.onsuccess=()=>{db=r.result;ok()};
    r.onerror=()=>no(r.error);
  });
}
// معاملة ذرية: تنجح كلها أو تُلغى كلها
function tx(stores,mode,work){
  return new Promise((ok,no)=>{
    const t=db.transaction(stores,mode);let out;
    t.oncomplete=()=>ok(out);
    t.onabort=()=>no(t.error||new Error('أُلغيت العملية'));
    work(t,v=>out=v);
  });
}
export const all=s=>tx([s],'readonly',(t,set)=>{const r=t.objectStore(s).getAll();r.onsuccess=()=>set(r.result)});
export function addProduct(name,price){
  return tx(['Products','PriceHistory','AuditLogs'],'readwrite',t=>{
    const date=new Date().toISOString();
    const r=t.objectStore('Products').add({name,price,qty:0,stockValue:0,date});
    r.onsuccess=()=>{
      t.objectStore('PriceHistory').add({productId:r.result,price,date});
      t.objectStore('AuditLogs').add({action:'addProduct',productId:r.result,date});
    };
  });
}
export function addPurchase(productId,qty,unitCost){
  return tx(['Products','Purchases','PurchaseBatches','StockMovements','AuditLogs'],'readwrite',t=>{
    const products=t.objectStore('Products'),r=products.get(productId);
    r.onsuccess=()=>{
      const date=new Date().toISOString();
      products.put(addStock(r.result,qty,unitCost));
      const q=t.objectStore('Purchases').add({productId,total:qty*unitCost,date});
      q.onsuccess=()=>{
        t.objectStore('PurchaseBatches').add({purchaseId:q.result,productId,qty,unitCost,date});
        t.objectStore('StockMovements').add({productId,qty,type:'purchase',date});
        t.objectStore('AuditLogs').add({action:'purchase',purchaseId:q.result,date});
      };
    };
  });
}
