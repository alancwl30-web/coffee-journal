(function(root){
 const round=n=>Math.round((n+Number.EPSILON)*10)/10;
 function scale(r,factor,lockMilk=false){if(!Number.isFinite(factor)||factor<=0||factor>20)throw Error('請填有效份量。');const n={...r};for(const k of ['powder','water','milk','ice','sweetener'])n[k]=round(Number(r[k]||0)*(k==='milk'&&lockMilk?1:factor));validate(n);return n}
 function validate(r){if(!String(r.title||'').trim())throw Error('請填抹茶名稱。');for(const [k,max]of [['powder',100],['water',3000],['milk',3000],['ice',3000],['sweetener',500]])if(!Number.isFinite(Number(r[k]))||Number(r[k])<0||Number(r[k])>max)throw Error('請檢查材料用量。');if(Number(r.powder)<=0||(Number(r.water)===0&&!(r.style==='熱 Latte'&&Number(r.milk)>0))||!Number.isFinite(Number(r.temp))||r.temp<=0||r.temp>100)throw Error('請填有效粉量、水量及水溫。');if(!Number.isFinite(Number(r.whiskSeconds))||r.whiskSeconds<0||r.whiskSeconds>3600)throw Error('請檢查打茶時間。');return r}
 const remaining=(tin,rows)=>tin.weight===''||tin.weight==null?null:round(Number(tin.weight)-rows.filter(r=>r.kind==='drink'&&!r._deleted&&r.tinId===tin.id).reduce((n,r)=>n+Number(r.powder||0),0));
 const recipe=(r,id)=>{const n={...r,id,kind:'recipe'};for(const k of ['date','rating','strength','bitterness','sweetness','smoothness','clumps','milkBalance','notes','actualSeconds'])delete n[k];return n};
 const rebrew=r=>{const n=recipe(r,'');delete n.id;n.kind='drink';return n};
 const compare=(a,b)=>['powder','water','milk','temp','whiskSeconds','rating'].map(key=>({key,before:a[key]??'',after:b[key]??''}));
 // Compare stored local wall times, without host-time-zone or Date parsing.
 // A legacy date-only record occupies the whole day; its time cannot be inferred.
 function dateRange(value){
  if(typeof value!=='string')return null;
  const m=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(value);
  if(!m)return null;
  const [,year,month,day,hour,minute,second='00',fraction='']=m;
  const y=Number(year),mo=Number(month),d=Number(day);
  const leap=y%4===0&&(y%100!==0||y%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if(!y||mo<1||mo>12||d<1||d>days[mo-1])return null;
  const date=year+'-'+month+'-'+day;
  if(hour===undefined)return {start:date+'T00:00:00.000',end:date+'T23:59:59.999'};
  if(Number(hour)>23||Number(minute)>59||Number(second)>59)return null;
  const stamp=date+'T'+hour+':'+minute+':'+second+'.'+fraction.padEnd(3,'0');
  return {start:stamp,end:stamp};
 }
 const drinkStyles=new Set(['純抹茶','熱 Latte','凍 Latte']);
 function previousComparable(current,rows){
  if(!current||current.kind!=='drink'||current._deleted||!drinkStyles.has(current.style))return null;
  const target=dateRange(current.date);
  if(!target)return null;
  let best=null,bestDate=null;
  for(const row of rows){
   if(!row||row.kind!=='drink'||row._deleted||row.id===current.id||row.style!==current.style)continue;
   if(current.tinId?row.tinId!==current.tinId:row.title!==current.title)continue;
   const date=dateRange(row.date);
   if(!date||date.end>=target.start)continue;
   // Prefer the latest known start. When starts coincide, prefer a precise
   // time over an unknown one, then use the persisted ID to break ties.
   if(!best||date.start>bestDate.start||
      (date.start===bestDate.start&&(date.end<bestDate.end||
       (date.end===bestDate.end&&String(row.id)<String(best.id))))){
    best=row;bestDate=date;
   }
  }
  return best;
 }
 const api={scale,validate,remaining,recipe,rebrew,compare,previousComparable};if(typeof module!=='undefined')module.exports=api;else root.MatchaCore=api;
})(typeof window==='undefined'?{}:window);
