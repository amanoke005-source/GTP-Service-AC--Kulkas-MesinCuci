export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = url.origin;
    const pathname = url.pathname;

    // 1. /robots.txt
    if (pathname === "/robots.txt") {
      const robotsText = [
        "User-agent: *",
        "Allow: /",
        "",
        `Sitemap: ${origin}/sitemap.xml`,
        "",
      ].join("\n");

      return new Response(robotsText, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    // 2. /sitemap.xml
    if (pathname === "/sitemap.xml") {
      const today = new Date().toISOString().split("T")[0];
      const routes = [
        { path: "/", priority: "1.0", changefreq: "daily" },
        { path: "/service-ac-ancol/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-apartemen/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-area-kemayoran/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-area-sekitar/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-cempaka-mas/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-kelapa-gading/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-kodamar/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-sunter/", priority: "0.8", changefreq: "weekly" },
        { path: "/service-ac-kemayoran/", priority: "0.8", changefreq: "weekly" },
      ];

      const escapeXml = (str) =>
        str
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&apos;");

      const items = routes
        .map(
          (r) =>
            `<url><loc>${escapeXml(origin + r.path)}</loc><lastmod>${today}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`
        )
        .join("\n");

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;

      return new Response(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    // 3. Pengalihan sementara Kemayoran agar tidak 404
    if (pathname === "/service-ac-kemayoran" || pathname === "/service-ac-kemayoran/") {
      return Response.redirect(`${origin}/service-ac-area-kemayoran/`, 302);
    }

    // 4. Arahkan folder tanpa slash ke slash
    const lastSegment = pathname.split("/").pop() || "";
    if (!lastSegment.includes(".") && !pathname.endsWith("/")) {
      const redirectUrl = new URL(url.toString());
      redirectUrl.pathname = pathname + "/";
      return Response.redirect(redirectUrl.toString(), 301);
    }

    // 5. Layani aset statis
    if (env && typeof env.ASSETS?.fetch === "function") {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  },
};
 
