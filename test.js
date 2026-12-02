// Starts the bridge over stdio the way an MCP client does and checks, against the
// live server: the tools are listed, a free tool answers, and an account tool
// without a key says how to get one. `node test.js` (no key needed).
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import assert from 'node:assert/strict';

const env = { ...process.env };
delete env.LYRE_API_KEY;

const client = new Client({ name: 'lyre-leads-mcp-test', version: '0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: ['index.js'], env }));

const instructions = client.getInstructions() || '';
assert.match(instructions, /Lyre Leads/, 'the server hands on the hosted server\'s instructions');

const { tools } = await client.listTools();
const names = tools.map((tool) => tool.name);
for (const name of ['preview_search', 'search_leads', 'search_areas', 'find_areas', 'verify_emails', 'find_contacts', 'get_balance']) {
	assert.ok(names.includes(name), `${name} is listed`);
}
console.log(`ok: ${tools.length} tools listed`);

const areas = await client.callTool({ name: 'find_areas', arguments: { country: 'United States', q: 'Springfield', limit: 3 } });
assert.ok(!areas.isError, 'find_areas answers without a key: ' + JSON.stringify(areas.content).slice(0, 300));
assert.match(JSON.stringify(areas.content), /Springfield/);
console.log('ok: find_areas answers without a key');

const balance = await client.callTool({ name: 'get_balance', arguments: {} });
const text = JSON.stringify(balance.content);
assert.ok(balance.isError || /sign|key|account|connect/i.test(text), 'get_balance without a key is refused: ' + text.slice(0, 300));
console.log('ok: get_balance without a key says: ' + text.slice(0, 200));

await client.close();
console.log('all passed');
