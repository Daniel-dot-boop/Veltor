import { createClient } from '@supabase/supabase-js';
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
export const brl = (n:number) => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export type Tx = {id:string;description:string;amount:number;kind:'income'|'expense';category:string;occurred_on:string};
export type Debt = {id:string;name:string;total_amount:number;remaining_amount:number;due_date:string|null;created_at:string};
export type Investment = {id:string;asset_name:string;kind:'contribution'|'income'|'withdrawal';amount:number;occurred_on:string};
export type Goal = {id:string;name:string;target_amount:number;current_amount:number;target_date:string|null};
export type Schedule = {id:string;name:string;amount:number;kind:'income'|'expense';category:string;due_date:string;frequency:'once'|'weekly'|'monthly';status:'pending'|'received'|'paid';created_at:string;parent_id?:string};
export type LoanPayment = {id:string;amount:number;paid_on:string;note?:string};
export type Customer = {id:string;name:string;phone:string;created_at:string};
export type SaleInstallment = {id:string;number:number;amount:number;paid_amount:number;due_on:string;payments:{id:string;amount:number;paid_on:string}[]};
export type Sale = {id:string;customer_id:string;customer_name:string;customer_phone:string;description:string;total_amount:number;payment_method:'cash'|'pix'|'debit'|'credit'|'fiado'|'installment';created_at:string;installments:SaleInstallment[]};
export type Loan = {id:string;direction?:'lent'|'borrowed';borrower:string;contact?:string;amount:number;rate:number;term_days:number;lent_on:string;due_on:string;paid_amount:number;notes:string;payments?:LoanPayment[]};
export type NotificationItem={id:string;title:string;body:string;category:string;created_at:string;read:boolean};
export type State = {transactions:Tx[];debts:Debt[];investments:Investment[];goals:Goal[];schedule:Schedule[];loans:Loan[];customers?:Customer[];sales?:Sale[];challengeDays?:string[];notifications?:NotificationItem[];healthHistory?:{date:string;score:number}[]};
export const emptyState:State={transactions:[],debts:[],investments:[],goals:[],schedule:[],loans:[],customers:[],sales:[],challengeDays:[],notifications:[],healthHistory:[]};
export type ParsedCommand =
 | {error:string}
 | {kind:'investment';asset_name:string;investment_kind:'income'|'contribution';amount:number}
 | {kind:'debt';name:string;amount:number}
 | {kind:'transaction';transaction_kind:'income'|'expense';description:string;category:string;amount:number};
/** Converte valores digitados ou transcritos em português para centavos corretamente. */
export function parseBrazilianMoney(value: FormDataEntryValue | string | null): number {
 const raw=String(value??'').trim().replace(/\s/g,'').replace(/^R\$/i,'');
 if(!raw)return NaN;
 // Com vírgula, ela é o separador decimal. Sem vírgula, ponto seguido de 3 dígitos é milhar.
 let normalized=raw;
 if(raw.includes(',')) normalized=raw.replace(/\./g,'').replace(',','.');
 else if(/^\d{1,3}(?:\.\d{3})+$/.test(raw)) normalized=raw.replace(/\./g,'');
 const amount=Number(normalized);
 return Number.isFinite(amount)?amount:NaN;
}

const numberWords:Record<string,number>={
 zero:0,um:1,uma:1,dois:2,duas:2,tres:3,três:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,
 dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,
 vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,
 cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,trezentas:300,quatrocentos:400,quatrocentas:400,
 quinhentos:500,quinhentas:500,seiscentos:600,seiscentas:600,setecentos:700,setecentas:700,oitocentos:800,oitocentas:800,novecentos:900,novecentas:900
};
function parseSpokenNumber(input:string):number {
 const words=input.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]+/g)||[];
 let total=0,group=0,found=false;
 for(const word of words){
  if(word==='e'||word==='reais'||word==='real'||word==='r')continue;
  if(word==='mil'){total+=(group||1)*1000;group=0;found=true;continue;}
  if(word==='milhao'||word==='milhoes'){total+=(group||1)*1000000;group=0;found=true;continue;}
  const n=numberWords[word];if(n===undefined)continue;group+=n;found=true;
 }
 const value=total+group;
 return found&&value>0?value:NaN;
}

export function parseCommand(input:string):ParsedCommand{
 const original=input.trim();
 const s=original.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(!original)return {error:'Digite ou fale o que deseja registrar.'};
 const numeric=original.match(/(?:R\$\s*)?\d+(?:\.\d{3})*(?:,\d{1,2})?(?![\d.,])/i);
 const amount=numeric?parseBrazilianMoney(numeric[0].replace(/^R\$\s*/i,'')):parseSpokenNumber(original);
 if(!Number.isFinite(amount)||amount<=0)return {error:'Não identifiquei um valor válido. Experimente: “Recebi 1.200 reais de salário”.'};
 if(/dividendo|rendimento|juros recebidos/.test(s))return {kind:'investment',asset_name:'Rendimentos',investment_kind:'income',amount};
 if(/investi|aporte|apliquei|cdb|tesouro|fii|\bacao\b|acoes/.test(s)){
  const asset=original.match(/(?:no|na|em)\s+(.+?)(?:\s+(?:no valor|de)\b|$)/i)?.[1]?.trim();
  return {kind:'investment',asset_name:asset||'Investimento',investment_kind:'contribution',amount};
 }
 if(/devo|divida|emprestimo|conta atrasada/.test(s)){
  const name=original.replace(numeric?.[0]||'','').replace(/\b(devo|divida|emprestimo|conta atrasada|reais?|r\$)\b/gi,'').trim();
  return {kind:'debt',name:name||'Dívida informada',amount};
 }
 const expense=/gastei|paguei|comprei|despesa|saida|saí|pix enviado|transferi/.test(s);
 const kind=expense?'expense':'income';
 let category='Outros';
 if(/salario|pagamento|ordenado/.test(s))category='Salário';
 else if(/mercado|supermercado|comida|lanche|restaurante|padaria/.test(s))category='Alimentação';
 else if(/luz|agua|internet|aluguel|condominio|gás|gas/.test(s))category='Moradia';
 else if(/uber|gasolina|onibus|transporte|combustivel|combustível/.test(s))category='Transporte';
 else if(/farmacia|remedio|saude|consulta|medico/.test(s))category='Saúde';
 else if(/escola|curso|faculdade|mensalidade/.test(s))category='Educação';
 else if(/cinema|viagem|lazer|jogo/.test(s))category='Lazer';
 const withoutAmount=original.replace(numeric?.[0]||'',' ').replace(/\b(reais?|r\$)\b/gi,' ');
 const cleaned=withoutAmount
  .replace(/\b(recebi|ganhei|caiu|salario|pagamento recebido|entrada|pix recebido|gastei|paguei|comprei|despesa|saida|pix enviado|transferi)\b/gi,' ')
  .replace(/\b(mil|milhao|milhoes|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos|e)\b/gi,' ')
  .replace(/\b(de|do|da|no valor de|valor de|no|na|em)\b/gi,' ')
  .replace(/\s+/g,' ').trim();
 let description=cleaned;
 if(!description&&category!=='Outros')description=category;
 if(!description)description=kind==='income'?'Entrada':'Despesa';
 return {kind:'transaction',transaction_kind:kind,description,category,amount};
}
export function addFrequency(date:string,frequency:Schedule['frequency']){const d=new Date(`${date}T12:00:00`);if(frequency==='weekly')d.setDate(d.getDate()+7);if(frequency==='monthly'){const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));}return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
