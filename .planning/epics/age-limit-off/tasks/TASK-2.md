<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-17
status: done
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
evidence: verify-age-limit-off-TASK-2-906041f5b004
---

# TASK-2: 약관·처리방침의 만 14세 미만 문장을 한국어판에서 지우고 영어판은 만 13세 문장으로 바꾸며, 개인 결과 결제 화면 둘에 같은 미성년자 결제 취소 안내를 두고, 판정 집계 명령 `age-judgment-tally` 를 읽기 전용으로 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-age-limit-off-004(약관·처리방침 나이 문장), 006(판정 집계 명령), 007(결제 화면 미성년자 취소 안내). 화면 UX-age-limit-off-02·03.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어판 약관·처리방침(이전 판 보기 글 포함)에 만 14세 미만 제한·법정대리인 동의 문장이 없고 영어판은 「Children under 13 may not use this service.」 를 담는다. luck-deep·year-deep 결제 화면이 결과 나이와 상관없이 같은 미성년자 결제 취소 안내를 결제 버튼 앞에 한 번 보인다. 운영자는 `age-judgment-tally --from --to` 로 기간과 숫자 셋만 받는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 약관(ADR-0036 2.5, `context/TASK-2.md` 1절, 지울 원문은 `context/TASK-0a.md` 5절 (사)): `apps/web/i18n/legal/KR.ko.json`(ko 가 고를 수 있는 판 전부, 이전 판 보기 글 포함), `apps/web/i18n/legal/GLOBAL.en.json`(그리고 `impl/TASK-0a.md` 가 영어 나이 문장 원천이라 적은 `global-en-clauses.json` 등), 영어 나이 문장을 `data-ux-key="ux.age_limit_off.02.age_clause"` 요소로 그리는 약관·처리방침 렌더 컴포넌트. 나이 문장만 담은 조항은 조항째 지우고 뒤 번호를 당긴다. 시행일·개정일(`updatedAt`)·「…의 변경」 조항의 적용일과 바뀐 내용 글은 올리지도 고치지도 않는다(2026-11-17 CR). `pickLegalEdition`·판 id 는 그대로다.
  - 조항 번호를 당긴 결과로 바뀌는 곳(2026-11-17 CR, ADR-0036 2.5·7절 첫째 꼴): `apps/web/components/reactions/privacy-placement.ts` 의 `REACTION_PLACEMENT["KR.ko"]` 값만 `{ clauseCount: 14, insertBefore: 4 }` → `{ 13, 3 }`(실제 칸 이름은 그 파일대로), `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts` 의 「새 판 적용일 전/뒤 … 5번이며 …」 `it.each`(지금 28~39행)에서 번호 숫자만 `4.`·`5.`·`6.`·`15.` → `3.`·`4.`·`5.`·`14.`, 제목의 「5번」 → 「4번」. 같은 파일의 다른 시험과 조항 제목 글자는 그대로다. 같은 디렉터리 `privacy-placement.test.ts` 는 판 파일 조항 수와 견주므로 고치지 않는다.
  - TASK-0a 의 판 파일 낱말 단언(2026-11-17 CR, 7절 둘째 꼴): `apps/web/server/age-gate/__tests__/age-gate.test.ts` 138행의 `expect(all.some((text) => text.includes(phrase)), phrase).toBe(true)` 를 `toBe(false)` 로 뒤집고 그 위 123행 주석 한 줄을 지금 뜻(판 파일에 지운 낱말이 남지 않는다)으로 고친다. 이 파일의 다른 줄과 `apps/web/server/age-gate/` 의 다른 파일은 고치지 않는다.
  - 결제 화면(ADR-0036 2.6, `context/TASK-2.md` 2절): `apps/web/components/checkout/CheckoutScreen.tsx`(미성년자 안내 `p` 에 `ux.age_limit_off.03.minor_cancel_notice`), `apps/web/components/checkout/checkout-page.tsx`(ko 값 원천을 `MINOR_CANCEL_NOTICE_KO` 로), `apps/web/components/checkout/minor-notice.ts` 의 `periodCheckoutMinorNotice`, `apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx`(선택 칸 `minorNotice?`), year-deep 결제 화면이 그 값을 넘기는 곳.
  - year-deep 결제 폼의 Key 없는 미성년자 안내 줄(2026-11-17 CR): `apps/web/components/premium/CheckoutForm.tsx`(지금 357행 `{!screen && <p …>{t.minorsNote}</p>}` 근처)에서 year-deep 화면일 때만 그 줄을 그리지 않는다. week-deep 화면과 `premium/SaleCheckoutForm.tsx` 는 그대로다. 결과로 year-deep 화면 본문에 `MINOR_CANCEL_NOTICE_KO` 가 블록 안 Key 요소 한 번만 나온다. 앞 에픽 단위 시험이 year-deep 폼에서 그 글자를 찾으면 단언을 지우지 않고 대상만 Key 요소로 옮긴다(7절 넷째 꼴, 글자 기대값 그대로).
  - 앞 에픽 단위 시험(2026-11-16 CR, 7절 셋째 꼴): `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 `it.each` 를 상품별 기대로 나눈다. week-deep 기대 목록은 글자 그대로 두고, year-deep 기대 목록은 지금 열 Key 와 순서를 그대로 둔 채 `ux.fortune_calendar.04.product_description` 과 `ux.fortune_calendar.04.delivery_method` 사이에 `ux.age_limit_off.03.minor_cancel_notice` 하나만 끼운다. 같은 파일의 다른 시험(금액·대상·숨은 입력·`data-*`·체크 칸, 지금 75~107행)은 고치지 않는다.
  - 판정 집계(ADR-0036 2.8, `context/TASK-2.md` 3절): `apps/web/server/metrics/judgment-tally-source.ts`(D1·파일 구현, `select` 만, 궁합 상대·그룹 참여 결과와 표지 결과 빼기는 3절 「S4a 주」), `apps/web/server/metrics/judgment-tally.ts`(`computeJudgmentTally`·`formatJudgmentTally`), `apps/web/scripts/ops/age-judgment-tally.ts`(CLI, ADR-0018 운영 스크립트 꼴), 단위 시험 `apps/web/server/metrics/__tests__/judgment-tally.test.ts`(ADR-0036 6절 이름 셋).
- 명시적 제외 (non-goals): 거절 판정·스위치·폼·연기 시험·GA4(TASK-1, done). `apps/web/server/age-gate/` 의 소스 파일과 `ui.json`(위 `age-gate.test.ts` 두 줄만 예외). `apps/web/server/metrics/conversion-source.ts`(ADR-0018 지표 정의는 그대로). `apps/web/lib/__tests__/legal.test.ts`(날짜 단언 그대로). 인수 시험 경로와 골든(epic-20261102 TC-018·040 준비 줄은 TASK-0d 가 했다). 시행일·개정일 올리기, 개정 공지·이전 판 보존 장치(다음 증분). `LEGAL_AGE_PHRASES`·`MINOR_CANCEL_NOTICE_KO` 값(TASK-0a 가 정했다). `PeriodCheckoutMessages` 꼴. `premium/SaleCheckoutForm.tsx`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 약관·처리방침의 나이 밖 조항·조항 제목과 수집 항목 문장, 날짜·「바뀐 내용」 글, 미성년자 결제 취소 문장(KR·GLOBAL 결제 조항), luck-deep 결제 화면 블록 순서(`CHECKOUT_BLOCK_ORDER`)와 문구, year-deep 결제 화면의 다른 요소 순서·Key, week-deep 결제 화면(맨 위 안내 줄 포함, 요소를 더하지도 빼지도 않는다), 판매 갈래 결제 폼, epic-20261104 결제 시험(`integration_test/acceptance/epic-20261104/support/copy.ts` 의 `minorNotice` 글자), ADR-0018 전환율 스크립트, 반응 기록 조항의 제목과 자리(번호만 당겨진다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: `impl/TASK-0a.md` 의 확인 기록((사) 판 파일과 지울 원문, (아) 결과·궁합·그룹 표와 생년월일 JSON 경로, (자) 결제 시작 행, (차) year-deep 결제 화면을 통째로 견주는 시험).
  - (자) luck-deep 결제 시작 행: 2026-11-15 CR 로 닫혔다. 집계는 `PAYMENT_START_MEASURABLE`(`false`)을 `paymentStartMeasurable` 로 넘겨 셋째 숫자를 「잴 수 없음」 으로 내고 결제 코드는 바꾸지 않는다.
  - (아) 가 그룹 참여 결과를 가를 칸이 없다고 적었으면 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0036 2.8, CR).
  - 앞 에픽 시험 기대값: ADR-0036 7절 「앞 에픽 시험」 이 허용하는 꼴 넷으로만 고친다. (1) 지운 조항 뒤 번호 숫자를 하나씩 당기기, (2) 지운 나이 문장이 있다는 단언을 없다는 단언으로 뒤집기, (3) 새 안내 Key 하나를 제자리에 끼우기, (4) year-deep 폼 맨 위 미성년자 안내 줄을 가리키던 단언의 대상을 블록 안 Key 요소로 옮기기(글자 기대값 그대로). 조건은 단언을 지우지 않고 단언 수를 줄이지 않으며 나이 문장 밖 글자 기대값을 고치지 않는 것이다. 2절에 이름을 적은 세 시험 파일이 이 꼴의 알려진 대상이다. 그 밖의 앞 에픽 단위 시험이 같은 까닭으로 빨개지면 이 넷 가운데 하나일 때만 같은 방식으로 고치고 PR 본문에 파일마다 바꾸기 전·뒤 기대값을 적는다. 넷 밖의 수정이 필요하거나 그 시험이 인수 시험 경로(`test/`·`integration_test/`, QA 소유)에 있으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
  - 날짜: 이번 증분은 시행일·개정일을 올리지 않으므로 `legal.test.ts` 와 날짜 단언은 그대로 green 이어야 한다. 날짜를 올려야만 통과하는 시험이 보이면 멈춘다.
- 이 task 는 TASK-1(done)과 파일이 겹치지 않는다(INDEX 3절). `age-gate.test.ts` 는 TASK-0a 가 이 task 몫이라 적어 둔 두 줄만 고친다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-00[467]"` 에서 TC-age-limit-off-004·006·007 이 통과하고 건너뜀이 0 이다(integration).
- [ ] V2: `corepack pnpm test apps/web/server/metrics` 에서 `judgment tally counts`·`judgment tally output has period and three numbers only`·`judgment tally source is read only` 가 통과하고 건너뜀이 0 이다. 같은 파일에 CLI 본체가 인자 빠짐과 `from >= to` 에 종료 코드 1 을 내고 그 오류 줄에 행 값이 없는지 보는 `it` 하나를 더해 통과한다. `git grep -n "PAYMENT_START_MEASURABLE" -- apps/web/scripts/ops/age-judgment-tally.ts` 가 한 줄 이상이다(CLI 가 상수를 넘긴다). PR 본문에 `listPersonalResultBirths` 의 SQL 을 그대로 적는다.
- [ ] V3: `corepack pnpm test apps/web/components/fortune-calendar apps/web/components/reactions apps/web/components/premium apps/web/lib/__tests__/legal.test.ts apps/web/server/age-gate` 의 실패가 0 이다. 그 가운데 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 의 week-deep·year-deep 두 경우(year-deep 은 `ux.age_limit_off.03.minor_cancel_notice` 를 `product_description` 과 `delivery_method` 사이에 단언), reaction-privacy-page 의 「… 4번이며 …」 두 경우, `privacy-placement.test.ts`, `legal.test.ts` 날짜 단언이 통과한다. `corepack pnpm test test/acceptance/epic-20261102 test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 의 실패가 0 이다(TC-epic-20261102-018·040 은 TASK-0d 준비 줄로 green, 결제 안내 글자 무변경). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 `age-limit-off` 디렉토리 밖 실패 시험 목록이 이 task 를 시작한 epic root 에서 돌린 목록과 같다(새 실패 0). PR 본문에 두 목록의 수를 적는다.
- [ ] V4: diff 범위(기준은 epic root `epic/age-limit-off`).
  - `git diff --stat epic/age-limit-off -- test integration_test apps/web/server/age-gate apps/web/i18n/ko apps/web/i18n/en apps/web/server/metrics/conversion-source.ts apps/web/lib/__tests__/legal.test.ts apps/web/components/premium/SaleCheckoutForm.tsx ':!apps/web/server/age-gate/__tests__/age-gate.test.ts'` 출력이 비어 있다.
  - `git diff epic/age-limit-off -- apps/web/server/age-gate/__tests__/age-gate.test.ts` 의 바뀐 줄이 123행 근처 주석 한 줄과 `toBe(true)` → `toBe(false)` 한 줄, 둘뿐이다.
  - `git diff epic/age-limit-off -- apps/web/i18n/legal` 의 지운 줄(`-` 줄)이 모두 `context/TASK-0a.md` 5절 (사)·`impl/TASK-0a.md` 의 나이 문장·나이 조항 제목이거나 조항 번호 줄이다. `updatedAt`·적용일·「바뀐 내용」 글 줄은 지우거나 바꾸지 않는다. PR 본문에 지운 줄 수와 종류를 적는다.
  - `git diff epic/age-limit-off -- apps/web/components/reactions` 의 바뀐 줄이 `REACTION_PLACEMENT["KR.ko"]` 값 한 줄과 reaction-privacy-page 시험의 번호 숫자·제목 「5번」 줄뿐이고 단언 수가 같다.
  - `git diff epic/age-limit-off -- apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 바뀐 줄이 Key 순서 `it.each` 를 상품별 기대로 나누는 줄과 year-deep 기대 목록의 `ux.age_limit_off.03.minor_cancel_notice` 한 줄뿐이고, 지운 Key 가 0개이며 week-deep 기대 목록의 Key 와 순서가 바뀌지 않았다.
  - PR 본문에 고친 앞 에픽 시험 파일마다 바꾸기 전·뒤 기대값과 해당 꼴 번호(ADR-0036 7절 넷 가운데)를 적는다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/checkout --stack nextjs` 위반이 이 task 를 시작한 epic root 의 같은 명령보다 늘지 않는다.

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 새 글(영어 나이 문장, year-deep 안내)은 주변 글과 같은 본문 크기·색이다. 띠 칸·굵게·아이콘을 붙이지 않는다(UXDR-0029, `brief.md` 4.2·4.3절). year-deep 안내만 해요체다.
- 판정 집계에서 궁합 상대·그룹 참여 결과를 빼는 SQL 은 ADR-0018 전환율의 「개인 결과」 와 다르다. ADR-0036 2.8 이 「상대 입력이 개인 결과 표에 행으로 들어가면 같은 SQL 조건으로 뺀다」 고 정했고 AC-age-limit-off-006 픽스처(개인 결과 5)가 그 차이를 요구한다. 전환율 스크립트는 고치지 않는다.
- 2026-11-16 S4a 재계획: `period-checkout-screen.test.tsx` 충돌은 Product CR b9c985f(ADR-0036 2.6 CR 결과, 3절 Risks, 7절)로 닫혔다. 그 시험은 `apps/web/components/**/__tests__/` 단위 시험이라 인수 시험 경로(QA 소유)가 아니다.
- 2026-11-17 S4a 재계획(Product CR 2ba606c, S3 재승인 ADR-0036 blob 09c08c85·테스트 계획 blob 75e9a622): 아래 2026-11-17 blocked 사유의 넷(조항 번호 단언, `age-gate.test.ts` 와 V4 충돌, 시행일 시험, year-deep 맨 위 안내 줄 중복)이 ADR-0036 2.5·2.6 CR 결과와 7절 허용 꼴 넷으로 닫혔다. 고친 곳: 2절(번호 당김의 두 파일, `age-gate.test.ts` 두 줄, year-deep 맨 위 줄 빼기, 날짜 무변경, 이전 판 글도 지움), 3절(멈춤 조건을 허용 꼴 넷으로), V3(reactions·premium·legal.test·age-gate 시험 통과), V4(age-gate 예외 두 줄, 날짜 줄 무변경, reactions diff 범위, `legal.test.ts`·`SaleCheckoutForm.tsx` 빈 diff), `context/TASK-2.md`(새 원본 해시와 원문).
- 앞 시도의 구현: 판정 집계·결제 안내·약관 batch 는 Source 로컬 브랜치 `feat/age-limit-off-TASK-2-r2` 의 head `2deb187a` 에 있다(ADR-0036 N절 2026-11-17 CR). 워커는 `git log epic/age-limit-off..2deb187a` 와 `git diff epic/age-limit-off 2deb187a -- <경로>` 로 읽어 이 task 브랜치에 옮겨도 된다. 옮길 때 시행일·개정일을 올린 줄이 있으면 빼고(2026-11-17 CR) V4 범위를 다시 맞춘다. 그 브랜치를 그대로 PR 로 올리지 않는다(base 와 범위가 이번 명세와 다를 수 있다).
- 배포 체크리스트(ADR-0036 2.9, Source `.planning/epics/age-limit-off/deploy-checklist.md`)는 이 task 범위가 아니다(INDEX N절).
- 남은 위험: `LEGAL_AGE_PHRASES.ko.forbidden` 낱말이 남기는 결제 취소 문장에도 나오면 TC-004 가 빨개진다. 상수는 TASK-0a 소유라 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(`context/TASK-2.md` 1절 S4a 주). 지금 값에서는 `age-gate.test.ts` 139행이 이 충돌이 없음을 이미 단언한다.
- 남은 위험: CR 이 말한 year-deep 「맨 위」 안내 줄이 S4a 가 본 `CheckoutForm.tsx:357` 의 줄과 다른 곳에 있을 수 있다. 워커가 year-deep 결제 화면을 렌더해 그 줄을 찾고, year-deep 에서만 빼는 조건이 week-deep·판매 갈래 화면 글을 바꾸지 않는지 V3 의 premium·fortune-calendar 시험으로 본다.

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 멈춘 이유: year-deep 결제 화면 Key 순서를 통째로 견주는 `period-checkout-screen.test.tsx:54-73` 이 새 `ux.age_limit_off.03.minor_cancel_notice` 요소로 red 가 되는 것을 탐침으로 확인했다. task 3절·ADR-0036 2.6 의 멈춤 조건이다(기대값 수정 허용 여부를 CR  · 세션 9857844e-ef2d-47f1-bfbd-ac01dc283fdf · 기록: ultra_run_one (2026-11-16)

### blocked 사유 (2026-11-17)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 멈춘 이유: 처리방침 조항을 지우자 번호가 당겨져 앞 에픽 시험 reaction-privacy-page.test.ts:31-39 의 조항 번호 기대값을 고쳐야 하는데, ADR-0036 7절은 이런 수정이 필요하면 멈추고 CR 로 올리라고 정했다. age-gate.test.ts:138 과 V4 의 충돌, 시행일 시험 고정도 함께 사람이 정해야 한다. · 세션 94587468-d3ed-42a6-83bc-6b6f2ad72dd6 · 기록: ultra_run_one (2026-11-17)
