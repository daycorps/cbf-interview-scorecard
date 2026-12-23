// Builds the printable PDFs in ../pdf from the live app's own content.
// Run: node pdf-src/build.js   (needs Playwright + Chromium)
const fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const grab=name=>{const m=src.match(new RegExp('const '+name+'=([\\s\\S]*?\\]);\\n'));return Function('return '+m[1])()};
const KO=grab('KO'),CATS=grab('CATS');
const SITE='daycorps.github.io/cbf-interview-scorecard';

const css=`*{box-sizing:border-box}body{margin:0;font:10.5pt/1.4 Arial,Helvetica,sans-serif;color:#000}
@page{size:Letter;margin:0.55in 0.6in}
.brand{font-weight:700;font-size:11.5pt;letter-spacing:.2px;margin-bottom:10px}
h1{font-size:13pt;margin:0 0 4px}h2{font-size:11pt;margin:14px 0 4px}
.muted{color:#333}.small{font-size:9.5pt}
.ins{margin:0 0 8px}.ins b{display:block}
.line{border-bottom:1px solid #999;height:24px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}
.field{display:flex;align-items:flex-end;gap:8px;height:28px}.field span{white-space:nowrap;font-size:10pt}.field i{flex:1;border-bottom:1px solid #999;height:20px}
table{width:100%;border-collapse:collapse}td,th{padding:5px 8px;border:1px solid #bbb;vertical-align:top;text-align:left}
th{background:#e8ecef;font-size:10pt}
.box{display:inline-block;width:14px;height:14px;border:1px solid #000;vertical-align:middle;margin:0 4px 0 10px}
.trait{break-before:page}
.scale{display:flex;gap:8px;margin:8px 0}.scale div{flex:1;border:1px solid #000;text-align:center;padding:5px 0;font-weight:700;font-size:13pt}.scale small{display:block;font-weight:400;font-size:8.5pt}
.guide,.flags,.tip,.warn{border:1px solid #bbb;padding:7px 10px;font-size:10pt;margin:8px 0}
.guide div{margin:3px 0}
.warn{font-size:9pt}
.notes .line{height:24px}
ol{margin:4px 0;padding-left:20px}ol li{margin:3px 0}
.big td{font-size:11pt;padding:6px 8px}`;
const brand=t=>`<div class="brand">CBF PRO GROUP | ${t.toUpperCase().replace('KPIS','KPIs')}</div>`;
const html=(title,body)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>${css}</style></head><body>${body}</body></html>`;

// ---------- Interview scorecard ----------
const cvPdf=`<h2>Your core values · nothing matters more</h2><p class="small" style="margin:0 0 4px">Ask without naming the value ("Let's say you had to give your boss bad news. How would you handle it?"), then "Has anything like that ever happened to you?" At the end, share your values and ask which matters most to them. <b>Yes:</b> clear, specific answer that fits. <b>Not sure:</b> vague. Follow up or ask references. <b>No:</b> goes against the value. <b>Any No means don't hire, no matter the score.</b></p>
<table class="small">${[1,2,3].map(i=>`<tr><td style="width:24px">${i}.</td><td></td><td style="width:210px;white-space:nowrap"><span class="box"></span>Yes <span class="box"></span>Not sure <span class="box"></span>No</td></tr>`).join('')}</table>`;
const sc=html('Cleaning Tech Interview Scorecard',`
${brand('Interview Scorecard')}
<p class="ins"><b>Instructions</b>Use this for every cleaning tech interview. Ask the questions on each trait page and take notes. Start with Core Values, the most important page. Score all 3 traits at the end, after reading your notes. Then check the candidate against your Ideal Employee Avatar. This is a sample. Many of the questions come from the Cleaning Tech Interview Worksheet in the CBF Resource Library. Change the questions to fit your company.</p>
<div class="grid2">${['Candidate name','Date','Interviewer','Position','Phone or email','Pay discussed'].map(f=>`<div class="field"><span>${f}</span><i></i></div>`).join('')}</div>
<h2>Must-haves</h2><p class="small muted" style="margin:0 0 6px">Any "No" means stop here. The candidate doesn't move forward.</p>
<table>${KO.map(k=>`<tr><td>${k}</td><td style="width:150px;white-space:nowrap">Yes<span class="box"></span> No<span class="box"></span></td></tr>`).join('')}</table>
<h2>How to score</h2>
<div class="tip"><b>CBF's 3 traits: Core Values (CBF calls it Attitude), Reliability, Quality.</b><br><b>Simple rule: a true story beats a promise.</b> Anyone can say "I'm a hard worker." Score higher when they tell you what they actually did.<br>
Example, "Are you reliable?"<br><b>1 (weak):</b> "I'm always on time."<br><b>3 (okay):</b> "I worked at a warehouse about a year and was rarely late."<br><b>5 (strong):</b> "I was at ABC Cleaning 5 years and missed 2 days. My boss Tom will tell you."<br><b>"Let's say..." questions:</b> score the answer on how clear and specific it is. Then ask "Has anything like that ever happened to you?" A real story is a bonus. Never take points off for "That hasn't happened to me."</div>
<table class="small"><tr><th>Score</th><th>Means</th></tr>${[[1,'Poor','Red flag or a clear mismatch.'],[2,'Weak','Vague or worrying answers.'],[3,'OK','Meets the bar. Nothing stands out.'],[4,'Good','Solid, believable answers with small gaps.'],[5,'Great','Specific examples. Exactly who you want.']].map(r=>`<tr><td style="width:90px"><b>${r[0]}</b> ${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
${CATS.map(c=>`<div class="trait">${brand('Interview Scorecard')}
<h1>${c.name} <span class="muted" style="font-size:12pt;font-weight:400">· ${c.w*5} of 100 points</span></h1>
<p style="margin:0 0 4px"><b>Listen for:</b> ${c.listen}</p>${c.note?`<p class="small muted" style="margin:0">${c.note}</p>`:''}
<h2>Ask</h2><ol>${c.qs.map(q=>`<li>${q}</li>`).join('')}</ol>
${c.id==='att'?cvPdf:''}<h2>Notes</h2><div class="notes">${'<div class="line"></div>'.repeat(c.id==='att'?2:10)}</div>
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
<p class="small">Automatic Pass: any "No" on the must-haves or core values, or any trait scored 1.</p>
<h2>Avatar match</h2><p class="small" style="margin:0 0 6px">Copy the 5 strongest patterns from your Ideal Employee Avatar worksheet. Check each one this candidate matches. Use job-related patterns only, never gender, age or other protected traits.</p>
<table class="small">${[1,2,3,4,5].map(i=>`<tr><td style="width:24px">${i}.</td><td></td><td style="width:150px;white-space:nowrap">Yes<span class="box"></span> No<span class="box"></span></td></tr>`).join('')}</table>
<h2>Biggest strength</h2>${'<div class="line"></div>'}
<h2>Biggest concern</h2>${'<div class="line"></div>'}
<h2>Next step</h2><p>Working interview<span class="box"></span> &nbsp; Check references<span class="box"></span> &nbsp; Make an offer<span class="box"></span> &nbsp; Decline<span class="box"></span></p>
<div class="warn"><b>You make the hiring decision, not this scorecard.</b> The score is a guide for your judgment. Federal, state and local anti-discrimination laws always apply. Some states and cities (for example Illinois, Colorado, California and New York City) also have rules on using AI or automated tools in hiring. This is not legal advice.</div>
<p class="small muted" style="margin-top:8px">Online version (saves candidates, optional voice notes): ${SITE}</p></div>`);

// ---------- Hiring KPIs guide ----------
const K=[
['Qualified rate','Qualified ÷ Applied'],
['Show-up rate','Showed up ÷ Interviews scheduled'],
['No-show rate','100% minus show-up rate'],
['Offer rate','Offers ÷ Showed up'],
['Offers accepted','Hired ÷ Offers'],
['Hires per 100 applicants','Hired ÷ Applied × 100'],
['Cost per applicant','Ad spend ÷ Applied'],
['Cost per hire','Ad spend ÷ Hired'],
['90-day retention','Still here after 90 days ÷ Hired 3 months ago']];
const C=[['Applied','New people who applied this month.'],['Knocked out','Of those, how many failed a must-have (no ride, no phone, background check, too far away).'],['Qualified','Of those, how many passed screening and are worth an interview.'],['Interviews scheduled','Interviews that were on the calendar this month, no matter when the person applied.'],['Showed up','Interviews this month where the person actually came.'],['No-shows','Interviews scheduled minus showed up.'],['Job offers made','Offers made this month.'],['Hired','Offers accepted this month.'],['Spent on job ads','Indeed and any other job ads for the month.'],['Still here after 90 days','Of the people hired 3 months ago, how many still work for you.']];
const months=6;
const kp=html('Hiring KPIs (Key Performance Indicators)',`<style>body{font-size:9.5pt;line-height:1.3}h2{margin:10px 0 4px}td,th{padding:3px 7px}th{font-size:9.5pt}.small{font-size:9pt}.trk td,.trk th{padding:1px 7px;height:16px;line-height:1.15;font-size:9pt}.line{height:20px}</style>
${brand('Hiring KPIs Worksheet')}
<p class="ins"><b>Instructions</b><b style="display:inline">KPIs = Key Performance Indicators:</b> the few numbers that tell you how your hiring is going. Count these once a month. Fill in your current baseline (last month) and your goal for each KPI, then name your biggest bottleneck.</p>
<h2>1. Count these ${C.length} numbers each month</h2>
<table class="small"><tr><th style="width:170px">Number</th><th>Who to count</th></tr>${C.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table>
<p class="small muted">Applied, Knocked out and Qualified count people who applied that month. Interviews, offers and hires count what happened that month, whenever the person applied.</p>
<h2>2. Work out your KPIs</h2>
<table class="small"><tr><th style="width:170px">KPI</th><th>Math</th><th style="width:100px">Current baseline</th><th style="width:100px">Your goal</th></tr>${K.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td></td><td></td></tr>`).join('')}</table>
<h2>3. Where your hires came from</h2>
<table class="small"><tr><th style="width:170px">Source</th><th>Hires this month</th><th>Still here after 90 days</th></tr>${['Indeed','Employee referral','Website or social media','Other'].map(x=>`<tr><td>${x}</td><td></td><td></td></tr>`).join('')}</table>
<h2>4. Your biggest bottleneck</h2><p class="small" style="margin:0 0 4px">Which KPI is furthest from your goal?</p>${'<div class="line"></div>'.repeat(2)}
<div class="trait">${brand('Hiring KPIs Worksheet')}
<h1>Monthly tracker</h1><p class="muted">Fill in one column per month. Compare across the row to see what's getting better.</p>
<table class="trk"><tr><th style="width:190px"></th>${Array.from({length:months},()=>`<th>Month:<br>&nbsp;</th>`).join('')}</tr>
<tr><th colspan="${months+1}">COUNTS</th></tr>
${C.map(r=>`<tr><td>${r[0]}</td>${'<td></td>'.repeat(months)}</tr>`).join('')}
<tr><th colspan="${months+1}">KPIs</th></tr>
${K.map(r=>`<tr><td>${r[0]}</td>${'<td></td>'.repeat(months)}</tr>`).join('')}
</table>
<h2>Example: a sample cleaning company, one month</h2>
<p class="small muted" style="margin:0 0 6px">Every rate is real Chill ATS data across 67 companies, Nov 18 to Dec 16, 2026, shown at 166 applicants. Cost per hire is November's real average. No company or candidate names.</p>
<table class="small"><tr><td>Applied 166 · Knocked out 36 · Qualified 79 · Scheduled 67 · Showed up 24 · No-shows 43 · Offers 5 · Hired 4 · Ads $998</td></tr>
<tr><td>Qualified rate 48% · Show-up rate 36% · Offer rate 21% · Offers accepted 80% · Hires per 100 applicants 2 · Cost per applicant $6.01 · Cost per hire $249.50</td></tr></table>
<h2>What each hire is worth</h2>
<p class="small" style="margin:0 0 6px">Estimate: one cleaner working 30 to 35 hours a week brings in about <b>$90,000 a year</b> in revenue, if they stay the full year. What-if math for the sample company above, at the same rates:</p>
<table class="small"><tr><th style="width:190px">What if</th><th>Hires</th><th style="width:130px">Revenue a year</th></tr>
<tr><td>As is</td><td>4 hires × $90,000</td><td>about $360,000</td></tr>
<tr><td>12 more no-shows come in</td><td>36 show up instead of 24, so about 6 hires (2 more)</td><td>about $180,000 more</td></tr>
<tr><td>5 more offers to people who showed up</td><td>80% accept, so 4 more hires.</td><td>about $360,000 more</td></tr>
<tr><td><b>Your what-if</b></td><td>Extra hires ______ × $90,000</td><td>= $__________</td></tr></table>
<p class="small" style="margin:8px 0 2px"><b>Track your turnover.</b> Being less picky can raise turnover, which puts stress on your people and processes.</p>
<ul class="small" style="margin:0;padding-left:18px"><li>Turnover going way up? You may be too lenient on who you hire. Tighten it up.</li><li>Hiring more, and turnover is about the same or up no more than about 10%? That's a good thing.</li></ul>
<p class="small muted" style="margin-top:10px">Online version (does the math and compares months for you): ${SITE}/kpi.html</p></div>`);

(async()=>{
  const b=await chromium.launch();const p=await b.newPage();
  for(const [name,h] of [['Interview-Scorecard',sc],['Hiring-KPIs-Guide',kp]]){
    await p.setContent(h,{waitUntil:'networkidle'}).catch(()=>{});
    await p.pdf({path:path.join(root,'pdf',name+'.pdf'),format:'Letter',printBackground:true,preferCSSPageSize:true});
    console.log('wrote',name);
  }
  await b.close();
})();
