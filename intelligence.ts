import type { State, Tx, Schedule, Loan } from './lib';

export type Insight = { id:string; title:string; detail:string; tone:'good'|'warning'|'neutral' };
export type ForecastPoint = { date:string; label:string; balance:number; incoming:number; outgoing:number };
export type SmartAlert = { key:string; title:string; body:string; category:string };
const sum=(rows:Tx[],kind:'income'|'expense')=>rows.filter(x=>x.kind===kind).reduce((n,x)=>n+(Number.isFinite(x.amount)?x.amount:0),0);
const monthKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
const dayKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(new Date(`${s}T12:00:00`).getTime());
const addDays=(s:string,n:number)=>{const d=new Date(`${s}T12:00:00`);d.setDate(d.getDate()+n);return dayKey(d)};
function addMonth(s:string){const d=new Date(`${s}T12:00:00`),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return dayKey(d)}

export function buildInsights(state:State, now=new Date()):Insight[]{
 const tx=(state.transactions||[]).filter(t=>Number.isFinite(t.amount)&&t.amount>0&&validDate(t.occurred_on));
 const current=monthKey(now), prevDate=new Date(now.getFullYear(),now.getMonth()-1,1), previous=monthKey(prevDate);
 const currentRows=tx.filter(t=>t.occurred_on.startsWith(current));
 const previousMonthDays=new Date(prevDate.getFullYear(),prevDate.getMonth()+1,0).getDate();
 const compareDay=Math.min(now.getDate(),previousMonthDays);
 const previousCutoff=`${previous}-${String(compareDay).padStart(2,'0')}`;
 const previousRows=tx.filter(t=>t.occurred_on.startsWith(previous)&&t.occurred_on<=previousCutoff);
 const insights:Insight[]=[];
 const income=sum(currentRows,'income'), expenses=sum(currentRows,'expense');
 if(currentRows.length){
  if(income>0){const rate=(income-expenses)/income;insights.push({id:'cashflow',title:rate>=0?'Fluxo mensal positivo':'Despesas acima das receitas',detail:`Neste mês, foram registradas ${income.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} em receitas e ${expenses.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} em despesas.`,tone:rate>=0?'good':'warning'});}
  else insights.push({id:'no-income',title:'Receitas ainda não registradas',detail:'Há movimentações neste mês, mas nenhuma receita cadastrada para comparar com as despesas.',tone:'neutral'});
 } else insights.push({id:'no-current-data',title:'Histórico deste mês insuficiente',detail:'Registre receitas e despesas para gerar análises baseadas nos seus dados.',tone:'neutral'});
 if(previousRows.length&&currentRows.length){
  const prevExpenses=sum(previousRows,'expense');
  if(prevExpenses>0){const delta=(expenses-prevExpenses)/prevExpenses;insights.push({id:'month-compare',title:delta>0?'Despesas aumentaram':'Despesas diminuíram',detail:`Despesas do mês atual: ${Math.abs(delta*100).toFixed(1)}% ${delta>0?'acima':'abaixo'} do mês anterior (${expenses.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} contra ${prevExpenses.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}).`,tone:delta>0.15?'warning':'good'});}
  const categories=new Map<string,number>();currentRows.filter(t=>t.kind==='expense').forEach(t=>categories.set(t.category||'Outros',(categories.get(t.category||'Outros')||0)+t.amount));
  const priorCategories=new Map<string,number>();previousRows.filter(t=>t.kind==='expense').forEach(t=>priorCategories.set(t.category||'Outros',(priorCategories.get(t.category||'Outros')||0)+t.amount));
  for(const [category,value] of categories){const before=priorCategories.get(category)||0;if(before>0&&value>=100&&value/before>=1.15){const pct=(value/before-1)*100;insights.push({id:`category-${category}`,title:`Atenção a ${category}`,detail:`Os gastos com ${category} subiram ${pct.toFixed(0)}% em relação ao mês anterior.`,tone:'warning'});}}
 } else insights.push({id:'compare-unavailable',title:'Comparação mensal indisponível',detail:'É necessário ter movimentações registradas no mês atual e no anterior para comparar tendências.',tone:'neutral'});
 const totalByCategory=new Map<string,number>();currentRows.filter(t=>t.kind==='expense').forEach(t=>totalByCategory.set(t.category||'Outros',(totalByCategory.get(t.category||'Outros')||0)+t.amount));
 const top=[...totalByCategory.entries()].sort((a,b)=>b[1]-a[1])[0];
 if(top){insights.push({id:'top-category',title:'Maior categoria de gastos',detail:`${top[0]} concentra ${top[1].toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} das despesas registradas neste mês.`,tone:'neutral'});insights.push({id:'saving-opportunity',title:'Oportunidade de economia',detail:`Uma redução hipotética de 10% em ${top[0]} liberaria ${(top[1]*.1).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}. Isso é uma simulação, não uma economia já realizada.`,tone:'good'});}
 return insights;
}

