import test from 'node:test';
import assert from 'node:assert/strict';
import {addStock,cump,toCents} from '../js/cump.js';
test('CUMP بعد دفعتين',()=>{
  let p={qty:0,stockValue:0};
  p=addStock(p,10,10000); p=addStock(p,30,14000);
  assert.equal(p.qty,40); assert.equal(cump(p),13000);
});
test('المدخلات',()=>{
  assert.equal(toCents('12,5'),1250);
  assert.throws(()=>toCents('-1'));
  assert.throws(()=>addStock({qty:0,stockValue:0},1.5,100));
});
