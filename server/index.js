// Public, read-only API for club facts. No database, no secrets, no member data.
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { realpathSync } from 'node:fs';
import { handleMcp } from './mcp.js';
import * as research from './research.js';
import * as discovery from './discovery.js';

export const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));
const MAX_BODY = 64 * 1024;
const API_LIMIT = 600;
const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version',
  'X-Content-Type-Options': 'nosniff'
};
const ROUTES = {
  '/health': () => ({ ok: true, service: 'csk-public-api', reviewed: data.reviewed }),
  '/api/club': () => ({ schema: data.schema, reviewed: data.reviewed, club: data.club, links: data.links, projects: data.projects, notPublished: data.notPublished }),
  '/api/programs': () => ({ reviewed: data.reviewed, programs: data.programs, publishedSchedule: data.publishedSchedule }),
  '/api/locations': () => ({ reviewed: data.reviewed, hasOwnPool: data.club.hasOwnPool, locations: data.facilities })
};

function send(res, status, body, contentType='application/json; charset=utf-8') {
  res.writeHead(status, { ...HEADERS, 'Content-Type': contentType });
  res.end(typeof body==='string'?body:JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(Object.assign(new Error('invalid json'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function queryValues(url) {
  const out = {};
  for (const k of ['competition','gender','stroke','age','city','category','program','facility']) {
    if(url.searchParams.has(k))out[k]=url.searchParams.get(k);
  }
  for(const k of ['year','course','distance','birthYear','timeSeconds']) {
    if(url.searchParams.has(k)){const v=url.searchParams.get(k);out[k]=v.trim()===''?NaN:Number(v);}
  }
  return out;
}
async function handleV1(req,res,url) {
 const p=url.pathname,x=queryValues(url);
 try {
  if(p.startsWith('/api/v1/calculate/')){
   if(req.method!=='POST')return send(res,405,{error:'method_not_allowed'});
   const calculator=new Map([['/api/v1/calculate/fina',research.fina],['/api/v1/calculate/pace',research.pace],['/api/v1/calculate/age',research.ageCategory]]).get(p);
   if(!calculator)return send(res,404,{error:'not_found'});
   const body=await readJson(req);
   if(!body||typeof body!=='object'||Array.isArray(body))return send(res,400,{error:'invalid_body'});
   res.setHeader('Cache-Control','no-store');return send(res,200,calculator(body));
  }
  if(req.method!=='GET')return send(res,405,{error:'method_not_allowed'});
  let result;
  if(p==='/api/v1')result=research.manifest();
  else if(p==='/api/v1/benchmarks')result=research.catalog();
  else if(p==='/api/v1/citations.csl.json')result=discovery.citations();
  else if(p==='/api/v1/research.jsonld'){res.setHeader('Cache-Control','public, max-age=3600');return send(res,200,discovery.researchGraph(),'application/ld+json; charset=utf-8');}
  else if(p.startsWith('/api/v1/benchmark/'))result=research.benchmark(decodeURIComponent(p.slice('/api/v1/benchmark/'.length)));
  else if(p==='/api/v1/baraj')result=url.searchParams.size?research.baraj(x):research.competitionCatalog();
  else if(p==='/api/v1/institutions')result=research.institutions(x);
  else if(p.startsWith('/api/v1/institutions/'))result=research.institution(decodeURIComponent(p.slice('/api/v1/institutions/'.length)));
  else if(p==='/api/v1/lessons')result=research.findLesson(x);
  else if(p==='/api/v1/protocols')result=research.protocolStatus();
  else return send(res,404,{error:'not_found'});
  res.setHeader('Cache-Control',p==='/api/v1/baraj'&&x.timeSeconds!==undefined?'no-store':'public, max-age=3600');
  send(res,200,result);
 }catch(error){if(!res.headersSent&&!res.destroyed)send(res,error.status||400,{error:error.status?error.message:'invalid_request'});}
}
export function createApp() {
  let windowStart=Date.now(), hits=0;
  return http.createServer(async (req, res) => {
    let url;
    try{url=new URL(req.url,'http://localhost');}catch{return send(res,400,{error:'invalid_url'});}
    const path=url.pathname;
    if(path.startsWith('/api/v1')||path==='/mcp'){
      if(Date.now()-windowStart>=60000){windowStart=Date.now();hits=0;}
      if(++hits>API_LIMIT){res.setHeader('Retry-After',Math.max(1,Math.ceil((60000-Date.now()+windowStart)/1000)));return send(res,429,{error:'rate_limited'});}
    }
    if (req.method === 'OPTIONS') { res.writeHead(204, HEADERS); res.end(); return; }
    if (path === '/api/v1' || path.startsWith('/api/v1/')) {res.setHeader('Link','</openapi.json>; rel="service-desc"; type="application/json", </llms.txt>; rel="describedby"');return handleV1(req,res,url);}
    if (path === '/openapi.json' || path === '/llms.txt') {
      if(req.method!=='GET')return send(res,405,{error:'method_not_allowed'});
      res.setHeader('Cache-Control','public, max-age=3600');
      return path==='/openapi.json'?send(res,200,discovery.openapi()):send(res,200,discovery.llmsText(),'text/plain; charset=utf-8');
    }
    if (path === '/mcp') {
      if (req.method !== 'POST') { send(res, 405, { error: 'method_not_allowed' }); return; }
      Object.entries(HEADERS).forEach(([k, v]) => res.setHeader(k, v));
      try { await handleMcp(req, res, await readJson(req), data); }
      catch (error) { if (!res.headersSent) send(res, error.status || 500, { error: error.status ? error.message : 'server_error' }); }
      return;
    }
    const route = Object.hasOwn(ROUTES,path) ? ROUTES[path] : undefined;
    if (!route) { send(res, 404, { error: 'not_found' }); return; }
    if (req.method !== 'GET') { send(res, 405, { error: 'method_not_allowed' }); return; }
    res.setHeader('Cache-Control', 'public, max-age=3600');
    send(res, 200, route());
  });
}

const invoked = process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url;
if (invoked) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, '0.0.0.0', () => console.log('csk-public-api listening on ' + port));
}
