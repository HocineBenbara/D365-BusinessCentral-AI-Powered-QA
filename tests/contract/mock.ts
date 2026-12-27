import http from 'node:http';
export const tenant='11111111-1111-1111-1111-111111111111';
export const companyId='22222222-2222-2222-2222-222222222222';
export const customerId='33333333-3333-3333-3333-333333333333';
export const itemId='44444444-4444-4444-4444-444444444444';
const id='55555555-5555-5555-5555-555555555555';
export const fixture={customerNumber:"C'TEST",itemNumber:'ITEM-QA-01'};
export const companyName='Fictional contract company';
const company={id:companyId,name:'CONTRACT',displayName:companyName};
const totals={id,number:'DOC-QA-01',status:'Open',totalAmountExcludingTax:100,totalTaxAmount:15,totalAmountIncludingTax:115};
const data:Record<string,Record<string,unknown>[]>={
 salesShipments:[{id,number:'SHIP-01'}],purchaseReceipts:[{id,number:'REC-01'}],
 customers:[{id:customerId,number:fixture.customerNumber,displayName:'Synthetic customer'}],
 vendors:[{id,number:'V-QA',displayName:'Synthetic vendor'}],
 items:[{id:itemId,number:fixture.itemNumber,displayName:'Synthetic item',inventory:20,unitPrice:10}],
 salesOrders:[totals],purchaseOrders:[totals],salesInvoices:[totals]
};
export async function mockServer(fault=false){
 const requests:{method:string;path:string;filter:string|null}[]=[];
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url||'/', 'http://localhost');requests.push({method:req.method||'',path:url.pathname,filter:url.searchParams.get('$filter')});
  const reply=(status:number,obj:unknown)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
  if(req.method!=='GET')return reply(405,{error:'Contract only supports GET'});
  if(req.headers.authorization!=='Bearer contract-token')return reply(401,{error:'Unauthorized'});
  const prefix='/api/v2.0/companies('+companyId+')';
  if(url.pathname===prefix)return reply(200,company);
  if(!url.pathname.startsWith(prefix+'/'))return reply(404,{error:'Not found'});
  const segment=url.pathname.slice(prefix.length+1),match=segment.match(/^([A-Za-z]+)(?:\(([0-9a-f-]+)\))?$/i);
  if(!match||!data[match[1]])return reply(404,{error:'Unknown entity'});
  let rows=data[match[1]].map(x=>({...x}));
  if(fault&&match[1]==='salesOrders')rows=rows.map(x=>({...x,totalAmountIncludingTax:75}));
  if(match[2]){const row=rows.find(x=>x.id===match[2]);return row?reply(200,row):reply(404,{error:'Missing'})}
  const filter=url.searchParams.get('$filter');
  if(filter){const m=filter.match(/^number eq '(.*)'$/);if(!m)return reply(400,{error:'Bad filter'});rows=rows.filter(x=>x.number===m[1].replace(/''/g,"'"))}
  return reply(200,{value:rows.slice(0,Number(url.searchParams.get('$top')||5))});
 });
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 const addr=server.address();if(!addr||typeof addr==='string')throw new Error('mock startup failed');
 return {base:'http://127.0.0.1:'+addr.port+'/api/v2.0/',requests,close:()=>new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()))};
}
