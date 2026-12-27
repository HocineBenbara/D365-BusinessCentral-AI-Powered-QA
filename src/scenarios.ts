import { BcApi,BcError,assertTaxIdentity,requireFixture, type Entity } from './bc-api.ts';
import type { Target } from './config.ts';
function check(ok:boolean,code:string){if(!ok)throw new BcError(code)}
export const caseDefs=[
 {id:'BC001',req:'REQ-SEC-01',area:'API',title:'Approved company identity is returned'},
 {id:'BC002',req:'REQ-SEC-02',area:'API',title:'Anonymous company request is denied'},
 {id:'BC003',req:'REQ-CUS-01',area:'API',title:'Customer list conforms to selected schema'},
 {id:'BC004',req:'REQ-CUS-02',area:'API',title:'Exact customer number filter and detail agree'},
 {id:'BC005',req:'REQ-VEN-01',area:'API',title:'Vendor list conforms to selected schema'},
 {id:'BC006',req:'REQ-ITM-01',area:'API',title:'Item inventory and unit price are numeric'},
 {id:'BC007',req:'REQ-ITM-02',area:'API',title:'Exact item number filter and detail agree'},
 {id:'BC008',req:'REQ-SAL-01',area:'API',title:'Sales order tax totals reconcile'},
 {id:'BC009',req:'REQ-PUR-01',area:'API',title:'Purchase order tax totals reconcile'},
 {id:'BC010',req:'REQ-FIN-01',area:'API',title:'Sales invoice tax totals reconcile'}
,{id:'BC016',req:'REQ-LOG-01',area:'API',title:'Sales shipment list and detail agree'},
 {id:'BC017',req:'REQ-LOG-02',area:'API',title:'Purchase receipt list and detail agree'}
] as const;
export type Fixtures={customerNumber:string;itemNumber:string};
export async function runScenario(id:typeof caseDefs[number]['id'],api:BcApi,target:Pick<Target,'companyId'|'companyName'>,fixtures:Fixtures){
 switch(id){
  case 'BC001':{const c=await api.company();check(c.id.toLowerCase()===target.companyId.toLowerCase()&&c.displayName===target.companyName,'COMPANY_MISMATCH');break;}
  case 'BC002':{
   try{await api.anonymousCompany();throw new BcError('ANONYMOUS_ACCESS_ACCEPTED')}
   catch(e){if(!(e instanceof BcError)||![401,403].includes(e.httpStatus??0))throw e}
   break;}
  case 'BC003':{requireFixture(await api.list('customers'),'CUSTOMERS');break}
  case 'BC004':{const rows=await api.list('customers',{number:fixtures.customerNumber});const r=requireFixture(rows,'CUSTOMER');check(rows.length===1&&r.number===fixtures.customerNumber,'CUSTOMER_FILTER_MISMATCH');const detail=await api.byId('customers',r.id);check(detail.id===r.id&&detail.number===r.number,'CUSTOMER_DETAIL_MISMATCH');break;}
  case 'BC005':{requireFixture(await api.list('vendors'),'VENDORS');break}
  case 'BC006':{requireFixture(await api.list('items'),'ITEMS');break}
  case 'BC007':{const rows=await api.list('items',{number:fixtures.itemNumber});const r=requireFixture(rows,'ITEM');check(rows.length===1&&r.number===fixtures.itemNumber,'ITEM_FILTER_MISMATCH');const detail=await api.byId('items',r.id);check(detail.id===r.id&&detail.number===r.number,'ITEM_DETAIL_MISMATCH');break;}
  case 'BC016':case 'BC017':{
   const entity=id==='BC016'?'salesShipments':'purchaseReceipts';
   const row=requireFixture(await api.list(entity),entity.toUpperCase());
   const detail=await api.byId(entity,row.id);
   check(detail.id===row.id&&detail.number===row.number,'DETAIL_MISMATCH');
   break;
  }
  case 'BC008':case 'BC009':case 'BC010':{
   const entity:Extract<Entity,'salesOrders'|'purchaseOrders'|'salesInvoices'>=id==='BC008'?'salesOrders':id==='BC009'?'purchaseOrders':'salesInvoices';
   const rows=await api.list(entity);requireFixture(rows,entity.toUpperCase());for(const row of rows)assertTaxIdentity(row);break;
  }
 }
}
