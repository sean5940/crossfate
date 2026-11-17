<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: age-limit-off
task-id: TASK-2
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/tasks/TASK-2.md
  - .planning/epics/age-limit-off/context/TASK-2.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
  - .planning/epics/age-limit-off/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 약관·처리방침의 만 14세 미만 문장을 한국어판에서 지우고 영어판은 만 13세 문장으로 바꾸며 개인 결과 결제 화면 둘에 같은 미성년자 결제 취소 안내를 두고 판정 집계 명령 `age-judgment-tally` 를 읽기 전용으로 만든다

## 판정 요약

멈춤 조건 셋(spec_gap)은 모두 성립하지 않았습니다. 근거는 셋입니다. (1) `impl/TASK-0a.md` (아)가 그룹 참여 결과를 가르는 칸을 적었습니다(`work_group_members.join_request_id is not null`). (2) `LEGAL_AGE_PHRASES.ko.forbidden` 은 `["만 14세 미만", "만 14세 미만 아동의 법정대리인"]` 입니다(`apps/web/server/legal/age-clause.ts:13`). 남길 결제 취소 문장(KR `만 19세 미만 이용자가 법정대리인의 동의 없이 …`, GLOBAL `… without the consent of a legal guardian …`)에는 이 두 낱말도 영어 낱말 셋도 없습니다. (3) `test/acceptance/open-to-unlock/support/legal-sentences.ts` 는 때 문장·청약철회 판정 도구뿐이고 나이 문장이 없습니다(전체 129줄을 읽었습니다).

- 만드는 것: 판정 집계(순수 계산과 D1·파일 읽기 소스와 운영 CLI와 단위 시험). 결제 화면 미성년자 취소 안내(luck-deep 은 속성 추가 year-deep 은 요소 추가 앞 에픽 단위 시험 한 개 분리). 약관 나이 문장 정리(한국어 삭제 영어 한 문장과 Key). 영향 파일 18개(신규 3개)와 batch 3개입니다.
- 지금 판정할 것(번호는 아래 미결 표와 같습니다):
  1. 시행일 값(`updatedAt` 과 「…부터 적용합니다」 줄)을 올리지 않습니다. task 2절과 ADR-0036 2.5 는 「시행일 줄이 있으면 그 값만 올린다」 고 했습니다. 그러나 `lib/__tests__/legal.test.ts:127,133,186,200,272-274,294-306` 이 날짜와 이전 판 목록을 글자로 고정합니다. 올리면 그 시험의 기대값을 고쳐야 하고 task 3절 규칙(그 밖의 기대값 수정이 필요하면 spec_gap)에 걸립니다. 올리지 않고 PR 본문에 적습니다.
  2. `apps/web/server/age-gate/__tests__/age-gate.test.ts:137-140` 의 scaffold 단언(`all.some(...)` 이 `true`)은 약관에서 낱말이 사라지면 red 가 됩니다. TASK-0a 가 시험 주석(`:123`)에 「TASK-2 가 함께 고쳐야 한다」 고 남겼습니다. 그런데 V4 는 `apps/web/server/age-gate` diff 가 비어야 한다고 적어 서로 충돌합니다. 그 한 단언만 `true` 에서 `false` 로 뒤집는 쪽으로 계획했습니다.
  3. year-deep 결제 화면에는 미성년자 안내가 이미 있습니다. `components/premium/CheckoutForm.tsx:357` 이 `screen` 이 없는 기간 상품 폼 맨 위(상품 이름 앞)에 키 없는 `p` 로 `paywall.minorsNote` 를 그립니다. ADR 과 brief 는 「새로 더함」 이라 전제했습니다. 그대로 요소를 더하면 TC-007 의 「본문에 정확히 한 번」 이 2 가 됩니다. year-deep 만 맨 위 줄을 빼고 블록 안 키 요소 하나로 옮깁니다. week-deep 과 group-deep 은 맨 위 줄이 그대로 남습니다.
  4. 범위 밖 파일 `components/reactions/privacy-placement.ts` 의 `KR.ko` 칸을 `{ clauseCount: 14, insertBefore: 4 }` 에서 `{ 13, 3 }` 으로 고칩니다. 한국어 처리방침 조항 하나를 지운 직접 결과이고 안 고치면 반응 기록 항목이 본문 끝으로 밀려 epic-20261102 TC-040 골든이 red 가 됩니다.
  5. 영어 처리방침 소제목 「Children under 14」 는 `under 14` 낱말 때문에 남길 수 없습니다. 「Children」 으로 바꿉니다(새 문구라 추정입니다).
  6. 한국어 이전 판(처리방침 셋과 이용약관 하나)의 나이 문장도 지웁니다. TC-004 가 `main` 전체를 세고 이전 판 접힘(`details`)도 `main` 안에 있기 때문입니다. 지울 줄은 `context/TASK-0a.md` 5절 (사)에 이미 적혀 있습니다.
  7. CLI 인자는 ADR-0036 6절의 `--from --to` 에 ADR-0018 꼴의 `--local` 또는 `--remote`(정확히 하나 필수)와 `--env` 가 더해집니다(`ops-period-cli.ts` 를 그대로 씁니다).
- 남은 위험: (a) 한국어 이전 판을 고치므로 「바뀌기 전 약관 보기」 의 옛 본문이 옛 그대로가 아닙니다(5절 R1). (b) 개인 결과 수는 연결 행이 지워지면 과대 집계됩니다(R5). (c) 셋째 숫자는 `PAYMENT_START_MEASURABLE=false` 라 늘 「잴 수 없음」 입니다(task 가 정한 값). (d) 약관 JSON 삭제는 구조 줄(`{` `}` 쉼표)을 동반해 V4 의 「지운 줄은 모두 나이 문장·소제목·번호·시행일」 을 글자 그대로 읽으면 어긋납니다(R6).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. 시행일 값을 올리지 않는 결정(task 2절·ADR-0036 2.5 와 다름) | Product(CR) 또는 사용자 | 올리려면 `legal.test.ts` 날짜 기대값 수정을 허용하는 CR 이 필요합니다. 아니면 올리지 않은 채로 승인합니다 |
| 2. `age-gate.test.ts` scaffold 단언 한 곳 수정과 V4 의 `apps/web/server/age-gate` 빈 diff 충돌 | Product(CR) 또는 사용자 | V4 예외로 그 파일 한 곳을 허용합니다. 아니면 TASK-0a 쪽에서 먼저 고친 뒤 이 task 를 다시 돌립니다 |
| 3. year-deep 맨 위 키 없는 안내 줄을 블록 안으로 옮김(ADR-0036 2.6 「새로 더함」 전제와 다름) | Product 또는 사용자 | 이동을 승인합니다. 맨 위 줄에 키만 다는 안은 brief 4.3절 순서(설명 뒤 제공 방법 앞)와 어긋납니다 |

## 1. 가정·전제

