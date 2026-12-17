export default {
	async fetch(request, env) {
		const origin = env.DOCKYARD_ORIGIN?.trim();
		if (!origin) {
			return new Response("DOCKYARD_ORIGIN is not configured", {
				status: 503,
			});
		}

		let upstream;
		try {
			const incoming = new URL(request.url);
			upstream = new URL(origin);
			if (upstream.protocol !== "http:" && upstream.protocol !== "https:") {
				throw new Error("DOCKYARD_ORIGIN must use HTTP or HTTPS");
			}
			upstream.pathname = incoming.pathname;
			upstream.search = incoming.search;
		} catch (error) {
			console.error("[dockyard-worker] invalid DOCKYARD_ORIGIN:", error);
			return new Response("Invalid DOCKYARD_ORIGIN configuration", {
				status: 500,
			});
		}

		try {
			return await fetch(new Request(upstream, request));
		} catch (error) {
			console.error("[dockyard-worker] upstream request failed:", error);
			return new Response("Dockyard upstream is unavailable", { status: 502 });
		}
	},
};
