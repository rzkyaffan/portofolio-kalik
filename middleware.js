export const config = {
  matcher: ["/boot.js", "/script.js", "/config.js", "/pamer.js"]
};

export default async function middleware(request) {
  if (request.headers.get("sec-fetch-dest") !== "document") return;
  const page = await fetch(new URL("/403.html", request.url));
  return new Response(await page.text(), {
    status: 403,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "vary": "sec-fetch-dest" }
  });
}
