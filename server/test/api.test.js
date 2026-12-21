import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createApp } from '../index.js';

let server, base;
before(async () => {
  server = createApp();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.closeAllConnections(); server.close(); });
const get = async path => { const r = await fetch(base + path); return { status: r.status, headers: r.headers, body: await r.json() }; };

test('health and public endpoints answer with CORS', async () => {
  const h = await get('/health');
  assert.equal(h.status, 200);
  assert.equal(h.body.ok, true);
  assert.equal(h.headers.get('access-control-allow-origin'), '*');
  assert.equal((await get('/api/club')).body.club.registeredDate, '2023-02-27');
  assert.equal((await get('/api/programs')).body.programs.length, 8);
  const l = await get('/api/locations');
  assert.equal(l.body.hasOwnPool, false);
  assert.equal(l.body.locations.length, 3);
  assert.ok(l.body.locations.every(x => x.ownedByClub === false));
});

test('published data has no fee, phone, federation code or removed venue', async () => {
  const all = JSON.stringify([(await get('/api/club')).body, (await get('/api/programs')).body, (await get('/api/locations')).body]);
  assert.doesNotMatch(all, /0530|\+90|\bTL\b|₺|\b9[.,]?000\b|\b14[.,]?000\b|Ümitköy|Sportif|2022|lakersgursoy/);
  assert.doesNotMatch(all, /kulüp kodu|federationCode":\s*"?\d/);
  assert.match(JSON.stringify((await get('/api/locations')).body), /Yenimahalle/);
});

test('unknown paths and writes are refused', async () => {
  assert.equal((await get('/api/members')).status, 404);
  assert.equal((await fetch(base + '/api/club', { method: 'POST' })).status, 405);
  assert.equal((await fetch(base + '/mcp')).status, 405);
  const bad = await fetch(base + '/mcp', { method: 'POST', body: '{', headers: { 'Content-Type': 'application/json' } });
  assert.equal(bad.status, 400);
});

