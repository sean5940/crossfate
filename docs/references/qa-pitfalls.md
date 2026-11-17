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

## 색·이미지

- **옅은 gold 면 위에 불투명 `gold` 글자는 4.41:1 이라 대비 기준(4.5:1) 아래다.** 흰 카드 위 라벨은 `gold-soft`(7.52:1), 문장은 불투명 `text`(14.74:1)로 쓴다.
- **공유 이미지 그라데이션을 `transparent` 로 끝내면 바탕이 탁한 회색이 된다.** `transparent` 는 투명한 검정이라 렌더러가 그 사이를 검정 쪽으로 섞는다. 같은 색의 알파 0 값으로 끝낸다(`pastelFade`).

## 결제·구매 판정

- **개발용 결제는 `settled=0` 이고 `payment_id` 가 있는 행을 남긴다.** 결과·궁합 화면은 이 행으로 본문을 연다. 결제 화면이 다른 판정을 쓰면 산 것을 다시 팔려 든다. 두 쪽 모두 `legacyBodyOpen` 하나를 쓴다. 같은 판정을 두 곳에서 따로 구현하지 않는다.
- **`purchases` 는 시도 기록이 아니다.** 결제 확인(confirm) 뒤에만 행을 쓴다. 결제 시작(`apps/web/lib/purchase.ts` 의 `prepare`)은 `paymentId` UUID 만 만들고 D1 에 쓰지 않는다. 그래서 결제 시작·시도 수는 D1 으로 잴 수 없다. 포트원 콘솔과 GA4 `purchase_button_click` 으로 본다. age-limit-off 가 MET-02(결제 시작 수)를 잴 수 없다고 정한 근거다.

## 운영 응답 헤더

- **`Permissions-Policy` 를 붙이는 코드는 저장소에 없다.** `worker.ts` 의 `noindexOffProduction` 은 `X-Robots-Tag` 만 붙이고 `public/_headers` 는 `Cache-Control` 뿐이다. 2026-11-17 운영 `/`·`/ko` 응답에도 이 헤더가 없어 흔들기 센서(가속도계·자이로)를 막지 않는다. Cloudflare 영역 설정에서 헤더를 더하면 이 판단이 바뀐다.
