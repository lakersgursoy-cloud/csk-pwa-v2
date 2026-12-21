// Read-only MCP tools over the same public data as the REST API.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

import { z } from 'zod';
import * as research from './research.js';

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const text = value => ({ content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] });

export function createMcpServer(data) {
  const server = new McpServer({ name: 'cukurambar-mcp', version: '1.2.0' });
  const tool = (name, description, pick) => server.registerTool(name, { description, annotations: READ_ONLY }, async () => text(pick()));
  tool('get_club_profile', 'Kulübün adı, tescil tarihi, kurucusu, felsefesi ve resmî bağlantıları.', () => ({ club: data.club, links: data.links, reviewed: data.reviewed }));
  tool('list_programs', 'Yaş grupları ve eğitim programları. Ücret içermez.', () => data.programs);
  tool('list_locations', 'Derslerin yapıldığı kiralık veya ortak tesisler.', () => data.facilities);
  tool('get_published_schedule', 'Kulübün yayımladığı saatler. Kayıttan önce kulüpten teyit edilmelidir.', () => data.publishedSchedule);
  tool('list_projects', 'ÇSK Teknik Lab, kAnka ve Kayıp Medeniyet projeleri.', () => data.projects);
  tool('list_benchmarks', 'Verified public aggregate datasets with DOI, registry verification, licence and limitations.', research.catalog);
  tool('list_baraj_competitions', 'TYF participation threshold tables and official regulation links.', research.competitionCatalog);
  tool('list_protocols', 'Public method proposal, not validated learning-duration results.', research.protocolStatus);
  const register = (name,description,shape,fn) => server.registerTool(name,{description,inputSchema:shape,annotations:READ_ONLY},async args=>{
    try{return text(fn(args));}catch(e){return {isError:true,content:[{type:'text',text:e.status?e.message:'invalid_request'}]};}
  });
  const stroke=z.enum(research.strokes),gender=z.enum(research.genders),course=z.union([z.literal(25),z.literal(50)]);
  register('get_benchmark','Find a verified dataset by its identifier or DOI.',{id:z.string().min(1).max(100)},x=>research.benchmark(x.id));
  register('calculate_baraj','Compare an optional time with a published TYF participation threshold. Not official eligibility.',{competition:z.string().min(1).max(20),year:z.number().int(),course,gender,stroke,distance:z.number().int(),age:z.union([z.string().max(10),z.number().int()]).optional(),birthYear:z.number().int().optional(),timeSeconds:z.number().positive().optional()},research.baraj);
  register('get_institution','Get a CSK facility (not city-wide directory).',{id:z.string().min(1).max(40)},x=>research.institution(x.id));
  register('find_lesson','Find programme/facility matches; availability must be confirmed.',{program:z.string().max(50).optional(),facility:z.string().max(50).optional()},research.findLesson);
  register('calculate_fina','World Aquatics points using the matching dated official base table.',{course,gender,stroke,distance:z.number().int(),timeSeconds:z.number().positive(),date:z.string().max(10).optional()},research.fina);
  register('calculate_pace','Estimate uniform pace; not measured splits.',{distance:z.number().int(),timeSeconds:z.number().positive()},research.pace);
  register('calculate_age_category','Calendar-year age category; not official racing eligibility.',{year:z.number().int(),birthYear:z.number().int()},research.ageCategory);
  return server;
}

// Stateless: every request gets its own server and transport, so nothing is kept between calls.
export async function handleMcp(req, res, body, data) {
  const server = createMcpServer(data);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transport.close(); server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, body);
}
