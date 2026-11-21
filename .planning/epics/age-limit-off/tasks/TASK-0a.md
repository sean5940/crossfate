<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: age-limit-off
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0036, UXDR-0029]
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-age-limit-off-TASK-0a-6d5c17ee2875
---

# TASK-0a: ADR-0036 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 나이 계산·상수·Key 는 실제 값으로 채우며, ADR-0036 N절 확인 항목을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라(Product `pipeline.yaml` `owns.qa.source`, type-intro-pages-32 S4a 반복 1 findings `task_path_foreign`) 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다. 이 task 는 스텁과 공용 값과 확인 기록만 둔다.

- 연결되는 brief 능력 (Capability): 나이 제한 스위치와 거절(REQ-age-limit-off-001~003), 약관 문장(004), GA4 나이 신호 없음(005), 판정 집계(006), 결제 화면 안내(007)의 인터페이스.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(어느 서버 경로에도 새 판정을 잇지 않는다). TASK-0d 와 두 구현 task 는 ADR-0036 6절 심볼을 import 해 컴파일할 수 있고, TC 머리 단언과 두 구현 task 가 함께 쓰는 값(`ageOnKst`·`isUnderMinAge`, Key 상수, 법 문장 상수, 판정 낱말, 결제 안내 상수, 집계 상수, `AGE_GATE_CHECKPOINTS`)이 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일(6절 경로 그대로): `apps/web/server/age-gate/age.ts`·`age-gate-config.ts`·`age-gate-source.ts`·`check.ts`·`notice.ts`·`ux-key.ts`, `apps/web/server/legal/age-clause.ts`, `apps/web/components/checkout/minor-notice.ts`, `apps/web/server/metrics/judgment-tally-source.ts`·`judgment-tally.ts`, `apps/web/scripts/ops/age-judgment-tally.ts`, `apps/web/lib/analytics/age-signal.ts`.
  - 실제 값과 스텁의 나눔은 `context/TASK-0a.md` 1절 표 그대로다. 요지: `ageOnKst`·`isUnderMinAge`·`FEB29_BIRTHDAY`, `age-gate-config.ts` 의 타입·상수, `AGE_GATE_CHECKPOINTS`, `AGE_LIMIT_OFF_UX_KEYS`, `LEGAL_AGE_CLAUSE_EN`·`LEGAL_AGE_PHRASES`, `MINOR_CANCEL_NOTICE_KO`(ko `ui.json` `paywall.minorsNote` 를 import 해 가리킨다), `JUDGMENT_TALLY_READ_COLUMNS`(실제 칸 이름), `CHILD_AGE_LIMIT`·`PAYMENT_START_ROW_PRODUCTS`·`PAYMENT_START_MEASURABLE`(`false`, ADR-0036 2.8 CR 결과), `AGE_SIGNAL_PARAM_DENYLIST` 는 실제 값이다. 나머지 함수는 타입 기본값을 돌려주는 스텁이다.
  - `LEGAL_AGE_PHRASES.forbidden` 은 `context/TASK-0a.md` 5절 (사)의 지울 문장에서 뽑는다. 낱말마다 그 언어판 이 에픽 전 약관이나 처리방침 본문에 하나 이상 나와야 하고(TC-004 머리 단언), 남기는 미성년자 결제 취소 문장(「만 19세 미만 … 법정대리인 … 취소」, 「… without the consent of a legal guardian …」)에는 나오지 않아야 한다. 그래서 「법정대리인」·`guardian` 을 홀로 넣지 않고 「만 14세 미만 아동의 법정대리인」 처럼 나이 문장에만 있는 구절로 적는다.
  - 비인수 단위 시험 하나: `apps/web/server/age-gate/__tests__/age-gate.test.ts` 에 ADR-0036 6절 이름 가운데 `it('age on kst birthday boundary')`·`it('age on kst feb29')` 둘을 둔다. 나머지 넷(`age gate config parse` 등)은 TASK-1 이 같은 파일에 더한다.
  - 확인 기록: `.planning/epics/age-limit-off/impl/TASK-0a.md` 와 PR 본문.
