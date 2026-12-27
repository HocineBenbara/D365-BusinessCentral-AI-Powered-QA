import { test,expect } from '@playwright/test';
import { BcApi,BcError,assertTaxIdentity } from '../../src/bc-api.ts';
import { caseDefs,runScenario } from '../../src/scenarios.ts';
import { mockServer,companyId,companyName,fixture } from './mock.ts';
let mock:Awaited<ReturnType<typeof mockServer>>;
test.beforeAll(async()=>{mock=await mockServer(process.env.BC_CONTRACT_FAULT==='1')});
test.afterAll(async()=>{await mock.close()});
for(const c of caseDefs){
 test(`${c.id} ${c.req} | ${c.title}`,async({request})=>{
  const api=new BcApi(request,mock.base,companyId,'contract-token');
  await runScenario(c.id,api,{companyId,companyName},fixture);
 });
}
test('C011 | OData filter escapes apostrophe',async({request})=>{
 const api=new BcApi(request,mock.base,companyId,'contract-token');await api.list('customers',{number:fixture.customerNumber});
 expect(mock.requests.at(-1)?.filter).toBe("number eq 'C''TEST'");
 expect(mock.requests.at(-1)?.method).toBe('GET');
});
test('C012 | Rejects broad or unauthorized destinations',async({request})=>{
 const api=new BcApi(request,mock.base,companyId,'contract-token');
 await expect(api.list('customers',{top:10000})).rejects.toThrow('INVALID_TOP');
 expect(()=>new BcApi(request,'https://api.businesscentral.dynamics.com/v2.0/',companyId)).toThrow('INVALID_API_HOST');
 expect(()=>new BcApi(request,'https://example.com/api/',companyId,'contract-token')).toThrow('INVALID_API_HOST');
});
test('C013 | Financial inconsistency caught',()=>{
 expect(()=>assertTaxIdentity({id:companyId,number:'QA',status:'Draft',totalAmountExcludingTax:100,totalTaxAmount:15,totalAmountIncludingTax:100})).toThrow('TAX_TOTAL_INCONSISTENT');
});
test('C014 | HTTP status errors retain no body',async({request})=>{
 const api=new BcApi(request,mock.base,companyId,'invalid');
 try{await api.company();throw new Error('Should fail')}catch(e){expect(e).toBeInstanceOf(BcError);expect((e as BcError).httpStatus).toBe(401);expect((e as Error).message).toBe('BC_RESPONSE HTTP 401')}
});
