import { getStore } from "@netlify/blobs";

const BASE = 211; // الرقم يبدأ من 211

const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };

async function total(store) {
  let n = 0;
  for await (const page of store.list({ paginate: true })) n += page.blobs.length;
  return BASE + n;
}

export default async (req) => {
  const store = getStore("visitors");

  if (req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    if (typeof body.id === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(body.id)) {
      // كل زائر يُحسب مرة واحدة فقط (مفتاح ثابت لكل متصفح)
      await store.set("v-" + body.id, "1");
    }
  }

  return new Response(JSON.stringify({ count: await total(store) }), { headers });
};

export const config = { path: "/api/visits" };
