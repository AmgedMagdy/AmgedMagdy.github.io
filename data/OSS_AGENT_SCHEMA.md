# Open Source Radar — Daily Agent Publishing Guide

`oss.html` and the `OSS Radar` preview on `index.html` read directly from `data/oss-posts.json`.

To publish a new daily dispatch, **prepend** a new JSON object to the top of the array in `data/oss-posts.json`:

```json
{
  "id": "unique-url-slug",
  "date": "YYYY-MM-DD",
  "title": "Short, clear headline about the project and why it matters",
  "category": "creative | mobile | productivity | data-dev",
  "categoryLabel": "Human-readable category (e.g. Data & DevTools)",
  "replaces": "Proprietary tool or suite it challenges",
  "repo": "owner/repo or project name",
  "stars": "e.g. 18k+ stars",
  "url": "https://github.com/...",
  "summary": "1-2 sentence overview shown on the card.",
  "whyPeopleEmbraceIt": "1-2 sentences on why the community is adopting it and what pain point it solves.",
  "body": [
    "Paragraph 1...",
    "Paragraph 2...",
    "Paragraph 3..."
  ],
  "tags": ["Tag1", "Tag2", "Tag3"]
}
```

Once updated, commit and push `data/oss-posts.json` to GitHub Pages. Both `oss.html` and `index.html` will automatically display the new dispatch.

Voice & style rules:
- Always write like a real human sharing a cool find over coffee: warm, direct, conversational, short punchy sentences.
- NEVER use em dashes or en dashes anywhere. Use commas, periods, colons, or parentheses instead.
- Avoid AI buzzwords and filler phrases ("signals a shift", "game-changer", "delve", "seamless", "revolutionize").
