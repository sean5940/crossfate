# TASK-6 사람 게이트 진행 기록 (2026-10-10 ~ )

체크리스트 2~8번을 실행한 날짜·명령·확인 출력을 적는다. 비밀값은 적지 않는다. 진행하면서 이 파일에 이어 적는다.

## 사용자 결정

- 2026-10-10: 약관 적용일(`TERMS_EFFECTIVE_DATE`)은 임시값 2026-10-23 그대로 둔다. 운영에 포트원 LIVE 비밀 네 개가 이미 있어서 main 을 배포하는 순간 실결제가 열린다. 체크리스트 8번은 공지 7일이 지나기 전에 결제를 열지 말라고 하지만 사용자가 배포 당일 결제를 여는 쪽을 골랐다. 공지 기간에 무료 열기를 유지하는 방법(LIVE 비밀을 잠시 지우고 `PAYMENT_MODE=dev`)과 결제를 닫는 방법(비밀 하나만 지움)도 함께 보였다.
- 2026-10-11: 원격 Cloudflare 명령은 사용자가 `.claude/settings.json` 에 허용 규칙을 넣어 에이전트에게 맡겼다. 운영 `d1:remote` 와 `cf:deploy` 는 바로 앞에서 따로 승인을 받는다.

## 1. 선행 task 머지 (2026-10-10 확인)

- TASK-3·4·5·7 은 done 이고 PR #8·#9·#12 가 main 에 머지됐다. 선택 task TASK-11(PR #13, 이관 0004)과 TASK-10·12 도 머지됐다. 그래서 7번 이관 목록에 0004 가 들어간다.
- 문서 task TASK-9 는 PR #36 으로 2026-10-11 머지됐다.

## 2. 개발 서버 환불 리허설

- 2026-10-11 개발 D1 이관: `corepack pnpm exec wrangler d1 migrations apply crossfate-dev-db --env dev --remote`
  - 첫 시도는 Cloudflare API `7403`(계정 권한 없음)으로 실패했다. `wrangler whoami` 뒤 다시 돌리자 `0004_purchase_consent.sql` 이 적용됐다. 첫 시도 때 OAuth 토큰이 만료돼 있었던 것으로 보인다.
  - `pragma table_info(purchases)` 에 `consented_at` 열이 생긴 것을 확인했다.
- 2026-10-11 개발 서버 배포: main `b5d7302` 를 `opennextjs-cloudflare build` 뒤 `opennextjs-cloudflare deploy --env dev` 로 올렸다. Worker `crossfate-dev` 버전 `7fabf5c2-4f0f-4930-9ec7-ee4d9fda9b11`.
  - 배포 출력의 "Using secrets defined in .dev.vars" 는 OpenNext CLI 가 자기 프로세스 환경으로 `.dev.vars` 를 읽는다는 뜻이다(`getEnvFromPlatformProxy`). Worker 비밀로 올라가지 않는다. 배포 뒤 `wrangler secret list --env dev` 의 이름이 그대로 여섯 개이고 `PAYMENT_MODE` 가 없다.
  - 연기 확인: `/ko` 200, 서명 없는 `POST /api/payment/webhook` 400(포트원 모드), `X-Robots-Tag: noindex, nofollow`.
