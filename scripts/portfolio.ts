import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {history} from '../src/history.ts';

const root=path.resolve('Test_Results');
const runs=await history(root);
const full=runs.find(r=>r.suite==='cronus-ui'&&r.pass===60&&!r.fail&&!r.skip&&r.exit===0);
const failure=runs.find(r=>r.suite==='cronus-ui'&&r.results.some(t=>t.id==='BC039'&&t.status==='failed'));
const fault=runs.find(r=>r.suite==='contract-fault'&&r.results.some(t=>t.id==='BC008'&&t.status==='failed'));
if(!full||!failure||!fault)throw Error('Missing evidence for portfolio');
const dir=await fs.mkdtemp(path.join(root,'portfolio-'));
const browser=await chromium.launch();
try{
 const size={width:1440,height:810};
 const ctx=await browser.newContext({viewport:size,offline:true,recordVideo:{dir,size}});
 const p=await ctx.newPage();
 const open=async(name='')=>{
  await p.goto(pathToFileURL(path.join(root,name,'index.html')).href);
  await p.addStyleTag({content:'body{zoom:.89;padding-bottom:130px}a{text-decoration:none}'});
 };
 const tell=async(step:string,title:string,description:string,ms=5400)=>{
  await p.evaluate(([step,title,description])=>{
   document.getElementById('commentary')?.remove();
   const bar=document.createElement('aside');
   bar.id='commentary';
   bar.style.cssText='position:fixed;inset:auto 0 0;display:flex;align-items:center;gap:28px;padding:22px 4%;background:#0b2536;color:white;z-index:50;border-top:4px solid #41d5b7;box-shadow:0 -6px 30px #0b253628;font:21px system-ui';
   const number=document.createElement('strong');number.textContent=step;
   number.style.cssText='color:#71e7cf;font:700 28px system-ui;border-right:1px solid #416477;padding:10px 25px 10px 0';
   const block=document.createElement('div');
   const label=document.createElement('b');label.style.cssText='display:block;font-size:25px;margin-bottom:5px';label.textContent=title;
   block.append(label,description);bar.append(number,block);document.body.append(bar);
  },[step,title,description]);
  await p.waitForTimeout(ms);
 };
 const focus=async(selector:string)=>{
  await p.locator(selector).first().evaluate(el=>el.scrollIntoView({behavior:'smooth',block:'start'}));
  await p.waitForTimeout(850);
 };
 await open();
 await tell('01','Business Central · Playwright et TypeScript','Revue des résultats locaux. Les tests UI et les contrats simulés sont suivis séparément.');
 await open(full.name);
 await expect(p.locator('tr:has(.passed)')).toHaveCount(60);
 await tell('02','60 contrôles UI réussis sur CRONUS Canada','Cette exécution en lecture seule couvre neuf listes. Chaque contrôle possède sa capture de preuve.');
 await focus('tr:has-text("BC064")');
 await tell('03','Factures · Du montant affiché au solde ouvert','Sur les factures positives de l’échantillon, le solde doit être compris entre zéro et le TTC.');
 await open(fault.name);
 await focus('tr:has-text("BC008")');
 await tell('04','BC008 · Défaut injecté dans le serveur local','Pour 100 hors taxe et 15 de taxe, le simulateur renvoie 75. Playwright détecte l’écart attendu.');
 await open(failure.name);
 await focus('section:has(.finding)');
 await tell('05','BC039 · Diagnostic de Qwen sur un échec historique','Qwen suggère un problème de sélecteur. Le journal Playwright révèle deux menus de recherche.',6500);
 await open();
 await p.locator('#scope').selectOption('advice');
 await expect(p.locator('#riskRows tr:visible').first()).toBeVisible();
 await focus('#risk');
 await tell('06','Prioriser les prochaines vérifications','Le score combine impact métier, incidents récents et fréquence des tests. Qwen examine les huit premiers cas.',6500);
 await p.locator('#scope').selectOption('all');
 await p.locator('#filter').pressSequentially('BC039',{delay:200});
 await tell('07','BC039 · Suivre la correction dans le temps','Le test cible désormais le libellé exact du menu. L’incident reste visible après la réussite du nouveau test.');
 await focus('#ai');
 await tell('08','Évaluer Qwen sur des cas connus','Le tableau compare les catégories du modèle aux références. Une correspondance ne prouve pas la cause.',6300);
 await p.locator('#ai details summary').click();
 await focus('#ai details');
 await tell('09','Performance locale · Ollama','Chaque appel est chronométré et sa réponse contrôlée avec Zod. Les suggestions restent soumises à revue.');
 await open();
 await tell('10','Bilan de la campagne','Les verdicts viennent de Playwright. Les rapports et les brouillons Jira restent locaux.',4700);
 await ctx.close();
 await fs.rename(await p.video()!.path(),path.join(dir,'portfolio.webm'));
 console.log(path.basename(dir));
}finally{await browser.close()}