- A1: 시험 파일(`integration_test/acceptance/age-limit-off/task2-*.test.ts`)은 QA 소유라 고치지 않습니다. 세 시험이 import 하는 이름은 5절 끝 「export 계약」 과 같이 맞춥니다. 시험이 쓰는 기존 이름(`d1Store` `startPeriodPurchase` `createD1GroupStore` `createD1PurchaseStore` `runUnlockReportForTest` `unlockReportFormForTest` `createFreeResultForTest` `saveReading` `saveMatch`)은 모두 실재합니다.
- A2: Node 가 직접 읽는 파일(`judgment-tally*.ts` 와 `scripts/ops/age-judgment-tally.ts`)은 값 import 에 상대 경로와 `.ts` 확장자를 쓰고 `@/` 를 쓰지 않습니다(TASK-0a A3). 파일 저장소 모듈은 쓸 때 늦게 불러옵니다(`conversion-source.ts:99,123-127` 과 같은 꼴).
- A3: 운영 CLI 의 D1 은 `createReadonlyD1`(`ops-readonly-d1.ts`)로 감싸입니다. 그 대역은 `select` 한 문장만 받고 `bind(값)` 을 던집니다(`:18-25`). 그래서 소스의 SQL 은 모두 값 묶음 없는 리터럴 한 문장입니다. 상품 목록도 SQL 문자열에 넣습니다(코드 상수에서 오고 `/^[a-z0-9-]+$/` 가 아니면 던집니다).
- A4: 운영 D1 에 이관 0006(`work_group_members`)과 0009(`smoke_markers`)가 적용돼 있다고 봅니다. 근거는 live 한국어 처리방침(2026-11-06 판)이 직장 그룹 처리를 이미 적었고 전환율 스크립트가 같은 표지 표를 읽는다는 점입니다. 적용이 안 됐으면 `select` 가 표 없음 오류를 내고 CLI 는 `실패:` 한 줄과 종료 코드 1 로 끝납니다. Source 로는 확인할 수 없습니다(TASK-0a 리스크 4).
- A5: 한국어 약관이 고를 수 있는 판은 `KR.ko.json` 하나입니다(`lib/legal.ts:199` live 한 개이고 영어는 `GLOBAL.en.json` 공통 판). `payment-providers-revision.json` 과 `global-en-clauses.json` 에는 나이 문장이 없습니다(`impl/TASK-0a.md` 확인행 (사)). 약관 조항 번호는 렌더가 인덱스로 붙이므로(`page.tsx:156`) JSON 에서 조항을 지우면 뒤 번호가 자동으로 당겨집니다. 본문 안 상호 참조 숫자는 없습니다.
- A6: 새 화면과 컨테이너는 만들지 않습니다. 기존 화면에 요소 하나(year-deep)와 속성(luck-deep 과 영어 약관)을 더할 뿐입니다. 새 요소는 띠 칸·굵게·아이콘 없이 주변 글과 같은 크기와 색입니다(UXDR-0029 brief 4.2·4.3절).
- A7: 결과 나이를 읽어 안내를 바꾸거나 숨기지 않습니다. 두 화면 모두 상품 값만으로 그립니다(ADR-0036 2.6).
- A8: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 worktree 에 없기 때문입니다(`get_neighbors` 가 `graph.json not found`). 수정하는 export 의 호출처는 qmd 로 확인했습니다(5절 R4).

## 2. 영향 파일

