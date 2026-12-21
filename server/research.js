import { readFileSync } from 'node:fs';
const load = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
export const benchmarks = load('./research.json');
export const competitions = load('./baraj.json');
const aqua = load('./aqua.json');
const SOURCE = 'ÇSK Performance Lab';
const OFFICIAL = 'https://www.cukurambarsporkulubu.com';
const PROTOCOL_PAGE = 'https://headless-oencqcgcfza-lakersgursoy-140c.wix-site-host.com/acik-arastirma-kaynaklari.html';
const ROUND = n => Math.round(n*100)/100;
export const strokes = ['freestyle','backstroke','breaststroke','butterfly','medley'];
export const genders = ['male','female'];
export const isNumber = (value, min, max) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const out = data => ({ source: SOURCE, apiVersion:'1.2.0', ...data });
export const err = (code, detail) => Object.assign(new Error(detail), {status:code});
const requireNumber = (n, min, max, label) => { if (!isNumber(n,min,max)) throw err(400, 'invalid_' + label); return n; };
const requireInt = (n,min,max,label) => {requireNumber(n,min,max,label); if(!Number.isInteger(n))throw err(400,'invalid_'+label);return n;};
const requireEnum = (v, choices, label) => { if(!choices.includes(v))throw err(400,'invalid_'+label);return v;};
export const catalog = () => out({status:'verified_registry_metadata', verifiedAt:'2026-12-21', datasets:benchmarks, note:'Registry identity and rights verified; independent replication is not implied.'});
export function benchmark(id) {
 const match = benchmarks.find(x=>x.id===id || x.doi===id);
 if(!match)throw err(404,'benchmark_not_found');
 return out({dataset:match});
}
export const competitionCatalog = () => out({competitions:competitions.map(({rows,...data})=>({...data,rowCount:rows.length,availableTimes:rows.filter(x=>x.seconds!==null).length})),note:'Participation thresholds only; not travel reimbursement or automatic race eligibility.'});
export function baraj(x) {
 const c=competitions.find(c=>c.id===x.competition);
 if(!c)throw err(404,'competition_not_found');
 const year=requireInt(x.year,2026,2027,'year'); if(year!==c.year)throw err(400,'competition_year_mismatch');
 const course=requireEnum(x.course,[25,50],'course'),gender=requireEnum(x.gender,genders,'gender'),stroke=requireEnum(x.stroke,strokes,'stroke'),distance=requireInt(x.distance,25,1500,'distance');
 let age=x.age;
 if(x.birthYear!==undefined){const years=year-requireInt(x.birthYear,1900,2027,'birthYear');const calculated=years>=19?'19+':years>=16?'16–18':years;if(age!==undefined&&String(age)!==String(calculated))throw err(400,'age_birth_year_mismatch');age=calculated;}
 if(!c.ageCategories.some(a=>String(a)===String(age)))throw err(400,'invalid_age_category');
 const time=x.timeSeconds===undefined?undefined:requireNumber(x.timeSeconds,0.1,100000,'timeSeconds');
 const row=c.rows.find(r=>r.course===course&&r.gender===gender&&r.stroke===stroke&&r.distance===distance&&String(r.age)===String(age));
 if(!row||row.seconds===null)return out({status:'no_published_threshold',competition:c.id,year,age,course,gender,stroke,distance,thresholdSeconds:null,officialSource:c.pdf,checkedAt:c.checkedAt,archived:c.archived,qualification:null});
 return out({status:'published_participation_threshold',competition:c.id,year,age,course,gender,stroke,distance,thresholdSeconds:row.seconds,timeSeconds:time??null,differenceSeconds:time===undefined?null:ROUND(time-row.seconds),meetsTimeThreshold:time===undefined?null:time<=row.seconds,officialSource:c.pdf,pdfPage:row.pdfPage,checkedAt:c.checkedAt,archived:c.archived,note:'Only the time criterion is compared; verify all competition, date, timing and licence rules.'});
}
export function fina(x) {
 const course=requireEnum(x.course,[25,50],'course'),gender=requireEnum(x.gender,genders,'gender'),stroke=requireEnum(x.stroke,strokes,'stroke'),distance=requireInt(x.distance,50,1500,'distance'),time=requireNumber(x.timeSeconds,0.1,100000,'timeSeconds');
 const date=x.date??new Date().toISOString().slice(0,10); if(typeof date!=='string'||!/^(\d{4})-(\d{2})-(\d{2})$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw err(400,'invalid_date');
 const table=aqua.tables[String(course)],row=table.rows[distance+'-'+stroke];
 if(date<table.validFrom||date>table.validUntil||!row)return out({status:'no_valid_reference_time',points:null,sourceUrl:aqua.sourceUrl,validFrom:table.validFrom,validUntil:table.validUntil,note:'No unverified score is generated.'});
 const base=row[gender==='male'?0:1],points=Math.floor(1000*(base/time)**3);
 return out({status:'calculated',method:'World Aquatics 1000*(B/T)^3 truncated',points,baseSeconds:base,timeSeconds:time,distance,course,gender,stroke,date,validFrom:table.validFrom,validUntil:table.validUntil,sourceUrl:aqua.sourceUrl,formulaUrl:aqua.formulaUrl,note:'Calculation only, not an official certified result.'});
}
export function pace(x) {
 const distance=requireInt(x.distance,25,100000,'distance'),time=requireNumber(x.timeSeconds,0.1,1000000,'timeSeconds');
 return out({distance,timeSeconds:time,secondsPer25m:ROUND(time*25/distance),secondsPer50m:ROUND(time*50/distance),secondsPer100m:ROUND(time*100/distance),note:'Uniform pace estimate; these are not measured split times.'});
}
export function ageCategory(x) {
 const year=requireInt(x.year,2026,2035,'year'),birthYear=requireInt(x.birthYear,1900,year,'birthYear');const age=year-birthYear;
 return out({year,birthYear,age,ageCategory:age>=19?'19+':age>=16?'16–18':String(age),note:'Calendar-year age only; actual categories vary by competition.'});
}
export const protocolStatus = () => out({status:'protocol_draft',methodologyUrl:PROTOCOL_PAGE,modules:14,lessonEstimate:null,note:'Learning-duration prediction is not enabled because outcome validation is pending.'});
const facilities = [
 {id:'sogutozu',name:'Grand Mercure',area:'Söğütözü',programIds:['yetiskin-ozel'],page:OFFICIAL+'/sogutozu-yuzme-kursu'},
 {id:'hosdere',name:'Portakal Çiçeği Rezidans',area:'Hoşdere',programIds:['minikler','gelisim','sporcu-ozel','yetiskin','yetiskin-ozel','performans'],page:OFFICIAL+'/hosdere-yuzme-kursu'},
 {id:'oran',name:'MoveOn',area:'Or-An',programIds:['minikler','gelisim','sporcu-ozel','yetiskin','yetiskin-ozel','performans','masters','altyapi'],page:OFFICIAL+'/oran-yuzme-kursu'}
];
export function institutions({city='Ankara',category}={}) {
 if(typeof city!=='string'||city.length>60)throw err(400,'invalid_city');
 if(category!==undefined&&(typeof category!=='string'||category.length>60))throw err(400,'invalid_category');
 const items=city.toLocaleLowerCase('tr-TR')==='ankara'?facilities.filter(f=>!category||f.programIds.includes(category)).map(f=>({...f,ownedByClub:false})):[]; 
 return out({scope:'CSK facilities only; not an Ankara-wide institution directory',city,items,sourceUrl:OFFICIAL+'/api/kulup.json',reviewed:'2026-12-21'});
}
export function institution(id){const x=facilities.find(f=>f.id===id);if(!x)throw err(404,'institution_not_found');return out({item:{...x,ownedByClub:false},sourceUrl:OFFICIAL+'/api/kulup.json'});}
export function findLesson({program,facility}={}) {
 const items=facilities.filter(f=>(!program||f.programIds.includes(program))&&(!facility||f.id===facility));
 return out({matches:items.map(f=>({...f,ownedByClub:false})),availabilityStatus:'requires_confirmation',sourceUrl:OFFICIAL+'/uygunluk',note:'Programme matches only; no live vacancy or booking is asserted.'});
}
export const manifest = () => out({version:'1.2.0',access:'read-only public aggregate data; no member data',endpoints:['GET /api/v1','GET /api/v1/benchmarks','GET /api/v1/benchmark/:id','GET /api/v1/baraj','GET /api/v1/institutions','GET /api/v1/institutions/:id','GET /api/v1/lessons','GET /api/v1/protocols','POST /api/v1/calculate/fina','POST /api/v1/calculate/pace','POST /api/v1/calculate/age'],mcp:'/mcp',methodology:PROTOCOL_PAGE,discovery:{openapi:'/openapi.json',llms:'/llms.txt',researchGraph:'/api/v1/research.jsonld',citations:'/api/v1/citations.csl.json'}});
