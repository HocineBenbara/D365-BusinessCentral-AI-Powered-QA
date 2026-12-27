import {test,expect} from '@playwright/test';
import {balanceWithinGross,cents,validDay} from '../../src/cronus-documents.ts';

test('C024 | French Canadian document amounts retain exact cents',()=>{
 expect(cents('12\u00a0345,67')).toBe(1234567n);
 expect(cents('-1\u202f234,56')).toBe(-123456n);
 expect(cents('0,00')).toBe(0n);
 for(const invalid of ['','1.00','1,0','12 34,56','1,234','1e2','N/A'])
  expect(()=>cents(invalid)).toThrow('INVALID_AMOUNT_FORMAT');
});

test('C025 | ISO document dates respect calendar boundaries',()=>{
 expect(validDay('2024-02-29')).toBe(true);
 expect(validDay('2026-12-31')).toBe(true);
 for(const invalid of ['2026-02-29','2026-04-31','2026-00-01','2026-13-01','2026-1-01',''])
  expect(validDay(invalid)).toBe(false);
});

test('C026 | Positive invoice balance includes both limits and excludes one cent beyond',()=>{
 const gross=cents('1 000,00');
 expect(balanceWithinGross(0n,gross)).toBe(true);
 expect(balanceWithinGross(gross,gross)).toBe(true);
 expect(balanceWithinGross(1n,gross)).toBe(true);
 expect(balanceWithinGross(-1n,gross)).toBe(false);
 expect(balanceWithinGross(gross+1n,gross)).toBe(false);
 expect(balanceWithinGross(0n,0n)).toBe(false);
});