- 2026-10-11 테스트 카드 결제(사용자): 궁합 풀이(`match-deep`)를 결제했고 화면에서 열린 것을 사용자가 확인했다. 개발 D1 행은 `settled = 1`, 금액 1000, 결제 아이디 `230f2122-3013-4400-bb48-f6008591e977`, `paid_at` `2026-10-11T08:20:05.672Z`, `consented_at` `2026-10-11T08:19:39.644Z`(TASK-11 동의 시각이 실제로 남음), `refunded_at` 비어 있음.
- 2026-10-11 사용자가 계약 내용 구획이 꼭 필요한지 물었다. 전자상거래법 제13조 제2항의 계약 내용 교부 의무 때문에 남기고 자리만 리포트 끝으로 옮기기로 정했다(PR #38, 병합 `ed824ad`). 화면 게시가 서면 교부로 인정되는 범위는 `docs/research/legal/kr-and-global.md` 에 "확인 필요"로 남아 있다.
- 2026-10-11 개발 서버 재배포: `ed824ad` 를 별도 worktree 에서 빌드해 `--env dev` 로 올렸다. 버전 `a9538f5f-8fe1-4d02-b225-56457a0067f0`. `/ko` 200, 서명 없는 웹훅 400.
- 2026-10-11 사용자 확인: 테스트 결제한 궁합 화면(`/ko/match/WhqlQpSZ`) 맨 아래에 계약 내용이 보인다.
- 2026-10-11 환불 리허설(사용자가 모바일이라 에이전트가 대신 실행). 포트원 테스트 비밀은 `apps/web/.dev.vars`(`PORTONE_CHANNEL_TYPE=TEST`)를 `node --env-file` 로 읽혀 셸 기록과 명령줄에 남기지 않았다.
  - dry-run: `node --env-file=apps/web/.dev.vars scripts/ops/refund.mjs 230f2122-… --reason "TASK-6 리허설" --remote --env dev` → 포트원 상태 PAID, 채널 TEST, 1000 KRW, 대상 `match-deep/WhqlQpSZ`, 종료 코드 0.
  - 실행: 같은 명령에 `--execute` → "포트원 취소가 끝났다", "D1 에 환불 시각을 남겼다", 종료 코드 0. TASK-4 impl 에서 사람 확인으로 남긴 두 가지(포트원 취소 API 실물, wrangler D1 출력 파싱)가 이걸로 통과했다.
  - 재실행 dry-run 은 `already_refunded` 로 거절(종료 코드 2).
  - 개발 D1 `refunded_at` = `2026-10-11T08:46:00.328Z`. 몇 분 뒤 다시 조회해도 같은 값이라 취소 웹훅이 와도 덮어쓰지 않았다. 웹훅이 실제로 왔는지는 Worker 로그를 보지 못해 확인하지 못했다.
  - 재잠금: 비소유자 브라우저로 받은 `/ko/match/WhqlQpSZ` 에 유료 리포트 제목 "궁합 상세"가 없고 결제 확인 칸이 다시 나온다.
  - 대조: `reconcile-payments.mjs --from 2026-10-11T00:00:00+09:00 --remote --env dev` → 기간 안 포트원 결제 완료 0건, D1 에 없는 결제 없음, 종료 코드 0.

## 3. 배포 범위 (2026-10-10 확인)

- 운영은 2026-10-09 배포본(`0a646b5` 에 방문 통계 `4717ac3` 내용을 얹은 것)이다. `git log 0a646b5..main --no-merges` 는 133커밋이었다(2026-10-10 기준, 그 뒤 TASK-9 문서 커밋이 더해졌다).
- 운영 Worker 에 포트원 값 네 개가 있으므로 새 코드는 배포 즉시 포트원 LIVE 결제다. 지금 운영의 무료 열기는 배포와 함께 닫힌다.

## 4. 운영 `OWNER_SECRET` (2026-10-11 확인)

- `wrangler secret list` 결과 이름 다섯 개: `OWNER_SECRET`, `PORTONE_API_SECRET`, `PORTONE_CHANNEL_KEY`, `PORTONE_STORE_ID`, `PORTONE_WEBHOOK_SECRET`.
- `OWNER_SECRET` 이 있다. `PORTONE_CHANNEL_TYPE` 이 없어 채널은 LIVE 다. `PAYMENT_MODE` 가 없다(V3 의 바인딩 조건과 맞음).

## 5·6. 포트원 LIVE 비밀과 콘솔 웹훅

- 2026-10-10 사용자가 LIVE 비밀 네 개를 넣었고 콘솔 웹훅을 결제모듈 V2 `2024-04-25` 로 설정했다(TASK-6 Notes).
- 남은 일(사람): 배포 뒤 콘솔에서 웹훅 테스트 전송을 보내 운영이 200 으로 답하는지 본다.

## 7. 운영 D1 이관

- 2026-10-11 대기 목록(`wrangler d1 migrations list crossfate-db --remote`): `0003_purchase_payment_unique.sql`, `0004_purchase_consent.sql`.
- 2026-10-11 중복 결제 아이디 조회(읽기 전용): `purchases` 41행, `payment_id` 가 있는 행 0, `settled = 1` 인 행 0, 두 번 이상 나온 결제 아이디 0. 0003 의 부분 unique 인덱스가 걸릴 행이 없다.
- 2026-10-11 적용 전 북마크(`wrangler d1 time-travel info crossfate-db`): `0000005d-00000000-00005101-d835140d75e4f7a6355c0c4f15d3676f`. 되돌릴 때는 `wrangler d1 time-travel restore crossfate-db --bookmark=<위 값>`.
- 2026-10-11 사용자 승인 뒤 `corepack pnpm d1:remote` 로 0003·0004 를 적용했다. 두 파일 모두 상태 표시가 완료로 바뀌었다.
- 적용 뒤 확인:
  - `pragma_table_info('purchases')` 에 `consented_at` 이 있다.
  - `pragma_index_list('purchases')` 에 `purchases_payment_id_unique` 가 있다.
  - 행 수는 41 그대로다.
  - `migrations list` 는 "No migrations to apply" 다.
  - 옛 코드인 운영 `/ko` 가 200 으로 답했다. 웹훅 주소는 아직 404 다(결제 이전 배포본).

## 8. 배포

- 2026-10-11 사용자 승인 뒤 배포했다. 약관 적용일 2026-10-23 은 배포일부터 12일 남았다.
  - 배포 전 운영 버전(되돌릴 지점): `f4df6d70-8b7b-4a6e-ada4-a508f2eebab9`(2026-10-10 비밀 변경). 되돌리기는 `wrangler rollback f4df6d70-8b7b-4a6e-ada4-a508f2eebab9`.
  - `origin/main` `ed824ad` 를 별도 worktree 에서 `corepack pnpm cf:deploy` 로 올렸다. 메인 체크아웃에 다른 세션의 미푸시 커밋이 있어 피했다. 운영 버전 `026f76f2-3539-437c-a895-67c7797075f3`, 바인딩은 `DB (crossfate-db)`·`ASSETS` 둘이다.
- 배포 뒤 확인:
  - `https://crossfate.app/ko` 200.
  - 서명 없는 `POST /api/payment/webhook` 400. 포트원 모드다(설정이 빠졌으면 404).
  - 운영 주소 응답에 `X-Robots-Tag` 가 없다.
  - 푸터에 대표·주소·사업자등록번호가 나온다. 통신판매업 신고번호 칸은 신고번호를 기다리는 중이라 비어 있다.
  - `wrangler secret list` 이름 다섯 개 그대로, `PAYMENT_MODE` 없음(V3 의 바인딩 조건).
- 2026-10-11 에이전트 운영 점검(사용자 요청). 세션 스크래치의 Playwright 스크립트로 결과 하나를 만들어 결제창까지 열고 그 결과를 지웠다. 카드 정보는 넣지 않았다. 10개 항목 모두 통과.
  - 결과 `Xfw2dI1O` 생성. 결과 페이지 `meta robots` 가 `noindex, nofollow`.
  - 결제 구획: "인생 흐름 상세 리포트"·"1,000원" 안내가 있고 개발용 안내("아직 결제 수단이 연결되지 않았습니다")가 없다. 구매자 이름·휴대폰·이메일 칸과 "결제하고 열어보기" 버튼이 보이고 푸터에 사업자등록번호가 있다(V3 의 화면 조건).
  - 테스트 값(이름 "점검", `01000000000`, `smoke@example.com`)을 넣고 확인 칸을 체크해 누르자 거절 없이 KG이니시스 결제창이 떴다. 상품명 "인생 흐름 상세 리포트", 결제금액 1,000원. 요청이 `checkout-service.prod.iamport.co`·`stdpay.inicis.com`(운영 결제창. 테스트 채널이면 `stgstdpay`)으로 갔다. 카드 단계 전에 닫았다.
  - 같은 브라우저에서 "결과 지우기" → `/deleted`, 다시 열면 404. 운영 D1 조회: 그 결과 0행, 그 대상의 구매 행 0, 결제 아이디가 있는 구매 행 0. 콘솔 오류 0건.
  - 포트원에는 이 시도가 결제 대기(READY) 한 건으로 남을 수 있다. 포트원 MCP 로 보려 했으나 이 기기 브라우저 로그인이 필요해 확인하지 못했다.
- 2026-10-11 사용자 실카드 결제와 콘솔 취소. 사용자가 운영에서 새 결과를 만들어 인생 흐름 상세 리포트를 실카드로 결제했다. 이어서 포트원 콘솔에서 취소하고 웹훅을 다시 보냈다.
  - V1: 운영 D1 `purchases` 행 `T0O3qUSO` — `product_id` `luck-deep`, 대상 `I19zMbXY`, `settled = 1`, 금액 1000, 결제 아이디 앞 8자 `38290f64`, `paid_at` `2026-10-11T12:27:58.461Z`, `consented_at` `2026-10-11T12:27:38.649Z`.
  - V2: 같은 행 `refunded_at` `2026-10-11T12:28:50.000Z`(결제 52초 뒤). 콘솔 취소라 환불 스크립트가 아니라 취소 웹훅이 남긴 값이다. 초 단위인 것은 웹훅 처리 시각을 초로 받아 쓰기 때문이다(`webhookOutcome.ts` 의 `new Date(nowSeconds * 1000)`). 웹훅을 다시 보낸 뒤에도 값이 하나 그대로라 덮어쓰지 않았다. 재전송이 실제로 닿았는지는 Worker 로그를 보지 못해 확인하지 못했다.
  - 재잠금: 비소유자 브라우저로 받은 `/ko/result/I19zMbXY` 에 상세 리포트 제목("10년 단위 흐름 상세")이 없고 결제 확인 칸이 다시 나온다.
  - 환불 스크립트(`--execute`)로 하는 V2 경로는 운영에서 돌리지 않았다. LIVE API 비밀이 이 기기에 없다. 같은 스크립트는 개발 서버 리허설(2번)에서 통과했다.
- 2026-10-11 사용자 확인: 포트원 콘솔에서 다시 보낸 웹훅 전송 기록이 성공으로 찍혔다(V5 의 웹훅 200 조건). 카드사 취소 알림을 받았다(시각은 따로 적지 않음).
- 사용자가 결제한 화면을 새로고침하자 상세 리포트가 사라졌다고 알렸다. 운영 D1 에는 결과 `I19zMbXY` 가 남아 있고(결과 1행, 궁합 0, 구매 1행) 비소유자로 열면 무료 결과와 다시 잠긴 결제 칸이 나온다. 사라진 것은 환불로 다시 잠긴 리포트 본문이다.
- 2026-10-11 V4: 사용자가 결제한 브라우저에서 "이 결과 지우기"로 `I19zMbXY` 를 지웠다. 운영 D1 에서 결과 0행, 궁합 0행, 그 대상의 구매 행 1행(보존). 그 주소는 404 화면("This page could not be found")을 보인다. 에이전트 점검용 결과 `Xfw2dI1O` 는 앞서 지웠다.

## 판정 (2026-10-11)

| 검증 | 판정 | 근거 |
|---|---|---|
| V1 실카드 결제 | 충족 | 8절 운영 D1 행 `T0O3qUSO`: `settled = 1`, 금액 1000, 결제 아이디 있음. 리포트와 계약 내용이 열린 것은 사용자가 화면에서 확인 |
| V2 취소 | 충족(경로 다름) | 포트원 콘솔 취소 → 취소 웹훅이 `refunded_at` 기록, 화면 재잠금, 재전송 뒤 값 그대로. task 문구의 "TASK-4 스크립트(`--execute`)로 취소"는 LIVE API 비밀이 이 기기에 없어 운영에서 돌리지 않았고 같은 스크립트는 개발 서버 리허설(2절)에서 통과했다. 카드사 취소 알림은 받았고 시각은 적지 않았다 |
| V3 개발용 안내 없음·사업자 정보·`PAYMENT_MODE` 없음 | 충족 | 8절 에이전트 운영 점검과 `wrangler secret list` |
| V4 확인용 결과·개인정보 지움 | 충족 | 위 V4 줄. 구매 기록만 남음 |
| V5 기록·웹훅 200 | 충족 | 이 파일. 콘솔 웹훅 재전송 성공은 사용자 확인 |
