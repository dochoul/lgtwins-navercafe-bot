// lib/crawler.js
import { parse } from "node-html-parser";

const CAFE_ID = process.env.CAFE_ID;       // 예: 23679252
const MENU_ID = process.env.MENU_ID;       // 예: 99
const NAVER_COOKIE = process.env.NAVER_COOKIE; // 네이버 로그인 쿠키

/**
 * 네이버 카페 게시글 목록을 가져옵니다.
 * 내부 API 엔드포인트를 쿠키 인증으로 호출합니다.
 */
export async function fetchCafePosts() {
  const url = `https://cafe.naver.com/ArticleList.nhn?search.clubid=${CAFE_ID}&search.menuid=${MENU_ID}&search.boardtype=L&search.page=1`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      "Referer": `https://cafe.naver.com/f-e/cafes/${CAFE_ID}/menus/${MENU_ID}`,
      "Cookie": NAVER_COOKIE,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "ko-KR,ko;q=0.9",
    },
  });

  if (!res.ok) {
    throw new Error(`카페 fetch 실패: ${res.status}`);
  }

  const html = await res.text();
  return parsePosts(html);
}

/**
 * HTML에서 게시글 목록을 파싱합니다.
 */
function parsePosts(html) {
  const root = parse(html);
  const posts = [];

  // 네이버 카페 게시글 목록 셀렉터 (리스트형)
  const rows = root.querySelectorAll(".article-board tbody tr");

  for (const row of rows) {
    // 공지 제외
    if (row.classList.contains("board-notice")) continue;

    const titleEl = row.querySelector(".article");
    const authorEl = row.querySelector(".td_name .m-tcol-c");
    const dateEl = row.querySelector(".td_date");
    const articleIdEl = row.querySelector("a.article");

    if (!titleEl) continue;

    const href = articleIdEl?.getAttribute("href") || "";
    const articleIdMatch = href.match(/articleid=(\d+)/i) || href.match(/articles\/(\d+)/);
    const articleId = articleIdMatch ? articleIdMatch[1] : null;

    if (!articleId) continue;

    posts.push({
      id: articleId,
      title: titleEl.text.trim(),
      author: authorEl?.text.trim() || "unknown",
      date: dateEl?.text.trim() || "",
      url: `https://cafe.naver.com/f-e/cafes/${CAFE_ID}/articles/${articleId}`,
    });
  }

  return posts;
}
