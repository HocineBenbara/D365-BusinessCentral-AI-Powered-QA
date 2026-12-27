import {chromium,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const [dir,issue]=process.argv.slice(2).map(s=>path.resolve(s));
for(const folder of [dir,issue]){
 if(!folder||path.dirname(folder)!==path.resolve('Test_Results'))throw Error('Expected two local run directories');
 const meta=JSON.parse(await fs.readFile(path.join(folder,'run.json'),'utf8'));
 if(meta.suite!=='cronus-ui'||meta.stage!=='complete')throw Error('Completed CRONUS run required');
}
const out=path.join(dir,'evidence');
const browser=await chromium.launch();
try{
 const size={width:1440,height:900};
 const context=await browser.newContext({offline:true,viewport:size,recordVideo:{dir:out,size}});
 const page=await context.newPage();
 const show=async(folder:string)=>page.goto(pathToFileURL(path.join(folder,'index.html')).href);
 const note=async(text:string)=>page.evaluate(text=>{
  document.querySelector('#caption')?.remove();
  const bar=document.createElement('div');
  bar.id='caption';
  bar.textContent=text;
  bar.style.cssText='position:fixed;bottom:0;left:0;right:0;background:#123e48;color:white;padding:17px 38px;font:22px system-ui;border-top:4px solid #4ed9be';
  document.body.append(bar);
 },text);
 const shot=async(id:string,text:string)=>{
  const png=await fs.readFile(path.join(out,id+'.png'));
  await page.setContent('<body style="margin:0;background:#123e48"><img style="width:100%;height:830px;object-fit:contain" src="data:image/png;base64,'+png.toString('base64')+'">');
  await note(id+'   ·   '+text);
  await page.waitForTimeout(3800);
 };
 await show(dir);
 const count=await page.locator('tr:has(.passed)').count();
 expect([31,60]).toContain(count);
 await expect(page.locator('tr:has(.failed),tr:has(.skipped),tr:has(.flaky)')).toHaveCount(0);
 await note('CRONUS Canada   ·   '+count+' contrôles UI en lecture seule   ·   Revue des captures Playwright');
 await page.waitForTimeout(3800);
 await shot('BC034','Ventes   ·   Vérifier les champs de la commande après recherche');
 await shot('BC035','Achats   ·   Retrouver le même fournisseur et les mêmes montants');
 await shot('BC042','Factures de vente   ·   Vérifier les formats de date et de montant');
 await shot('BC043','Factures d’achat   ·   Contrôler la date d’échéance et les montants affichés');
 await shot('BC038','Livraisons   ·   Retrouver le document par son numéro');
 if(count===60){
  await shot('BC066','Factures de vente   ·   Solde ouvert compris entre zéro et le TTC positif');
  await shot('BC055','Réceptions   ·   Recherche de la dernière ligne chargée');
 }
 await show(issue);
 const finding=page.locator('.finding').filter({hasText:'BC039'});
 await expect(finding).toContainText('locator');
 await finding.evaluate(el=>el.scrollIntoView({block:'center'}));
 await note('BC039   ·   Exécution précédente   ·   Hypothèse de Qwen à vérifier');
 await page.waitForTimeout(5500);
 await note('Diagnostic Playwright   ·   Deux menus « Rechercher » correspondaient au sélecteur.');
 await page.waitForTimeout(4300);
 await shot('BC039','Réceptions   ·   Recherche réussie avec le libellé exact du menu de la liste');
 await show(dir);
 await page.locator('tr:has(.passed)').last().evaluate(el=>el.scrollIntoView({block:'center'}));
 await note('Régression finale   ·   Les verdicts proviennent de Playwright.');
 await page.waitForTimeout(3800);
 await context.close();
 await fs.rename(await page.video()!.path(),path.join(out,'demo.webm'));
}finally{await browser.close()}
