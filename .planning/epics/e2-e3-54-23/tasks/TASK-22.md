<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-10
last-reviewed: 2026-11-10
status: done
epic-key: e2-e3-54-23
task-id: TASK-22
deps: [TASK-0m]
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0027]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-22.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-21.md
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-22-4d976fbf3eae
---

# TASK-22: ADR-0027 새 판(Q-e2-e3-54-23-08·09 답)이 더한 진입 금액 심볼 `luckDeepEntryPriceLabel` 과 진입 따라가기 관측 칸 `entryPriceLabel`·`salePriceLabel` 을 타입 기본값 스텁으로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 새 판 6절의 `apps/web/components/result-layout/timing-messages.ts`(`luckDeepEntryPriceLabel(offer, locale)`)와 `apps/web/test-support/luck-deep-entry-flow.ts`(`LuckDeepEntryObservation.entryPriceLabel`·`salePriceLabel`)(원문 사본 `context/TASK-22.md`). 지금 Source 에는 TASK-19 가 둔 관측 칸 아홉과 `luckDeepEntryLabel` 스텁(빈 글)만 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-23)가 새 판 TC-e2-e3-54-23-017 을 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다. 구현 task(TASK-24)가 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/timing-messages.ts`: `export function luckDeepEntryPriceLabel(offer: Extract<SaleOffer, { kind: 'sell' }>, locale: AppLocale): string` 을 더한다. 스텁은 빈 글 `''` 을 돌려준다. `SaleOffer` 는 `apps/web/server/global-launch/sale-offer.ts` 의 타입을 `import type` 으로만 읽는다. 같은 파일의 `luckDeepEntryLabel`·`getTimingMessages`·두 상수 스텁은 바꾸지 않는다(빈 글 그대로라 새 판 TC-017 의 틀 채우기 머리 단언이 assertion 으로 실패한다).
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `LuckDeepEntryObservation` 에 필수 칸 `entryPriceLabel: string | null`·`salePriceLabel: string | null` 을 더하고 `followLuckDeepEntryForTest` 스텁 반환에 둘 다 `null` 을 넣는다. TASK-19 가 남긴 옛 선택 칸(입력 `entry?`, 반환 `opened?`·`product?`·`subjectId?`)과 `CheckoutScreenObservation` 은 건드리지 않는다(TASK-24 가 지운다).
  - 쓰지 않는 인자는 `void` 로 받아 lint 를 지킨다(같은 파일의 기존 스텁 꼴).
- 명시적 제외 (non-goals): 금액 글의 실제 셈과 가격 표기 함수에서 금액 글 떼어 내기, `ResultBodyModel.luckDeepEntryLabel`·`assembleResultBody` 입력 칸(필수 칸이라 채우는 TASK-24 가 기존 시험 고침과 함께 더한다. ADR-0028 7절 ④), 결과 페이지·`LuckDeepEntry`·`luck-deep-checkout-href.ts`, `test/acceptance/**`·`integration_test/acceptance/**`(TASK-23), Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, `corepack pnpm build`, 이 에픽과 앞 에픽 인수 테스트의 지금 통과·실패 상태(관측 객체를 통째로 견주는 인수 시험이 있으면 새 칸 둘 때문에 결과가 바뀐다. V3 이 본다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: `SaleOffer` 의 `sell` 갈래 타입을 `timing-messages.ts` 가 `import type` 으로 읽을 수 없는 Source 사정(서버 전용 모듈 경계 등)이 나오면 그 사정을 적고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 인수 시험 가운데 관측 객체를 통째로 견주는 단언이 있어 V3 의 두 표가 달라지면 QA 경로를 고치지 말고 그 테스트 이름을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다.
- [ ] V2 [static]: `rg -n "export function luckDeepEntryPriceLabel\b" apps/web/components/result-layout/timing-messages.ts` 가 한 줄을, `rg -n "entryPriceLabel|salePriceLabel" apps/web/test-support/luck-deep-entry-flow.ts` 가 두 이름마다 두 줄 이상(타입 칸과 스텁 반환)을 낸다(PR 본문에 출력).
- [ ] V3 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고 두 표가 같다.
- [ ] V4 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `apps/web/components/result-layout/timing-messages.ts`·`apps/web/test-support/luck-deep-entry-flow.ts` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-22.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-10 S4a 다섯 번째 재계획에서 새로 두었다(INDEX N절). TASK-21 이 TC-017 의 두 기대(판매 자리 없는 렌더에 진입 1개, ko 진입 금액 1,000원 고정)로 `needs_human` 에 막혔고 Q-e2-e3-54-23-08·09 답을 받은 ADR-0027·테스트 계획이 다시 승인됐다. 새 판 TC-017 이 읽는 관측 칸 둘이 Source 에 없어 QA 가 고쳐 쓰기 전에 스텁이 먼저 있어야 한다. 같은 꼴의 앞선 task 는 TASK-9·14·19 다.
- 스텁 기본값은 새 판 TC-017 이 assertion 으로 실패하게 하는 값이다: 1절 「진입 글의 금액」 머리 단언(P1 의 두 접속 `salePriceLabel` 이 둘 다 null 이 아님)이 `null` 에서 실패한다. 기대값을 넣지 않는다.
- S4a 가 본 Source(epic root `1b43c5d6`): `apps/web/test-support/luck-deep-entry-flow.ts:20-45` 의 관측 칸은 아홉과 옛 선택 칸 셋이다. `apps/web/components/result-layout/timing-messages.ts:11-24` 는 빈 글 스텁이다. 판매 제안 타입과 금액 표기는 `apps/web/server/global-launch/sale-offer.ts`(`SaleOffer`, `formatPriceLine` 159행, `formatPrice` 209행)에 있다.

### blocked 사유 (2026-11-10)

멈춘 이유: 검증 행이 있는 앞선 task 의 TC 가 이 PR 에서 red 다(래칫) (`regression`)
재개 조건: 깨뜨린 TC 를 green 으로 돌린 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #440 · head 4d976fb · tests: {"assigned": [], "counts": {"TC-e2-e3-54-23-001": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-002": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-003": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-004": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-005": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-006": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-007": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-008": {"run": 1, "sk… · 검증: sdlc_task_verify (2026-11-10)

### blocked 사유 (2026-11-10)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 래칫이 센 TC 11건(TC-e2-e3-54-23-017·018·019·022·023·025·026·028·029, TC-epic-20261102-040)은 에픽 루트 bbf4e22e 에서도 똑같이 실패합니다(base·PR 모두 921건 중 910 통과, 실패한 시험 이름이 같음). 통과시키려면 TASK-24 구현이나 골든 본문을 고쳐야 하는데 · 세션 fc69c590-b95d-40eb-b7a7-9b6aaedc3022 · 기록: ultra_run_one (2026-11-10)