function occurrences(s:Schedule,until:string):string[]{if(!validDate(s.due_date)||s.status!=='pending')return[];const out:string[]=[];let d=s.due_date;for(let i=0;i<100&&d<=until;i++){out.push(d);if(s.frequency==='once')break;d=s.frequency==='weekly'?addDays(d,7):addMonth(d);}return out;}
export function buildForecast(state:State,days=90,now=new Date()):ForecastPoint[]{
 const start=dayKey(now),end=addDays(start,days),daily=new Map<string,{incoming:number;outgoing:number}>();
 const add=(date:string,kind:'income'|'expense',amount:number)=>{if(!validDate(date)||date<start||date>end||!Number.isFinite(amount)||amount<=0)return;const row=daily.get(date)||{incoming:0,outgoing:0};if(kind==='income')row.incoming+=amount;else row.outgoing+=amount;daily.set(date,row)};
 (state.schedule||[]).forEach(s=>occurrences(s,end).forEach(date=>add(date,s.kind,s.amount)));
 (state.debts||[]).forEach(d=>{if(d.due_date&&Number(d.remaining_amount)>0)add(d.due_date,'expense',Number(d.remaining_amount));});
 (state.loans||[]).forEach((l:Loan)=>{const remaining=Math.max(0,l.amount*(1+l.rate/100)-l.paid_amount);if(remaining>0)add(l.due_on,l.direction==='borrowed'?'expense':'income',remaining);});
 const balance=(state.transactions||[]).filter(t=>Number.isFinite(t.amount)&&t.amount>0&&validDate(t.occurred_on)&&(t.kind==='income'||t.kind==='expense')).reduce((n,t)=>n+(t.kind==='income'?1:-1)*t.amount,0);
 const points:ForecastPoint[]=[];let running=balance;
 for(let offset=0;offset<=days;offset++){const date=addDays(start,offset),flow=daily.get(date)||{incoming:0,outgoing:0};running+=flow.incoming-flow.outgoing;points.push({date,label:new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}),balance:running,incoming:flow.incoming,outgoing:flow.outgoing});}
 return points;
}
export function buildHealth(state:State,now=new Date()){
 const tx=(state.transactions||[]).filter(t=>Number.isFinite(t.amount)&&t.amount>0&&validDate(t.occurred_on));
 const month=monthKey(now),monthRows=tx.filter(t=>t.occurred_on.startsWith(month));
 const income=sum(monthRows,'income'),expenses=sum(monthRows,'expense');
 const components:{name:string;weight:number;score:number|null;reason:string}[]=[];
 components.push({name:'Equilíbrio entre receitas e despesas',weight:25,score:income>0?Math.max(0,Math.min(100,Math.round((1-expenses/income)*100+50))):null,reason:income>0?`Despesas equivalem a ${Math.round(expenses/income*100)}% das receitas deste mês.`:'Sem receitas registradas neste mês.'});
 components.push({name:'Capacidade de economizar',weight:20,score:income>0?Math.max(0,Math.min(100,Math.round((income-expenses)/income*100*2+50))):null,reason:income>0?`Resultado mensal registrado: ${(income-expenses).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}.`:'Não há dados suficientes para calcular a economia.'});
 const settled=(state.schedule||[]).filter(s=>s.status==='paid'||s.status==='received'),pastPending=(state.schedule||[]).filter(s=>s.status==='pending'&&validDate(s.due_date)&&s.due_date<dayKey(now));
 components.push({name:'Regularidade dos pagamentos',weight:20,score:settled.length+pastPending.length>0?Math.round(settled.length/(settled.length+pastPending.length)*100):null,reason:settled.length+pastPending.length>0?`${settled.length} compromissos concluídos e ${pastPending.length} pendentes após o vencimento.`:'Ainda não há histórico suficiente de contas pagas/recebidas.'});
 const next30=addDays(dayKey(now),30);
 const debtPayments=(state.schedule||[]).filter(s=>s.status==='pending'&&s.kind==='expense'&&s.due_date>=dayKey(now)&&s.due_date<=next30&&(/d[ií]vida|empr[eé]stimo|parcela/i.test(`${s.name} ${s.category}`))).reduce((n,s)=>n+s.amount,0)
  +(state.debts||[]).filter(d=>d.due_date&&d.due_date>=dayKey(now)&&d.due_date<=next30).reduce((n,d)=>n+Math.max(0,d.remaining_amount),0)
  +(state.loans||[]).filter(l=>l.direction==='borrowed'&&l.due_on>=dayKey(now)&&l.due_on<=next30).reduce((n,l)=>n+Math.max(0,l.amount*(1+l.rate/100)-l.paid_amount),0);
 components.push({name:'Comprometimento da renda com dívidas',weight:15,score:income>0?Math.max(0,Math.min(100,Math.round((1-debtPayments/income)*100))):null,reason:income>0?`Parcelas e dívidas com vencimento nos próximos 30 dias: ${debtPayments.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}, comparadas às receitas deste mês.`:'Sem receitas registradas neste mês para avaliar o comprometimento.'});
 const monthlyNet=[2,1,0].map(offset=>{const d=new Date(now.getFullYear(),now.getMonth()-offset,1),k=monthKey(d),rows=tx.filter(t=>t.occurred_on.startsWith(k));return rows.length?sum(rows,'income')-sum(rows,'expense'):null;});
 components.push({name:'Evolução do saldo',weight:10,score:monthlyNet.every(v=>v!==null)?(monthlyNet[2]!>=monthlyNet[1]!&&monthlyNet[1]!>=monthlyNet[0]!?100:monthlyNet[2]!>=0?65:25):null,reason:monthlyNet.every(v=>v!==null)?'Comparação do resultado líquido dos últimos três meses.':'Registre movimentações em três meses para avaliar a evolução.'});
 const totalRows=tx.length+(state.schedule||[]).length+(state.goals||[]).length;
 components.push({name:'Organização financeira',weight:10,score:totalRows>=10?100:totalRows>=5?75:totalRows>0?50:null,reason:totalRows>0?`${tx.length} movimentações, ${(state.schedule||[]).length} compromissos e ${(state.goals||[]).length} metas cadastradas.`:'Ainda não há registros suficientes para avaliar a organização.'});
 const available=components.filter(c=>c.score!==null),weight=available.reduce((n,c)=>n+c.weight,0);
 const score=weight>=40?Math.round(available.reduce((n,c)=>n+c.score!*c.weight,0)/weight):null;
 const positives=components.filter(c=>c.score!==null&&c.score>=70).map(c=>c.name),issues=components.filter(c=>c.score!==null&&c.score<50).map(c=>c.name),missing=components.filter(c=>c.score===null).map(c=>c.name);
 return {score,classification:score===null?'Dados insuficientes':score>=80?'Excelente':score>=65?'Boa':score>=45?'Atenção':'Crítica',components,positives,issues,missing};
}
export function buildSmartAlerts(state:State,forecast:ForecastPoint[],now=new Date()):SmartAlert[]{
 const today=dayKey(now),limit=addDays(today,3),alerts:SmartAlert[]=[];
 (state.schedule||[]).filter(s=>s.status==='pending'&&validDate(s.due_date)&&s.due_date<=limit).forEach(s=>alerts.push({key:`schedule-${s.id}-${s.due_date}`,title:s.due_date<today?'Conta/recebimento em atraso':'Vencimento próximo',body:`${s.name}: ${s.amount.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} · ${s.due_date<today?'venceu em':'vence em'} ${new Date(`${s.due_date}T12:00:00`).toLocaleDateString('pt-BR')}.`,category:'smart-schedule'}));
 const firstNegative=forecast.find(p=>p.balance<0);if(firstNegative)alerts.push({key:`negative-${firstNegative.date}`,title:'Risco de saldo negativo',body:`A projeção baseada nos registros fica negativa em ${new Date(`${firstNegative.date}T12:00:00`).toLocaleDateString('pt-BR')}. Revise os compromissos previstos.`,category:'smart-forecast'});
 (state.loans||[]).filter(l=>l.direction==='borrowed'&&Math.max(0,l.amount*(1+l.rate/100)-l.paid_amount)>0&&validDate(l.due_on)&&l.due_on<=limit).forEach(l=>alerts.push({key:`loan-${l.id}-${l.due_on}`,title:'Parcela de empréstimo próxima',body:`${l.borrower}: saldo de ${Math.max(0,l.amount*(1+l.rate/100)-l.paid_amount).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} · vencimento ${new Date(`${l.due_on}T12:00:00`).toLocaleDateString('pt-BR')}.`,category:'smart-loan'}));
 (state.goals||[]).filter(g=>g.target_date&&validDate(g.target_date)&&g.target_date<today&&g.current_amount<g.target_amount).forEach(g=>alerts.push({key:`goal-${g.id}-${g.target_date}`,title:'Meta precisa de revisão',body:`A meta “${g.name}” passou da data prevista e ainda não atingiu o valor definido.`,category:'smart-goal'}));
 const insights=buildInsights(state,now);insights.filter(i=>i.tone==='warning').forEach(i=>alerts.push({key:`insight-${monthKey(now)}-${i.id}`,title:i.title,body:i.detail,category:'smart-insight'}));
 return alerts;
}
