import { z } from 'zod';
import { companyIdSchema } from './config.ts';
import type { APIRequestContext } from '@playwright/test';
export const master=z.object({id:companyIdSchema,number:z.string().min(1),displayName:z.string()});
export const item=master.extend({inventory:z.number().finite(),unitPrice:z.number().finite()});
export const company=z.object({id:companyIdSchema,name:z.string(),displayName:z.string()});
export const order=z.object({id:companyIdSchema,number:z.string().min(1),status:z.string(),totalAmountExcludingTax:z.number().finite(),totalTaxAmount:z.number().finite(),totalAmountIncludingTax:z.number().finite()});
export const entities={
 salesShipments:{select:'id,number',schema:master.pick({id:true,number:true})},
 purchaseReceipts:{select:'id,number',schema:master.pick({id:true,number:true})},
 customers:{select:'id,number,displayName',schema:master},
 vendors:{select:'id,number,displayName',schema:master},
 items:{select:'id,number,displayName,inventory,unitPrice',schema:item},
 salesOrders:{select:'id,number,status,totalAmountExcludingTax,totalTaxAmount,totalAmountIncludingTax',schema:order},
 purchaseOrders:{select:'id,number,status,totalAmountExcludingTax,totalTaxAmount,totalAmountIncludingTax',schema:order},
 salesInvoices:{select:'id,number,status,totalAmountExcludingTax,totalTaxAmount,totalAmountIncludingTax',schema:order}
} as const;
export type Entity=keyof typeof entities;
export type RecordOf<E extends Entity>=z.infer<(typeof entities)[E]['schema']>;
export class BcError extends Error{
 readonly code:string;readonly httpStatus?:number;
 constructor(code:string,httpStatus?:number){super(code+(httpStatus===undefined?'':' HTTP '+httpStatus));this.code=code;this.httpStatus=httpStatus;}
}
const odataString=(s:string)=>"'"+s.replace(/'/g,"''")+"'";
export class BcApi{
 constructor(private http:APIRequestContext,private base:string,private companyId:string,private auth?:string){
  if(!companyIdSchema.safeParse(companyId).success)throw new BcError('INVALID_COMPANY_ID');
  const url=new URL(base);
  if(url.protocol!=='http:'||url.hostname!=='127.0.0.1')throw new BcError('INVALID_API_HOST');
  if(!base.endsWith('/')||url.username||url.password||url.search||url.hash)throw new BcError('INVALID_API_BASE');
 }
 private async get<T>(path:string,shape:z.ZodType<T>,query?:Record<string,string>,anonymous=false):Promise<T>{
  // No generic path or method is ever exposed to callers; all requests are GET.
  const dest=new URL(path,this.base);for(const [k,v] of Object.entries(query||{}))dest.searchParams.set(k,v);
  let res;
  try{res=await this.http.get(dest.href,{headers:{Accept:'application/json',...(!anonymous&&this.auth?{Authorization:'Bearer '+this.auth}:{})},maxRedirects:0,timeout:20000,failOnStatusCode:false})}catch{throw new BcError('NETWORK_OR_TIMEOUT')}
  try{
   if(res.status()!==200)throw new BcError('BC_RESPONSE',res.status());
   let body;try{body=await res.json()}catch{throw new BcError('INVALID_JSON')}
   const validated=shape.safeParse(body);if(!validated.success)throw new BcError('SCHEMA_MISMATCH');
   return validated.data;
  } finally {await res.dispose()}
 }
 async company(){
  return this.get('companies('+this.companyId+')',company,{'$select':'id,name,displayName'});
 }
 async anonymousCompany(){
  return this.get('companies('+this.companyId+')',company,{'$select':'id'},true);
 }
 async list<E extends Entity>(entity:E,options:{top?:number;number?:string}={}):Promise<RecordOf<E>[]>{
  const meta=entities[entity];if(!meta)throw new BcError('UNAPPROVED_ENTITY');
  const top=options.top??5;if(!Number.isInteger(top)||top<1||top>10)throw new BcError('INVALID_TOP');
  const q:Record<string,string>={'$select':meta.select,'$top':String(top)};
  if(options.number!==undefined){if(!options.number.trim()||options.number.length>100)throw new BcError('INVALID_FILTER');q.$filter='number eq '+odataString(options.number)}
  const schema=z.object({value:z.array(meta.schema).max(top)});
  const data=await this.get('companies('+this.companyId+')/'+entity,schema,q);
  return data.value as RecordOf<E>[];
 }
 async byId<E extends Entity>(entity:E,id:string):Promise<RecordOf<E>>{
  const meta=entities[entity];if(!meta||!companyIdSchema.safeParse(id).success)throw new BcError('INVALID_ENTITY_ID');
  return await this.get<unknown>('companies('+this.companyId+')/'+entity+'('+id+')',meta.schema,{'$select':meta.select}) as RecordOf<E>;
 }
}
export function assertTaxIdentity(row:z.infer<typeof order>,tolerance=0.02){
 if(!Number.isFinite(tolerance)||tolerance<0||Math.abs(row.totalAmountExcludingTax+row.totalTaxAmount-row.totalAmountIncludingTax)>tolerance+1e-8)throw new BcError('TAX_TOTAL_INCONSISTENT');
}
export function requireFixture<T>(items:T[],label:string){
 if(!items.length)throw new BcError('FIXTURE_REQUIRED_'+label);return items[0];
}
