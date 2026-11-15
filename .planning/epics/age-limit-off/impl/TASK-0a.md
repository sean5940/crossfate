<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: age-limit-off
task-id: TASK-0a
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/tasks/TASK-0a.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0036 6절 새 심볼을 스텁으로 두고 공용 값은 실제 값으로 채우며 확인 항목을 Source 에서 확인해 적는다

## 판정 요약

- 만드는 것: 새 파일 12개와 시험 파일 1개다. 기존 파일은 한 줄도 고치지 않는다. 나이 계산(`ageOnKst`·`isUnderMinAge`)과 상수·Key·법 문장 낱말은 실제 값이고 나머지 함수는 타입 기본값을 돌려주는 스텁이다. 어느 서버 경로에도 잇지 않는다. 확인 기록 14행(N절)은 TASK-0d·1·2 가 읽는다.
- 지금 판정할 것(승인 전에 눈여겨볼 3건이고 근거 원문은 N절에 있다):
  1. `JUDGMENT_TALLY_READ_COLUMNS` 모양이 ADR-0036 6절 타입과 다르다. ADR 은 표 셋에 `results: ['id','created_at','birth_date']` 로 고정했다. Source 의 결과 표 `readings` 에는 `birth_date` 칸이 없고 생년월일은 `input` JSON 안에 있다(`migrations/0001_init.sql:12-19`, `lib/db/d1.ts:109`). 게다가 「궁합·그룹 상대 입력 없음」 을 만들려면 `matches.reading_b` 와 `work_group_members` 의 `result_id`·`join_request_id` 도 읽어야 해서 표가 다섯이 된다. 그래서 ADR 타입 주석을 따르지 않고 `as const` 객체 다섯 키로 둔다(3절). TASK-0d·2 가 ADR 의 셋 키 모양을 전제로 쓰면 어긋나므로 이 문서를 읽어야 한다.
  2. V5 의 법 문장 단언은 V5 원문대로 판 파일(`KR.ko.json`·`GLOBAL.en.json`) 글을 직접 본다. 계획 단계에서는 원문 사본 상수에 걸자는 안을 냈으나 메인 워커가 task V 원문을 따르기로 했다. 대가로 TASK-2 가 판 파일에서 이 에픽 전 나이 문장을 지울 때 이 단언(「낱말이 판 파일에 하나 이상 나온다」)을 함께 고쳐야 한다. 시험 주석 한 줄에 그 사실을 남겼다.
  3. `AGE_GATE_CHECKPOINTS` 는 S4a 후보 셋 그대로 확정했다: `apps/web/lib/birth-submit.ts#submitReading` 과 `apps/web/lib/birth-submit.ts#submitMatch` 와 `apps/web/server/groups/result-creator.ts#parseJoinInput`. 서버 액션 래퍼는 개인·궁합 둘뿐이고 그룹 참여는 서버 액션이 아니라 route handler 다(상수에는 넣지 않고 N절 (가) 에 적는다).
- 남은 위험: (1) 미래 생년월일(내일부터 2100년까지) 거절이 지금은 `checkAge` 의 부수 효과일 뿐 따로 있는 검증이 아니다. 한국어판이 기준 나이 없음이 되면 구멍이 생긴다. TASK-1 몫이고 아래 미결 사안에 올렸다. (2) 약관 골든 4개에 이 에픽 전 나이 문장이 박제돼 있어 TASK-2 의 약관 수정 때 빨개진다(TASK-0d 몫, N절 (바)). (3) batch 둘 모두 파일이 5개를 넘는다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 미래 생년월일 거절 위치: ADR-0036 2.1 과 UX-age-limit-off-01 은 「미래 날짜를 막는 지금 검증 그대로」 라 했으나 `lib/parse.ts` 에는 그런 검증이 없다. `parseDate` 는 1900~2100 연도만 보고(`parse.ts:49`) 2100 이하 미래 날짜는 `checkAge` 가 나이 음수로 `underAge` 를 돌려 걸러질 뿐이다(`parse.ts:111-112`) | TASK-1(S4a 재계획 또는 TASK-1 워커) | TASK-1 이 `checkBirthAge` 로 갈아 끼울 때 미래 날짜(`ageOnKst < 0`)를 기준 나이 없음에서도 `badDate` 로 거절할지 정한다. 기존 시험 `result-creator.test.ts:50`(2999-01-01 은 `parseDate` 가 거절)은 영향이 없다 |

## 1. 가정·전제

- A1: 기존 파일은 고치지 않는다. 새 디렉터리는 `apps/web/server/age-gate/` 와 `apps/web/server/legal/` 둘이다(둘 다 지금 없음). 상위 `components/checkout/`·`server/metrics/`·`scripts/ops/`·`lib/analytics/` 는 실재한다. V3 의 `git diff --stat` 가 빈 출력이어야 한다.
- A2: `ageOnKst` 는 `import` 가 0개다. KST 날짜는 `at.getTime() + 9h` 의 UTC 년월일로 센다(`server/time.ts:28` 과 `server/fortune-calendar/kst-period.ts:22,27-29` 와 같은 식). `kst-period.ts` 를 가져오면 `@crossfate/axes` 가 따라와 브라우저 공용 파일이 무거워진다. 생년월일은 `parseDate` 가 만든 `YYYY-MM-DD` 라고 보고 형식 검증은 하지 않는다. `split('-').map(Number)` 결과는 `kst-period.ts:36` 처럼 기본값을 둔다(`noUncheckedIndexedAccess` 대비).
- A3: Node 가 직접 읽는 파일(`judgment-tally*.ts` 와 `scripts/ops/age-judgment-tally.ts`)은 값 import 에 상대 경로와 `.ts` 확장자를 쓰고 `@/` 를 쓰지 않는다. TASK-2 가 `age.ts` 의 `ageOnKst` 를 값으로 가져오므로 `age.ts`·`age-gate-config.ts` 도 같다. 타입만 `import type` 으로 가져온다(`conversion-source.ts:9` `ops-cli.ts:8-10` `period.ts:5`).
- A4: 스텁 함수는 TASK-0d·1·2 가 인자를 넘겨 부르므로 매개변수를 지우지 않는다. lint 가 미사용 인자를 오류로 내면 본문 첫 줄에 `void x;` 를 둔다. 경고만 나오면 baseline 경고 2건이 늘지 않았는지만 6절에 적는다.
- A5: 이 task 의 시험은 `check.ts` 와 `age-gate-source.ts` 를 import 하지 않아 `server-only` 대체가 필요 없다. 뒤 task 시험이 import 하면 `vi.mock("server-only", () => ({}))` 와 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 두 줄이 모두 필요하다(`docs/conventions.md:100` 선례 `server/groups/__tests__/group-actions-join.test.ts:4`).
- A6: 시각은 시험에서 `new Date("2026-11-20T12:00:00+09:00")` 꼴(오프셋 ISO)로 만든다(선례 `period-checkout-screen.test.tsx:28`). 실행기 시간대에 기대지 않는다.
- A7: 새 화면과 컨테이너는 만들지 않는다(사용자에게 보이는 변화가 없다).

