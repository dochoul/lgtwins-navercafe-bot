// app/api/test/route.js
// 브라우저에서 /api/test 접속하면 수동으로 크롤링 테스트 가능
import { fetchCafePosts } from "@/lib/crawler";

export const runtime = "nodejs";

export async function GET() {
  try {
    const posts = await fetchCafePosts();
    return Response.json({ ok: true, count: posts.length, posts });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
