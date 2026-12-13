export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = url.origin;
    const pathname = url.pathname;

    // 1. /robots.txt otomatis mengikuti domain yang dibuka
    if (pathname === "/robots.txt") {
      const robotsText = [
        "User-agent: *",
        "Allow: /",
        "",
        `Sitemap: ${origin}/sitemap.xml`,
        ""
      ].join("\n");

      return new Response(robotsText, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    // 2. /sitemap.xml otomatis mengikuti domain yang dibuka
    if (pathname === "/sitemap.xml") {
      const today = new Date().toISOString().split("T")[0];

      const routes = [
        { path: "/", priority: "1.0", changefreq: "daily" },
        { path: "/service-ac-sunter/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-kodamar/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-cempaka-mas/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-kelapa-gading/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-kemayoran/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-ancol/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-area-sekitar/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-apartemen/", priority: "0.8", changefreq: "weekly" }
      ];

      const items = routes
        .map(
          (r) => `  <url>
    <loc>${escapeXml(origin + r.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
        )
        .join("\n");

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>`;

      return new Response(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    // 3. Halaman dan file statis (index.html, folder layanan, foto, dll.)
    if (env && env.ASSETS) {
      if (pathname !== "/" && pathname.endsWith("/")) {
        const indexUrl = new URL(request.url);
        indexUrl.pathname = `${pathname}index.html`;
        const indexRes = await env.ASSETS.fetch(new Request(indexUrl.toString(), request));
        if (indexRes && indexRes.status !== 404) {
          return indexRes;
        }
      }
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      }
    });
  }
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
