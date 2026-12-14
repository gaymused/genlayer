const workerOrigin = "https://prompt-duel-migration-preview.judithorluchee.workers.dev";

export default {
  async fetch(request, env) {
    if (!env.APP) {
      return new Response("Prompt Duel service unavailable", { status: 503 });
    }
    const incoming = new URL(request.url);
    const upstream = new URL(incoming.pathname + incoming.search, workerOrigin);
    const response = await env.APP.fetch(new Request(upstream, request));
    const location = response.headers.get("location");
    if (!location) return response;
    const redirect = new URL(location, workerOrigin);
    if (redirect.origin !== workerOrigin) return response;
    const headers = new Headers(response.headers);
    headers.set("location", incoming.origin + redirect.pathname + redirect.search + redirect.hash);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
