'use strict';
const $=id=>document.getElementById(id), icons={
print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1',
calc:'M5 2h14v20H5zM8 6h8v3H8zM8 13h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2m3.8 0h.2',
book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
plus:'M12 4v16M4 12h16',undo:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
fuel:'M3 21h12M5 21V3h9v18M5 10h9m0 3h2q2 0 2 2v2a2 2 0 0 0 4 0V9l-4-5m2 3-1 2 3 2',
dial:'M3 18a10 10 0 1 1 18 0H3Zm9-3 5-6M6 13h1m5-7v1',
tire:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0m-6-2v4m-2-2h4',
tool:'M21 4l-5 5-2-2 5-5a6 6 0 0 0-8 7L3 17a3 3 0 0 0 4 4l8-8a6 6 0 0 0 6-9Z'};
const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const cash=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD'}),num=(x,n=1)=>x.toLocaleString('en-US',{maximumFractionDigits:n}),escapeHTML=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const list=['Trip cost','Fuel economy','Tire size','Next service'], defaults=[[320,18,3.49,1],[350,18],[275,65,18,285,65,18],[45000,48750,5000]];
let tab=0,metric=false,values=defaults.map(x=>x.slice());
const mi=1.609344,gal=3.785411784;
function switchUnits(toMetric){
 if(metric===toMetric)return;
 const m=toMetric?mi:1/mi,g=toMetric?gal:1/gal;
 values.forEach((v,i)=>v.forEach((x,j)=>{if(x===''||i===2)return;
 if(i===0&&j===1)v[j]=x>0?235.214583/x:x;
 else v[j]=x*([ [m,1,1/g,1],[m,g],[],[m,m,m] ][i][j]);
 }));
 metric=toMetric;render();
}
$('us').onclick=()=>switchUnits(false);$('metric').onclick=()=>switchUnits(true);
$('tabs').innerHTML=list.map((n,i)=>'<button>'+icon(['fuel','dial','tire','tool'][i])+n+'</button>').join('');
[...$('tabs').children].forEach((b,i)=>b.onclick=()=>{tab=i;render()});
$('reset').onclick=()=>{values[tab]=(metric?[[500,13,1.1,1],[550,68],defaults[2],[72000,78000,8000]]:defaults)[tab].slice();render()};
const methods=['Total distance × fuel used per unit of distance × price. US gallons are used for MPG. In metric mode, liters used = kilometers × L/100 km ÷ 100. Trips are one-way unless you include the return distance.','Use two consecutive full tanks. Divide miles driven by US gallons added at the second fill. For metric consumption, divide liters added by kilometers driven and multiply by 100.','Theoretical diameter in inches = rim size + 2 × section width × (aspect ratio ÷ 100) ÷ 25.4. Percentage change = (B ÷ A − 1) × 100. Actual dimensions vary by tire. This does not check clearance, load rating or fitment.','Next reading = last service reading + your distance interval. This example is only arithmetic. Check the time limit, usage conditions and any oil-life monitor guidance in your truck’s manual.'];
function render(){
 const d=metric?'km':'mi',f=metric?'L':'US gal';
 const labels=[['Total distance ('+d+')',metric?'Economy (L/100 km)':'Economy (MPG)','Price ($/'+f+')','People splitting cost'],['Distance ('+d+')','Fuel added ('+f+')'],['A • Width mm','Ratio %','Rim in','B • Width mm','Ratio %','Rim in'],['Last service ('+d+')','Odometer now ('+d+')','Your interval ('+d+')']][tab];
 [...$('tabs').children,$('us'),$('metric')].forEach((b,i)=>{const active=i<4?i===tab:i===4?!metric:metric;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});
 $('caption').textContent=['Trip fuel cost','Fill-up calculator','Compare two tire sizes','Service by distance'][tab];
 $('fields').innerHTML=labels.map((x,i)=>'<label>'+x+'<input '+(tab===2?'data-tire':'')+' type="number" inputmode="decimal" step="any" required value="'+(values[tab][i]===''?'':+Number(values[tab][i]).toFixed(4))+'"></label>').join('');
 [...$('fields').querySelectorAll('input')].forEach((a,i)=>a.oninput=()=>{values[tab][i]=a.value===''?'':Number(a.value);calculate()});
 $('hint').textContent=['Include the return trip in your distance. Prices in USD.','Start with a full tank. Use the fuel added at your next full fill.','For 275/65R18, enter 275, 65 and 18. Dimensions only. Verify fitment separately.','Example only. Use the interval in your owner’s manual and check time limits separately.'][tab];
 $('method').textContent=methods[tab];calculate()
}
function calculate(){
 const v=values[tab], [a,b,c,n]=v,u=metric?' km':' mi',f=metric?' L':' gal',r=$('result');
 const warn=x=>{r.textContent=x};
 if(v.some(x=>x===''||!Number.isFinite(x)||x<0||x>1e8))return warn('Complete all fields with nonnegative numbers up to 100 million.');
 function show(k,total,l,x,m,y){r.innerHTML='<div class="kicker">'+k+'</div><strong>'+total+'</strong><div class="stats"><div>'+l+'<b>'+x+'</b></div><div>'+m+'<b>'+y+'</b></div></div>'}
 if(tab===0){
 if(!Number.isInteger(n)||n<1||b<=0)return warn('Enter positive fuel economy and a whole number of people above zero.');
 const fuel=metric?a*b/100:a/b;
 show('ESTIMATED FUEL COST',cash(fuel*c),'Fuel needed',num(fuel,2)+f,'Per person',cash(fuel*c/n))
 }else if(tab===1){
 if(!a||!b)return warn('Distance and fuel must both be greater than zero.');
 const mpg=metric?(a/mi)/(b/gal):a/b;
 show('FUEL ECONOMY',metric?num(235.214583/mpg,2)+' L/100 km':num(mpg,2)+' MPG','US MPG',num(mpg,2),'L/100 km',num(235.214583/mpg,2))
 }else if(tab===2){
 if([0,3].some(i=>v[i]<50||v[i]>600||v[i+1]<10||v[i+1]>100||v[i+2]<8||v[i+2]>40))return warn('Check the width (50–600 mm), ratio (10–100%) and wheel (8–40 in).');
 const side=a*b/100,diameter=2*side+25.4*c,fmt=x=>metric?num(x,1)+' mm':num(x/25.4,2)+' in';
 const other=2*v[3]*v[4]/100+25.4*v[5];show("DIAMETER CHANGE • A TO B",(other>diameter?"+":"")+num((other/diameter-1)*100,2)+"%","Tire A",fmt(diameter),"Tire B",fmt(other))
 }else{
 if(b<a||!c)return warn('Current mileage must be at least the last reading. Enter a positive interval.');
 const due=a+c,left=Math.round((due-b)*100)/100;
 show(left<0?'OVERDUE BY DISTANCE':left===0?'DUE NOW':'DISTANCE REMAINING',num(Math.abs(left),2)+u,'Next reading',num(due,2)+u,'Since service',num(b-a,2)+u)
 }
}
render();
let rows=[],editing=-1,canSave=true;
const storageKey='garage-notes-f150-v1';
try{const obj=JSON.parse(localStorage.getItem(storageKey)||'{}');rows=obj.rows||[];$('truck').value=obj.truck||''}catch{canSave=false}
function status(){ $('storage').textContent=canSave?'Saved in this browser only. Export before moving this file, switching devices or clearing browser data.':'Browser storage unavailable. Print or export before closing this page.' }
function save(){try{localStorage.setItem(storageKey,JSON.stringify({truck:$('truck').value,rows}));canSave=true}catch{canSave=false}status()}
$('truck').oninput=save;
const dateNow=()=>{let d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const fmtDue=r=>[r.due?num(+r.due,0)+' '+r.unit:'',r.next].filter(Boolean).join(' / ')||'—';
const money=r=>r.cost===''?'—':cash(+r.cost);
function draw(){
 $('records').innerHTML=rows.length?rows.map((r,i)=>'<div class="row"><div>'+escapeHTML(r.date)+'<small>'+num(+r.odo)+' '+escapeHTML(r.unit)+'</small></div><div><b>'+escapeHTML(r.work)+'</b><small>'+escapeHTML(r.notes)+'</small></div><div>'+money(r)+'<small>Next: '+escapeHTML(fmtDue(r))+'</small></div><button class="line" onclick="openRow('+i+')">Edit</button></div>').join(''):'<div class="empty"><b>No service entries yet</b><br>Record a repair or print a blank sheet for your glovebox.</div>';
 $('csv').disabled=!rows.length;$('csv').style.opacity=rows.length?1:.5;status()
}
const form=$('entry'),field=k=>form.elements.namedItem(k);
function openRow(i){
 editing=i;form.reset();$('remove').hidden=i<0;$('formtitle').textContent=i<0?'Add service':'Edit service';
 field('date').max=dateNow();field('date').value=dateNow();field('unit').value=metric?'km':'mi';
 if(i>=0)for(let [k,v] of Object.entries(rows[i]))field(k).value=v;
 field('due').setCustomValidity('');field('next').setCustomValidity('');$('editor').showModal()
}
$('new').onclick=()=>openRow(-1);
form.oninput=()=>{field('due').setCustomValidity('');field('next').setCustomValidity('')};
form.onsubmit=e=>{e.preventDefault();const r=Object.fromEntries(new FormData(form));
 if(r.due&&+r.due<+r.odo)field('due').setCustomValidity('Next reading cannot precede the service.');
 if(r.next&&r.next<r.date)field('next').setCustomValidity('Choose a date on or after service.');
 if(!form.reportValidity())return;
 if(editing<0)rows.push(r);else rows[editing]=r;
 rows.sort((a,b)=>b.date.localeCompare(a.date));save();draw();$('editor').close()
};
$('remove').onclick=()=>{if(editing>=0&&confirm('Delete this service record?')){rows.splice(editing,1);save();draw();$('editor').close()}};
$('csv').onclick=()=>{
 const quote=x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
 const table=[['Truck','Date','Odometer','Unit','Work','Notes','Cost USD','Next reading','Next date'],...rows.map(r=>[$('truck').value,r.date,r.odo,r.unit,r.work,r.notes,r.cost,r.due,r.next])];
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+table.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv'}));link.download='F150-service-'+dateNow()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
};
function buildPrint(blank){
 const lines=blank||!rows.length?Array.from({length:11},()=>['','','','','']):rows.map(r=>[r.date,r.odo+' '+r.unit,r.work+(r.notes?' • '+r.notes:''),money(r),fmtDue(r)]);
 $('printout').innerHTML='<h1>F-150 / Maintenance log</h1><p>Truck &nbsp; '+(escapeHTML($('truck').value)||'___________________________________________________')+'</p><table><thead><tr><th>Date</th><th>Odometer<br>mi / km</th><th>Work, parts & notes</th><th>USD</th><th>Next due<br>reading / date</th></tr></thead><tbody>'+lines.map(line=>'<tr>'+line.map(x=>'<td>'+escapeHTML(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table><p>Garage Notes &nbsp; / &nbsp; Keep receipts with your service history.</p>'
}
let blankMode=false;function paper(blank){blankMode=blank;buildPrint(blank);window.print()}
window.onbeforeprint=()=>buildPrint(blankMode);window.onafterprint=()=>blankMode=false;
draw();
$('articles').innerHTML=[{"img": "transmission.webp", "alt": "Gray 2017 Ford F-150 parked outside a timber garage", "url": "https://f150garagenotes.blogspot.com/2026/12/2017-f150-transmission-code-6r80-10r80.html", "title": "2017 \u2022 Identify your transmission"}, {"img": "outlet.webp", "alt": "Red 2020 F-150 at a forest campsite", "url": "https://f150garagenotes.blogspot.com/2026/12/2020-f150-power-outlet-fuses.html", "title": "2020 \u2022 Find your outlet fuse"}, {"img": "manual.webp", "alt": "Ford F-150 behind an open workshop manual and socket set", "url": "https://f150garagenotes.blogspot.com/2026/12/ford-f150-workshop-manual-guide.html", "title": "Choose a workshop manual"}].map(g=>'<a href="'+g.url+'"><img loading="lazy" alt="'+g.alt+'" src="'+g.img+'"><b>'+g.title+' ↗</b></a>').join('');
