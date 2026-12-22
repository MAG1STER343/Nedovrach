'use strict';
const withTelegram = require('./_telegram');
const {createHmac,timingSafeEqual}=require('node:crypto');

const MAX_REPORT_BYTES = 28 * 1024;
const kinds = new Set(['text','voice','video','photo','file']);
// Optional diagnostics and arbitrary archive fields intentionally never leave this function.
const count = n => {
  if (!Number.isSafeInteger(n) || n < 0 || n > 1e9) throw Error('count');
  return n;
};
const object = x => { if (!x || typeof x !== 'object' || Array.isArray(x)) throw Error('object'); return x; };
function date(x, year) {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x) || !x.startsWith(year+'-')) throw Error('date');
  const ms = Date.parse(x+'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==x) throw Error('date');
  return x;
}
function label(x, max) {
  if (typeof x!=='string' || !x.trim() || x.length>max || /[\x00-\x1f\x7f<>]|https?:\/\/|www\.|t\.me\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(x)) throw Error('label');
  return x.trim();
}
function list(x, max) { if(!Array.isArray(x)||x.length>max) throw Error('list'); return x; }
function boundReport(admin) {
  const raw=process.env.NVR_YEAR_RECAP_JSON;
  if(!raw || Buffer.byteLength(raw,'utf8')>MAX_REPORT_BYTES+512) throw Error('unavailable');
  const envelope=object(JSON.parse(raw));
  if(envelope.version!==1||typeof envelope.salt!=='string'||typeof envelope.tag!=='string'||!(/^[a-f0-9]{64}$/).test(envelope.salt)||!(/^[a-f0-9]{64}$/).test(envelope.tag)) throw Error('binding');
  const actual=createHmac('sha256',Buffer.from(envelope.salt,'hex')).update('nvr/year-recap-owner/v1:'+admin).digest();
  if(!timingSafeEqual(actual,Buffer.from(envelope.tag,'hex'))) throw Error('binding');
  const report=object(envelope.report);
  if(Buffer.byteLength(JSON.stringify(report),'utf8')>MAX_REPORT_BYTES) throw Error('unavailable');
  return report;
}
function sanitizedReport(x) {
  if (x.schema!==1 || !Number.isInteger(x.year) || x.year<2000 || x.year>2099 || typeof x.partial!=='boolean') throw Error('schema');
  const year=x.year, from=date(x.period?.from,year), to=date(x.period?.to,year);
  if(from>to) throw Error('period');
  const totals={};
  for (const k of ['messages','activeDays','photos','videos','voiceNotes','roundVideos','files']) totals[k]=count(x.totals?.[k]);
  if(totals.activeDays>366) throw Error('days');
  const months=list(x.months,12).map(v=>{
    if(typeof v.month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(v.month)||!v.month.startsWith(year+'-'))throw Error('month');
    return {month:v.month,messages:count(v.messages)};
  });
  if(new Set(months.map(v=>v.month)).size!==months.length) throw Error('duplicate month');
  const highlights=list(x.highlights,30).map(v=>{
    const item={title:label(v.title,110),body:label(v.body,480)};
    if(v.date!=null) item.date=date(v.date,year);
    if(v.kind!=null) {if(!kinds.has(v.kind)) throw Error('kind');item.kind=v.kind;}
    return item;
  });
  const out={schema:1,year,period:{from,to},totals,months,highlights,partial:x.partial};
  for(const field of ['themes','topics']){
    if(x[field]!=null) out[field]=list(x[field],36).map(v=>({label:label(v.label,100),messages:count(v.messages)}));
  }
  if(x.dayOfWeek!=null) {
    out.dayOfWeek=list(x.dayOfWeek,7).map(v=>{
      if(!Number.isInteger(v.weekday)||v.weekday<1||v.weekday>7) throw Error('weekday');
      return {weekday:v.weekday,messages:count(v.messages)};
    });
    if(new Set(out.dayOfWeek.map(v=>v.weekday)).size!==out.dayOfWeek.length) throw Error('duplicate weekday');
  }
  if(x.review!=null) {
    object(x.review);out.review={};
    for(const k of ['voiceNotes','videos','photos','roundVideos','files']){
      if(x.review[k]==null) continue;
      const a=count(x.review[k].reviewed),b=count(x.review[k].total); if(a>b) throw Error('review');
      out.review[k]={reviewed:a,total:b};
    }
  }
  if(x.coverage!=null) {
    const c=object(x.coverage);
    if(!['telegram-json','telegram-html'].includes(c.source)) throw Error('source');
    out.coverage={source:c.source,totalExportMessages:count(c.totalExportMessages),serviceMessages:count(c.serviceMessages)};
    if(c.reviewMethod!=null) out.coverage.reviewMethod=label(c.reviewMethod,450);
    if(c.missingKinds!=null){
      object(c.missingKinds);out.coverage.missingKinds={};
      for(const k of ['documents','stickers','animations','other']) out.coverage.missingKinds[k]=count(c.missingKinds[k]);
    }
    for(const field of ['availableMedia','missingMedia']){
      const group=object(c[field]); const bucket={};
      for(const key of ['photos','videos','voiceNotes','roundVideos','files']) bucket[key]=count(group[key]);
      out.coverage[field]=bucket;
    }
  }
  return out;
}
const authenticated=withTelegram(async({res,fail,body,user,admin})=>{
  if(!/^[1-9]\d{0,15}$/.test(admin||'') || !Number.isSafeInteger(Number(admin))) return fail(503);
  if(String(user.id)!==admin) return fail(403);
  try {
    const report=boundReport(admin);
    if(body.checkOnly===true) return res.status(200).json({allowed:true});
    return res.status(200).json(sanitizedReport(report));
  } catch {return fail(503);}
});
module.exports=(req,res)=>{
  res.setHeader('CDN-Cache-Control','no-store');
  res.setHeader('Vercel-CDN-Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
  res.setHeader('X-Content-Type-Options','nosniff');
  return authenticated(req,res);
};