모두 Read 또는 Glob 으로 실재를 확인했습니다. 신규 3개는 「신규」 로 적었고 부모 디렉터리 실재를 Glob 으로 확인했습니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/metrics/judgment-tally.ts` | 수정 | 스텁의 `computeJudgmentTally` 와 `formatJudgmentTally` 를 채웁니다. 상수 셋과 `JudgmentTallyResult` 는 그대로 | read |
| `apps/web/server/metrics/judgment-tally-source.ts` | 수정 | 스텁의 소스 셋(D1·파일·`getJudgmentTallySource`)을 읽기 전용으로 채웁니다. `JUDGMENT_TALLY_READ_COLUMNS` 와 행 타입은 그대로 두고 SQL 상수를 더합니다 | read |
| `apps/web/scripts/ops/age-judgment-tally.ts` | 수정 | 스텁 `main` 을 `parsePeriodArgs` 와 `runPeriodOps` 위에 채웁니다(`conversion-rate.ts` 꼴). `PAYMENT_START_MEASURABLE` 을 넘깁니다 | read |
| `apps/web/server/metrics/__tests__/judgment-tally.test.ts` | 신규 | ADR-0036 6절 이름 셋과 CLI `it` 하나 | read |
| `apps/web/components/checkout/CheckoutScreen.tsx` | 수정 | 미성년자 안내 `p`(`:53`)에 `data-ux-key={AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice}` | read |
| `apps/web/components/checkout/checkout-page.tsx` | 수정 | `:196` 의 `minorNotice` 를 ko 일 때 `MINOR_CANCEL_NOTICE_KO` 로 바꿉니다(글자는 같습니다) | read |
| `apps/web/components/checkout/minor-notice.ts` | 수정 | `periodCheckoutMinorNotice` 가 `year-deep` 이면 `MINOR_CANCEL_NOTICE_KO` 그 밖에는 `null` | read |
| `apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx` | 수정 | 선택 칸 `minorNotice?: string \| null`. 값이 있으면 `product_description` 바로 뒤 제공 방법 `h3` 앞에 키 `p` | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | `period` 칸에 `minorNotice?` 를 받아 블록에 넘기고 값이 있으면 `:357` 맨 위 안내 줄을 그리지 않습니다(client 컴포넌트) | read |
| `apps/web/components/fortune-calendar/PeriodCheckoutSection.tsx` | 수정 | server 컴포넌트에서 `periodCheckoutMinorNotice(product)` 를 `period` 에 넘깁니다(JSON 을 client 번들에 싣지 않으려고 여기서 만듭니다) | read |
| `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` | 수정 | `it.each`(`:54-73`)를 상품별 기대로 나눕니다. 다른 시험은 그대로 | read |
| `apps/web/components/fortune-calendar/__tests__/period-checkout-minor-notice.test.tsx` | 신규 | 상품별 안내 개수와 위치와 `periodCheckoutMinorNotice` 매핑(R3 의 회귀 막이). 위 시험 파일에 더하면 V4 가 막아 새 파일로 둡니다 | read |
| `apps/web/i18n/legal/KR.ko.json` | 수정 | 한국어 나이 문장과 조항 삭제(이용약관 2곳 처리방침 4판의 조항과 권리 문단, 3절 B3) | read |
| `apps/web/i18n/legal/GLOBAL.en.json` | 수정 | 이용약관 `:21` 을 `LEGAL_AGE_CLAUSE_EN` 한 문장으로. 처리방침 `:134-136` 을 소제목 「Children」 과 같은 한 문장으로. `:207` 문단 삭제 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 영어(공통 판) 문단이 `LEGAL_AGE_CLAUSE_EN` 이면 `p`(`:162`)에 `data-ux-key` 를 닙니다 | read |
| `apps/web/components/reactions/privacy-placement.ts` | 수정 | `REACTION_PLACEMENT["KR.ko"]` 를 `{13, 3}` 으로(미결 4) | read |
| `apps/web/server/age-gate/__tests__/age-gate.test.ts` | 수정 | scaffold 단언 `:137-140` 의 `true` 를 `false` 로 바꾸고 주석 `:122-123` 을 갱신합니다(미결 2) | read |
| `apps/web/lib/__tests__/legalAgeClause.test.ts` | 신규 | 판 파일 자료 시험. 한국어 전 판에 forbidden 낱말 0. 영어 두 문서에 age clause 문단 정확히 1과 영어 forbidden 0. KR.ko 처리방침 현재 판과 이전 판의 조항 수와 자리 | read |

참조만 하고 고치지 않는 파일: `apps/web/scripts/ops/ops-period-cli.ts`(인자와 실행 뼈대) `ops-readonly-d1.ts`(읽기 전용 D1 대역) `server/metrics/conversion-source.ts`(꼴 본보기) `server/metrics/period.ts`(`parsePeriod` `inPeriod`) `server/groups/file-group-db.ts`(`readDatabase`로 `groups.json` 읽기) `lib/db/file.ts`(`loadFileDb` `smokeMarkers`) `server/age-gate/age.ts`(`ageOnKst`) `lib/legal.ts`.

**손대지 말 것**(task 2절 non-goals 와 회귀 목록을 이어받습니다): `integration_test/**` 와 `test/**`(QA 소유이고 골든 포함). `apps/web/server/age-gate/*`(시험 파일 한 곳 예외는 미결 2). `apps/web/i18n/ko/ui.json` 과 `i18n/en/ui.json`. `server/metrics/conversion-source.ts`(ADR-0018 지표 정의). `LEGAL_AGE_PHRASES` 와 `MINOR_CANCEL_NOTICE_KO` 와 `PAYMENT_START_*` 값. `PeriodCheckoutMessages` 꼴과 `messages.ts`. `CHECKOUT_BLOCK_ORDER`. 약관과 처리방침의 나이 밖 조항과 수집 항목 문장. 미성년자 결제 취소 문장(KR 39·138·763·822행 GLOBAL 39·261행). week-deep 과 group-deep 결제 화면(요소 추가 금지 맨 위 안내 줄 유지). `integration_test/acceptance/epic-20261104/support/copy.ts` 의 `minorNotice` 글자. `lib/legal.ts` 와 `legal.test.ts`(날짜 값). `payment-providers-revision.json`. 결제 코드(`PAYMENT_START_MEASURABLE=false` 를 건드리지 않습니다).

## 3. Commit 로드맵

batch 는 승인과 리뷰 단위입니다. 한 batch 안에서 줄 수가 200 을 넘으면 워커가 괄호 안 순서대로 commit 을 나눕니다(TASK-0a 5절 리스크 1 과 같은 방식). 세 batch 는 서로 import 하지 않아 순서를 바꿔도 다른 batch 가 red 로 바뀌지 않습니다. 각 batch 는 자기 TC 를 red 에서 green 으로 바꿉니다(TC-006 은 batch 1 TC-007 은 batch 2 TC-004 는 batch 3).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 판정 집계 읽기 전용 명령(순수 계산 다음 소스와 CLI 순서로 commit) | `server/metrics/judgment-tally.ts` `server/metrics/judgment-tally-source.ts` `scripts/ops/age-judgment-tally.ts` `server/metrics/__tests__/judgment-tally.test.ts`(4개) | `corepack pnpm test apps/web/server/metrics` 에서 이름 셋과 CLI `it` 통과와 건너뜀 0. `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-006"`. 결함 종류(경계값·단위 변환·판정 순서·null 빈값)를 새로 써서 시험 파일이 같은 batch 에 있습니다 |
| 2 | 결제 화면 미성년자 취소 안내(luck-deep 속성 year-deep 요소 앞 에픽 단위 시험 분리) | `components/checkout/CheckoutScreen.tsx` `components/checkout/checkout-page.tsx` `components/checkout/minor-notice.ts` `components/fortune-calendar/PeriodCheckoutBlock.tsx` `components/premium/CheckoutForm.tsx` `components/fortune-calendar/PeriodCheckoutSection.tsx` `fortune-calendar/__tests__/period-checkout-screen.test.tsx` `fortune-calendar/__tests__/period-checkout-minor-notice.test.tsx`(8개 각 변경 5~30줄) | `corepack pnpm test apps/web/components/fortune-calendar` 실패 0. `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-007"`. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/checkout --stack nextjs` 위반이 base 와 같음. 화면 동작 판정(상품별 조건부 렌더)을 새로 써서 새 시험 파일이 같은 batch 에 있습니다. 파일 수는 5 를 넘지만 줄이 적고 한 책임입니다(R2) |
| 3 | 약관·처리방침 나이 문장(한국어 삭제 영어 한 문장과 Key 자리 표 scaffold 단언) | `i18n/legal/KR.ko.json` `i18n/legal/GLOBAL.en.json` `app/[locale]/legal/[slug]/page.tsx` `components/reactions/privacy-placement.ts` `server/age-gate/__tests__/age-gate.test.ts` `lib/__tests__/legalAgeClause.test.ts`(6개 JSON 은 삭제 위주 약 100줄) | `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-004"`. `corepack pnpm test apps/web/lib apps/web/components/reactions apps/web/server/age-gate` 실패 0. `corepack pnpm test test/acceptance/epic-20261102` 실패 0. 판정(forbidden 낱말 0 문단 정확히 1)을 새로 써서 `legalAgeClause.test.ts` 가 같은 batch 에 있습니다 |

### B1 구현 지침

- `computeJudgmentTally`(순수 import 는 `inPeriod` `ageOnKst` 상수):
  1. `results` 에서 `marked.has(id)` 인 것을 뺍니다(표지 수는 내지 않습니다).
  2. `inPeriod(createdAt, period)`(반열린 [S E))인 것이 `personalResults` 입니다.
  3. 그 가운데 `ageOnKst(birthDate, createdAt) < CHILD_AGE_LIMIT` 인 것이 `childResults` 입니다. 지금 시각이 아니라 결과의 만든 시각 기준입니다.
  4. `paymentStartMeasurable` 이 `false` 면 `childResultsWithPaymentStart = null` 입니다. `true` 면 `paymentStarts` 가운데 `PAYMENT_START_ROW_PRODUCTS` 에 든 상품의 `targetId` 집합을 만들어 child 결과 중 집합에 든 수를 셉니다(결과마다 한 번이고 구매 시각과 결제 확인 여부는 보지 않습니다).
- `formatJudgmentTally` 는 정확히 다섯 줄입니다. `기간 ${formatKst(from)} ~ ${formatKst(to)}` / `개인 결과 n` / `만 14세 미만 결과 n` / `결제 시작이 있는 만 14세 미만 결과 n 또는 잴 수 없음` / `JSON.stringify({record:"judgment_tally", from, to, personalResults, childResults, childResultsWithPaymentStart})`(`from` 과 `to` 는 `formatKst` 문자열). 줄 문구의 14 는 `CHILD_AGE_LIMIT` 를 보간합니다.
- `judgment-tally-source.ts` 의 SQL 상수입니다(칸과 표 이름은 이 값 그대로 씁니다). PR 본문에 `results` 문장을 그대로 적습니다.

```sql
-- results (listPersonalResultBirths)
select r.id, r.created_at, json_extract(r.input, '$.date') as birth_date
from readings r
where not exists (select 1 from matches m where m.reading_b = r.id)
  and not exists (select 1 from work_group_members g where g.result_id = r.id and g.join_request_id is not null)
-- purchases (listPaymentStartRows 상품 목록은 코드 상수에서 따옴표로 인라인)
select product_id, target_id from purchases where product_id in ('luck-deep', 'year-deep')
-- markers (listMarkedResultIds)
select result_id from smoke_markers
```

  `birth_date` 가 문자열이 아니거나 `created_at` 을 시각으로 못 읽으면 던집니다. 오류 문장에 결과 아이디와 생년월일을 싣지 않습니다(「생년월일을 읽지 못한 결과가 있다」). 파일 구현은 `loadFileDb(dir)` 로 `readings[*].input.date` `createdAt` `matches[*].b` `purchases[*].productId` `targetId` `smokeMarkers` 키를 읽습니다. 그룹 멤버는 `readDatabase(dir)`(`groups.json`)의 `members` 가운데 `requestId !== null` 인 `resultId` 를 뺍니다. `getJudgmentTallySource` 는 `getConversionSource` 처럼 D1 바인딩이 있으면 D1 없으면 `DATA_DIR` 파일을 처음 읽을 때 한 번 고릅니다.
- CLI 는 `parsePeriodArgs` 와 `runPeriodOps`(`ops-period-cli.ts`)로 `main(argv, deps = {})` 를 만듭니다. 몸체는 `createD1JudgmentTallySource(db)` 에서 `listPersonalResultBirths()` `listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS)` `listMarkedResultIds()` 를 받아 `computeJudgmentTally({ results, paymentStarts, marked, paymentStartMeasurable: PAYMENT_START_MEASURABLE }, period)` 를 `formatJudgmentTally` 로 냅니다. TC-006 이 이 조합을 그대로 씁니다. 사용법 줄은 conversion 스크립트 `USAGE` 를 본떠 파일 이름만 바꿉니다. 머리 주석의 「뼈대」 문장은 지웁니다.

### B2 구현 지침

- `minor-notice.ts`: `periodCheckoutMinorNotice(product)` 는 `product === "year-deep" ? MINOR_CANCEL_NOTICE_KO : null` 입니다. 머리 주석을 갱신합니다. 이 파일은 `@/i18n/ko/ui.json` 을 끌어오므로 client 컴포넌트에서 값 import 하지 않습니다(server 인 `PeriodCheckoutSection` 과 `checkout-page` 만 부릅니다).
- `CheckoutScreen.tsx` 는 `:53` 의 `p` 에 `data-ux-key={AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice}` 를 답니다(import 는 `@/server/age-gate/ux-key` 순수 파일). 요소와 클래스와 순서는 그대로입니다. `checkout-page.tsx:196` 은 `minorNotice={locale === "ko" ? MINOR_CANCEL_NOTICE_KO : ui.paywall.minorsNote}` 입니다. 두 글은 같은 JSON 값이라 화면 글자는 바뀌지 않습니다.
- `PeriodCheckoutBlock.tsx` 는 props 에 `minorNotice?: string | null` 을 더합니다. `product_description` 의 `p` 바로 뒤 `h3`(제공 방법) 앞에 `p` 하나를 더합니다. `data-ux-key={AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice}` 와 `className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]"` 이고 값이 없으면 그리지 않습니다. `data-*` 는 이 키 하나뿐이라 머리 주석 규칙 안입니다.
- `PeriodCheckoutSection.tsx` 는 `period={{ product, messages, minorNotice: periodCheckoutMinorNotice(product) }}` 를 넘깁니다. `CheckoutForm.tsx` 는 `period` 타입에 `minorNotice?: string | null` 을 더하고 `<PeriodCheckoutBlock … minorNotice={period.minorNotice} />` 로 넘기며 `:357` 을 `{!screen && !period?.minorNotice && <p …>{t.minorsNote}</p>}` 로 바꿉니다. `SaleCheckoutForm` 은 `period` 가 있으면 타지 않으므로(`:81`) 영향이 없습니다.
- `period-checkout-screen.test.tsx` 는 기대 목록을 상품별로 나눕니다. 목표 모양입니다(week-deep 은 지금 열 글자 그대로).

```ts
const WEEK_DEEP_KEYS = [
  "ux.fortune_calendar.02.product_name", "ux.fortune_calendar.02.target", "ux.fortune_calendar.02.price",
  "ux.fortune_calendar.02.product_description", "ux.fortune_calendar.02.delivery_method",
  "ux.fortune_calendar.02.withdrawal_notice", "ux.fortune_calendar.02.anyone_opens_notice",
  "ux.fortune_calendar.02.consent_label", "ux.fortune_calendar.02.consent_checkbox", "ux.fortune_calendar.02.pay_button",
];
const YEAR_DEEP_KEYS = [
  "ux.fortune_calendar.04.product_name", "ux.fortune_calendar.04.target", "ux.fortune_calendar.04.price",
  "ux.fortune_calendar.04.product_description", "ux.age_limit_off.03.minor_cancel_notice",
  "ux.fortune_calendar.04.delivery_method", "ux.fortune_calendar.04.withdrawal_notice",
  "ux.fortune_calendar.04.anyone_opens_notice", "ux.fortune_calendar.04.consent_label",
  "ux.fortune_calendar.04.consent_checkbox", "ux.fortune_calendar.04.pay_button",
];
```

  `Case` 에 `keys: readonly string[]` 를 더해 `CASES` 두 줄이 각자 목록을 가리키고 `it.each` 는 `expect(keys).toEqual(c.keys)` 로 바꿉니다. 같은 파일의 나머지 `it` 은 그대로입니다. 위 모양과 같은 뜻이면 되고 V4 의 diff 는 PR 본문에 두 기대 목록을 그대로 적어 보입니다.
- `period-checkout-minor-notice.test.tsx`(신규 jsdom 기존 시험과 같은 `vi.mock` 두 줄)는 `periodCheckoutScreenElement` 로 week-deep(`subjectId "m-fc-x"`)과 year-deep(`"r-x"`)을 `NOW = 2026-10-14T12:00:00+09:00` 로 그립니다. (가) year-deep 은 `[data-ux-key="ux.age_limit_off.03.minor_cancel_notice"]` 가 정확히 1이고 텍스트가 `MINOR_CANCEL_NOTICE_KO` 이며 컨테이너 텍스트에 그 문장이 정확히 한 번 나오고 이전 형제가 `product_description` 이고 다음 형제가 제공 방법 `h3` 입니다. (나) week-deep 은 키 요소가 0이고 컨테이너 텍스트에 문장이 정확히 한 번(맨 위 줄 유지)이며 그 `p` 에 `data-ux-key` 가 없습니다. (다) `periodCheckoutMinorNotice` 는 `year-deep` 만 `MINOR_CANCEL_NOTICE_KO` 이고 `week-deep` 과 `group-deep` 은 `null` 입니다. 결과 나이로 갈리지 않음은 TC-007 이 봅니다.

### B3 구현 지침

- `KR.ko.json`(지울 줄은 `context/TASK-0a.md` 5절 (사)와 같고 줄 번호는 이 worktree 기준입니다): 이용약관 현재 판 `:21` 과 이전 판 `:122` 문단을 하나씩 지웁니다(배열 마지막 문단이라 앞 문단 끝 쉼표를 뗍니다). 처리방침은 현재 판 `:240-245` 과 이전 판 `:384-389` 근방 `:511-516` `:637-642` 의 「만 14세 미만 아동」 조항을 통째로 지웁니다. 권리 조항의 「만 14세 미만 아동의 법정대리인도 …」 문단(`:315` `:451` `:577` `:701`)도 하나씩 지웁니다. 지운 뒤 `git grep -c "14세" -- apps/web/i18n/legal/KR.ko.json` 이 0 이어야 합니다. 결제 취소 문장(`:39` `:138` `:763` `:822`)과 「…부터 적용합니다」 줄은 그대로입니다.
- `GLOBAL.en.json` 은 이용약관 `:21` 문단 값을 `"Children under 13 may not use this service."` 한 문장으로 바꿉니다. 처리방침 `:134` 소제목은 `"Children"` 으로 `:136` 문단 값은 같은 한 문장으로 바꿉니다. `:207` 문단은 지우고 앞 문단 끝 쉼표를 뗍니다. 처리방침 조항 수는 14 로 그대로라 `REACTION_PLACEMENT["GLOBAL.en"]` 은 그대로입니다. 결제 취소 문장(`:39` `:261`)은 그대로입니다.
- `page.tsx:162` 의 `p` 에 `data-ux-key={common && p === LEGAL_AGE_CLAUSE_EN ? AGE_LIMIT_OFF_UX_KEYS.ageClause : undefined}` 를 답니다. `common` 은 이미 `locale === "en"` 입니다(`:114`). 한국어에는 이 문장이 없으니 Key 도 안 달립니다. import 는 `@/server/legal/age-clause` 와 `@/server/age-gate/ux-key`(둘 다 순수 파일)입니다.
- `privacy-placement.ts:12` 는 `"KR.ko": { clauseCount: 13, insertBefore: 3 }` 로 바꿉니다. `privacy-placement.test.ts:44-48` 은 현재 판과 `previous[0]` 둘 다 같은 자리(「결과 주소와 공개 범위」 뒤 「보유 기간과 파기」 앞)여야 한다고 보므로 현재 판과 이전 판(10월 23일)에서 같은 조항을 지워야 합니다. 위 삭제가 그렇게 합니다.
- `age-gate.test.ts:137-140` 은 `expect(all.some(...), phrase).toBe(true)` 를 `.toBe(false)` 로 바꾸고 그 위 주석(`:122-123`)을 「이 낱말들은 약관에서 지워졌다. 옛 문서에서 왔는지는 TC-age-limit-off-004 의 골든 머리 단언이 본다」 로 바꿉니다. `cancel.some(...)` 의 `toBe(false)` 단언과 `LEGAL_AGE_CLAUSE_EN` 단언은 그대로입니다. 이 한 단언 밖은 고치지 않습니다.
- `legalAgeClause.test.ts`(신규 node 환경)는 `@/i18n/legal/KR.ko.json` 과 `GLOBAL.en.json` 의 모든 문서(현재 판과 `previous[*]`)의 문자열을 재귀로 모아 셋을 단언합니다. (가) 한국어에 `LEGAL_AGE_PHRASES.ko.forbidden` 과 `14세` 가 0입니다. (나) 영어 이용약관과 처리방침 현재 판 문단 가운데 `LEGAL_AGE_CLAUSE_EN` 과 같은 것이 각각 정확히 1이고 영어 forbidden 이 0입니다. (다) KR.ko 처리방침의 현재 판과 `previous[*]` 에 「만 14세 미만 아동」 소제목이 없고 현재 판과 `previous[0]` 의 조항 수가 같으며 `reactionItemIndex("KR.ko", n)` 이 가리키는 앞뒤 소제목이 「결과 주소와 공개 범위」 와 「보유 기간과 파기」 입니다.

## 4. 검증 매핑

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 래퍼 하나로만 돕니다(설치와 단위 시험과 typecheck 와 lint 와 build 다섯 명령을 모두 돕니다). 인수 시험 경로(`integration_test/acceptance` 와 `test/acceptance`)는 이 래퍼가 빼므로 아래 integration 행의 명령으로 따로 돌립니다. 건너뜀이 있으면 red 로 봅니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-006"` 의 `task2-tally.test.ts`: 5·2·`null` 출력 다섯 줄 누설 0 표 변화 0 `paymentStartMeasurable: true` 면 1 | V1: `corepack pnpm test integration_test/acceptance/age-limit-off -t "TC-age-limit-off-00[467]"` 에서 TC-age-limit-off-004·006·007 이 통과하고 건너뜀이 0 이다(integration). |
| V1 | 2 | integration | 같은 명령 `-t "TC-age-limit-off-007"` 의 `task2-checkout.test.ts`: 화면 넷 모두 키 요소 1 본문 1회 결제 버튼 앞 형제 수 같음 | (V1 위와 같음) |
| V1 | 3 | integration | 같은 명령 `-t "TC-age-limit-off-004"` 의 `task2-legal.test.ts`: 한국어 두 문서 forbidden 0 영어 두 문서 age clause 요소 1 이상과 본문 같음 동의 문장 0 | (V1 위와 같음) |
| V1 | 3 | unit | `corepack pnpm test apps/web/lib/__tests__/legalAgeClause.test.ts` 로 판 파일 자료를 직접 단언합니다(R1 과 R6 의 근거 확보) | (V1 위와 같음) |
| V2 | 1 | unit | `corepack pnpm test apps/web/server/metrics`: `judgment tally counts`(경계값은 [S E) 끝 제외와 생일 당일과 KST 00:30 이고 표지 제외와 결과당 한 번과 null), `judgment tally output has period and three numbers only`, `judgment tally source is read only`(D1 과 파일 소스에서 모든 문장이 select 이고 값 묶음 0 이고 표 변화 0 이며 `createReadonlyD1` 로 감싸도 통과), CLI `it` 하나(`from` 빠짐과 `from >= to` 는 종료 코드 1 이고 오류 줄에 행 값이 없으며 성공 경로는 다섯 줄과 셋째 줄 「잴 수 없음」) | V2: `corepack pnpm test apps/web/server/metrics` 에서 `judgment tally counts`·`judgment tally output has period and three numbers only`·`judgment tally source is read only` 가 통과하고 건너뜀이 0 이다. 같은 파일에 CLI 본체가 인자 빠짐과 `from >= to` 에 종료 코드 1 을 내고 그 오류 줄에 행 값이 없는지 보는 `it` 하나를 더해 통과한다. `git grep -n "PAYMENT_START_MEASURABLE" -- apps/web/scripts/ops/age-judgment-tally.ts` 가 한 줄 이상이다(CLI 가 상수를 넘긴다). PR 본문에 `listPersonalResultBirths` 의 SQL 을 그대로 적는다. |
| V2 | 1 | static | `git grep -n "PAYMENT_START_MEASURABLE" -- apps/web/scripts/ops/age-judgment-tally.ts` 가 한 줄 이상. PR 본문에 3절 B1 의 `results` SQL 을 그대로 옮깁니다 | (V2 위와 같음) |
| V3 | 2 | widget | `corepack pnpm test apps/web/components/fortune-calendar` 실패 0: 분리한 `it.each` 의 week-deep(기대 목록 글자 그대로)과 year-deep(`minor_cancel_notice` 가 `product_description` 과 `delivery_method` 사이) 두 경우와 새 `period-checkout-minor-notice.test.tsx` | V3: `corepack pnpm test apps/web/components/fortune-calendar` 의 실패가 0 이고 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 의 week-deep·year-deep 두 경우가 모두 통과한다(year-deep 은 `ux.age_limit_off.03.minor_cancel_notice` 를 `product_description` 과 `delivery_method` 사이에 단언). `corepack pnpm test test/acceptance/epic-20261102 test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 의 실패가 0 이다(TC-epic-20261102-018·040 은 TASK-0d 준비 줄로 green 이고 결제 안내 글자 무변경). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 `age-limit-off` 디렉토리 밖 실패 시험 목록이 이 task 를 시작한 epic root 에서 돌린 목록과 같다(새 실패 0 fortune-calendar year-deep 결제 시험 포함). PR 본문에 두 목록의 수를 적는다. |
| V3 | 2·3 | integration | 위 인수 시험 명령 셋을 batch 2 와 3 이 끝날 때마다 돌려 `age-limit-off` 밖 실패 시험 목록을 base(epic root 에서 이 task 시작 전에 돌린 목록)와 대조합니다. batch 3 뒤 `epic-20261102` 골든 넷(`privacy-page` 와 `legal-pages` 의 ko 와 en)이 red 면 TASK-0d 준비 줄이 안 먹은 것이므로 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춥니다 | (V3 위와 같음) |
| V4 | 2·3 | static | `git diff --stat epic/age-limit-off -- test integration_test apps/web/server/age-gate apps/web/i18n/ko apps/web/i18n/en apps/web/server/metrics/conversion-source.ts` 출력이 비어 있는지 봅니다(미결 2 의 한 파일만 예외로 PR 본문에 적습니다). `git diff epic/age-limit-off -- apps/web/i18n/legal` 의 `-` 줄을 분류합니다. `git diff epic/age-limit-off -- apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 바뀐 줄을 분류하고 week-deep 목록이 안 바뀐 것을 봅니다 | V4: `git diff --stat epic/age-limit-off -- test integration_test apps/web/server/age-gate apps/web/i18n/ko apps/web/i18n/en apps/web/server/metrics/conversion-source.ts` 출력이 비어 있다. `git diff epic/age-limit-off -- apps/web/i18n/legal` 의 지운 줄(`-` 줄)이 모두 `context/TASK-0a.md` 5절 (사)·`impl/TASK-0a.md` 의 나이 문장·소제목이거나 조항 번호·시행일 줄이다(PR 본문에 지운 줄 수와 종류를 적는다). `git diff epic/age-limit-off -- apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 바뀐 줄이 Key 순서 `it.each` 를 상품별 기대로 나누는 줄과 year-deep 기대 목록의 `ux.age_limit_off.03.minor_cancel_notice` 한 줄뿐이고 지운 Key 가 0개이며 week-deep 기대 목록의 Key 와 순서가 바뀌지 않았다(PR 본문에 두 기대 목록을 그대로 적는다). |
| V5 | 1·2·3 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 안의 `corepack pnpm test --exclude '**/acceptance/**'`(batch 3 의 `age-gate.test.ts` 수정과 새 단위 시험 포함) | V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/checkout --stack nextjs` 위반이 이 task 를 시작한 epic root 의 같은 명령보다 늘지 않는다. |
| V5 | 1·2·3 | static | 같은 래퍼의 install·typecheck·lint·build. batch 2 뒤 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/checkout --stack nextjs` 를 돌려 시작 전 값과 비교하고 PR 본문에 두 값을 적습니다 | (V5 위와 같음) |

## 5. 리스크·트레이드오프

- R1 약관 법무 의미: 한국어 이전 판 본문도 고치므로 「바뀌기 전 약관 보기」 가 옛 약관 그대로가 아닙니다. TC-004 가 `main` 전체(`details` 접힘 포함)를 세고 `context/TASK-0a.md` 5절 (사)가 이전 판 줄(`:122` `:385` `:512` `:638`)을 지울 줄로 적어서 따랐습니다. 이전 판은 두고 TC-004 를 접힘 밖만 세게 바꾸는 안은 QA 시험 수정이라 이 task 밖입니다. 시행일을 올리지 않은 것(미결 1)과 합쳐 개정 이력 한 줄이 없습니다. ADR-0036 2.5 가 새 장치를 만들지 말라고 했고 다음 증분이 법 해석을 정리합니다.
- R2 batch 크기: batch 2 는 파일 8개 batch 3 은 6개로 5개를 넘습니다. 줄 수는 각 batch 200줄 안팎이고(약관 JSON 은 삭제 위주) 한 책임입니다. 더 쪼개면 `CheckoutForm` 만 바꾼 commit 이 시험 없이 남거나 한국어와 영어 삭제 사이에 `age-gate.test.ts` 가 red 인 commit 이 생깁니다. 줄이 200 을 넘으면 B2 는 luck-deep(`CheckoutScreen` 과 `checkout-page`)과 year-deep 으로 B3 은 한국어와 영어로 나눕니다. 이때 `age-gate.test.ts` 단언은 한국어 commit 에서 `ko` 만 영어 commit 에서 `en` 을 뒤집습니다.
- R3 year-deep 맨 위 안내 줄(미결 3): `CheckoutForm.tsx:357` 은 `period` 상품 셋 모두에 안내를 그려 왔습니다. year-deep 에서만 빼도 문서에서 안내가 사라지지 않고 위치만 옮겨 법적 노출은 유지됩니다. 회귀 막이는 새 시험 (나)(week-deep 은 한 번 그대로)입니다. 기존 사용자가 보던 안내 위치가 바뀝니다(상품 이름 위에서 설명 아래로). 둘 다 두는 안은 TC-007 본문 1회 단언을 깹니다.
- R4 공용 심볼 fan-in(graphify skip 사유는 `graph.json` 없음이라 qmd 로 대체): `PeriodCheckoutBlock` 은 `CheckoutForm.tsx` 한 곳이 씁니다(qmd). `CheckoutForm` 은 `checkout-page.tsx` 와 `PeriodCheckoutSection.tsx` 와 결과 페이지 결제 자리가 쓰며 `period` 에 선택 칸 하나만 더해 호환됩니다. `CheckoutScreen` 과 `periodCheckoutMinorNotice` 와 `MINOR_CANCEL_NOTICE_KO` 는 props 와 시그니처가 그대로입니다. 호출처 수는 세지 못했습니다. 변경이 선택 칸 추가와 한 줄 조건이라 batch 를 더 나누지 않습니다.
- R5 판정 집계의 한계: 상대 입력을 연결 행으로만 빼므로 (가) 궁합을 만든 쪽 결과가 지워져 `matches` 행이 사라지면 상대 결과가 개인 결과로 셉니다(`matches` 는 `on delete cascade`). (나) 그룹에서 나간 사람은 멤버 행이 지워져 개인 결과로 셉니다. ADR-0018 전환율도 같은 종류의 한계를 안고 있습니다. SQL 로 가를 칸이 없어 보정하지 않고 PR 본문에 알립니다. 판정 날 운영자가 숫자를 기록할 때 알아야 할 값입니다.
- R6 V4 지운 줄 해석: JSON 에서 조항이나 문단을 지우면 `{` `}` `"paragraphs": [` `]` 와 앞 줄 쉼표 변경이 같이 `-` 줄로 나옵니다. 승인자는 PR 본문의 「지운 줄 수와 종류」 에서 나이 문장 N개와 소제목 N개와 구조 줄 N개로 읽습니다. 문장과 소제목 줄은 (사)의 줄과 1:1 로 대조됩니다.
- R7 새 단위 시험의 오탐: `legalAgeClause.test.ts` 가 `14세` 를 한국어 전체에서 0 으로 세므로 뒷날 한국어 문구가 「14세」 를 쓰면 red 가 됩니다(GA4 보관 기간은 「14개월」 이라 걸리지 않습니다). 걸리면 forbidden 낱말만 세도록 좁힙니다.
- R8 시험 사이 간섭: 인수 시험은 모듈 대체가 많아 첫 회차에 시간 초과가 날 수 있습니다(AGENTS.md 「검증」). 단독 재실행으로 가릅니다.

### export 계약(인수 시험이 import 하는 이름)

| 시험 | import 하는 이름(모듈) | 이 task 가 맞출 것 |
|---|---|---|
| `task2-tally.test.ts` | `createD1JudgmentTallySource`(`@/server/metrics/judgment-tally-source`)와 그 세 메서드 `listPersonalResultBirths()` `listPaymentStartRows(products)` `listMarkedResultIds()` | `PersonalResultBirthRow[]`(`id` `createdAt: Date` `birthDate`) `PaymentStartRow[]`(`product` `targetId`) `ReadonlySet<string>` |
| 같은 시험 | `CHILD_AGE_LIMIT` `PAYMENT_START_MEASURABLE` `PAYMENT_START_ROW_PRODUCTS` `computeJudgmentTally` `formatJudgmentTally`(`@/server/metrics/judgment-tally`) | 입력 `{results, paymentStarts, marked, paymentStartMeasurable}` 와 `Period`. 반환 `{personalResults, childResults, childResultsWithPaymentStart}`. `formatJudgmentTally` 는 `string[]` 5개 |
| 같은 시험 | `parsePeriod`(`@/server/metrics/period`) `formatKst`(`@/server/time`) | 기존 그대로 |
| `task2-checkout.test.ts` | `MINOR_CANCEL_NOTICE_KO` `periodCheckoutMinorNotice`(`@/components/checkout/minor-notice`) | `periodCheckoutMinorNotice('year-deep')` 는 상수 `'week-deep'` 와 `'group-deep'` 은 `null` |
| 같은 시험 | `periodCheckoutScreenElement`(`@/components/fortune-calendar/__tests__/period-screens`) `checkoutScreenElement`(`@/components/open-step/__tests__/premium-screens`) | 기존 그대로. 화면 속성과 요소만 바뀝니다 |
| `task2-legal.test.ts` | `termsPageElement`(`@/components/open-step/refund-policy-page`) `privacyPageElement`(`@/components/legal/privacy-page-element`) `AGE_LIMIT_OFF_UX_KEYS` `LEGAL_AGE_CLAUSE_EN` `LEGAL_AGE_PHRASES` | 기존 그대로. 영어 두 문서에 `02.age_clause` 요소가 생깁니다 |

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조` 칸은 V별 충족 여부와 실제로 돌린 게이트다. `테스트` 칸은 test-conventions.md 「보고」 줄에 `주석 문체:` 줄을 `<br>` 로 잇는다.
이 task 만의 기록: PR 본문에 적을 값(listPersonalResultBirths SQL 지운 줄 수와 종류 두 기대 목록 안 도는 시험 목록 두 수 ui_lint 두 값).
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `integration_test/acceptance/age-limit-off/task2-tally.test.ts` TC-age-limit-off-006 통과(1건 통과 건너뜀 0, 같은 명령의 다른 TC 는 `-t` 로 걸러져 건너뜀). V2 충족 · unit `apps/web/server/metrics/__tests__/judgment-tally.test.ts` 7건 통과(이름 셋과 CLI `it` 포함, 건너뜀 0) · static `PAYMENT_START_MEASURABLE` 를 `age-judgment-tally.ts` 가 import 해 `paymentStartMeasurable` 로 넘김. V5 batch 1 몫 · `gate_verify.sh` 다섯 명령 green(`GATE_VERIFY_RESULT=green`). 첫 전체 회차는 typecheck 가 `year-deep` 이 `ProductId` 에 없다고 막아(시험 파일 `Purchase.productId` 칸) 시험 쪽 칸 타입을 고쳐 다시 돌렸다. 같은 회차의 vitest `onTaskUpdate` 시간 초과는 변경과 무관한 부하 실패로 보고 재실행에서 사라졌다 | skip: `.planning/graphify-out/graph.json` 이 worktree 에 없다. 바뀐 export 는 스텁에 있던 이름을 그대로 채운 것이고 새 이름(`JUDGMENT_TALLY_SQL`·`paymentStartSql`)은 신규다. CLI `main(argv)` 에 선택 인자 `deps = {}` 를 더했고 `main` 을 부르는 곳은 같은 파일의 `runAsEntry` 와 이 batch 시험뿐이다(`apps` 와 `scripts` 의 파일 검색으로 확인, graphify 로는 못 셌다) | `computeJudgmentTally` 의 만 나이 비교 `<` 를 `<=` 로 바꿔 `judgment tally counts` 가 `childResults` 3 대신 4 로 red 가 되는 것을 확인하고 되돌렸다. 되돌린 뒤 같은 시험과 전체 게이트 green | - 테스트: `apps/web/server/metrics/__tests__/judgment-tally.test.ts` ← V2 — 케이스 7개 / 경계값 2(기간 시작 포함·끝 제외와 생일 당일 KST 00:30 이 든 `judgment tally counts`, CLI `from >= to`)·null 빈값 2(결제 시작 수 null 은 「잴 수 없음」, 생년월일 없는 결과는 던짐)·단위 변환 0·판정 순서 0·화면 동작 0. 나머지 셋(읽기 전용, 궁합 상대·그룹 참여 제외, CLI 성공 경로)은 V2 와 ADR-0036 6절이 이름·동작을 직접 지정해 다섯 종류에 들지 않는다<br>- 테스트 이름: 제목 7개 대조, 영어 셋은 ADR-0036 6절 지정 이름이라 그대로 두었고 한국어 넷은 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V2 대응. `judgment tally counts` 는 이름이 고정이라 경계값 여러 개를 한 시험에 묶었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2 몫) 충족 · integration `integration_test/acceptance/age-limit-off/task2-checkout.test.ts` TC-age-limit-off-007 통과(1건 통과, 같은 명령의 다른 TC 12건은 `-t` 로 걸러져 건너뜀). 첫 회차는 luck-deep 화면 Key 0개로 red 였다. 시험의 luck-deep 화면은 `CheckoutScreen` 이 아니라 `Paywall`(옛 폼 갈래, `screen` 없음)이라 `CheckoutForm` 맨 위 안내 줄에 `product.id === "luck-deep"` 일 때만 Key 를 달아 green(구현 문서 B2 지침에 없던 변경). V3 충족 · widget `period-checkout-screen.test.tsx`(week-deep·year-deep 두 경우)와 새 `period-checkout-minor-notice.test.tsx` 4건 통과, 전체 단위 게이트 green. 앞 에픽 인수 세 경로는 1회차 실패 2(`task6-events.test.tsx` TC-epic-20261104-043 두 건 훅 10초 초과, 단독 재실행 7/7 통과), 2회차 실패 2(`task6-loading.test.ts` TC-epic-20261104-046 15초 초과는 단독 5/5 통과, `prior-acceptance.test.ts` TC-epic-20261104-034 는 자식 실행의 `result-expectation-gap/page-chunks.test.ts` TC-result-expectation-gap-035 「사지 않음 ko 창작자 덩어리 6 > 5」 때문). TC-035 는 batch 2 의 `CheckoutForm` 맨 위 줄과 `periodCheckoutMinorNotice` 를 옛 동작으로 임시로 되돌려도 같은 값 6 으로 red 라 이 batch 와 무관한 기존 실패로 본다(epic root 목록 대조는 메인 몫). 2회차 집계는 41파일 중 2실패, 334건 중 2실패. V4(batch 2 몫) 충족 · static `git diff --stat origin/epic/age-limit-off -- test integration_test apps/web/server/age-gate apps/web/i18n/ko apps/web/i18n/en apps/web/server/metrics/conversion-source.ts` 출력 없음. `period-checkout-screen.test.tsx` 는 `Case.keys` 한 칸과 두 목록 상수를 더하고 `it.each` 단언을 `expect(keys).toEqual(c.keys)` 로 바꿨다. 지운 줄은 옛 요소 이름 목록 10개와 `.map` 줄뿐이고 week-deep Key 10개와 순서는 그대로, year-deep 은 `ux.age_limit_off.03.minor_cancel_notice` 한 줄만 늘었다. V5(batch 2 몫) 충족 · `gate_verify.sh` 다섯 명령 green(`GATE_VERIFY_RESULT=green checks=5 sha=94173c6b`). `ui_lint.py apps/web/components/checkout --stack nextjs --json` 결과 `[]`(위반 0) | skip: `.planning/graphify-out/graph.json` 이 worktree 에 없다. 바꾼 export 는 `PeriodCheckoutBlockProps.minorNotice`(선택 칸 추가)와 `CheckoutForm` 의 `period.minorNotice`(선택 칸 추가)와 `periodCheckoutMinorNotice` 몸체(시그니처 그대로)다. qmd 로 센 호출처는 `PeriodCheckoutBlock` 1곳(`CheckoutForm.tsx`)과 `period` 를 넘기는 곳 1곳(`PeriodCheckoutSection.tsx`)이다 | (1) `CheckoutForm` 맨 위 줄 조건을 옛 `!screen` 으로 되돌리자 「year-deep 결제 화면을 그리면 안내 문장이 Key 를 단 요소 하나로 본문에 한 번만 나온다」 가 1 대신 2 로 red. (2) `periodCheckoutMinorNotice` 를 `week-deep` 만 null 로 바꾸자 「결제 화면 안내 글은 year-deep 만 받고 week-deep 과 group-deep 은 받지 않는다」 가 group-deep 에서 red. 둘 다 되돌린 뒤 green | - 테스트: `apps/web/components/fortune-calendar/__tests__/period-checkout-minor-notice.test.tsx` ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4(상품별 조건부 렌더: year-deep 안내 한 번, year-deep 안내 위치, week-deep 맨 위 줄 유지, 상품별 안내 유무)<br>- 테스트: `period-checkout-screen.test.tsx` 의 Key 순서 `it.each` 를 상품별 기대로 나눔 ← V3·V4(새 케이스 없음)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3·화면 동작 대응. 맨 위 줄을 늘 빼는 변이는 week-deep 케이스만, 위치를 제공 방법 제목 뒤로 옮기는 변이는 위치 케이스만 잡는다(Key 순서 시험은 `h3` 에 Key 가 없어 못 잡는다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(batch 3 몫) 충족 · integration `integration_test/acceptance/age-limit-off/task2-legal.test.ts` TC-age-limit-off-004 통과(1건 통과, 같은 명령의 다른 TC 12건은 `-t` 로 걸러져 건너뜀) · unit `apps/web/lib/__tests__/legalAgeClause.test.ts` 2건 통과. V3(batch 3 몫) · `corepack pnpm test test/acceptance/epic-20261102` 20파일 117건 모두 통과(골든 `privacy-page`·`golden-changed`·`golden-unchanged` TC-018 포함). V4(batch 3 몫) · `git diff --stat origin/epic/age-limit-off -- test integration_test apps/web/server/age-gate apps/web/i18n/ko apps/web/i18n/en apps/web/server/metrics/conversion-source.ts` 출력은 `age-gate.test.ts` 한 파일(2줄 바꿈, 미결 2 예외)뿐. 판 파일 지운 줄: `KR.ko.json` 36줄 = 나이 문장 10(이용약관 현재·이전 판 2, 「만 14세 미만 아동」 조항 문단 4, 권리 조항 법정대리인 문단 4) + 소제목 4(「만 14세 미만 아동」, 현재 판 1과 이전 판 3) + 조항 구조 줄 16(조항 넷의 `{` `"paragraphs": [` `]` `},`) + 앞 문단 끝 쉼표를 떼려고 다시 쓴 줄 6(글자는 그대로). `GLOBAL.en.json` 5줄 = 나이 문장 3(이용약관 `at least 14` 문단과 처리방침 `under 14` 문단은 `LEGAL_AGE_CLAUSE_EN` 으로 바꾸고 `legal guardian of a child under 14` 문단은 지움) + 소제목 1(「Children under 14」 → 「Children」) + 쉼표를 떼려고 다시 쓴 줄 1. 조항 번호 줄은 렌더가 순번으로 붙여 JSON 에 없고 시행일 줄은 고치지 않았다. V5(batch 3 몫) 미충족 · `gate_verify.sh` red(`GATE_VERIFY_RESULT=red checks=5 sha=9d73c419`). install·typecheck·lint·build 는 green, 단위 시험에서 batch 밖 `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts` 의 `it.each` 두 건(「새 판 적용일 전/뒤 에도 반응 기록 항목이 한 번 나오고 5번이며 뒤 조항 번호가 하나씩 밀린다」)이 `expected [...] to include '4. 결과 주소와 공개 범위'` 로 실패. 한국어 처리방침 조항 하나를 지워 화면 번호가 하나씩 당겨진 결과라 기대값(4·5·6·15 → 3·4·5·14, 제목의 「5번」 → 「4번」)을 고쳐야 하는데 메인이 정한 범위 밖이라 고치지 않았다 | skip: `.planning/graphify-out/graph.json` 이 worktree 에 없다. export 시그니처·이름 변경은 없다. `page.tsx` 는 `p` 에 속성 하나만 더했고 `REACTION_PLACEMENT["KR.ko"]` 는 값만 `{14, 4}` 에서 `{13, 3}` 으로 바뀌었다(이 값을 읽는 곳은 `reactionItemIndex` 하나) | `KR.ko.json` 이용약관에 「만 14세 이상만 이용할 수 있습니다.」 를, `GLOBAL.en.json` 이용약관 문단을 옛 `at least 14` 문장으로 임시로 넣자 새 시험 두 건이 모두 red(한국어 쪽은 그 문장을 목록으로 보여 줌, 영어 쪽은 `terms: expected 0 to be 1`). 한국어 변이는 `age-gate.test.ts` forbidden 낱말(「만 14세 미만」)로는 안 잡히는 문장이다. 둘 다 되돌린 뒤 green | - 테스트: `apps/web/lib/__tests__/legalAgeClause.test.ts` ← V1 — 케이스 2개 / 경계값 1(한국어 판 파일 전 판에 나이 기준 14 가 남지 않음)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(영어 두 문서에 `LEGAL_AGE_CLAUSE_EN` 과 같은 문단이 정확히 하나라 `page.tsx` 의 Key 조건이 한 번 걸림)<br>- 테스트: `age-gate.test.ts` scaffold 단언 한 곳 `toBe(true)` → `toBe(false)` ← V1(새 케이스 없음)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응. 구현 문서 (다)의 소제목 부재·조항 수·자리 단언은 넣지 않았다 — 소제목 부재는 첫 케이스가, 현재 판과 `previous[0]` 의 자리와 조항 수는 `privacy-placement.test.ts` 「한국어 판은 결과 주소와 공개 범위 조항 뒤, 보유 기간과 파기 조항 앞에 끼운다」 가 같은 변이를 잡는다. 영어 forbidden 0 도 `age-gate.test.ts` 가 이미 단언해 빼었다<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 입력 근거: `context/TASK-2.md` 1~3절(ADR-0036 2.5·2.6·2.8) `context/TASK-0a.md` 2·4·5절 `impl/TASK-0a.md` 확인행 (사)(아)(자)(차)와 N절 「TASK-2」 줄 brief 4.2·4.3·4.4절.
- 미성년자 취소 문장 두 글(KR 39행과 GLOBAL 39행)은 TC-004 의 동의 문장 판정에서 「동의 없이」 와 `without` 때문에 빠지는 문장이라 남겨도 red 가 아닙니다. 영어 forbidden `legal guardian of a child` 는 이 문장에 없습니다(`without the consent of a legal guardian`).
- 시행일을 올리지 않은 점(미결 1)은 PR 본문 「확인할 것」 에 옮깁니다. 판정을 받으면 그 CR 에서 `legal.test.ts` 기대값 수정 범위를 함께 정합니다.
- 이 plan 이 읽은 시험 소스 근거 줄: `period-checkout-screen.test.tsx:54-73`(분리 대상) `age-gate.test.ts:122-145` `privacy-placement.test.ts:28-57` `legal.test.ts:127-133,186,198-206,270-308` `golden-changed.test.tsx:79-102`(나이 소제목과 조항 번호 조각을 양쪽에서 빼는 TASK-0d 준비 줄이라 영어 소제목 이름을 바꿔도 골든은 맞습니다).
