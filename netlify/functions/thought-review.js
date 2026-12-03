const fs = require("node:fs");
const path = require("node:path");

const previewHost = /^deploy-preview-\d+--ravionite\.netlify\.app$/;
const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Content-Security-Policy": "default-src 'self'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff"
};

exports.handler = async function (event) {
  const hostname = event.rawUrl && new URL(event.rawUrl).hostname;
  const context = process.env.CONTEXT;
  if (!previewHost.test(hostname || "") || (context && context !== "deploy-preview") || event.httpMethod !== "GET") {
    return { statusCode: 404, headers, body: "Not found." };
  }

  const asset = event.queryStringParameters?.asset;
  if (asset) {
    if (asset === "fixtures") {
      return respond("text/javascript", "const { publishedThoughts, reviewClient } = (" + browserFixtures.toString() + ")();\nexport { publishedThoughts, reviewClient };");
    }
    if (asset === "studio") {
      return respond("text/javascript", [
        'import { startThoughtReview } from "/ravionite-ops-vault.js?v=20261203-thought-review";',
        'import { reviewClient } from "/.netlify/functions/thought-review?asset=fixtures";',
        'startThoughtReview(reviewClient);'
      ].join("\n"));
    }
    return { statusCode: 404, headers, body: "Not found." };
  }

  const template = fs.readFileSync(path.join(__dirname, "../../ops-vault-template.html"), "utf8");
  const studio = template.split("<!-- THOUGHT_STUDIO_START -->")[1].split("<!-- THOUGHT_STUDIO_END -->")[0];
  return respond("text/html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Thought Studio review · Ravionite</title>
<link rel="stylesheet" href="/theme.css?v=20261203-thoughts">
</head>
<body>
<main class="section" id="thought-review">
  <a class="btn btn-outline" href="/#notes">Back to Notes</a>
  <div class="admin-thought-shell">
    <h1>Thought Studio review</h1>
    <p class="detail-copy">Fictional notes and your changes stay in this browser and appear only in this preview.</p>
    ${studio}
  </div>
</main>
<script type="module" src="/.netlify/functions/thought-review?asset=studio"></script>
</body>
</html>`);
};

function respond(type, body) {
  return { statusCode: 200, headers: { ...headers, "Content-Type": type + "; charset=utf-8" }, body };
}

// Serialized into a preview-only module. All data access is browser storage.
function browserFixtures() {
  const key = "ravionite.thought-review.v1";
  const seed = [
    { id: "sample-light", body: "The library windows held the last of the light long after the street went dark.", is_published: true, revision: 1, created_at: "2026-01-02T12:00:00Z" },
    { id: "sample-notebook", body: "I left the first page blank. By evening, that felt like the right beginning.", is_published: true, revision: 1, created_at: "2026-01-01T12:00:00Z" },
    { id: "sample-draft", body: "A fictional draft to try editing in the review.", is_published: false, revision: 1, created_at: "2026-01-03T12:00:00Z" }
  ];

  function read() {
    const stored = localStorage.getItem(key);
    return stored === null ? structuredClone(seed) : JSON.parse(stored);
  }

  function sorted() {
    return read().sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id));
  }

  function publishedThoughts() {
    return sorted().filter(thought => thought.is_published).slice(0, 12);
  }

  const reviewClient = {
    from() {
      const query = {
        select: () => query,
        order: () => query,
        range: async (first, last) => ({ data: sorted().slice(first, last + 1) })
      };
      return query;
    },

    async rpc(name, args) {
      if (name === "is_thought_owner") return { data: true };
      if (name !== "write_thought") return { error: { message: "Unknown review action." } };

      const { operation, thought_id, expected_revision, thought_body } = args;
      const change = () => {
        const thoughts = read();
        if (operation === "create") {
          thoughts.push({ id: crypto.randomUUID(), body: thought_body, is_published: false, revision: 1, created_at: new Date().toISOString() });
        } else {
          const index = thoughts.findIndex(thought => thought.id === thought_id && thought.revision === expected_revision);
          if (index === -1) return { error: { code: "PT409" } };
          const thought = thoughts[index];
          if (operation === "delete") thoughts.splice(index, 1);
          else {
            if (operation === "edit") thought.body = thought_body;
            if (operation === "publish" || operation === "unpublish") thought.is_published = operation === "publish";
            thought.revision++;
          }
        }
        localStorage.setItem(key, JSON.stringify(thoughts));
        return { data: null };
      };
      return navigator.locks ? navigator.locks.request(key, change) : change();
    }
  };

  return { publishedThoughts, reviewClient };
}