test('a real MCP client lists and calls the read-only tools', async () => {
  const client = new Client({ name: 'csk-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(base + '/mcp')));
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['calculate_age_category','calculate_baraj','calculate_fina','calculate_pace','find_lesson','get_benchmark','get_club_profile','get_institution','get_published_schedule','list_baraj_competitions','list_benchmarks','list_locations','list_programs','list_projects','list_protocols']);
  assert.ok(tools.every(t => t.annotations.readOnlyHint === true));
  const out = await client.callTool({ name: 'list_locations', arguments: {} });
  assert.equal(JSON.parse(out.content[0].text).length, 3);
  await client.close();
});

const post = async (path,body) => {const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,body:await r.json()};};
test('catalog contains only three registry-verified aggregate datasets', async()=>{
 const result=await get('/api/v1/benchmarks');
 assert.equal(result.status,200);assert.equal(result.body.datasets.length,3);
 for(const item of result.body.datasets){assert.equal(item.registryState,'findable');assert.equal(item.license,'CC BY 4.0');assert.match(item.doi,/^10\.5281\/zenodo\./);assert.equal((await get('/api/v1/benchmark/'+item.id)).status,200);}
 assert.equal((await get('/api/v1/benchmark/unknown')).status,404);
 assert.doesNotMatch(JSON.stringify(result.body),/athleteCode|birthYear|recordedBy|coachCode/);
});
test('TYF source, age mapping, blank cells and no-time festivals',async()=>{
 const q='/api/v1/baraj?competition=ugl27&year=2027&course=25&gender=male&stroke=freestyle&distance=50&birthYear=2017&timeSeconds=42.99';
 const r=await get(q);assert.equal(r.status,200);assert.equal(r.body.thresholdSeconds,41.99);assert.equal(r.body.differenceSeconds,1);assert.equal(r.body.meetsTimeThreshold,false);assert.match(r.body.officialSource,/dosya\.tyf\.gov\.tr/);
 assert.equal((await get(q.replace('distance=50','distance=400'))).body.thresholdSeconds,null);
 assert.equal((await get(q.replace('year=2027','year=2026'))).status,400);
 assert.equal((await get(q.replace('birthYear=2017','age=11&birthYear=2017'))).status,400);
 const noTime=await get('/api/v1/baraj?competition=senlik27&year=2027&course=50&gender=female&stroke=freestyle&distance=50&age=8');
 assert.equal(noTime.body.thresholdSeconds,null);
 const cat=await get('/api/v1/baraj');assert.equal(cat.body.competitions.length,5);assert.equal(cat.body.competitions.reduce((n,x)=>n+x.availableTimes,0),942);
});
test('official AQUA formula, course separation, expiry and invalid inputs',async()=>{
 const x={course:25,gender:'male',stroke:'freestyle',distance:50,timeSeconds:19.90,date:'2026-12-21'};
 assert.equal((await post('/api/v1/calculate/fina',x)).body.points,1000);
 assert.equal((await post('/api/v1/calculate/fina',{...x,timeSeconds:39.8})).body.points,125);
 assert.equal((await post('/api/v1/calculate/fina',{...x,course:50,date:'2027-01-01'})).body.points,null);
 assert.equal((await post('/api/v1/calculate/fina',{...x,timeSeconds:0})).status,400);
 assert.equal((await post('/api/v1/calculate/fina',{...x,date:'2026-02-31'})).status,400);
});
test('pace, age and public lesson discovery are bounded and qualify outputs',async()=>{
 const p=await post('/api/v1/calculate/pace',{distance:200,timeSeconds:140});assert.equal(p.body.secondsPer50m,35);
 assert.equal((await post('/api/v1/calculate/age',{year:2027,birthYear:2017})).body.age,10);
 assert.equal((await get('/api/v1/institutions?city=Ankara&category=masters')).body.items[0].id,'oran');
 assert.deepEqual((await get('/api/v1/institutions?city=Istanbul')).body.items,[]);
 assert.equal((await get('/api/v1/lessons?program=masters')).body.availabilityStatus,'requires_confirmation');
 assert.equal((await get('/api/v1/protocols')).body.lessonEstimate,null);
 assert.equal((await post('/api/v1/benchmarks',{})).status,405);
});
test('new tools are callable via the real MCP client',async()=>{
 const client=new Client({name:'csk-research-test',version:'1.0.0'});
 await client.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp')));
 try{
 const r=await client.callTool({name:'get_benchmark',arguments:{id:'backstroke-splits'}});assert.equal(JSON.parse(r.content[0].text).dataset.doi,'10.5281/zenodo.25196032');
 const response=await client.callTool({name:'calculate_baraj',arguments:{competition:'ugl27',year:2027,course:25,gender:'male',distance:50,stroke:'freestyle',age:10}});assert.equal(JSON.parse(response.content[0].text).thresholdSeconds,41.99);
 const points=await client.callTool({name:'calculate_fina',arguments:{course:25,gender:'male',distance:50,stroke:'freestyle',timeSeconds:19.90,date:'2026-12-21'}});assert.equal(JSON.parse(points.content[0].text).points,1000);
 const bad=await client.callTool({name:'calculate_pace',arguments:{distance:50,timeSeconds:0}});assert.equal(bad.isError,true);
 }finally{await client.close();}
});

test('public discovery accurately describes implemented HTTP operations',async()=>{
 const spec=(await get('/openapi.json')).body;
 assert.equal(spec.openapi,'3.1.0');assert.equal(spec.info.version,'1.2.0');
 const manifest=await get('/api/v1');
 assert.equal(manifest.body.version,spec.info.version);
 assert.match(manifest.headers.get('link'),/service-desc/);
 for(const endpoint of manifest.body.endpoints){const [method,path]=endpoint.split(' ');assert.ok(spec.paths[path.replace(/:([a-z]+)/g,'{$1}')][method.toLowerCase()]);}
 assert.equal(spec.paths['/api/v1/calculate/pace'].post.requestBody.content['application/json'].schema.required.length,2);
 assert.equal((await fetch(base+'/openapi.json',{method:'POST'})).status,405);
});
test('DOI citations and JSON-LD metadata are derived from the same public catalog',async()=>{
 const data=(await get('/api/v1/benchmarks')).body.datasets;
 const c=(await get('/api/v1/citations.csl.json')).body;
 const graph=await get('/api/v1/research.jsonld');
 assert.match(graph.headers.get('content-type'),/^application\/ld\+json/);
 assert.equal(c.length,3);assert.equal(graph.body['@graph'].length,3);
 for(const item of data){
  const citation=c.find(x=>x.DOI===item.doi);assert.equal(citation.title,item.title);
  const node=graph.body['@graph'].find(x=>x['@id']===item.doiUrl);assert.equal(node.name,item.title);assert.equal(node.license,item.licenseUrl);assert.equal(node.subjectOf.length,2);
 }
 const docs=await fetch(base+'/llms.txt');assert.match(docs.headers.get('content-type'),/^text\/plain/);
 const t=await docs.text();for(const item of data)assert.ok(t.includes(item.doiUrl));
 assert.match(t,/not peer review/);
});
