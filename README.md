# 네이버 카페 새 글 텔레그램 알림 봇

네이버 카페 특정 게시판에 새 글이 올라오면 텔레그램으로 알림을 발송합니다.
Vercel Cron Job으로 5분마다 자동 실행됩니다.

---

## 준비물

### 1. 네이버 로그인 쿠키 가져오기

1. 크롬에서 네이버 카페에 로그인
2. `F12` → **Application** 탭 → **Cookies** → `https://cafe.naver.com`
3. `NID_AUT` 값과 `NID_SES` 값을 복사
4. 아래 형식으로 붙여넣기:
   ```
   NID_AUT=복사한값; NID_SES=복사한값
   ```

> ⚠️ 쿠키는 약 1~3개월마다 만료됩니다. 만료되면 재발급 필요.

---

### 2. 텔레그램 봇 만들기

1. 텔레그램에서 **@BotFather** 검색
2. `/newbot` 명령 → 봇 이름, 봇 아이디 입력
3. 발급된 **Token** 복사 (예: `1234567890:ABCdef...`)
4. 본인 Chat ID 확인: **@userinfobot** 에게 아무 메시지 보내면 ID 알려줌

---

### 3. Vercel KV 생성

1. [Vercel 대시보드](https://vercel.com) → **Storage** → **Create Database** → **KV**
2. 생성 후 `.env.local` 탭에서 환경변수 복사

---

## 배포

```bash
# 1. GitHub에 올리기
git init
git add .
git commit -m "init"
git remote add origin https://github.com/your/repo.git
git push -u origin main

# 2. Vercel에서 Import
# vercel.com/new → GitHub repo 선택

# 3. 환경변수 설정
# Vercel 대시보드 → Settings → Environment Variables
# .env.example 참고해서 모두 입력

# 4. 배포 완료 후 테스트
# https://your-app.vercel.app/api/test
```

---

## 환경변수 목록

| 변수명 | 설명 |
|--------|------|
| `CAFE_ID` | 네이버 카페 ID (URL에서 확인) |
| `MENU_ID` | 게시판 메뉴 ID |
| `NAVER_COOKIE` | 네이버 로그인 쿠키 (`NID_AUT=...; NID_SES=...`) |
| `TELEGRAM_BOT_TOKEN` | 텔레그램 봇 토큰 |
| `TELEGRAM_CHAT_ID` | 알림받을 Chat ID |
| `KV_REST_API_URL` | Vercel KV URL |
| `KV_REST_API_TOKEN` | Vercel KV 토큰 |
| `CRON_SECRET` | Cron 보안 시크릿 (임의 문자열) |

---

## 동작 방식

```
[Vercel Cron - 5분마다]
        ↓
[/api/cron 실행]
        ↓
[네이버 카페 게시글 목록 크롤링] ← NID_AUT, NID_SES 쿠키 사용
        ↓
[Vercel KV에서 이미 본 글 ID 조회]
        ↓
[새 글만 필터링]
        ↓
[텔레그램으로 알림 발송]
        ↓
[새 글 ID를 KV에 저장]
```

---

## 쿠키 만료 시 갱신 방법

쿠키가 만료되면 `⚠️ 카페 봇 오류` 알림이 옵니다.

1. 크롬에서 네이버 카페 재로그인
2. DevTools → `NID_AUT`, `NID_SES` 새 값 복사
3. Vercel → Settings → Environment Variables → `NAVER_COOKIE` 업데이트
4. Redeploy
