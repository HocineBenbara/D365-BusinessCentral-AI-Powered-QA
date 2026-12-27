import { z } from 'zod';
import path from 'node:path';
const guid=z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
export const companyIdSchema=guid;
const targetSchema=z.object({
  BC_TENANT_ID:guid,BC_ENVIRONMENT:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/),
  BC_COMPANY_ID:guid,BC_COMPANY_NAME:z.string().trim().min(1).max(200),
  BC_APPROVED_TARGET:z.string().min(1),BC_ALLOW_LIVE_READ:z.literal('1'),BC_SANDBOX_CONFIRMED:z.literal('1')
});
export type Target={tenant:string;environment:string;companyId:string;companyName:string;uiBase:string};
export function liveTarget(e:NodeJS.ProcessEnv=process.env):Target{
 const parsed=targetSchema.safeParse(e);if(!parsed.success)throw new Error('LIVE BLOCKED: explicit read authorization, verified sandbox, tenant, environment, company and exact target binding are required.');
 const v=parsed.data;
 if(/prod|production/i.test(v.BC_ENVIRONMENT)||!/(sandbox|qa|test)/i.test(v.BC_ENVIRONMENT))throw new Error('LIVE BLOCKED: environment name must clearly identify a QA/sandbox and not contain prod.');
 if(v.BC_APPROVED_TARGET!==[v.BC_TENANT_ID,v.BC_ENVIRONMENT,v.BC_COMPANY_ID].join('/'))throw new Error('LIVE BLOCKED: exact approved target differs from configuration.');
 return {tenant:v.BC_TENANT_ID,environment:v.BC_ENVIRONMENT,companyId:v.BC_COMPANY_ID,companyName:v.BC_COMPANY_NAME,
 uiBase:'https://businesscentral.dynamics.com/'+v.BC_TENANT_ID+'/'+encodeURIComponent(v.BC_ENVIRONMENT)+'/'};
}
export function uiGate(e:NodeJS.ProcessEnv=process.env){
 const target=liveTarget(e);if(e.BC_UI_ENABLED!=='1')throw new Error('UI BLOCKED: separate UI authorization required.');
 const file=path.resolve(e.BC_UI_STORAGE_STATE || 'private/bc.storage.json');
 const root=path.resolve('private')+path.sep;if(!file.startsWith(root)||!file.endsWith('.json'))throw new Error('Storage state must be a JSON file inside ignored private/.');
 return {target,file,profile:e.BC_UI_PROFILE||'profiles/english.json',evidence:e.BC_ALLOW_UI_EVIDENCE==='1'};
}
export function pageUrl(target:Target,id?:number){
 if(id!==undefined && (!Number.isSafeInteger(id)||id<1))throw new Error('Invalid page ID');
 const url=new URL(target.uiBase);
 url.searchParams.set('company',target.companyName);url.searchParams.set('mode','View');
 if(id!==undefined)url.searchParams.set('page',String(id));
 return url.href.replaceAll('+','%20');
}
export function isApprovedPage(urlText:string,target:Target,id?:number){
 try{const u=new URL(urlText),base=new URL(target.uiBase);
 return u.origin===base.origin&&u.pathname.replace(/\/$/,'')===base.pathname.replace(/\/$/,'')&&u.searchParams.get('company')===target.companyName&&(id===undefined||u.searchParams.get('page')===String(id))
 }catch{return false}
}
