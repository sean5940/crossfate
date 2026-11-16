<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-16
status: todo
epic-key: age-limit-off
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-age-limit-off-004, REQ-age-limit-off-006, REQ-age-limit-off-007, UX-age-limit-off-02, UX-age-limit-off-03]
tested-by: [TC-age-limit-off-004, TC-age-limit-off-006, TC-age-limit-off-007]
decided-by: [ADR-0036, UXDR-0029]
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/context/TASK-2.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 약관·처리방침의 만 14세 미만 문장을 한국어판에서 지우고 영어판은 만 13세 문장으로 바꾸며, 개인 결과 결제 화면 둘에 같은 미성년자 결제 취소 안내를 두고, 판정 집계 명령 `age-judgment-tally` 를 읽기 전용으로 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-age-limit-off-004(약관·처리방침 나이 문장), 006(판정 집계 명령), 007(결제 화면 미성년자 취소 안내). 화면 UX-age-limit-off-02·03.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어판 약관·처리방침에 만 14세 미만 제한·법정대리인 동의 문장이 없고 영어판은 「Children under 13 may not use this service.」 를 담는다. luck-deep·year-deep 결제 화면이 결과 나이와 상관없이 같은 미성년자 결제 취소 안내를 결제 버튼 앞에 보인다. 운영자는 `age-judgment-tally --from --to` 로 기간과 숫자 셋만 받는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 약관(ADR-0036 2.5, 지울 원문은 `context/TASK-0a.md` 5절 (사)): `apps/web/i18n/legal/KR.ko.json`(ko 가 고를 수 있는 판 전부), `apps/web/i18n/legal/GLOBAL.en.json`(그리고 `impl/TASK-0a.md` 가 영어 나이 문장 원천이라 적은 `global-en-clauses.json` 등), 영어 나이 문장을 `data-ux-key="ux.age_limit_off.02.age_clause"` 요소로 그리는 약관·처리방침 렌더 컴포넌트. 시행일 줄이 있으면 그 값만 올린다. `pickLegalEdition`·판 id 는 그대로다.
  - 결제 화면(ADR-0036 2.6): `apps/web/components/checkout/CheckoutScreen.tsx`(미성년자 안내 `p` 에 `ux.age_limit_off.03.minor_cancel_notice`), `apps/web/components/checkout/checkout-page.tsx`(ko 값 원천을 `MINOR_CANCEL_NOTICE_KO` 로), `apps/web/components/checkout/minor-notice.ts` 의 `periodCheckoutMinorNotice`, `apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx`(선택 칸 `minorNotice?`), year-deep 결제 화면이 그 값을 넘기는 곳.
  - 앞 에픽 단위 시험 하나(ADR-0036 2.6 의 2026-11-16 CR 결과, `context/TASK-2.md` 2절): `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 `it.each` 를 상품별 기대로 나눈다. week-deep 기대 목록은 글자 그대로 두고, year-deep 기대 목록은 지금 열 Key 와 순서를 그대로 둔 채 `ux.fortune_calendar.04.product_description` 과 `ux.fortune_calendar.04.delivery_method` 사이에 `ux.age_limit_off.03.minor_cancel_notice` 하나만 끼운다. 같은 파일의 다른 시험(금액·대상·숨은 입력·`data-*`·체크 칸, 지금 75~107행)은 고치지 않는다.
  - 판정 집계(ADR-0036 2.8): `apps/web/server/metrics/judgment-tally-source.ts`(D1·파일 구현, `select` 만, 궁합 상대·그룹 참여 결과와 표지 결과 빼기는 `context/TASK-2.md` 3절 「S4a 주」), `apps/web/server/metrics/judgment-tally.ts`(`computeJudgmentTally`·`formatJudgmentTally`), `apps/web/scripts/ops/age-judgment-tally.ts`(CLI, ADR-0018 운영 스크립트 꼴), 단위 시험 `apps/web/server/metrics/__tests__/judgment-tally.test.ts`(ADR-0036 6절 이름 셋).
- 명시적 제외 (non-goals): 거절 판정·스위치·폼·연기 시험·GA4(TASK-1). `apps/web/server/age-gate/` 와 `ui.json`(TASK-1 과 TASK-0a). `apps/web/server/metrics/conversion-source.ts`(ADR-0018 지표 정의는 그대로). 인수 시험 경로와 골든(epic-20261102 TC-018·040 준비 줄은 TASK-0d 가 했다). 개정 공지 장치를 새로 만들기. `LEGAL_AGE_PHRASES`·`MINOR_CANCEL_NOTICE_KO` 값(TASK-0a 가 정했다). `PeriodCheckoutMessages` 꼴.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 약관·처리방침의 나이 밖 조항과 수집 항목 문장, 미성년자 결제 취소 문장(KR·GLOBAL 결제 조항), luck-deep 결제 화면 블록 순서(`CHECKOUT_BLOCK_ORDER`)와 문구, year-deep 결제 화면의 다른 요소 순서·Key, week-deep 결제 화면(요소를 더하지 않는다), epic-20261104 결제 시험(`integration_test/acceptance/epic-20261104/support/copy.ts` 의 `minorNotice` 글자), ADR-0018 전환율 스크립트.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: `impl/TASK-0a.md` 의 확인 기록((사) 판 파일과 지울 원문, (아) 결과·궁합·그룹 표와 생년월일 JSON 경로, (자) 결제 시작 행, (차) year-deep 결제 화면을 통째로 견주는 시험). luck-deep 결제 시작 행이 없다는 (자)는 CR 로 닫혔다. 집계는 `PAYMENT_START_MEASURABLE`(`false`, TASK-0a 가 둔 값)을 `paymentStartMeasurable` 로 넘겨 셋째 숫자를 「잴 수 없음」 으로 내고 결제 코드는 바꾸지 않는다(ADR-0036 2.8 CR 결과, `context/TASK-2.md` 3절). (아)가 그룹 참여 결과를 가를 칸이 없다고 적었으면 이 task 는 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0036 2.8, CR). (차)의 시험(`period-checkout-screen.test.tsx` 의 Key 순서 `it.each`)은 2026-11-16 CR(Product b9c985f, ADR-0036 2.6 CR 결과·7절)로 닫혔다. 이 task 가 2절대로 year-deep 기대 목록에 새 Key 하나를 제자리에 끼우고 상품별로 나눈다. 그 밖의 앞 에픽 시험이 새 요소로 빨개지면 같은 자리에 같은 요소 하나를 끼우는 diff 일 때만 같은 방식으로 고치고, 다른 기대값 수정이 필요하거나 그 시험이 인수 시험 경로(`test/`·`integration_test/`, QA 소유)에 있으면 `BLOCK_REASON=spec_gap` 으로 멈춘다. 이 task 는 TASK-1 과 나란히 돌고 파일이 겹치지 않는다(INDEX 3절).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-00[467]"` 에서 TC-age-limit-off-004·006·007 이 통과하고 건너뜀이 0 이다(integration).
- [ ] V2: `corepack pnpm test apps/web/server/metrics` 에서 `judgment tally counts`·`judgment tally output has period and three numbers only`·`judgment tally source is read only` 가 통과하고 건너뜀이 0 이다. 같은 파일에 CLI 본체가 인자 빠짐과 `from >= to` 에 종료 코드 1 을 내고 그 오류 줄에 행 값이 없는지 보는 `it` 하나를 더해 통과한다. `git grep -n "PAYMENT_START_MEASURABLE" -- apps/web/scripts/ops/age-judgment-tally.ts` 가 한 줄 이상이다(CLI 가 상수를 넘긴다). PR 본문에 `listPersonalResultBirths` 의 SQL 을 그대로 적는다.
- [ ] V3: `corepack pnpm test apps/web/components/fortune-calendar` 의 실패가 0 이고 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 의 week-deep·year-deep 두 경우가 모두 통과한다(year-deep 은 `ux.age_limit_off.03.minor_cancel_notice` 를 `product_description` 과 `delivery_method` 사이에 단언). `corepack pnpm test test/acceptance/epic-20261102 test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 의 실패가 0 이다(TC-epic-20261102-018·040 은 TASK-0d 준비 줄로 green, 결제 안내 글자 무변경). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 `age-limit-off` 디렉토리 밖 실패 시험 목록이 이 task 를 시작한 epic root 에서 돌린 목록과 같다(새 실패 0, fortune-calendar year-deep 결제 시험 포함). PR 본문에 두 목록의 수를 적는다.
- [ ] V4: `git diff --stat epic/age-limit-off -- test integration_test apps/web/server/age-gate apps/web/i18n/ko apps/web/i18n/en apps/web/server/metrics/conversion-source.ts` 출력이 비어 있다. `git diff epic/age-limit-off -- apps/web/i18n/legal` 의 지운 줄(`-` 줄)이 모두 `context/TASK-0a.md` 5절 (사)·`impl/TASK-0a.md` 의 나이 문장·소제목이거나 조항 번호·시행일 줄이다(PR 본문에 지운 줄 수와 종류를 적는다). `git diff epic/age-limit-off -- apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 바뀐 줄이 Key 순서 `it.each` 를 상품별 기대로 나누는 줄과 year-deep 기대 목록의 `ux.age_limit_off.03.minor_cancel_notice` 한 줄뿐이고, 지운 Key 가 0개이며 week-deep 기대 목록의 Key 와 순서가 바뀌지 않았다(PR 본문에 두 기대 목록을 그대로 적는다).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/checkout --stack nextjs` 위반이 이 task 를 시작한 epic root 의 같은 명령보다 늘지 않는다.

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 새 글(영어 나이 문장, year-deep 안내)은 주변 글과 같은 본문 크기·색이다. 띠 칸·굵게·아이콘을 붙이지 않는다(UXDR-0029, `brief.md` 4.2·4.3절). year-deep 안내만 해요체다.
- 판정 집계에서 궁합 상대·그룹 참여 결과를 빼는 SQL 은 ADR-0018 전환율의 「개인 결과」 와 다르다. ADR-0036 2.8 이 「상대 입력이 개인 결과 표에 행으로 들어가면 같은 SQL 조건으로 뺀다」 고 정했고 AC-age-limit-off-006 픽스처(개인 결과 5)가 그 차이를 요구한다. 전환율 스크립트는 고치지 않는다.
- 2026-11-16 S4a 재계획: 위 blocked 사유(아래 소절)의 `period-checkout-screen.test.tsx` 충돌은 Product CR b9c985f(ADR-0036 2.6 CR 결과, 3절 Risks, 7절 CIC-0001 앞 에픽 시험 줄)와 S3 재승인 테스트 계획 5절로 닫혔다. 2절에 그 시험 파일을 범위로 더하고 3절 멈춤 조건을 CR 결과로 바꾸었으며 V3·V4 에 그 시험의 통과와 diff 범위를 더했다. 그 시험은 `apps/web/components/**/__tests__/` 단위 시험이라 인수 시험 경로(QA 소유)가 아니다(impl/TASK-0a.md 「TASK-2」 줄도 이 task 가 나눈다고 적었다).
- 배포 체크리스트(ADR-0036 2.9, Source `.planning/epics/age-limit-off/deploy-checklist.md`)는 이 task 범위가 아니다(INDEX N절).
- 남은 위험: `LEGAL_AGE_PHRASES.ko.forbidden` 낱말이 남기는 결제 취소 문장에도 나오면 TC-004 가 빨개진다. 상수는 TASK-0a 소유라 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(`context/TASK-2.md` 1절 S4a 주).

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 멈춘 이유: year-deep 결제 화면 Key 순서를 통째로 견주는 `period-checkout-screen.test.tsx:54-73` 이 새 `ux.age_limit_off.03.minor_cancel_notice` 요소로 red 가 되는 것을 탐침으로 확인했다. task 3절·ADR-0036 2.6 의 멈춤 조건이다(기대값 수정 허용 여부를 CR  · 세션 9857844e-ef2d-47f1-bfbd-ac01dc283fdf · 기록: ultra_run_one (2026-11-16)
