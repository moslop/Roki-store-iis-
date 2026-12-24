// المبالغ أعداد صحيحة بالسنتيم
export function toCents(v){
  const s=String(v).trim().replace(',','.');
  if(!/^\d+(\.\d{1,2})?$/.test(s)) throw new Error('أدخل مبلغاً صحيحاً (رقمان بعد الفاصلة كحد أقصى)');
  return Math.round(Number(s)*100);
}
export function addStock(p,qty,unitCost){
  if(!Number.isInteger(qty)||qty<=0) throw new Error('الكمية يجب أن تكون عدداً صحيحاً موجباً');
  if(!Number.isInteger(unitCost)||unitCost<0) throw new Error('سعر غير صالح');
  return {...p,qty:p.qty+qty,stockValue:p.stockValue+qty*unitCost};
}
export const cump=p=>p.qty?Math.round(p.stockValue/p.qty):0;
export const fmt=c=>(c/100).toLocaleString('fr-DZ',{minimumFractionDigits:2})+' دج';