## 2. 영향 파일

새 파일 12개와 시험 1개다. 경로는 task 6절 그대로이고 상위 디렉터리 실재를 Glob 으로 확인했다(`age-gate/` 와 `legal/` 는 새로 만든다). 출처 칸은 task 2절과 ADR 6절을 읽고 정한 경로라 `read` 다.

| 파일 | 변경 종류 | 사유(실제 값 / 스텁) | 출처 |
|---|---|---|---|
| `apps/web/server/age-gate/age.ts` | 신규 | 실제: `type IsoDate`, `FEB29_BIRTHDAY = 'mar1'`, `ageOnKst`, `isUnderMinAge`(minAge 가 null 이면 false 아니면 `ageOnKst < minAge`). 스텁: `birthDateInputBounds` → `{ min: '', max: '' }`. 순수 파일이고 import 가 0개 | read |
| `apps/web/server/age-gate/age-gate-config.ts` | 신규 | 실제: `AgeGateLocale`·`MinAge`·`AgeGateConfig` 타입과 `AGE_GATE_ENV_NAMES`·`AGE_GATE_DEFAULTS`(`{ko:null,en:13}`)·`LEGACY_MIN_AGE=14`·`MIN_AGE_RANGE`(`{min:1,max:19}`) 전부 `as const`. 스텁: `parseMinAge` → `{value:'default',invalid:false}`, `ageGateConfigFrom` → `{config:{...AGE_GATE_DEFAULTS}, invalid:[]}`, `minAgeFor` → `null`. `AppLocale` 은 `import type` | read |
| `apps/web/server/age-gate/age-gate-source.ts` | 신규 | 스텁: `getAgeGateConfig` → `{ko:null,en:13}` 고정이고 env 를 읽지 않는다. 첫 줄 `import "server-only"` | read |
| `apps/web/server/age-gate/check.ts` | 신규 | 실제: `type BirthAgeCheck`, `AGE_GATE_CHECKPOINTS`(판정 요약 3, `readonly string[]`). 스텁: `checkBirthAge` → `{ok:true}`. 어느 서버 경로에도 잇지 않는다. 첫 줄 `import "server-only"` | read |
| `apps/web/server/age-gate/notice.ts` | 신규 | 실제: `interface UnderAgeMessages`. 스텁: `underAgeNoticeText` → `''`. 순수 파일 | read |
| `apps/web/server/age-gate/ux-key.ts` | 신규 | 실제: `AGE_LIMIT_OFF_UX_KEYS` 세 값 `as const`(context 4절 표) | read |
| `apps/web/server/legal/age-clause.ts` | 신규 | 실제: `LEGAL_AGE_CLAUSE_EN` 과 `LEGAL_AGE_PHRASES`(ko·en `forbidden` 낱말은 N절 (사) 이고 `en.required = ['under 13']`). 순수 파일 | read |
| `apps/web/components/checkout/minor-notice.ts` | 신규 | 실제: `MINOR_CANCEL_NOTICE_KO = koUi.paywall.minorsNote`. 스텁: `periodCheckoutMinorNotice` → `null`. `PeriodProduct` 는 `import type` | read |
| `apps/web/server/metrics/judgment-tally-source.ts` | 신규 | 실제: `JUDGMENT_TALLY_READ_COLUMNS`(다섯 키이고 값은 3절)와 `PersonalResultBirthRow`·`PaymentStartRow`·`JudgmentTallySource`. 스텁: `getJudgmentTallySource`·`createD1JudgmentTallySource`·`createFileJudgmentTallySource` → 빈 배열과 빈 `Set` 을 돌려주는 읽기 전용 포트. Node 직접 실행 계열이라 `server-only` 가 없다(`conversion-source.ts` 와 같은 꼴) | read |
| `apps/web/server/metrics/judgment-tally.ts` | 신규 | 실제: `CHILD_AGE_LIMIT=14`, `PAYMENT_START_ROW_PRODUCTS=['luck-deep','year-deep']`, `PAYMENT_START_MEASURABLE=false`, `JudgmentTallyResult`. 스텁: `computeJudgmentTally` → `{period, personalResults:0, childResults:0, childResultsWithPaymentStart:0}`, `formatJudgmentTally` → `[]` | read |
| `apps/web/scripts/ops/age-judgment-tally.ts` | 신규 | 스텁: 인자를 읽지 않고 `{exitCode:1, lines:[...]}` 를 돌려주는 `main` 과 `runAsEntry(import.meta.url, main)`(`conversion-rate.ts:48` `ops-cli.ts:33-36,148`) | read |
| `apps/web/lib/analytics/age-signal.ts` | 신규 | 실제: `AGE_SIGNAL_PARAM_DENYLIST`(context 4절). 스텁: `ageSignalParamKeys` → `[]`. 순수 파일 | read |
| `apps/web/server/age-gate/__tests__/age-gate.test.ts` | 신규 | it 셋(3절). 나머지 넷은 TASK-1 이 같은 파일에 더한다 | read |

타입 의존의 실제 출처다(전부 Read 로 확인했다).

| 심볼 | import 경로 | 근거 |
|---|---|---|
| `AppLocale`(`'ko'` 또는 `'en'`) | `@/i18n/config`(type) | `i18n/config.ts:41` |
| `Period` | `./period.ts`(`judgment-tally.ts` 안, type) | `server/metrics/period.ts:10` |
| `PeriodProduct` | `@/server/purchases/purchase-store`(type) | `purchase-store.ts:46` |
| `D1Database` | `@/lib/db/d1`(type) | `lib/db/d1.ts:36` 선례 `conversion-source.ts:9` |
| `IsoDate` | `../age-gate/age.ts`(type, `judgment-tally-source.ts`) | 새 파일 |
| ko `ui.json` | `import koUi from "@/i18n/ko/ui.json"` | 선례 `components/global-launch/checkout-payment-messages.ts:5` 와 `components/open-step/__tests__/checkout-messages.test.ts:4` |
| 약관 JSON(시험) | `@/i18n/legal/KR.ko.json` 과 `GLOBAL.en.json` | 선례 `lib/legal.ts:21,25` |
| 시험용 `sqliteD1` | 이 task 에서 안 쓴다(TASK-2) | `lib/__tests__/sqliteD1.ts` |

