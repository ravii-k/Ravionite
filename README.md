# Ravionite

> *We are all living in a simulation*

Ravionite is Ravi Kashyap’s portfolio. The [homepage](./index.html) collects his prompts, four GitHub projects, notes, and a sample from *What Remains of October*.

## Prompt collections

- [Agent Workflows](./agent-workflows.html) covers task routing, tool contracts, evaluation, and handoffs.
- [Startup Founder Prompts](./startup-founder.html) covers market sizing, offers, distribution, and growth.
- [Memory Systems](./memory-systems.html) covers what AI assistants should store, update, and forget.
- [Research Intelligence](./research-intelligence.html) covers comparing academic papers and writing a cited synthesis.

[Narrative Analysis](./narrative-analysis.html) is still available at its original address. It is an archived collection and does not appear on the homepage.

## Run locally

Serve the repository from its root, then open `http://127.0.0.1:8000`.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

The static server is enough for navigation, project cards, and the prompt reader. Notes, contact, and chapter downloads need the gateway. Use fixtures when testing those actions locally.

## Where to make changes

- `theme.css` defines the shared layout and visual styles. `theme.js` handles section navigation, motion, prompt reading, and homepage interactions.
- `collection-page.js` renders collection pages that use `window.collectionConfig`. Founder prompt data lives in `startup-founder-data.js`. Research Intelligence has its own page layout and uses the same prompt cards and reader.
- `netlify/functions/` contains the proxy to the public gateway, the private operations vault, and the browser-local Thought Studio review used in Netlify PR previews.
- `supabase/functions/` contains the public gateway and admin request queue. [Thought Studio release instructions](./supabase/THOUGHT-STUDIO.md) cover the database migration and owner binding.

**Ravi Kashyap** · [GitHub](https://github.com/ravii-k)

> Built with ❤️