- 명시적 제외 (non-goals): 인수 테스트·env 시험·골든과 앞 에픽 인수 시험(모두 TASK-0d, QA 소유 경로). 거절 지점 연결·스위치 읽기·안내 문구·폼·연기 시험·GA4 단위 시험(TASK-1). 약관 문서·결제 화면·판정 집계 구현(TASK-2). `ui.json` 의 `underAgeMin` 키(TASK-1). `apps/web/lib/parse.ts`·`birth-submit.ts`·`result-creator.ts` 는 고치지 않는다. `ultra.config.json`·CI workflow 는 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 지금 만 14세 미만 거절 동작(`checkAge` 와 그 호출 둘), `apps/web/lib/__tests__/parse.test.ts`, CIC-0001 다섯 명령, `ui.json` 의 기존 키.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0036 6절과 N절 「Source 를 읽지 못해 가정으로 둔 것」 표(`context/TASK-0a.md` 2·5절). 이 task 는 Product ADR 을 쓰지 못한다. 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적고, TASK-0d·1·2 가 그 기록을 읽는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/age-limit-off -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2: `corepack pnpm test apps/web/server/age-gate` 에서 `age on kst birthday boundary`·`age on kst feb29` 가 통과하고 건너뜀이 0 이다. 앞 시험은 T0 = `2026-11-20T12:00:00+09:00` 에 `context/TASK-0a.md` 6절 픽스처 여덟(`B0` 0, `B13k` 13, `B14` 14, `B12e` 12, `B13e` 13, `B10` 10, `B30` 30, `BT` 0)과, `2026-11-18T00:30:00+09:00` 에 `2012-11-18` 이 14(UTC 날짜로 세면 13)인지 단언한다. 뒤 시험은 `2008-02-29` 출생이 `2026-02-28T12:00:00+09:00` 에 17, `2026-03-01T12:00:00+09:00` 에 18 이고 `isUnderMinAge(x, null, at)` 가 늘 false 인지 단언한다.
- [ ] V3: ADR-0036 6절 새 심볼이 모두 그 경로에서 export 되고 `corepack pnpm typecheck` 가 green 이다. PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다. `git diff --stat epic/age-limit-off -- apps/web/lib/parse.ts apps/web/lib/birth-submit.ts apps/web/server/groups apps/web/i18n` 출력이 비어 있다(지금 동작을 바꾸지 않았다).
- [ ] V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(카)와 ADR-0036 N절 「그 밖에」 항목의 답이 한 줄씩 있고, S4a 가 본 값과 다른 것은 「다름」 으로 표시한다. 그 가운데 (가) `AGE_GATE_CHECKPOINTS` 에 넣은 경로 셋 이상과 서버 액션 래퍼, (바) 이 에픽 전 만 14세 미만 거절 시험 파일 목록(TC-003 `LEGACY_UNDER_AGE_TEST_FILES` 의 원천), (사) `LEGAL_AGE_PHRASES` 낱말마다 그 낱말이 나온 원문 파일·줄, (아) 그룹 멤버 표 이름과 「들어온 사람」 을 가르는 칸·`readings.input` 의 생년월일 JSON 경로, (자) 두 상품의 결제 시작 행(이미 확인됨: luck-deep 은 결제 확인 전 행을 만들지 않고 year-deep 은 만든다. `context/TASK-0a.md` 5절 (자)의 코드 줄을 옮겨 적고 그 사실로 멈추지 않는다. CR 이 `PAYMENT_START_MEASURABLE = false` 로 닫았다), (차) year-deep 결제 화면을 통째로 견주는 시험 유무와 파일, 폼 페이지 셋의 렌더 방식(정적·동적), 제출 뒤 이동 주소의 경로 조각에 생년월일이 드는지가 있다.
- [ ] V5: 공용 값이 원문과 같다. `apps/web/server/age-gate/__tests__/age-gate.test.ts` 와 같은 파일의 추가 `it`(이름 앞머리 `scaffold:`) 하나가 `AGE_LIMIT_OFF_UX_KEYS` 세 값, `LEGAL_AGE_CLAUSE_EN`, `LEGAL_AGE_PHRASES.en.required` 가 `['under 13']`, `MINOR_CANCEL_NOTICE_KO` 가 ko `ui.json` `paywall.minorsNote` 와 같음, `CHILD_AGE_LIMIT` 14, `PAYMENT_START_ROW_PRODUCTS`, `PAYMENT_START_MEASURABLE` 가 `false`, `AGE_SIGNAL_PARAM_DENYLIST` 가 `context/TASK-0a.md` 4절 표와 글자까지 같은지, `LEGAL_AGE_PHRASES` 의 ko·en `forbidden` 낱말이 비지 않고 각 낱말이 그 언어판 판 파일(`KR.ko.json`·`GLOBAL.en.json`) 글에 하나 이상 나오며 결제 취소 문장에는 나오지 않는지 단언한다.

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트를 TASK-0d 로 옮겼다(type-intro-pages-32 선례). 이 task 의 `authors` 는 비었다.
- `ageOnKst`·`isUnderMinAge` 를 이 task 가 실제로 채우는 까닭: TC 머리 단언(테스트 계획 1절 「TC 는 쓰는 픽스처마다 `ageOnKst(픽스처, T0)` 가 위 나이인지 먼저 단언한다」)과 TASK-1(거절)·TASK-2(집계) 둘이 함께 쓴다. 스텁으로 두면 TASK-2 가 TASK-1 에 기대야 한다(`plan-qa-07`).
- `AGE_GATE_CHECKPOINTS` 의 꼴은 `apps/web/test-support/smoke-marker.ts:140` 의 `<경로>#<함수>` 를 따른다. TC-001·003 머리가 셋 이상인지만 본다.
- 남은 위험: (아)에서 그룹 참여 결과를 「들어온 사람」 으로 가를 칸이 없으면 TASK-2 의 집계가 그룹 상대를 빼지 못한다. 이 task 는 그 사실을 적고 끝나며 TASK-2 가 `spec_gap` 으로 멈춘다.

### blocked 사유 (2026-11-15)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: luck-deep 은 결제 확인 전 purchases 행을 만들지 않는다(unlock-checkout.ts:4-6 국내 갈래는 구매 기록을 만들지 않음, purchase.ts:153 portone prepare 는 paymentId 만 냄, start-checkout.ts:50 createPending 은 엑심베이 갈래뿐인데 sale-offer.ts:94, · 세션 43890d66-8b3d-4d3b-a0d1-6f1d938dc4cf · 기록: ultra_run_one (2026-11-15)

### 재계획 (2026-11-15, S4a)

- 위 멈춤은 Product CR d89091a(PRD 재승인 4d4884f, ADR-0036 2.8·6절, AC·TC-age-limit-off-006)로 닫혔다. `PAYMENT_START_MEASURABLE = false` 를 실제 값으로 두고 판정 집계 셋째 숫자는 「잴 수 없음」 이다. V4 (자)는 기록만 하고 멈추지 않는다. 그래서 status 를 todo 로 되돌렸다.
- 첫 워커가 남긴 브랜치·PR 이 있으면 이어서 쓰고, (자) 밖 확인 항목과 스텁은 그 작업을 그대로 쓴다.
