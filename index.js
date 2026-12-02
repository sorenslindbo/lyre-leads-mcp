#!/usr/bin/env node
// Lyre Leads MCP server over stdio.
//
// The tools live on the hosted server at https://lyreleads.com/mcp. This process
// is a local stdio server that lists them and hands every call to it, for MCP
// clients that start a local command instead of connecting to a URL. Set
// LYRE_API_KEY to a key from https://lyreleads.com/account (API Keys) for the
// tools that work on your account; the free ones work without it.

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { createRequire } from 'node:module';

const { version } = createRequire(import.meta.url)('./package.json');

const REMOTE_URL = new URL('https://lyreleads.com/mcp');

// A search can wait up to a minute for websites to be read, and an area search's
// first answer can take longer than the SDK's 60-second default.
const CALL_TIMEOUT_MS = 5 * 60 * 1000;

const NEEDS_KEY =
	'This tool works on your Lyre Leads account. Create an API key at https://lyreleads.com/account ' +
	'(API Keys) and set it as LYRE_API_KEY in this server\'s environment. A free account is 500 leads a month, no card needed.';

const apiKey = (process.env.LYRE_API_KEY || '').trim();

async function connectRemote() {
	const headers = { 'User-Agent': `lyre-leads-mcp/${version}` };
	if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
	const client = new Client({ name: 'lyre-leads-mcp', version });
	await client.connect(new StreamableHTTPClientTransport(REMOTE_URL, { requestInit: { headers } }));
	return client;
}

function isUnauthorized(error) {
	const text = String((error && (error.code || error.message)) || '');
	return /\b401\b|unauthori[sz]ed|invalid api key/i.test(text);
}

async function main() {
	const remote = await connectRemote();

	const server = new Server(
		{ name: 'lyre-leads', title: 'Lyre Leads', version },
		{ capabilities: { tools: {} }, instructions: remote.getInstructions() },
	);

	server.setRequestHandler(ListToolsRequestSchema, async (request) => remote.listTools(request.params));

	server.setRequestHandler(CallToolRequestSchema, async (request) => {
		try {
			return await remote.callTool(request.params, undefined, { timeout: CALL_TIMEOUT_MS });
		} catch (error) {
			if (isUnauthorized(error)) {
				return { isError: true, content: [{ type: 'text', text: NEEDS_KEY }] };
			}
			return {
				isError: true,
				content: [{ type: 'text', text: `Lyre Leads could not run ${request.params.name}: ${error.message || error}` }],
			};
		}
	});

	await server.connect(new StdioServerTransport());

	const close = async () => {
		await Promise.allSettled([server.close(), remote.close()]);
		process.exit(0);
	};
	process.on('SIGINT', close);
	process.on('SIGTERM', close);
}

main().catch((error) => {
	process.stderr.write(`lyre-leads-mcp: ${error && error.message ? error.message : error}\n`);
	process.exit(1);
});
