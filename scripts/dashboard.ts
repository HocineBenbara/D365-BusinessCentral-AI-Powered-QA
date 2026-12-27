import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {z} from 'zod';
import {history,rank,type Run} from '../src/history.ts';
import {readJson,requirements} from '../src/ai.ts';

const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const reviewSchema=z.object({
 source:z.string(),created:z.string(),model:z.string(),
 metrics:z.array(z.object({task:z.string(),ms:z.number().nonnegative(),valid:z.boolean(),error:z.string().optional()})),
 recommendations:z.array(z.object({id:z.string(),priority:z.enum(['P1','P2','P3']),why:z.string()})),
 checks:z.array(z.object({run:z.string(),id:z.string(),code:z.string(),actual:z.string(),expected:z.string(),check:z.string(),hint:z.string()}))
});
const duration=(ms:number)=>(ms/1000).toLocaleString('fr-CA',{maximumFractionDigits:1})+' s';
function runLink(r:Run,text:string){
 return r.available?'<a href="'+r.name+'/index.html">'+esc(text)+'</a>':esc(text);
}
function summary(r:Run|undefined,title:string){
 if(!r)return '<article><small>'+title+'</small><p>Aucune exécution</p></article>';
 return '<article><small>'+title+'</small><h2>'+r.pass+' / '+(r.pass+r.fail)+'</h2><p>réussis · '+r.skip+' ignorés · '+duration(r.duration)+'</p>'+runLink(r,'Rapport '+r.name.slice(-6)+' ↗')+'</article>';
}
export async function dashboard(root:string){
 const runs=await history(root);
 const ui=runs.filter(r=>r.suite==='cronus-ui');
 const risk=rank(ui,await requirements());
 const review=await readJson(path.join(root,'review.json')).then(x=>reviewSchema.safeParse(x).data,()=>undefined);
 const valid=review?.metrics.filter(m=>m.valid)??[];
 const times=valid.map(m=>m.ms).sort((a,b)=>a-b);
 const median=times.length?(times[Math.floor(times.length/2)]+times[Math.floor((times.length-1)/2)])/2:0;
 const matches=review?.checks.filter(c=>c.expected===c.actual).length??0;
 const current=review&&review.source===ui[0]?.name;
 const labels=['cronus-ui','contract','contract-fault','live-ui'];
 const html=`<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Suivi QA · Business Central</title><style>
 *{box-sizing:border-box}body{margin:0;background:#f2f5f8;color:#132f40;font:15px/1.5 system-ui,sans-serif}
 main,header>div{max-width:1280px;margin:auto;padding:24px}header{background:#102e40;color:white;border-bottom:4px solid #37c7ac}
 header small{color:#88e2d2}small{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
 h1{font-size:clamp(26px,4vw,40px);margin:8px 0}h2{font-size:21px;margin:0 0 10px}a{color:#006960;font-weight:650;text-underline-offset:3px}
 nav{display:flex;gap:20px;flex-wrap:wrap}nav a{color:#d6f4ef}
 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(218px,1fr));gap:15px}
 section,article{background:white;border:1px solid #dce4ea;border-radius:14px;padding:21px;margin-bottom:20px;min-width:0}
 article h2{font-size:34px;margin:6px 0}p{color:#486170;margin:5px 0 12px}
 .scroll{overflow:auto;max-height:530px}table{width:100%;border-collapse:collapse;text-align:left;font-size:14px}
 td,th{padding:12px 10px;border-bottom:1px solid #e5edf0;vertical-align:top}th{position:sticky;top:0;background:#edf3f6;z-index:1}
 .badge{display:inline-block;border-radius:7px;background:#d8f4eb;color:#075f51;padding:3px 8px;font-weight:700;white-space:nowrap}
 .bad{background:#ffebe4;color:#952e20}input,select{padding:9px 12px;font:inherit;border:1px solid #a9bec9;border-radius:7px;margin:4px 5px 12px 0;max-width:100%}
 .plot{display:flex;gap:10px;overflow-x:auto;min-height:185px;align-items:end;padding:10px 0}
 .point{flex:1;min-width:70px;text-align:center;font-size:12px}
 .bar{display:flex;flex-direction:column-reverse;background:#eef3f6;border-radius:6px;overflow:hidden;height:110px;margin:5px 10%;justify-content:flex-start}
 .bar i{background:#128673}.bar b{background:#d54530}.bar em{background:#9cacb9}
 details{margin:10px 0}summary{cursor:pointer;color:#006960;font-weight:650}code{overflow-wrap:anywhere}meter{display:block;width:76px}
 @media(max-width:600px){main,header>div{padding:12px}section,article{padding:14px}.grid{gap:0}td,th{padding:9px}}
 </style></head><body><header><div><small>Business Central · Qualité logicielle</small><h1>Suivi des tests Playwright</h1>
 <nav><a href="#trend">Évolution UI</a><a href="#risk">Risques</a><a href="#ai">Évaluation IA</a><a href="#history">Historique (${runs.length})</a></nav></div></header>
 <main><div class="grid">${summary(ui[0],'Dernier test UI · CRONUS')}${summary(runs.find(r=>r.suite==='contract'),'Contrats locaux')}${summary(runs.find(r=>r.suite==='contract-fault'),'Défaut simulé · BC008')}
 <article><small>Réponses IA validées</small><h2>${review?valid.length+' / '+review.metrics.length:'—'}</h2><p>${times.length?'Médiane · '+duration(median):'Pas de mesure'}</p><a href="#ai">Voir les mesures ↓</a></article></div>
 <section id="trend"><h2>Évolution des exécutions UI</h2><p>CRONUS · 12 dernières exécutions, de la plus ancienne à la plus récente. Les campagnes partielles ont des tailles différentes.</p>
 <span class="badge">Réussis</span> <span class="badge bad">Échecs ou instables</span> · Gris foncé pour les cas ignorés
 <div class="plot">${ui.slice(0,12).reverse().map(r=>{
 const n=r.pass+r.fail+r.skip;
 return '<div class="point"><strong>'+(n?r.pass+' / '+(r.pass+r.fail):'Sans test')+'</strong><div class="bar" title="'+r.pass+' réussis, '+r.fail+' échecs ou instables, '+r.skip+' ignorés"><i style="height:'+100*r.pass/(n||1)+'%"></i><b style="height:'+100*r.fail/(n||1)+'%"></b><em style="height:'+100*r.skip/(n||1)+'%"></em></div>'+runLink(r,r.name.slice(-6))+'</div>';
 }).join('')||'Aucun historique UI'}</div></section>
 <section id="risk"><h2>Ordre de revue recommandé · ${risk.length} exigences UI</h2>
 <p>Le score local détermine le classement. Qwen conseille une priorité sur les huit premiers cas. Les motifs sont formulés à partir de catégories prédéfinies. Les verdicts restent ceux de Playwright.</p>
 <details><summary>Comment lire le score sur 100</summary>Impact élevé, moyen ou faible = 40, 25 ou 10 points. Dernière tentative en échec ou instable +20. Parmi les cinq dernières tentatives, +10 par incident, maximum 20. Moins de deux tentatives +10. Absence de la dernière exécution +10. Cas ignorés exclus des tentatives. À égalité, les incidents historiques départagent les scores, puis l’identifiant.</details>
 <input type="search" id="filter" placeholder="BC039, invoice, item…" aria-label="Filtrer les risques">
 <select id="scope" aria-label="Échantillon"><option value="all">Toutes les exigences</option><option value="rare">Moins de deux tentatives</option><option value="issues">Avec incident historique</option><option value="advice">Avec avis IA</option></select>
 <output id="visible"></output>
 <div class="scroll"><table><thead><tr><th>Score</th><th>Cas et exigence</th><th>Tentatives</th><th>Incidents</th><th>Dernier verdict</th><th>Priorité Qwen · à valider</th></tr></thead><tbody id="riskRows">
 ${risk.map(r=>{
 const ai=current?review?.recommendations.find(a=>a.id===r.id):undefined;
 return '<tr data-rare="'+(r.attempts<2)+'" data-issues="'+!!r.failures+'" data-advice="'+!!ai+'"><td><strong>'+r.score+'</strong><meter value="'+r.score+'" max="100"></meter></td><td><b>'+esc(r.id)+'</b> · '+esc(r.req)+'<br>'+esc(r.title)+'</td><td>'+r.attempts+'</td><td>'+r.failures+'</td><td>'+esc(r.last)+'</td><td>'+(ai?'<b>'+esc(ai.priority)+'</b> '+esc(ai.why):'—')+'</td></tr>';
 }).join('')}</tbody></table></div></section>
 <section id="ai"><h2>Évaluation de l’IA locale</h2>${review?`
 <p>${esc(review.model)} · ${esc(review.created)} · ${current?'Historique à jour':'Analyse antérieure, relancer la revue pour les priorités'} · <a href="review.json">Mesures JSON</a></p>
 <p><strong>${matches} / ${review.checks.length}</strong> catégories conformes aux références historiques. Ce petit échantillon inclut le défaut simulé. La validité JSON et la précision du diagnostic sont évaluées séparément.</p>
 <div class="scroll"><table><thead><tr><th>Cas</th><th>Référence</th><th>Qwen</th><th>Investigation proposée · validation humaine requise</th></tr></thead><tbody>
 ${review.checks.map(c=>{const run=runs.find(r=>r.name===c.run);return '<tr><td>'+(run?runLink(run,c.id):esc(c.id))+'</td><td>'+esc(c.expected)+'</td><td>'+esc(c.actual)+'</td><td>'+esc(c.check)+(c.hint?'<br><code>'+esc(c.hint)+'</code>':'')+'</td></tr>'}).join('')}</tbody></table></div>
 <details><summary>Temps de réponse par appel</summary>${review.metrics.map(m=>'<p>'+esc(m.task)+' · '+duration(m.ms)+' · '+(m.valid?'JSON validé':esc(m.error))+'</p>').join('')}</details>`:'Aucune revue. Utiliser la commande locale de revue IA.'}</section>
 <section id="history"><h2>Historique des exécutions</h2><select id="suite" aria-label="Filtrer les suites"><option value="">Toutes les suites</option>${labels.map(l=>'<option>'+l+'</option>').join('')}</select>
 <div class="scroll"><table><thead><tr><th>Date UTC</th><th>Suite</th><th>Réussis</th><th>Échecs / instables</th><th>Ignorés</th><th>Durée</th><th>Rapport</th></tr></thead><tbody id="runs">
 ${runs.map(r=>'<tr data-suite="'+esc(r.suite)+'"><td>'+esc(r.start.slice(0,19).replace('T',' '))+'</td><td>'+esc(r.suite)+'</td><td>'+r.pass+'</td><td><span class="badge '+(r.fail||r.exit?'bad':'')+'">'+(r.exit&&!r.fail?'Erreur de suite':r.fail)+'</span></td><td>'+r.skip+'</td><td>'+duration(r.duration)+'</td><td>'+runLink(r,r.name.slice(-6))+' · '+esc(r.stage)+'</td></tr>').join('')}</tbody></table></div></section></main>
 <script>
 const el=id=>document.getElementById(id);
 function filterRisks(){
 let count=0;
 for(const row of el('riskRows').rows){
 const key=el('scope').value;
 row.hidden=(key!=='all'&&row.dataset[key]!=='true')||!row.textContent.toLowerCase().includes(el('filter').value.trim().toLowerCase());
 if(!row.hidden)count++;
 }
 el('visible').textContent=count+' cas';
 }
 el('filter').oninput=filterRisks;el('scope').onchange=filterRisks;filterRisks();
 el('suite').onchange=()=>{for(const row of el('runs').rows)row.hidden=!!el('suite').value&&row.dataset.suite!==el('suite').value};
 </script></body></html>`;
 await fs.writeFile(path.join(root,'index.html'),html);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await dashboard(path.resolve('Test_Results'));
