export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = process.env.CHECKOUT_ADMIN_ORIGIN ??
    (process.env.NODE_ENV === "development" ? "http://127.0.0.1:3001" : "");
  if (!origin) {
    return Response.json({ error: "Checkout is temporarily unavailable." }, { status: 503 });
  }
  const authorization = request.headers.get("authorization");
  if (!authorization) return Response.json({ error: "Sign in to place your order." }, { status: 401 });

  try {
    const upstream = new URL("/api/checkout", origin);
    if (upstream.origin === new URL(request.url).origin) {
      return Response.json({ error: "Checkout service is misconfigured." }, { status: 503 });
    }
    const response = await fetch(upstream, {
      method: "POST",
      headers: { Authorization: authorization, "Content-Type": "application/json" },
      body: await request.text(),
      signal: AbortSignal.timeout(30000),
      redirect: "error",
      cache: "no-store",
    });
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch {
    return Response.json({ error: "Could not place your order. Please try again." }, { status: 503 });
  }
}
