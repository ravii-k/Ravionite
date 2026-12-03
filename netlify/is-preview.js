// Netlify's preview, branch and immutable deploy aliases contain "--".
module.exports = function isPreview(event) {
  const context = process.env.CONTEXT;
  const host = (event.headers && event.headers.host) || "";
  const url = event.rawUrl ? new URL(event.rawUrl) : null;
  const previewHost = value => /--[^.]+\.netlify\.app(?::\d+)?$/i.test(value);
  return (context && context !== "production") || previewHost(host) || (url && previewHost(url.hostname));
};
