# 시험·QA 함정 (crossfate)

무인 워커가 2026-11-14~15 에 부딪힌 이 제품만의 함정이다. 러너 일반 함정(vitest 시간 한도, Playwright 헤더)은 `~/.ai-config/references/test-conventions.md`, OpenNext 산출물은 `~/.ai-config/references/infra/cloudflare-workers.md` 7절에 있다.

## 측정·점검 스크립트

- **이미 산 결과의 결제 주소는 결과 화면으로 넘어간다.** 시드가 P1 결과에 구매 기록을 넣어 두면 luck-deep 결제 주소를 열어도 결과 화면이 뜬다. 응답이 HTTP 200 이라 대비 점검(`apps/web/scripts/qa/contrast-audit.ts`)이 결과 화면을 재고 통과로 셌다. 결제 화면은 구매 없는 결과로 열고, 연 주소와 다른 경로로 넘어간 행은 실패로 센다. 짚은 자리 측정은 기본 목록과 `AUDIT_WATCH` 로 따로 둔다(epic-20261104 TC-047).
- **"기준 미달 0건"은 측정 범위 안에서만 뜻이 있다.** 접힌 구획을 `details` 로만 찾던 대비 점검은 `aria-expanded` 제목 버튼 구획을 늘 못 찾았다. 점검 도구를 고치면 옛 선택자로 되돌려 red 가 나는지 확인한다.
- **화면 글자 전체에서 문구를 찾는 단언은 다른 문장에 걸린다.** smoke 가 "10년 단위 흐름"을 화면 전체에서 찾았는데 성별 안내 문장에도 같은 말이 있어 구획이 없어도 통과·실패가 뒤바뀌었다. 구획 제목 버튼 개수처럼 구조로 단언한다.
- **첫 화면 측정은 load 직후 한 번만 재면 비어 있다.** `loading.tsx` 스트리밍 경계 뒤 본문이 load 뒤에 풀려 Key 요소 48건 중 20건이 비어 있었다. `waitFor({ state: "visible" })` 로 기다린 뒤 잰다. 로딩 표시를 없애 맞추면 TC-046(1초 안 로딩 표시)과 부딪힌다.

## 날짜·환경에 따라 바뀌는 화면

- **결제 고지는 2026-12-31 23:00 KST 에 해요체 새 판으로 바뀐다**(`apps/web/components/open-step/legal-editions.ts`). 옛 판 끝맺음을 글자 그대로 기다리는 smoke·시험은 그 뒤에 깨진다. 두 판에 공통인 구절까지만 본다.
- **홈 그룹 카드는 `isPhaseReleased("group")` 일 때만 나온다.** 이 표지가 꺼진 환경에서 그룹 카드를 기다리는 smoke 는 제품 회귀가 아니라 smoke 쪽 기대값이 틀린 것이다.

## 로캘

- **`locale === "en" ? "en" : "ko"` 꼴의 사전 폴백은 일곱 로캘(ja·zh-hant·zh-hans·th·vi·id·ar)에 한국어를 띄운다.** 결과·궁합 화면 문구는 `apps/web/i18n/result-screen.ts` 에 모으고 일곱 로캘 표를 `Record<Exclude<Locale, "ko" | "en">, …>` 타입으로 둔다. 로캘이나 키가 빠지면 타입 검사가 막는다.
- **문구 파일을 ko·en 에만 두면 `scripts/i18n/check-locale.mjs` 의 `skip` 집합에 그 이름을 넣는다.** 안 넣으면 나머지 로캘에 파일이 없다고 red 가 된다. 넣으면 영어 글에 한글이 남았는지 보는 점검에서도 빠진다. 그 점검은 해당 문구의 시험에서 따로 한다.

## 색·이미지

- **옅은 gold 면 위에 불투명 `gold` 글자는 4.41:1 이라 대비 기준(4.5:1) 아래다.** 흰 카드 위 라벨은 `gold-soft`(7.52:1), 문장은 불투명 `text`(14.74:1)로 쓴다.
- **공유 이미지 그라데이션을 `transparent` 로 끝내면 바탕이 탁한 회색이 된다.** `transparent` 는 투명한 검정이라 렌더러가 그 사이를 검정 쪽으로 섞는다. 같은 색의 알파 0 값으로 끝낸다(`pastelFade`).

## 결제·구매 판정

- **개발용 결제는 `settled=0` 이고 `payment_id` 가 있는 행을 남긴다.** 결과·궁합 화면은 이 행으로 본문을 연다. 결제 화면이 다른 판정을 쓰면 산 것을 다시 팔려 든다. 두 쪽 모두 `legacyBodyOpen` 하나를 쓴다. 같은 판정을 두 곳에서 따로 구현하지 않는다.
- **`purchases` 는 시도 기록이 아니다.** 결제 확인(confirm) 뒤에만 행을 쓴다. 결제 시작(`apps/web/lib/purchase.ts` 의 `prepare`)은 `paymentId` UUID 만 만들고 D1 에 쓰지 않는다. 그래서 결제 시작·시도 수는 D1 으로 잴 수 없다. 포트원 콘솔과 GA4 `purchase_button_click` 으로 본다. age-limit-off 가 MET-02(결제 시작 수)를 잴 수 없다고 정한 근거다.
- **옛 결제 흐름을 보는 시험은 무료 열기를 대역으로 끈다.** 지금은 무료 열기가 켜져 있어 결제 화면이 나오지 않는다. 시험에서 `@/server/paid-sale/free-open` 모듈을 대역으로 바꾼다.

