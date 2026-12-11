import { httpRouter } from "convex/server";

import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

/* Paystack webhook: marks a payment paid only after verifying the
   HMAC-SHA512 signature over the raw body with the secret key. Register
   this URL in the Paystack dashboard (Settings → API Keys & Webhooks):
   https://<deployment>.convex.site/paystack/webhook */

async function hmacSha512Hex(secret: string, body: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(body),
  );
  return [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function signaturesMatch(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

const http = httpRouter();

http.route({
  path: "/paystack/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = (process.env.PAYSTACK_SECRET_KEY ?? "").trim();
    if (secret === "") {
      return new Response("Paystack is not configured.", { status: 500 });
    }

    const body = await request.text();
    const signature = request.headers.get("x-paystack-signature");
    if (!signature) {
      return new Response("Missing signature.", { status: 401 });
    }

    const expected = await hmacSha512Hex(secret, body);
    if (!signaturesMatch(expected, signature)) {
      return new Response("Invalid signature.", { status: 401 });
    }

    let payload: {
      event?: string;
      data?: { reference?: string; status?: string };
    };
    try {
      payload = JSON.parse(body);
    } catch {
      return new Response("Invalid JSON.", { status: 400 });
    }

    if (
      payload.event === "charge.success" &&
      payload.data?.reference !== undefined
    ) {
      await ctx.runMutation(internal.paymentCallbacks.applyProviderSuccess, {
        providerRef: payload.data.reference,
        provider: "paystack",
      });
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

export default http;
