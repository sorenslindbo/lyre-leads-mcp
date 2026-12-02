# Lyre Leads MCP server

[Lyre Leads](https://lyreleads.com) finds local businesses on Google Maps and reads each one's own website: the emails it publishes, the owner where the site names one, the software it runs, and whether it really is the kind of business you searched for. Emails can then be checked at the mailbox, and the people behind a business found and verified.

This repository is the stdio version of the Lyre Leads MCP server. The tools run on the hosted server at `https://lyreleads.com/mcp`. This small local process lists them and hands each call to it, for MCP clients that start a command instead of connecting to a URL. If your client connects to remote servers, use `https://lyreleads.com/mcp` directly; it signs you in with OAuth and needs no key.

## Setup

1. Create a Lyre Leads account at [lyreleads.com](https://lyreleads.com/register). A free account is 500 leads a month, no card needed.
2. On your [account page](https://lyreleads.com/account), under **API Keys**, create a key. It starts with `lyre_`.
3. Add the server to your client. For Claude Desktop, in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "lyre-leads": {
      "command": "npx",
      "args": ["-y", "github:sorenslindbo/lyre-leads-mcp"],
      "env": { "LYRE_API_KEY": "lyre_..." }
    }
  }
}
```

Without `LYRE_API_KEY` the free tools still work: `preview_search` (one page of a search, nothing saved), `find_areas`, `estimate_area_search` and `estimate_list`. The others work on your account and say so when the key is missing.

## Tools

| Tool | What it does |
| --- | --- |
| `preview_search` | A free sample: one page of a search, nothing saved, no emails |
| `search_leads` | Searches one city and answers at once |
| `search_areas` | Searches whole areas as a background job |
| `get_search_results` | The businesses an area search added |
| `list_results` | The businesses of a one-city search, once their websites have been read |
| `find_areas`, `estimate_area_search`, `estimate_list` | Area names and cost estimates, free |
| `get_balance`, `count_saved_leads` | Your balance, and how many saved leads match |
| `verify_emails` | Checks business emails at the mailbox, 3 tokens per verified address |
| `find_contacts` | The owner's own email (10 tokens) or other named people (25 tokens, paid plans), charged per verified address |
| `enrich_leads`, `enroll_leads`, `unenroll_leads` | Read leads' websites, and enroll them in the free monthly re-read |
| `get_job_status` | Progress of a background job |

The server's own instructions, which your client reads on connect, say when to use each and what it costs.

## Requirements

Node.js 18 or later.

## Links

- [Lyre Leads for agents](https://lyreleads.com/for-agents)
- [API documentation](https://lyreleads.com/developers)
- Listed in the official MCP registry as `com.lyreleads/lyre-leads`
- Questions: support@lyreleads.com

## License

MIT
