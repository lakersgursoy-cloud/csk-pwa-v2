// Public metadata derived from the same verified catalog as the REST and MCP tools.
// No speculative discovery protocols, personal records, or external dependencies.
import { benchmarks } from './research.js';
export const BASE = 'https://csk-public-api.onrender.com';
export const VERSION = '1.2.0';
const OFFICIAL = 'https://www.cukurambarsporkulubu.com';
const LAB = 'https://headless-oencqcgcfza-lakersgursoy-140c.wix-site-host.com/acik-arastirma-kaynaklari.html';
const json = schema => ({'application/json':{schema}});
const object = {type:'object',additionalProperties:true};
const error = {description:'Invalid request or unknown resource',content:json({type:'object',required:['error'],properties:{error:{type:'string'}}})};
const response = (description,schema=object) => ({description,content:json(schema)});
const get = (operationId,summary,parameters=[],schema=object) => ({get:{operationId,summary,parameters,responses:{200:response('Public result',schema),400:error,404:error,405:error,429:error}}});
const query = (name,schema,description,required=false) => ({name,in:'query',required,description,schema});
const path = name => ({name,in:'path',required:true,schema:{type:'string',minLength:1}});
const number=(minimum,maximum)=>({type:'number',minimum,maximum});
const int=(minimum,maximum)=>({type:'integer',minimum,maximum});
const enumSchema=(...values)=>({enum:values});
const course=enumSchema(25,50),gender=enumSchema('male','female'),stroke=enumSchema('freestyle','backstroke','breaststroke','butterfly','medley');
const str={type:'string'};
const post=(operationId,summary,properties,required)=>({post:{operationId,summary,requestBody:{required:true,content:json({type:'object',properties,required})},responses:{200:response('Calculation; consult status and limitations'),400:error,405:error,429:error}}});
export function openapi(){
 return {openapi:'3.1.0',info:{title:'ÇSK Performance Lab Public API',version:VERSION,description:'Public, read-only club and research data. No member data or credential required. Calculations are informational; time thresholds are not official eligibility.'},servers:[{url:BASE}],externalDocs:{description:'Research methods and sources',url:LAB},paths:{
 '/health':get('health','Service health'),
 '/api/club':get('getClub','Club profile and projects'),
 '/api/programs':get('getPrograms','Public programmes and schedule'),
 '/api/locations':get('getLocations','Facilities'),
 '/api/v1':get('getManifest','Discovery and version'),
 '/api/v1/benchmarks':get('listBenchmarks','DOI-verified aggregate dataset catalog'),
 '/api/v1/benchmark/{id}':get('getBenchmark','Dataset by ID or URL-encoded DOI',[path('id')]),
 '/api/v1/baraj':get('getThreshold','Without filters: catalog. With filters: an official participation threshold; competition, year, course, gender, stroke, distance and age or birthYear are required.',[
 query('competition',str,'Competition ID'),query('year',int(2026,2027),'Competition year'),query('course',course,'Pool length in metres'),query('gender',gender,'Published competition category'),query('stroke',stroke,'Stroke'),query('distance',int(25,1500),'Metres'),query('age',str,'Published age category'),query('birthYear',int(1900,2027),'Optional birth year instead of age'),query('timeSeconds',number(0.1,100000),'Optional measured time in seconds')]),
 '/api/v1/institutions':get('listInstitutions','CSK-only programme facilities, not a city-wide directory',[query('city',str,'Defaults to Ankara'),query('category',str,'Programme ID')]),
 '/api/v1/institutions/{id}':get('getInstitution','Find facility by ID',[path('id')]),
 '/api/v1/lessons':get('findLesson','Programme matches; availability requires confirmation',[query('program',str,'Programme ID'),query('facility',str,'Facility ID')]),
 '/api/v1/protocols':get('getProtocols','Draft protocol status; no learning prediction'),
 '/api/v1/calculate/fina':post('calculateAqua','World Aquatics points from dated official reference table',{course,gender,stroke,distance:int(50,1500),timeSeconds:number(0.1,100000),date:{type:'string',format:'date'}},['course','gender','stroke','distance','timeSeconds']),
 '/api/v1/calculate/pace':post('calculatePace','Uniform pace estimate',{distance:int(25,100000),timeSeconds:number(0.1,1000000)},['distance','timeSeconds']),
 '/api/v1/calculate/age':post('calculateAge','Calendar-year age, not certified race eligibility',{year:int(2026,2035),birthYear:int(1900,2035)},['year','birthYear']),
 '/api/v1/citations.csl.json':get('getCitations','CSL-JSON bibliographic entries',[],{type:'array',items:object}),
 '/api/v1/research.jsonld':{get:{operationId:'getResearchGraph',summary:'Schema.org Dataset graph',responses:{200:{description:'Public structured dataset metadata',content:{'application/ld+json':{schema:object}}},405:error,429:error}}},
 '/openapi.json':get('getOpenapi','This OpenAPI description')
 }};
}
export const citations=()=>benchmarks.map(b=>({id:b.id,type:'dataset',title:b.title,author:[{literal:b.creator}],issued:{'date-parts':[[b.publicationYear]]},publisher:b.publisher,DOI:b.doi,URL:b.doiUrl}));
export const researchGraph=()=>({'@context':'https://schema.org','@graph':benchmarks.map(b=>({'@type':'Dataset','@id':b.doiUrl,name:b.title,identifier:{'@type':'PropertyValue',propertyID:'DOI',value:b.doi},description:b.method+' Limitations: '+b.limitations,url:b.doiUrl,creator:{'@type':'Organization',name:b.creator},publisher:{'@type':'Organization',name:b.publisher},license:b.licenseUrl,datePublished:String(b.publicationYear),isAccessibleForFree:true,subjectOf:[{'@type':'WebPage',url:b.article},{'@type':'WebPage',url:b.englishArticle}],sameAs:[b.doiUrl],measurementTechnique:b.method,mainEntityOfPage:{'@type':'WebPage','@id':b.doiUrl}}))});
export const llmsText=()=>`# Çukurambar Spor Kulübü — ÇSK Performance Lab

> Official public club facts, aggregate swimming research, reference-based calculators and read-only MCP tools. No personal athlete records.

## Official sources
- [Official club](${OFFICIAL}/): programmes and contact.
- [Performance Lab](${OFFICIAL}/post/yuzme-performans-lab-ankara): training and public research.
- [Open research resources](${LAB}): methods, limitations and citations.

## Machine-readable resources
- [OpenAPI](${BASE}/openapi.json): REST operations and input constraints.
- [API manifest](${BASE}/api/v1): endpoint list.
- [MCP Streamable HTTP](${BASE}/mcp): POST JSON-RPC, tools/list and read-only tools/call; not an HTML page.
- [Research catalog](${BASE}/api/v1/benchmarks): datasets, limitations and verification metadata.
- [Research JSON-LD](${BASE}/api/v1/research.jsonld): Schema.org Dataset metadata.
- [CSL-JSON citations](${BASE}/api/v1/citations.csl.json): structured references.

## Published datasets
${benchmarks.map(b=>'- ['+b.title+']('+b.doiUrl+'): '+b.creator+' ('+b.publicationYear+'), '+b.publisher+', '+b.license+'.').join('\n')}

Registry verification is not peer review or independent validation. Calculation results do not establish race eligibility. Do not infer performance of individuals or extrapolate beyond the documented samples.
`;
