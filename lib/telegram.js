// lib/telegram.js

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

/**
 * 텔레그램으로 메시지 발송
 */
export async function sendTelegram(text) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: false,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`텔레그램 발송 실패: ${err}`);
  }
  return res.json();
}

/**
 * 새 글 목록을 텔레그램 메시지로 포맷
 */
export function formatNewPosts(posts) {
  const lines = posts.map(
    (p) => `📌 <b>${escapeHtml(p.title)}</b>\n👤 ${escapeHtml(p.author)}  🕐 ${p.date}\n🔗 <a href="${p.url}">글 보기</a>`
  );
  return `🔔 <b>네이버 카페 새 글 ${posts.length}개</b>\n\n` + lines.join("\n\n");
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