## 배치를 바꾸는 변경

- **결과 페이지 배치를 바꾸면 그 페이지를 통째로 견주는 골든·스냅숏이 함께 깨진다.** 배치 속성과 격자 클래스를 견주는 시험(TC-global-launch-023)도 red 가 된다. 2026-11-22~24 TASK-25(폭 1024 이상 두 단 배치)에서 head 에서만 실패한 5건 중 4건이 통째 골든이었다. 엔지니어 task 는 이 시험을 고치지 않고 `TEST_FIX` 로 넘긴다. 골든 다루는 법은 `acceptance-goldens.md` 에 있다.

## 부하에서 흔들리는 시험

- **병렬 워커가 도는 부하에서는 단위 시험 `messageKeys.test.ts`·`leak.test.ts` 가 5초 한도를 넘겨 red 가 된다.** 두 파일만 따로 돌리면 통과한다(2026-11-22 epic-20261116-i3 TASK-0d, 게이트 두 회차). red 가 이 둘뿐이면 따로 다시 돌려 부하 탓인지 가른다.
- **인수 시험 `TC-epic-20261104-027` 은 전체 실행에서 가끔 실패하고 그 파일만 돌리면 통과한다**(2026-11-22~24 TASK-25). 기준 실패 목록은 건수가 아니라 이름으로 견준다.

## 개발 서버와 시험 환경

- **시험 중 뜬 `next dev` 가 `apps/web/tsconfig.json` 을 다시 쓴다.** 작업트리가 더러워지니 커밋하지 말고 원래 판으로 되돌린다(2026-11-28 result-expectation-gap-2 TASK-0d, 세 세션).
- **같은 `apps/web` 에 `next dev` 를 둘 띄우면 둘째가 종료 1 로 죽는다.** 같은 TASK-0d 는 브라우저 시험 파일 셋에 프로세스 간 잠금을 둬 차례로 돌게 했다.
- **jsdom 환경에서는 시험 도움 모듈의 file URL 이 풀리지 않는다.** 그 시험만 node 환경으로 바꾸고 HTML 은 JSDOM 으로 직접 읽는다(2026-11-27 epic-20261116-i4 TASK-2). 경로 계산은 jsdom 의 `URL` 대신 문자열로 한다.
- **스크립트를 node 로 바로 돌리면 확장자 없는 import 가 풀리지 않는다.** `.ts` 를 붙인다(result-expectation-gap-2 TASK-0a).
- **jsdom 의 `Uint8Array` 는 Node 것과 다른 클래스다.** 공유 이미지처럼 바이트를 넘기는 코드는 jsdom 시험에서 형 검사에 걸려 깨진다. 그림을 만드는 시험은 node 환경 파일로 나눈다(2026-12 newyear-screens).

## 오미쿠지·신년 운세 자료

- **새 오미쿠지 뽑기는 `omikuji_slips` 표에 쌓인다.** `apps/web/server/omikuji/d1-draw-store.ts` 의 `findDraw`·`listDrawRows` 는 옛 표 `omikuji_draws` 만 읽는다. 오늘 뽑은 쪽지를 찾는 시험·스크립트는 `findSlipByDay` 를 쓴다.
- **음력 변환은 없는 날짜를 넣어도 오류를 던지지 않는다.** `packages/engines/src/lunar` 는 29일까지인 달의 30일을 다음 날로 넘긴다. 입력을 받는 쪽에서 그 달의 날 수를 직접 검사한다.
- **세 언어 결과가 같으면 분포 검정에 합친 표본을 쓰지 않는다.** 같은 1,000건을 언어마다 세면 카이제곱 값이 세 배가 된다. 3,000건으로 합친 값 34.32 가 기준 33.72 를 넘어 거짓 red 가 났다. 한 언어의 1,000건으로 본다.

## 공개 주소를 늘리는 변경

- **새 공개 주소나 첫 화면 링크를 더하면 앞 에픽의 주소표 시험이 red 가 된다.** seo-geo-aeo 의 기대 주소표, `env.test.ts`, ko-omikuji 의 링크 단언이 함께 걸린다. 신년 쪽을 더할 때 10건이 red 였다(PR #1068). 계획 단계에서 이 시험을 고치는 QA task 를 함께 잡는다.

## 화면 확인

- **오미쿠지 결과·공유 주소는 뽑기 기록이 없으면 404 다.** 기록 없이 화면을 찍으면 404 화면이 찍혀 넘침 확인이 뜻을 잃는다(2026-11-22 epic-20261119-i2 TASK-2, 아홉 장 중 여섯 장). 뽑기 기록을 먼저 만든 뒤 찍는다.

## 운영 응답 헤더

- **`Permissions-Policy` 를 붙이는 코드는 저장소에 없다.** `worker.ts` 의 `noindexOffProduction` 은 `X-Robots-Tag` 만 붙이고 `public/_headers` 는 `Cache-Control` 뿐이다. 2026-11-17 운영 `/`·`/ko` 응답에도 이 헤더가 없어 흔들기 센서(가속도계·자이로)를 막지 않는다. Cloudflare 영역 설정에서 헤더를 더하면 이 판단이 바뀐다.
