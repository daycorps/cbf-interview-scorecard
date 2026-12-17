// Builds the printable PDFs in ../pdf from the live app's own content.
// Run: node pdf-src/build.js   (needs Playwright + Chromium)
const fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const grab=name=>{const m=src.match(new RegExp('const '+name+'=([\\s\\S]*?\\]);\\n'));return Function('return '+m[1])()};
const KO=grab('KO'),CATS=grab('CATS');
const SITE='daycorps.github.io/cbf-interview-scorecard';

const css=`*{box-sizing:border-box}body{margin:0;font:11.5pt/1.45 Inter,Helvetica,Arial,sans-serif;color:#1d2433}
@page{size:Letter;margin:0.55in 0.6in}
.brand{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1b2a5e;padding-bottom:8px;margin-bottom:14px}
.brand b{font-size:10pt;color:#1b2a5e;letter-spacing:.5px}.brand span{font-size:9pt;color:#6b7385}
h1{font-size:22pt;margin:0 0 4px}h2{font-size:14pt;margin:18px 0 6px;color:#1b2a5e}
.muted{color:#6b7385}.small{font-size:9.5pt}
.line{border-bottom:1px solid #9aa1ad;height:26px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}
.field{display:flex;align-items:flex-end;gap:8px;height:30px}.field span{white-space:nowrap;font-size:10pt;color:#6b7385}.field i{flex:1;border-bottom:1px solid #9aa1ad;height:20px}
table{width:100%;border-collapse:collapse}td,th{padding:6px 8px;border:1px solid #d5d9e0;vertical-align:top;text-align:left}
th{background:#f1f3f7;font-size:9.5pt}
.box{display:inline-block;width:15px;height:15px;border:1.5px solid #1d2433;border-radius:3px;vertical-align:middle;margin:0 4px 0 10px}
.trait{break-before:page}
.scale{display:flex;gap:8px;margin:8px 0}.scale div{flex:1;border:1.5px solid #1d2433;border-radius:8px;text-align:center;padding:6px 0;font-weight:700;font-size:14pt}.scale small{display:block;font-weight:400;font-size:8.5pt;color:#6b7385}
.guide{background:#eaf7f6;border-left:4px solid #0f8a83;padding:8px 12px;border-radius:6px;font-size:10pt;margin:8px 0}
.guide div{margin:3px 0}
.flags{background:#fdeeee;border-left:4px solid #c0453f;padding:6px 12px;border-radius:6px;font-size:10pt;margin:6px 0}
.notes .line{height:24px}
ol{margin:4px 0;padding-left:20px}ol li{margin:3px 0}
.tip{background:#f5f9fe;border-radius:8px;padding:8px 12px;font-size:10pt;margin:8px 0}
.warn{background:#fff8e8;border-radius:8px;padding:8px 12px;font-size:9.5pt;color:#5c4a1e;margin-top:12px}
.big td{font-size:12pt;padding:10px}`;
const brand=t=>`<div class="brand"><b>CLEANING BUSINESS FUNDAMENTALS</b><span>${t}</span></div>`;
const html=(title,body)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>${body}</body></html>`;

// ---------- Interview scorecard ----------
const sc=html('Cleaning Tech Interview Scorecard',`
${brand('Interview Scorecard')}
<h1>Cleaning Tech Interview Scorecard</h1>
<p class="muted">One page per trait. Take notes during the interview. Score all 3 traits at the end, after reading your notes.</p>
<div class="grid2">${['Candidate name','Date','Interviewer','Position','Phone or email','Pay discussed'].map(f=>`<div class="field"><span>${f}</span><i></i></div>`).join('')}</div>
<h2>Must-haves</h2><p class="small muted" style="margin:0 0 6px">Any "No" means stop here. The candidate doesn't move forward.</p>
<table>${KO.map(k=>`<tr><td>${k}</td><td style="width:150px;white-space:nowrap">Yes<span class="box"></span> No<span class="box"></span></td></tr>`).join('')}</table>
<h2>How to score</h2>
<div class="tip"><b>CBF's 3 traits: Reliability, Attitude, Quality.</b><br><b>Simple rule: a true story beats a promise.</b> Anyone can say "I'm a hard worker." Score higher when they tell you what they actually did.<br>
Example, "Are you reliable?"<br><b>1 (weak):</b> "I'm always on time."<br><b>3 (okay):</b> "I worked at a warehouse about a year and was rarely late."<br><b>5 (strong):</b> "I was at ABC Cleaning 5 years and missed 2 days. My boss Tom will tell you."</div>
<table class="small"><tr><th>Score</th><th>Means</th></tr>${[[1,'Poor','Red flag or a clear mismatch.'],[2,'Weak','Vague or worrying answers.'],[3,'OK','Meets the bar. Nothing stands out.'],[4,'Good','Solid, believable answers with small gaps.'],[5,'Great','Specific examples. Exactly who you want.']].map(r=>`<tr><td style="width:90px"><b>${r[0]}</b> ${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
${CATS.map(c=>`<div class="trait">${brand('Interview Scorecard')}
<h1>${c.name} <span class="muted" style="font-size:12pt;font-weight:400">· ${c.w*5} of 100 points</span></h1>
<p style="margin:0 0 4px"><b>Listen for:</b> ${c.listen}</p>${c.note?`<p class="small muted" style="margin:0">${c.note}</p>`:''}
<h2>Ask</h2><ol>${c.qs.map(q=>`<li>${q}</li>`).join('')}</ol>
<h2>Notes</h2><div class="notes">${'<div class="line"></div>'.repeat(10)}</div>
<div class="guide"><b>HOW TO SCORE</b>${[0,1,2].map(i=>`<div><b>${[1,3,5][i]}:</b> ${c.ex[i]}</div>`).join('')}<div class="muted">In between? Use 2 or 4. Has most of the 5 example but is missing one part? Give a 4.</div>${c.cap?`<div><b>Limit:</b> ${c.cap}</div>`:''}</div>
<div class="flags"><b>Red flags. If you heard one, score 1:</b> ${c.flags.join(' · ')}</div>
<div class="scale">${[1,2,3,4,5].map(n=>`<div>${n}<small>${['','Poor','Weak','OK','Good','Great'][n]}</small></div>`).join('')}</div>
<p class="small muted" style="margin:0">Circle one. ${c.name} points = score × ${c.w}</p></div>`).join('')}
<div class="trait">${brand('Interview Scorecard')}
<h1>Result</h1>
<table class="big"><tr><th>Trait</th><th>Score (1 to 5)</th><th>× </th><th>Points</th></tr>
${CATS.map(c=>`<tr><td>${c.name}</td><td></td><td>× ${c.w}</td><td></td></tr>`).join('')}
<tr><td colspan="3" style="text-align:right"><b>Total (out of 100)</b></td><td></td></tr></table>
<h2>Decision guide</h2>
<table><tr><td><b>85 to 100</b></td><td>Strong hire</td></tr><tr><td><b>70 to 84</b></td><td>Hire</td></tr><tr><td><b>55 to 69</b></td><td>Maybe</td></tr><tr><td><b>Under 55</b></td><td>Pass</td></tr></table>
<p class="small">Automatic Pass: any "No" on the must-haves, or any trait scored 1.</p>
<h2>Biggest strength</h2>${'<div class="line"></div>'.repeat(2)}
<h2>Biggest concern</h2>${'<div class="line"></div>'.repeat(2)}
<h2>Next step</h2><p>Working interview<span class="box"></span> &nbsp; Check references<span class="box"></span> &nbsp; Make an offer<span class="box"></span> &nbsp; Decline<span class="box"></span></p>
<div class="warn"><b>You make the hiring decision, not this scorecard.</b> The score is a guide for your judgment. Federal, state and local anti-discrimination laws always apply. Some states and cities (for example Illinois, Colorado, California and New York City) also have rules on using AI or automated tools in hiring. This is not legal advice.</div>
<p class="small muted" style="margin-top:14px">Online version (saves candidates, optional voice notes): ${SITE}</p></div>`);

// ---------- Hiring KPIs guide ----------
const K=[
['Qualified rate','Qualified ÷ Applied','70%+','Low? Your ad may be pulling the wrong people. Put the must-haves (license, schedule, area) right in the ad.'],
['Show-up rate','Showed up ÷ (Showed up + No-shows)','70%+','No-show rate is the rest (100% minus this). Low? Call or text within an hour of the application, book within 2 days, remind the day before and the morning of.'],
['Offer rate','Offers ÷ Showed up','60%+','Very low: screening lets the wrong people through. Very high: you may be settling.'],
['Offers accepted','Hired ÷ Offers','70%+','Low? Check pay, schedule and how fast you make the offer.'],
['Hires per 100 applicants','Hired ÷ Applied × 100','10+','Your whole funnel in one number. Need 2 hires at 10 per 100? Plan on about 20 applicants.'],
['Cost per applicant','Ad spend ÷ Applied','Track it','Watch the trend month to month.'],
['Cost per hire','Ad spend ÷ Hired','Set your own','Compare with what one good cleaner brings in each month.']];
const C=[['Applied','New people who applied this month.'],['Knocked out','Of those, how many failed a must-have (no ride, no phone, background check, too far away).'],['Qualified','Of those, how many passed screening and are worth an interview.'],['Interviews scheduled','Interviews booked this month, no matter when the person applied.'],['Showed up','Interviews this month where the person actually came.'],['No-shows','Interviews this month where the person didn\'t come and didn\'t cancel.'],['Job offers made','Offers made this month.'],['Hired','Offers accepted this month.'],['Spent on job ads','Indeed and any other job ads for the month.']];
const months=6;
const kp=html('Hiring KPIs (Key Performance Indicators)',`<style>body{font-size:10pt;line-height:1.32}h1{font-size:19pt}h2{margin:12px 0 5px}td,th{padding:4px 7px}.trk td{height:18px}</style>
${brand('Hiring KPIs')}
<h1>Hiring KPIs</h1>
<p style="margin:0 0 6px"><b>KPI = Key Performance Indicator:</b> the few numbers that tell you how your hiring is going. <span class="muted">Count these once a month. Five minutes tells you your show-up rate, how many applicants it takes to make one hire, and what each hire costs.</span></p>
<h2>1. Count these 9 numbers each month</h2>
<table class="small"><tr><th style="width:170px">Number</th><th>Who to count</th></tr>${C.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table>
<p class="small muted">Applied, Knocked out and Qualified count people who applied that month. Interviews, offers and hires count what happened that month, whenever the person applied. Interviews booked for later only go in Scheduled.</p>
<h2>2. Work out your KPIs <span class="small muted" style="font-weight:400">· Starting goals are a place to begin. After 3 months, set your own.</span></h2>
<table class="small"><tr><th style="width:150px">KPI</th><th style="width:170px">Math</th><th style="width:85px">Starting goal</th><th>If it's off</th></tr>${K.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table>
<div class="trait">${brand('Hiring KPIs')}
<h1>Monthly tracker</h1><p class="muted">Fill in one column per month. Compare across the row to see what's getting better.</p>
<table class="trk"><tr><th style="width:190px"></th>${Array.from({length:months},()=>`<th>Month:<br>&nbsp;</th>`).join('')}</tr>
<tr><th colspan="${months+1}">COUNTS</th></tr>
${C.map(r=>`<tr><td>${r[0]}</td>${'<td></td>'.repeat(months)}</tr>`).join('')}
<tr><th colspan="${months+1}">KPIs</th></tr>
${K.map(r=>`<tr><td>${r[0]}</td>${'<td></td>'.repeat(months)}</tr>`).join('')}
</table>
<h2>Example: a sample cleaning company, November</h2>
<p class="small muted" style="margin:0 0 6px">Rates and cost per hire are real averages from about 50 residential cleaning companies using Chill ATS (Sep to Nov 2026), shown at 150 applicants. No company or candidate names.</p>
<table class="small"><tr><td>Applied 150 · Knocked out 34 · Qualified 92 · Scheduled 93 · Showed up 31 · No-shows 57 · Offers 6 · Hired 5 · Ads $1,237</td></tr>
<tr><td>Qualified rate 61% · Show-up rate 35% · Offer rate 19% · Offers accepted 83% · Hires per 100 applicants 3 · Cost per applicant $8.25 · Cost per hire $247.40</td></tr></table>
<p class="small muted" style="margin-top:14px">Online version (does the math and compares months for you): ${SITE}/kpi.html</p></div>`);

(async()=>{
  const b=await chromium.launch();const p=await b.newPage();
  for(const [name,h] of [['Interview-Scorecard',sc],['Hiring-KPIs-Guide',kp]]){
    await p.setContent(h,{waitUntil:'networkidle'}).catch(()=>{});
    await p.pdf({path:path.join(root,'pdf',name+'.pdf'),format:'Letter',printBackground:true,preferCSSPageSize:true});
    console.log('wrote',name);
  }
  await b.close();
})();
