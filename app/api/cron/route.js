// app/api/cron/route.js
import { fetchCafePosts } from "@/lib/crawler";
import { getSeenIds, markAsSeen } from "@/lib/store";
import { sendTelegram, formatNewPosts } from "@/lib/telegram";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(request) {
  // Vercel Cron 보안 헤더 확인
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    console.log("[cron] 카페 게시글 확인 시작...");

    // 1. 현재 게시글 가져오기
    const posts = await fetchCafePosts();
    console.log(`[cron] 가져온 게시글: ${posts.length}개`);

    if (posts.length === 0) {
      return Response.json({ ok: true, message: "게시글 없음" });
    }

    // 2. 이미 알림 보낸 ID 목록 가져오기
    const seenIds = await getSeenIds();

    // 3. 새 글만 필터링
    const newPosts = posts.filter((p) => !seenIds.has(p.id));
    console.log(`[cron] 새 게시글: ${newPosts.length}개`);

    // 4. 새 글이 있으면 텔레그램 발송
    if (newPosts.length > 0) {
      // 한 번에 최대 5개씩만 알림 (스팸 방지)
      const toNotify = newPosts.slice(0, 5);
      const message = formatNewPosts(toNotify);
      await sendTelegram(message);
      console.log(`[cron] 텔레그램 발송 완료: ${toNotify.length}개`);

      // 5. 발송한 ID 저장
      await markAsSeen(newPosts.map((p) => p.id));
    }

    return Response.json({
      ok: true,
      total: posts.length,
      newPosts: newPosts.length,
    });
  } catch (err) {
    console.error("[cron] 오류:", err);
    // 오류도 텔레그램으로 알림 (선택)
    try {
      await sendTelegram(`⚠️ 카페 봇 오류\n${err.message}`);
    } catch {}
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
