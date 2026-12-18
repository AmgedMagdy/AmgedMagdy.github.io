# AI & Data Tweaks — Daily Agent Publishing Guide

`ai-tools.html` (and the homepage preview if enabled) reads directly from `data/ai-tools-posts.json`.

To publish 1 daily post, **prepend** a new JSON object to the top of the array in `data/ai-tools-posts.json`:

```json
{
  "id": "unique-url-slug",
  "date": "YYYY-MM-DD",
  "title": "Clear, practical title about a data+AI tweak, workflow, or tool",
  "category": "mcp | sql-dbt | bi | prompts",
  "categoryLabel": "MCP & Agents | SQL & dbt | BI & Workflows | Prompt Tweaks",
  "tool": "Primary tool(s), e.g. dbt + Claude or DuckDB + MCP",
  "impact": "Short 2-3 word takeaway, e.g. Faster QA",
  "url": "https://official-docs-or-repo-url",
  "summary": "1-2 sentence practical summary shown on the card.",
  "whyItWorks": "1-2 sentences explaining why this tweak helps product analysts or analytics engineers.",
  "body": [
    "Paragraph 1...",
    "Paragraph 2...",
    "Paragraph 3..."
  ],
  "snippetLabel": "Short label for the copyable prompt, config, or SQL snippet",
  "snippet": "A concise, immediately usable prompt, config, or SQL snippet.",
  "tags": ["Tag1", "Tag2", "Tag3"]
}
```

Style rules:
- Always write like a real human sharing a practical tip with a smart friend over coffee: warm, direct, conversational, short sentences.
- NEVER use em dashes or en dashes anywhere. Use commas, periods, colons, or parentheses instead.
- Avoid AI buzzwords ("delve", "game-changer", "seamless", "unlock the power of", "in today's fast-paced world").
- Focus on real workflows for data tools, analytics techniques, product growth, and product management.
- Never duplicate an existing `id` or topic already in `data/ai-tools-posts.json`.
