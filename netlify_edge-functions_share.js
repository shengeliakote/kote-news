export default async (request) => {
  const reqUrl = new URL(request.url);
  const img = reqUrl.searchParams.get("img") || "";
  const title = reqUrl.searchParams.get("title") || "კოტე შენგელიას საინფორმაციო გვერდი";
  const desc = reqUrl.searchParams.get("desc") || "";
  const articleUrl = reqUrl.searchParams.get("url") || "";

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const redirectTarget = articleUrl
    ? `/?article=${encodeURIComponent(articleUrl)}`
    : `/`;

  const html = `<!DOCTYPE html>
<html lang="ka">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:image" content="${escapeHtml(img)}" />
  <meta property="og:url" content="${escapeHtml(reqUrl.href)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(desc)}" />
  <meta name="twitter:image" content="${escapeHtml(img)}" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(redirectTarget)}" />
</head>
<body>
  <script>window.location.replace(${JSON.stringify(redirectTarget)});</script>
  <p>გადამისამართება... <a href="${escapeHtml(redirectTarget)}">დააჭირეთ აქ</a></p>
</body>
</html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=UTF-8" },
  });
};
