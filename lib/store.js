// lib/store.js
/**
 * Vercel KV (Redis) 를 사용해 이미 알림을 보낸 게시글 ID를 저장합니다.
 * 환경변수: KV_REST_API_URL, KV_REST_API_TOKEN
 */

const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;

const SEEN_KEY = "cafe:seen_ids";
const MAX_SEEN = 500; // 최대 저장 개수 (오래된 것 자동 정리)

async function kvFetch(path, options = {}) {
  const res = await fetch(`${KV_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`KV error: ${res.status}`);
  return res.json();
}

/**
 * 이미 본 ID 목록 가져오기
 */
export async function getSeenIds() {
  try {
    const data = await kvFetch(`/smembers/${SEEN_KEY}`);
    return new Set(data.result || []);
  } catch {
    return new Set();
  }
}

/**
 * 새로 본 ID들을 저장
 */
export async function markAsSeen(ids) {
  if (!ids.length) return;
  // SADD 명령으로 Set에 추가
  await kvFetch(`/sadd/${SEEN_KEY}`, {
    method: "POST",
    body: JSON.stringify(ids),
  });
}
