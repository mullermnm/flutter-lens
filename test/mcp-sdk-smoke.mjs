// The official SDK is installed only for this interoperability test.
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../examples/basic/',import.meta.url));
const server=fileURLToPath(new URL('../bin/mcp.mjs',import.meta.url));
const transport=new StdioClientTransport({command:process.execPath,args:[server,'--root',root]});
const client=new Client({name:'lens-sdk-smoke',version:'1.0.0'});
try{
 await client.connect(transport);
 const result=await client.listTools();
 assert.ok(result.tools.some(x=>x.name==='render_screen'));
 assert.ok(result.tools.some(x=>x.name==='plan_flutter_preview'));
 const list=await client.callTool({name:'list_devices',arguments:{}});
 assert.ok(list.content.some(x=>x.type==='text'&&JSON.parse(x.text).phone.width===390));
 const plan=await client.callTool({name:'plan_flutter_preview',arguments:{file:'lib/dashboard.dart',widget:'DashboardPage'}});
 assert.equal(JSON.parse(plan.content[0].text).directCandidate,true);
 const blocked=await client.callTool({name:'render_screen',arguments:{file:'lib/dashboard.dart',widget:'DashboardPage'}});
 assert.equal(blocked.isError,true);
 console.log('Official MCP v1 SDK interoperability: passed');
}finally{await client.close();}