`import "server-only"` 처리: `age-gate-source.ts` 와 `check.ts` 둘만 쓴다(ADR 6절). 이 task 의 시험은 두 파일을 import 하지 않으므로 대체 줄이 필요 없다. 시험이 타입만 확인하려면 `import type` 으로 가져온다(런타임에 지워진다).

**손대지 말 것**: `apps/web/lib/parse.ts`·`birth-submit.ts`, `apps/web/server/groups/*`(`result-creator.ts`·`group-actions.ts`), `apps/web/i18n/**`(`ui.json`·`legal/*.json`), `components/BirthForm.tsx`·`fortune-calendar/JoinForm.tsx`·`checkout/CheckoutScreen.tsx`·`fortune-calendar/PeriodCheckoutBlock.tsx`, `scripts/smoke.mjs`, `.github/workflows/ci.yml`, `ultra.config.json`, `test/acceptance/**`·`integration_test/acceptance/**`, `apps/web/lib/__tests__/parse.test.ts`.

## 3. Commit 로드맵

신규 파일뿐이고 대부분 상수와 스텁이라 batch 둘이면 충분하다. 1 책임 1 commit 으로 나눴고 B2 는 B1 파일을 import 하지 않는다(시험 파일만 이어 쓴다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 나이 계산과 스위치 설정 뼈대(age-gate) | `age.ts` `age-gate-config.ts` `age-gate-source.ts` `check.ts` `notice.ts` `ux-key.ts` `__tests__/age-gate.test.ts`(it 둘) | `corepack pnpm test apps/web/server/age-gate` 에서 `age on kst birthday boundary` 와 `age on kst feb29` 통과 + 건너뜀 0. 결함 종류 둘(경계값·단위 변환)을 새로 써서 시험 파일이 같은 batch 에 있다 |
| 2 | 법 문장·결제 안내·판정 집계·GA4 신호 공용 값 | `age-clause.ts` `minor-notice.ts` `judgment-tally-source.ts` `judgment-tally.ts` `scripts/ops/age-judgment-tally.ts` `age-signal.ts` `__tests__/age-gate.test.ts`(it 하나 추가) | 같은 명령으로 `scaffold: …` 통과 + `gate_verify.sh` 전체 |

**B1 시험 단언**(V2 원문 그대로이고 상수 `T0 = new Date("2026-11-20T12:00:00+09:00")`):

- `it('age on kst birthday boundary')`: T0 에서 `ageOnKst` 가 `B0 '2026-10-21'`=0, `B13k '2012-11-21'`=13, `B14 '2012-11-20'`=14, `B12e '2013-11-21'`=12, `B13e '2013-11-20'`=13, `B10 '2016-05-17'`=10, `B30 '1996-05-17'`=30, `BT '2026-11-20'`=0 이다. 이어서 `ageOnKst('2012-11-18', new Date('2026-11-18T00:30:00+09:00'))` 가 14 다(UTC 날짜 2026-11-17 로 세면 13 이 되는 경계). 원문 밖 덧붙임: `isUnderMinAge(B13k,14,T0)` true, `(B14,14,T0)` false, `(B12e,13,T0)` true, `(B13e,13,T0)` false.
- `it('age on kst feb29')`: `ageOnKst('2008-02-29', 2026-02-28T12:00+09:00)` = 17 이고 `2026-03-01T12:00+09:00` = 18 이다. `isUnderMinAge(x, null, at)` 는 `x ∈ {B0, B30, '2008-02-29', '2027-01-01'}` 와 두 시각 모두에서 false 다. 원문 밖 덧붙임: `FEB29_BIRTHDAY === 'mar1'` 이고 윤년 `2028-02-28T12:00+09:00` = 19 와 `2028-02-29T12:00+09:00` = 20 이다.

**B2 시험 단언**(V5 원문이고 it 이름은 `scaffold: shared constants match the approved text`):

- `AGE_LIMIT_OFF_UX_KEYS` 가 `{underAgeNotice:'ux.age_limit_off.01.under_age_notice', ageClause:'ux.age_limit_off.02.age_clause', minorCancelNotice:'ux.age_limit_off.03.minor_cancel_notice'}` 와 `toEqual` 이다.
- `LEGAL_AGE_CLAUSE_EN === 'Children under 13 may not use this service.'` 이고 `LEGAL_AGE_PHRASES.en.required` 가 `toEqual(['under 13'])` 이다.
- `MINOR_CANCEL_NOTICE_KO === koUi.paywall.minorsNote` 이고 글자가 `만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.` 와 같다(둘 다 단언해 두 글이 따로 바뀌면 잡는다).
- `CHILD_AGE_LIMIT === 14` 이고 `PAYMENT_START_ROW_PRODUCTS` 가 `toEqual(['luck-deep','year-deep'])` 이고 `PAYMENT_START_MEASURABLE === false` 이고 `AGE_SIGNAL_PARAM_DENYLIST` 가 `toEqual(['birth_date','birth_year','age','age_band','under_age','min_age'])` 이다.
- `LEGAL_AGE_PHRASES` 의 ko·en `forbidden` 은 비지 않는다(길이 1 이상). (a) 판 파일의 JSON 문자열을 재귀로 모아 각 낱말이 그 언어판 글에 하나 이상 나온다(판정 요약 2, 원문 사본 상수는 두지 않는다). (b) 판 파일의 JSON 문자열을 재귀로 모아 ko 는 `만 19세 미만` 을 품은 문장 en 은 `without the consent of a legal guardian` 을 품은 문장을 고른다. 각각 1개 이상이어야 하고(빈 단언 방지) 그 어느 문장도 forbidden 낱말을 품지 않는다. (c) en forbidden 낱말 어느 것도 `LEGAL_AGE_CLAUSE_EN` 에 들지 않는다.
- `JUDGMENT_TALLY_READ_COLUMNS` 와 `AGE_GATE_CHECKPOINTS` 는 V5 목록에 없어 이 시험에서 단언하지 않는다(뒤 task 몫이다).

**B2 의 `JUDGMENT_TALLY_READ_COLUMNS` 값**(실제 칸을 마이그레이션에서 확인했다):

```ts
export const JUDGMENT_TALLY_READ_COLUMNS = {
  results: ["id", "created_at", "input"], // 표 이름은 readings. 생년월일은 SQL 에서 json_extract(input, '$.date')
  purchases: ["product_id", "target_id"],
  smoke_markers: ["result_id"],
  matches: ["reading_b"], // 궁합 상대 결과를 개인 결과에서 빼려고 읽는다
  work_group_members: ["result_id", "join_request_id"], // join_request_id 가 있으면 들어온 사람
} as const;
```

## 4. 검증 매핑

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 하나이고 다섯 명령을 모두 돈다. V4 는 문서 기록이라 확인 기록 행 수를 세는 명령으로 받는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | unit | `corepack pnpm test --exclude '**/acceptance/**'` 전체 단위 시험이 green 이다(기존 `parse.test.ts` 포함) | V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/age-limit-off -- test/acceptance integration_test/acceptance` 출력이 비어 있다). <!-- style-exempt: V 원문 인용 --> |
| V1 | 2 | static | 같은 게이트의 install·typecheck·lint·build 와 `git diff --stat epic/age-limit-off -- test/acceptance integration_test/acceptance` 빈 출력 | (V1 위와 같음) <!-- style-exempt: V 원문 인용 --> |
| V2 | 1 | unit | 3절 B1 시험 단언이고 `corepack pnpm test apps/web/server/age-gate` 에서 두 it 이 통과하며 건너뜀이 0 이다 | V2: `corepack pnpm test apps/web/server/age-gate` 에서 `age on kst birthday boundary`·`age on kst feb29` 가 통과하고 건너뜀이 0 이다. 앞 시험은 T0 = `2026-11-20T12:00:00+09:00` 에 `context/TASK-0a.md` 6절 픽스처 여덟(`B0` 0, `B13k` 13, `B14` 14, `B12e` 12, `B13e` 13, `B10` 10, `B30` 30, `BT` 0)과, `2026-11-18T00:30:00+09:00` 에 `2012-11-18` 이 14(UTC 날짜로 세면 13)인지 단언한다. 뒤 시험은 `2008-02-29` 출생이 `2026-02-28T12:00:00+09:00` 에 17, `2026-03-01T12:00:00+09:00` 에 18 이고 `isUnderMinAge(x, null, at)` 가 늘 false 인지 단언한다. <!-- style-exempt: V 원문 인용 --> |
| V3 | 1, 2 | static | `corepack pnpm typecheck`(시험이 값과 타입을 import 해 6절 심볼 export 를 검사하고 시험이 못 닿는 `check.ts`·`age-gate-source.ts`·`notice.ts`·`judgment-tally-source.ts` 는 시험 머리의 `import type` 으로 검사한다) + 워커가 파일마다 `git grep -n "^export" -- <path>` 로 6절 이름을 대조 + `git diff --stat epic/age-limit-off -- apps/web/lib/parse.ts apps/web/lib/birth-submit.ts apps/web/server/groups apps/web/i18n` 빈 출력 | V3: ADR-0036 6절 새 심볼이 모두 그 경로에서 export 되고 `corepack pnpm typecheck` 가 green 이다. PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다. `git diff --stat epic/age-limit-off -- apps/web/lib/parse.ts apps/web/lib/birth-submit.ts apps/web/server/groups apps/web/i18n` 출력이 비어 있다(지금 동작을 바꾸지 않았다). <!-- style-exempt: V 원문 인용 --> |
| V4 | 문서 | static | `git grep -c "확인행[ ]" -- .planning/epics/age-limit-off/impl/TASK-0a.md` 가 `:14` 를 낸다(N절 표의 행 수). 같은 표를 PR 본문에 옮긴다 | V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(카)와 ADR-0036 N절 「그 밖에」 항목의 답이 한 줄씩 있고, S4a 가 본 값과 다른 것은 「다름」 으로 표시한다. 그 가운데 (가) `AGE_GATE_CHECKPOINTS` 에 넣은 경로 셋 이상과 서버 액션 래퍼, (바) 이 에픽 전 만 14세 미만 거절 시험 파일 목록(TC-003 `LEGACY_UNDER_AGE_TEST_FILES` 의 원천), (사) `LEGAL_AGE_PHRASES` 낱말마다 그 낱말이 나온 원문 파일·줄, (아) 그룹 멤버 표 이름과 「들어온 사람」 을 가르는 칸·`readings.input` 의 생년월일 JSON 경로, (자) 두 상품의 결제 시작 행(이미 확인됨: luck-deep 은 결제 확인 전 행을 만들지 않고 year-deep 은 만든다. `context/TASK-0a.md` 5절 (자)의 코드 줄을 옮겨 적고 그 사실로 멈추지 않는다. CR 이 `PAYMENT_START_MEASURABLE = false` 로 닫았다), (차) year-deep 결제 화면을 통째로 견주는 시험 유무와 파일, 폼 페이지 셋의 렌더 방식(정적·동적), 제출 뒤 이동 주소의 경로 조각에 생년월일이 드는지가 있다. <!-- style-exempt: V 원문 인용 --> |
| V5 | 2 | unit | 3절 B2 시험 단언(`scaffold: …` 하나)이고 `corepack pnpm test apps/web/server/age-gate` 로 돈다 | V5: 공용 값이 원문과 같다. `apps/web/server/age-gate/__tests__/age-gate.test.ts` 와 같은 파일의 추가 `it`(이름 앞머리 `scaffold:`) 하나가 `AGE_LIMIT_OFF_UX_KEYS` 세 값, `LEGAL_AGE_CLAUSE_EN`, `LEGAL_AGE_PHRASES.en.required` 가 `['under 13']`, `MINOR_CANCEL_NOTICE_KO` 가 ko `ui.json` `paywall.minorsNote` 와 같음, `CHILD_AGE_LIMIT` 14, `PAYMENT_START_ROW_PRODUCTS`, `PAYMENT_START_MEASURABLE` 가 `false`, `AGE_SIGNAL_PARAM_DENYLIST` 가 `context/TASK-0a.md` 4절 표와 글자까지 같은지, `LEGAL_AGE_PHRASES` 의 ko·en `forbidden` 낱말이 비지 않고 각 낱말이 그 언어판 판 파일(`KR.ko.json`·`GLOBAL.en.json`) 글에 하나 이상 나오며 결제 취소 문장에는 나오지 않는지 단언한다. <!-- style-exempt: V 원문 인용 --> |

V5 의 「판 파일 글에 하나 이상 나온다」 는 판정 요약 2 대로 판 파일에 직접 단언한다. V4 의 명령은 N절 표 첫 칸이 `확인행` 이라는 낱말로 시작하는 14행을 센다.

## 5. 리스크·트레이드오프

- 리스크 1(분할 규칙 예외): 두 batch 모두 파일이 7개다(5개 초과). 줄 수는 batch 당 주석을 빼고 200줄 안팎이고 신규 파일뿐이라 롤백이 파일 삭제로 끝난다. 더 쪼개면 서로 import 하지 않는 파일 1~2개짜리 commit 이 나와 이득이 없다. 대응: 한 batch 가 200줄을 넘으면 워커가 `age-gate` 쪽(B1)과 나머지(B2)를 다시 둘로 쪼갠다.
- 리스크 2(READ_COLUMNS 모양): ADR 6절 타입(표 셋과 `birth_date`)과 다르다. 대응: 이 문서 3절과 N절 (아) 를 TASK-0d·2 가 읽는다. 키 이름 `results` 는 ADR 대로 두었다(`CONVERSION_READ_COLUMNS.results` 도 표 `readings` 를 가리킨다. `conversion-source.ts:11-14`). 추가한 두 키는 더하기라 셋 키만 읽는 시험은 깨지지 않는다.
- 리스크 3(미래 날짜): 판정 요약 미결 사안이다. `birthDateInputBounds` 는 값을 낼 뿐이다. 두 입력 칸이 날짜 선택 칸이 아니라 숫자 글 칸이라(`BirthForm.tsx:107-110` `JoinForm.tsx:88-91`) 폼에 쓸 자리가 지금 없다.
- 리스크 4(TASK-2 가 읽는 표): `work_group_members` 는 이관 0006 이 만들었다. 운영 D1 에 0006 이 적용돼 있는지는 Source 에서 확인할 수 없다. 대응: TASK-2 가 적용 여부를 확인하고 안 됐으면 `spec_gap` 으로 멈춘다.
- 리스크 5(`ageSignalParamKeys` 부분 문자열): denylist 낱말 `age` 가 뒷날 `page_url` 같은 키에 걸릴 수 있다. 지금 `ANALYTICS_EVENT_PARAMS`(`lib/analytics/events.ts:44-59`)의 키에는 없다. TASK-1 이 낱말 경계를 정한다.
- 리스크 6(스텁이 서버 경로에 새는 것): 어느 기존 파일도 고치지 않아 막힌다. V3 의 diff 빈 출력이 근거다.
- graphify skip 사유: 변경이 신규 파일뿐이고 기존 export 수정이 0건이다(공용 심볼 fan-in 규칙의 skip 조건). worktree 에서는 graphify MCP 도 쓸 수 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조` 칸은 V별 충족 여부와 실제로 돌린 게이트다. `테스트` 칸은 test-conventions.md 「보고」 줄에 `주석 문체:` 줄을 `<br>` 로 잇는다.
이 task 만의 기록: 스텁 lint 결과(경고 수를 baseline 2 와 견준다).
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit apps/web/server/age-gate/__tests__/age-gate.test.ts (두 it 통과, 건너뜀 0, `--only` 실행 끝 줄 `GATE_PARTIAL_RESULT=green`). V3 일부: batch 1 파일 여섯의 6절 export 를 만들었고 `check.ts`·`notice.ts` 타입은 시험 머리 `import type` 으로 typecheck 가 본다(전체 게이트 `GATE_VERIFY_RESULT=green`) | skip: 신규 파일뿐이고 기존 export 수정 0건(worktree 에서 graphify MCP 도 쓸 수 없음) | `ageOnKst` 의 KST 변환을 UTC 날짜로 세게(`at.getTime() + 0 * KST_OFFSET_MS`) 망가뜨리고 `--only` 로 돌렸다. `age on kst birthday boundary` 가 `expected 13 to be 14` 로 red(`GATE_PARTIAL_RESULT=red`), `age on kst feb29` 는 통과. 원복 뒤 green | 테스트: apps/web/server/age-gate/__tests__/age-gate.test.ts ← V2 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (앞 케이스는 KST 날짜 변환도 함께 보지만 한 시나리오라 경계값 하나로 셌다. 뒤 케이스의 `minAge null` 단언은 같은 시나리오의 한 줄이다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (`age on kst birthday boundary`·`age on kst feb29` 는 task V2 가 정한 이름이라 그대로 썼다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit+static `gate_verify.sh --base origin/epic/age-limit-off` 전체(install·test·typecheck·lint·build) `GATE_VERIFY_RESULT=green checks=5`. `git diff --stat origin/epic/age-limit-off -- test/acceptance integration_test/acceptance` 빈 출력. V3 충족 · static typecheck green, 6절 심볼 export 를 만들었고 `git diff --stat origin/epic/age-limit-off -- apps/web/lib/parse.ts apps/web/lib/birth-submit.ts apps/web/server/groups apps/web/i18n` 빈 출력(`git status` 도 새 파일뿐). V5 충족 · unit 같은 파일의 `scaffold: shared constants match the approved text` 통과. V5 법 문장은 메인 판정 1 대로 판 파일 `KR.ko.json`·`GLOBAL.en.json` 의 글을 재귀로 모아 forbidden 낱말마다 하나 이상 나오는지, 결제 취소 문장(ko `만 19세 미만` 을 품은 글, en `without the consent of a legal guardian` 을 품은 글)에 안 나오는지 직접 단언한다. 원문 사본 상수는 두지 않아 판 파일과 글자가 같은지 따로 견줄 사본이 없다. 스텁 lint: 래퍼가 lint 출력을 보이지 않아 경고 수를 baseline 2 와 견주지 못했다(명령은 green). V4 는 이 batch 매핑이 아니다 | skip: 신규 파일뿐이고 기존 export 수정 0건(worktree 에서 graphify MCP 도 쓸 수 없음) | 법 낱말 하나(`만 14세 미만 아동의 법정대리인`)를 판 파일에 없는 `만 19세 미만 아동의 법정대리인` 으로 바꾸고 `--only` 로 돌렸다. scaffold 시험이 `만 19세 미만 아동의 법정대리인: expected false to be true` 로 red. 원복 뒤 green | 테스트: apps/web/server/age-gate/__tests__/age-gate.test.ts ← V5 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (task V5 가 요구한 공용 값 고정 시험이라 결함 종류 다섯에 들지 않는다. 합계가 케이스 수와 다른 이유다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음 (`scaffold:` 앞머리는 task V5 지정)<br>케이스 판단: 시나리오 1개 = 케이스 1개, V5 대응. 한 시나리오(공용 값이 승인 원문과 같다)를 단언 여러 개로 본다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 확인 기록(V4)

근거 줄은 이 worktree(cut base `c9ff4976`) 기준이다. 「같음」 은 S4a 가 본 값과 같다는 뜻이다. 가·나·다·라·마·사·아·자·차·카 는 `context/TASK-0a.md` 5절 항목이고 밖1~3 은 ADR N절 「그 밖에」 가운데 5절과 겹치지 않는 셋이다(겹치는 거절 시험 목록은 (바) year-deep 시험은 (차) CIC-0002 는 (카) 에 있다).

| 항목 | 확인한 사실과 근거 | 판정 |
|---|---|---|
| 확인행 (가) 거절 지점과 `AGE_GATE_CHECKPOINTS` | 판정 함수는 `parse.ts:97` 의 `MIN_AGE=14` 와 `:105` 의 `checkAge`(UTC 날짜 `:107-109`) 하나다. 호출은 둘이다. `birth-submit.ts:25`(`readForm`이고 `submitReading`:58 과 `submitMatch`:84 가 지난다)와 `server/groups/result-creator.ts:51`(`parseJoinInput`:31 이고 `group-actions.ts:147` 의 `joinGroup`:104 가 부른다). 브라우저 쪽 나이 확인은 없다(`BirthForm.tsx` 와 `JoinForm.tsx` 에 판정이 없고 `components`·`lib` 에서 `MIN_AGE`·`checkAge` 를 부르는 곳은 위 둘뿐이다). 지금 오류: 개인·궁합은 `ParseError 'underAge'`(`parse.ts:80`)가 `ui.errors.underAge` 문구와 `errorField 'date'` 로 나간다(`birth-submit.ts:60,85` `parse.ts:90-93`). 그룹은 `{status:'error',code:'invalid_input'}` 이고 HTTP 400 이다(`group-actions.ts:148` `:310`). **확정 값**: `apps/web/lib/birth-submit.ts#submitReading` 과 `apps/web/lib/birth-submit.ts#submitMatch` 와 `apps/web/server/groups/result-creator.ts#parseJoinInput`(꼴은 `test-support/smoke-marker.ts:140`). **서버 액션 래퍼**: `apps/web/app/actions.ts:43-50` 의 `createReading`(`"use server"` `:1` 이고 `:47` 이 `submitReading` 을 부른다)과 `:268-274` 의 `createMatch`(`:271` 이 `submitMatch` 를 부른다). 그룹 참여는 서버 액션이 아니라 `apps/web/app/api/groups/[id]/join/route.ts:9-29` 의 `POST`(`:17` 이 `joinGroup` 을 부른다)이고 `JoinForm.tsx:44` 가 `fetch` 로 부른다 | 판정 함수와 호출은 같음. 그룹 래퍼는 서버 액션이 아닌 route handler 라 S4a 의 「서버 액션 등」 과 **다름** |
| 확인행 (나) `underAge` 문구 | ko `apps/web/i18n/ko/ui.json:379` 「만 14세 미만은 이용할 수 없어요. 보호자 동의를 확인할 방법이 없어서 만 14세 미만의 정보는 받지 않아요.」 en `apps/web/i18n/en/ui.json:379` 「This service isn't available to anyone under 14. We don't accept information from anyone under 14 without a way to confirm a guardian's consent.」 키는 `errors.underAge` 이고 아홉 언어 `ui.json` 모두에 있다. `UiMessages` 는 `i18n/messages.ts:55` 의 `Messages["ui"]` 라 `underAgeMin` 을 ko·en 에만 더하면 아홉 언어 타입이 갈리는지 TASK-1 이 확인해야 한다 | 같음 |
| 확인행 (다) 날짜 칸·범위·KST·2월 29일 | 개인·궁합 `BirthForm.tsx:107-110` 과 그룹 `JoinForm.tsx:88-91` 모두 `type="text"` 숫자 글 칸이고 `maxLength={14}` 이며 `min`·`max`·연도 고르기가 없다. 서버 범위는 `parseDate` 의 연도 1900~2100(`parse.ts:49`)뿐이다. 14 일 때 값은 없으므로 `birthDateInputBounds` 는 값만 내고 폼에 쓸 자리가 없다. **미래 날짜 전용 검증도 없다**(`parse.ts` 에 없고 `checkAge` 의 `age < 14` 가 대신 걸러 준다 `:111-112`). 지금 나이 함수는 `checkAge` 하나뿐이다(다른 나이 함수 없음). 2월 29일 출생은 (월·일) 비교라 평년 3월 1일에 한 살이 돼 `mar1` 규칙과 같고 UTC 날짜로 센다. TASK-1 이 이 함수의 호출 둘을 `checkBirthAge` 로 바꾼다 | 날짜 칸은 같음. 미래 날짜 검증 부재는 **다름**(판정 요약 미결 사안) |
| 확인행 (라) 오류 요소 | `BirthForm.tsx:277-285` 의 `p#birth-error` 에 `data-ux-key={uxKeys?.error}`(`:280`)가 있고 `role` 은 `uxKeys.error` 가 있을 때만 `alert` 다(`:281`). 날짜 칸 `aria-invalid`(`:116`)는 이미 있다. 개인 결과 페이지 `app/[locale]/birth/page.tsx:57-64` 는 `uxKeys.error` 를 안 넘기고 궁합 초대 페이지 `app/[locale]/invite/[id]/page.tsx:93` 는 `uxKeyGL("03","partner_error")` 를 넘긴다. 그룹 `JoinForm.tsx:118-119` 는 `role="alert"` 오류 요소(`06.join_error`) 하나이고 날짜 칸에 `aria-invalid` 가 없다 | 같음. 그룹 칸의 `aria-invalid` 없음은 보충 |
| 확인행 (마) 연기 시험 | `scripts/smoke.mjs:463-468` 이 `20150101` 을 넣고 `koUi.errors.underAge` 를 찾는다. 인자 해석은 `scripts/smoke-lib.mjs:120` 의 `parseSmokeArgs` 다(모드 플래그 `:109` 값 플래그 `:110` 불리언 `:112`) | 같음 |
| 확인행 (바) 이 에픽 전 만 14세 미만 거절 시험 | `apps/web/lib/__tests__/parse.test.ts` 하나다(`:11-15` 의 `errorFieldOf("underAge")` 와 `:27-39` 의 `checkAge` 경계). 연기 시험은 (마) 에 있다. `server/groups/__tests__/result-creator.test.ts:50` 은 2999-01-01 을 `parseDate` 가 거절하는 시험이라 거절 시험이 아니다. 인수 경로(`test/acceptance` `integration_test/acceptance`)에는 거절 시험이 없다. **다만** `test/acceptance/epic-20261102/__golden__/privacy-page.ko.json` `privacy-page.en.json` `legal-pages.ko.json` `legal-pages.en.json`(각 `:5`)에 이 에픽 전 약관 나이 문장 글자가 박제돼 있어 TASK-2 의 약관 수정 때 빨개진다(TASK-0d 몫). `LEGACY_UNDER_AGE_TEST_FILES` 의 원천은 `apps/web/lib/__tests__/parse.test.ts` 다 | 시험 목록은 같음. 약관 골든 4개는 S4a 가 언급하지 않아 **다름** |
| 확인행 (사) 약관 원문과 `LEGAL_AGE_PHRASES` | ko 판은 `lib/legal.ts:199` 의 live 판 `KR.ko.json` 하나다. **ko forbidden 은 `['만 14세 미만', '만 14세 미만 아동의 법정대리인']`**. 앞 낱말이 나온 곳: `KR.ko.json:21`(이용약관) `:122`(이전 판) `:241` `:243`(처리방침 소제목과 본문) `:385` `:387` `:512` `:514` `:638` `:640`(이전 판 셋). 뒤 낱말이 나온 곳: `:315` `:451` `:577` `:701`(「만 14세 미만 아동의 법정대리인도 같은 권리를 행사할 수 있습니다.」). 결제 취소 문장 `:39` `:138` `:763` `:822` 는 「만 19세 미만 … 법정대리인 … 취소」 라 두 낱말 모두 없다. **en forbidden 은 `['at least 14 years old', 'under 14', 'legal guardian of a child']`**. `GLOBAL.en.json:21` 「You must be at least 14 years old … anyone under 14.」(앞 둘) `:134` `:136`(`Children under 14` 와 `…anyone under 14.` 이고 둘째) `:207` 「The legal guardian of a child under 14 can use the same rights.」(둘째와 셋째). 결제 취소 문장 `:39` `:261` 는 「… without the consent of a legal guardian …」 라 셋 다 없다. 「법정대리인」 과 `guardian` 단독은 취소 문장에도 있어 쓰지 않았다. 다른 파일: `editions.ts` 는 판 고르기뿐이다(`:8-12`). `global-en-clauses.json` `open-step-legal.json` `open-step-terms.json` `payment-providers-revision.json` `result-reaction-privacy.json` `test/acceptance/open-to-unlock/support/legal-sentences.ts` 에는 나이 문장이 없다. 시행일 줄과 개정 공지: `KR.ko.json` 은 문서마다 `updatedAt`(`:6,212,741`)과 `notice`(`:203,352`)와 `previous` 판 목록(`:104` `:356` 등)이 있고 본문 끝에 「…부터 적용합니다」 줄이 있다(`:98`). `GLOBAL.en.json` 은 `updatedAt`(`:6,105,245`)과 「applies from …」 줄(`:236,289`)만 있고 `notice` 와 `previous` 는 없다. `lib/legal.ts:366` 에 `TERMS_NOTICE_LEAD_DAYS=7` 이 있다 | S4a 줄 번호와 같음. ko 이전 판(`:122` `:385` 등)을 TASK-2 가 함께 고치는지는 TASK-2 가 정한다 |
| 확인행 (아) 결과 표·그룹·구매·표지 칸 | 결과 표 이름은 `readings(id, nickname, input, created_at)` 이고 생년월일 칸이 없다(`migrations/0001_init.sql:12-19`). 저장은 `insert into readings … JSON.stringify(input)` 이고(`lib/db/d1.ts:107-109`) `BirthInput.date` 는 양력 `YYYY-MM-DD` 다(`packages/engines/src/types.ts:36-37`). **JSON 경로는 `$.date`**. 궁합 상대는 `saveReading` 뒤 `saveMatch(inviterId, partner.id)`(`birth-submit.ts:88-90`)로 `matches(reading_a, reading_b)` 에 들고(`0001_init.sql:23-28`) 상대는 `reading_b` 다. 그룹은 `work_groups(id, creator_result_id, …)` 와 `work_group_members(group_id, result_id, member_no, joined_at, join_request_id, pk(group_id,result_id))` 다(`0006_fortune_calendar.sql:54-55`). 만든 사람 행은 `join_request_id` 없이 `member_no=1`(`d1-group-store.ts:99`)이고 들어온 사람 행에는 `join_request_id` 가 있다(`:150-152`). **가르는 칸은 `work_group_members.join_request_id is not null`** 이다(대안 `result_id <> work_groups.creator_result_id`). 파일 저장소: 결과·궁합·구매·표지는 `store.json`(`lib/db/file.ts:33-39` 궁합은 `{a,b}` `:150`)이고 그룹은 따로 `groups.json` 이다(`server/groups/file-group-db.ts:15` 만든 사람은 `requestId:null` `file-group-store.ts:35`). 구매 표 칸은 `product_id` 와 `target_id` 이고(`0001_init.sql:37-39` `0006:16-17`) 표지 표는 `smoke_markers(result_id, marked_at, run_id)` 다(`0009_smoke_markers.sql:1`). **`JUDGMENT_TALLY_READ_COLUMNS`** 값은 3절에 있다 | 그룹 칸과 JSON 경로는 같음. 실제 칸 이름은 ADR 6절 타입과 **다름**(`readings.input` 이고 읽는 표가 다섯) |
| 확인행 (자) 결제 시작 행 | year-deep 은 `server/fortune-calendar/start-purchase.ts:111` 의 `createPendingPeriodPurchase` 로 결제 확인 전 행을 만든다. luck-deep 은 만들지 않는다. 근거: `server/global-launch/unlock-checkout.ts:4-6`(국내 갈래는 `startCheckout` 을 안 거치고 구매 기록도 안 만든다) `lib/purchase.ts:153`(포트원 `prepare` 는 `paymentId` 만 낸다) `server/global-launch/start-checkout.ts:50`(`createPending` 은 엑심베이 갈래뿐이다) `server/global-launch/sale-offer.ts:94`(`channel: "domestic"`). CR 로 `PAYMENT_START_MEASURABLE = false` 이고 셋째 숫자는 「잴 수 없음」 이다. 이 사실로 멈추지 않는다 | 같음 |
| 확인행 (차) 결제 화면·폼 페이지·이동 주소 | 안내 문장: `components/checkout/CheckoutScreen.tsx:22,33,53` 이 `minorNotice` 를 `p` 로 그리고 `checkout-page.tsx:196` 이 `ui.paywall.minorsNote` 를 넘긴다. year-deep 은 `PeriodCheckoutBlock.tsx:18,51-60` 에서 `description` 뒤에 `deliveryMethod` 가 오고 `minorNotice` 칸이 없다. **year-deep 결제 화면을 통째로 견주는 시험이 있다**: `components/fortune-calendar/__tests__/period-checkout-screen.test.tsx:54-73`(`it.each` 가 week-deep 과 year-deep 의 `[data-ux-key]` 목록을 순서까지 `toEqual` 로 견준다). TASK-2 가 `minor_cancel_notice` 요소를 `product_description` 과 `delivery_method` 사이에 더하면 year-deep 기대 목록만 바뀐다. 같은 `it.each` 를 상품별 기대로 나눠야 한다(`:75-107` 의 금액·대상·숨은 입력·`data-*` 시험은 영향이 없다). 폼 페이지 셋은 모두 **동적 렌더**다. 개인 결과 `app/[locale]/birth/page.tsx:31` 은 `visitorCountry` → `lib/geo/visitor.ts:14` 의 `headers()` 를 부른다. 궁합 초대 `invite/[id]/page.tsx:42`(`visitorCountry`)와 `:46`(`readRequestCookieHeader` → `server/result-view/request-cookie.ts:7` 의 `headers()`)이 있다. 그룹 참여 `group/[id]/join/page.tsx:34` 는 `headers()` 를 부른다. 셋 모두 `dynamic`·`revalidate`·`generateStaticParams` export 가 없다. 그래서 스위치 값을 페이지에서 요청마다 읽으면 재배포 없이 반영된다. 제출 뒤 이동 주소에 생년월일은 없다. 개인은 `/result/<id>` 이고 시작 표시가 있을 때만 `?start=group` 또는 `?start=match` 가 붙는다(`birth-submit.ts:70-73` `lib/start-intent.ts:8,10,59-65`). 궁합은 `/match/<id>`(`birth-submit.ts:92` `InviteFormClient.tsx:38` 의 `location.assign`)이고 그룹은 `/<locale>/group/<id>`(`group-actions.ts:334`)다. `purchase_button_click` 은 `lib/analytics/events.ts:29,48` 에 `{product}` 하나이고 값은 `'luck-deep'` 또는 `'match-deep'` 이다(`:64`) | 같음. year-deep 시험 위치를 확인함 |
| 확인행 (카) CI | `.github/workflows/ci.yml:83-95` 의 CIC-0002 에 JSON 리포터(`:86`)와 `ultra-acceptance-report` 업로드(`:92` `if-no-files-found: ignore` `:94` `retention-days: 14` `:95`)가 있다. `origin/main`(`ab1e53be`)에도 같은 줄이 있다(`git grep` 으로 확인). workflow 는 고치지 않는다 | 같음 |
| 확인행 밖1 luck-deep `minorNotice` | 글자와 원천: ko `apps/web/i18n/ko/ui.json:254` 의 `paywall.minorsNote` 는 「만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.」 다. 화면 요소는 `CheckoutScreen.tsx:53` 이고 값은 `checkout-page.tsx:196` 이 넘긴다. 브리프 UX-03 표의 글과 글자까지 같다. `MINOR_CANCEL_NOTICE_KO` 는 이 JSON 값을 `import koUi from "@/i18n/ko/ui.json"` 으로 가져온다(선례 `checkout-payment-messages.ts:5`) | 같음 |
| 확인행 밖2 결과 화면의 만 14세 미만 문장 | 없다. `apps/web/i18n/ko` 와 `en` 에서 나이 제한 문장은 `ui.json:379` 의 `errors.underAge` 하나뿐이고 `app`·`components`·`lib`·`server` 코드에 문장 상수가 없다(검색한 낱말은 `14세` `under 14` `만 14`). 개인정보 안내(`birth.privacyNote`)에도 없다 | 같음(없음이 답) |
| 확인행 밖3 체크리스트 경로(ADR 2.9) | 입력 세 문서(brief·task·context)에 경로가 없다. brief 는 UX 사본이라 2.9 를 말하지 않는다. `.planning/epics/age-limit-off/` 직속에는 `brief.md` 와 `product-ref.md` 뿐이고 체크리스트 파일이 없다. 파일 이름 후보를 입력 밖 문서 조각에서 우연히 봤으나 근거로 쓰지 않았다. **미확정**: 이 task 는 경로를 확정하지 못하고 사실만 적는다 | **확인 불가**(Product ADR-0036 2.9 원문이 Source 에 없다) |

### 뒤 task 가 알아야 할 것

- TASK-0d: `check.ts` 나 `age-gate-source.ts` 를 import 하는 시험은 `server-only` 대체 두 줄이 필요하다(A5). `JUDGMENT_TALLY_READ_COLUMNS` 는 다섯 키다. `LEGACY_UNDER_AGE_TEST_FILES` 에는 `apps/web/lib/__tests__/parse.test.ts` 를 넣고 약관 골든 4개는 TASK-2 의 약관 수정 뒤 다시 뽑는다.
- TASK-1: 미래 날짜 검증 위치를 정한다(미결 사안). 그룹 폼에는 `aria-invalid` 가 없다. `underAgeMin` 은 아홉 언어 `ui.json` 타입을 확인한다. 연기 시험 단계는 `scripts/smoke.mjs:463-468` 이고 인자 해석은 `scripts/smoke-lib.mjs:120` 이다.
- TASK-2: 판정 집계 SQL 은 `json_extract(input, '$.date')` 로 날짜만 고르고 `matches.reading_b` 와 `work_group_members.join_request_id is not null` 로 상대 입력을 뺀다. 파일 저장소는 `store.json` 과 `groups.json` 을 둘 다 읽는다. `period-checkout-screen.test.tsx:54-73` 을 상품별 기대로 나눈다. 값 import 는 상대 경로 `.ts` 로 쓴다(A3).
