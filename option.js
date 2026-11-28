'use strict';
(()=>{
const el=id=>document.getElementById(id), fields=['spot','start','end','fee','strike','bid','ask'];
const fresh=()=>({spot:'',start:localToday(),end:'',fee:'1',strike:'',bid:'',ask:''});
let state={symbol:'SPY',active:false,quotes:{SPY:fresh(),QQQ:fresh()}};
try{const stored=JSON.parse(localStorage.getItem('treasury-option-v43'));if(stored){state.symbol=stored.symbol==='QQQ'?'QQQ':'SPY';state.active=stored.active===true;for(const sym of ['SPY','QQQ'])for(const key of fields)if(typeof stored.quotes?.[sym]?.[key]==='string')state.quotes[sym][key]=stored.quotes[sym][key]}}catch(e){}
function persist(){try{localStorage.setItem('treasury-option-v43',JSON.stringify(state))}catch(e){}}
const nonempty=v=>v!==''&&Number.isFinite(Number(v));
function calculateOption(r){const days=diff(r.start,r.end), k=Number(r.strike), spot=Number(r.spot), bid=Number(r.bid), ask=Number(r.ask), fee=Number(r.fee);const strikeOK=nonempty(r.strike)&&k>0, quoteOK=nonempty(r.bid)&&nonempty(r.ask)&&bid>=0&&ask>=bid, feeOK=nonempty(r.fee)&&fee>=0;const mid=quoteOK?(bid+ask)/2:NaN, net=quoteOK&&feeOK?mid*100-fee:NaN, capital=strikeOK?k*100:NaN;return {days,mid,net,capital,distance:strikeOK&&nonempty(r.spot)&&spot>0?(1-k/spot)*100:NaN,annual:days>0?net/capital*365/days*100:NaN,invalidQuote:r.bid!==''&&r.ask!==''&&!quoteOK}}
function renderOption(){const x=calculateOption(state.quotes[state.symbol]), percent=n=>Number.isFinite(n)?n.toFixed(2)+'%':'—';el('optDays').textContent=x.days>0?x.days+' 天':'—';el('optMid').textContent=Number.isFinite(x.mid)?x.mid.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:4}):'—';el('optDistance').textContent=percent(x.distance);el('optAnnual').textContent=percent(x.annual);el('optAnnual').className=Number.isFinite(x.annual)?(x.annual>=0?'good':'bad'):'';el('optNet').textContent=usd(x.net);el('optCapital').textContent=usd(x.capital);el('optError').hidden=!x.invalidQuote}
function load(){for(const k of fields)el('opt-'+k).value=state.quotes[state.symbol][k];el('optSPY').classList.toggle('active',state.symbol==='SPY');el('optQQQ').classList.toggle('active',state.symbol==='QQQ');renderOption()}
function show(active){state.active=active;el('treasuryPanel').hidden=active;el('optionPanel').hidden=!active;el('option').classList.toggle('active',active);el('bill').classList.toggle('active',!active&&tab==='bill');el('bond').classList.toggle('active',!active&&tab==='bond');persist();if(active)load()}
for(const k of fields)el('opt-'+k).addEventListener('input',e=>{state.quotes[state.symbol][k]=e.target.value;persist();renderOption()});
for(const sym of ['SPY','QQQ'])el('opt'+sym).onclick=()=>{state.symbol=sym;persist();load()};
el('optClear').onclick=()=>{for(const k of ['strike','bid','ask'])state.quotes[state.symbol][k]='';persist();load()};
el('option').onclick=()=>show(true);for(const t of ['bill','bond'])el(t).addEventListener('click',()=>show(false));show(state.active);
})();
