export default async (request) => {
  const reqUrl = new URL(request.url);
  const articleUrl = reqUrl.searchParams.get("u") || "";

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  let title = "კოტე შენგელიას საინფორმაციო გვერდი";
  let desc = "სიახლეები საბერძნეთიდან და ევროპიდან";
  let img = "";

  if (articleUrl) {
    try {
      const res = await fetch(articleUrl, {
        headers: { "user-agent": "Mozilla/5.0" },
      });
      const pageHtml = await res.text();

      const getMeta = (pattern) => {
        const match = pageHtml.match(pattern);
        return match ? match[1].trim() : "";
      };

      const foundImg =
        getMeta(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
        getMeta(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
        getMeta(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);

      const foundTitle =
        getMeta(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
        getMeta(/<title>([^<]+)<\/title>/i);

      const foundDesc =
        getMeta(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
        getMeta(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);

      if (foundImg) img = foundImg;
      if (foundTitle) title = foundTitle;
      if (foundDesc) desc = foundDesc;
    } catch (_) {
      // Fallback to default meta tags if source site blocks fetch
    }
  }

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
  ${img ? `<meta property="og:image" content="${escapeHtml(img)}" />` : ""}
  <meta property="og:url" content="${escapeHtml(reqUrl.href)}" />
  <meta name="twitter:card" content="summary_large_image" />
  ${img ? `<meta name="twitter:image" content="${escapeHtml(img)}" />` : ""}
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
