<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-10
last-reviewed: 2026-11-10
status: done
epic-key: e2-e3-54-23
task-id: TASK-19
deps: [TASK-0m]
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0027]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-6.md
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-19-2cc2f3077721
---

# TASK-19: ADR-0027 새 판(Q-e2-e3-54-23-04·05·06 답)이 더한 판매 자리·앵커 주소 심볼과 진입 따라가기 관측 꼴을 타입 기본값 스텁으로 두고 시험 진입점이 판매 꺼짐 문맥을 받게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 새 판 6절의 `apps/web/components/result-layout/luck-deep-checkout-href.ts`(`LuckDeepCheckoutAnchor`·`LuckDeepCheckoutHrefInput`·`luckDeepCheckoutAnchorOf`·`luckDeepCheckoutHref`·`LuckDeepSaleSpot`·`LuckDeepSaleSpotInput`·`luckDeepSaleSpotOf`)와 `apps/web/test-support/luck-deep-entry-flow.ts`(`LuckDeepEntryObservation`, `followLuckDeepEntryForTest({ locale, resultId, country?, salesOpen? })`), 테스트 계획 1절 「결과 만들기와 문맥」·「영어 문맥」 이 쓰는 ADR-0012 시험 진입점 입력 `salesOpen`(원문 사본 `context/TASK-19.md`). 지금 Source 에는 TASK-0a 가 앞 판으로 둔 `luckDeepCheckoutTarget` 과 `entry` 를 받는 `followLuckDeepEntryForTest` 만 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-20)가 새 판 TC-e2-e3-54-23-017·018·019·028·029 를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다. 구현 task(TASK-21)가 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/luck-deep-checkout-href.ts`(새 파일): ADR-0027 6절의 타입·인터페이스를 원문 꼴 그대로 두고 함수는 기본값을 돌려준다. `luckDeepCheckoutAnchorOf` 는 `'birth_input'`, `luckDeepCheckoutHref` 는 `''`, `luckDeepSaleSpotOf` 는 `null`. `LuckDeepCheckoutHrefInput`·`LuckDeepSaleSpotInput` 의 칸은 ADR 원문 칸으로 두되 지금 `offerCheckoutHref` 입력(`apps/web/components/global-launch/offer-href.ts` 의 `genderPickRendered`)과 `page.tsx` 의 `genderPickShown` 셈에 맞춰야 하면 칸 이름을 맞추고 구현 문서에 대응을 적는다(ADR 6절 「칸은 TASK-0a 가 맞춘다」).
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `LuckDeepEntryObservation`(ADR-0027 6절 칸 아홉: `entryCount`·`entryHref`·`saleSpot`·`saleSpotHref`·`buyButtonHref`·`entryHasForm`·`anchor`·`targetFound`·`checkout`)을 더하고 `followLuckDeepEntryForTest` 의 입력을 `{ locale; resultId; country?: string | null; salesOpen?: boolean }` 으로 넓혀 그 관측을 돌려준다. 스텁 값은 `{ entryCount: 0, entryHref: null, saleSpot: null, saleSpotHref: null, buyButtonHref: null, entryHasForm: false, anchor: null, targetFound: null, checkout: null }` 이다. `checkout` 의 타입은 `apps/web/test-support/paid-entry-flow.ts` 의 `PaidEntryCheckoutObservation` 이다. 지금 인수 시험(TC-018·028·029 앞 판)이 `entry` 를 넘기고 `opened`·`product`·`subjectId` 를 읽으므로 입력 칸 `entry?` 와 반환 칸 `opened?`·`product?`·`subjectId?` 는 선택 칸으로 남겨 타입 검사가 깨지지 않게 한다. 남긴 칸은 TASK-20 이 시험을 고쳐 쓴 뒤 TASK-21 이 지운다.
  - `apps/web/components/global-launch/__tests__/sale-screens.tsx`: `SaleScreenInput` 에 `salesOpen?: boolean` 을 더한다. 거짓이면 그 로캘 판매가 닫힌 판매 문맥(ADR-0012 `locale_closed`: `isPaidSaleOpenFor(ctx, 'luck-deep')` 거짓, 유료 안내 자리 없음)으로 결과 페이지를 그리고 404 를 던지지 않는다. 비우면 지금 동작 그대로다. 이 칸이 있는지·어떤 판매 문맥이 되는지 보는 비인수 단위 시험 하나를 같은 디렉터리에 둔다.
  - 지금 있는 `luck-deep-checkout-target.ts`·`luckDeepEntryShownFor(locale, purchased, globalLaunch)`·`LuckDeepEntryProps` 는 바꾸지 않는다. 옛 인수 시험(TC-017·019 앞 판)이 그것을 부른다. 새 꼴로 바꾸고 옛 것을 지우는 일은 TASK-21 이다.
  - 쓰지 않는 인자는 이름 앞에 `_` 를 붙여 lint 를 지킨다.
- 명시적 제외 (non-goals): 진입·판매 자리·앵커의 실제 셈, 결과 페이지·`assemble.ts`·`LuckDeepEntry` 고치기(TASK-21), 구매 기록을 결과 페이지에 넣는 길 바꾸기(인수 시험은 기존 저장소 대체를 쓴다), `test/acceptance/**`·`integration_test/acceptance/**`(TASK-20), Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부(특히 `apps/web/components/global-launch/__tests__/` 의 판매 화면·`offerCheckoutHref` 시험), `corepack pnpm build`, 결과 페이지의 지금 판매 자리 표시, 이 에픽과 앞 에픽 인수 테스트의 지금 통과·실패 상태.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정(예: `salesOpen: false` 인 `en` 판매 문맥을 `saleContextFor` 로 만들 수 없음)이 나오면 그 심볼을 적고 `BLOCK_REASON=spec_gap` 으로 멈춘다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다.
- [ ] V2 [static]: `rg -n "export (type|interface|function) (LuckDeepCheckoutAnchor|LuckDeepCheckoutHrefInput|luckDeepCheckoutAnchorOf|luckDeepCheckoutHref|LuckDeepSaleSpot|LuckDeepSaleSpotInput|luckDeepSaleSpotOf)\b" apps/web/components/result-layout/luck-deep-checkout-href.ts` 가 일곱 이름마다 한 줄을, `rg -n "entryCount|saleSpotHref|buyButtonHref|entryHasForm|targetFound|salesOpen" apps/web/test-support/luck-deep-entry-flow.ts` 가 여섯 이름마다 한 줄 이상을 낸다(PR 본문에 출력).
- [ ] V3 [unit]: 2절의 `sale-screens` 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 안에서 돌아 통과하고, `salesOpen: false`·`locale: 'en'` 렌더가 throw 하지 않으며 그 판매 문맥의 `isPaidSaleOpenFor(ctx, 'luck-deep')` 가 거짓임을 단언한다.
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고 두 표가 같다.
- [ ] V5 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `apps/web/components/result-layout/luck-deep-checkout-href.ts`·`apps/web/test-support/luck-deep-entry-flow.ts`·`apps/web/components/global-launch/__tests__/**` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-19.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-10 S4a 재계획에서 새로 두었다(INDEX N절). TASK-6 이 진입 목적지·노출 조건 질문(Q-e2-e3-54-23-04·05·06)으로 `needs_human` 에 막혔고 세 답을 받은 ADR-0027·테스트 계획이 다시 승인됐다. 새 판 TC 를 red-first 로 쓰려면 새 심볼 스텁이 먼저 있어야 해서 TASK-0m 뒤 첫 task 로 둔다. 같은 꼴의 앞선 task 는 TASK-9·14 다.
- 스텁 기본값은 새 판 TC 가 assertion 으로 실패하게 하는 값이다: TC-017 의 `obs.entryCount` 1·TC-018 의 「국내 판매 갈래에 `anchor` 가 `checkout_section` 인 결과 하나 이상」·TC-029 의 `obs.saleSpot` 이 null 이 아님이 `0`·`null` 에서 실패한다. 기대값을 넣지 않는다.
- S4a 가 본 Source(epic root `54dc6d89`): `offerCheckoutHref`(`apps/web/components/global-launch/offer-href.ts:25-30`)는 `paywallRendered` 면 `#paywall`, `genderPickRendered` 면 `#<GENDER_PICK_ANCHOR>`, 아니면 생년월일 입력 주소를 낸다. 결과 페이지(`apps/web/app/[locale]/result/[id]/page.tsx:202-244`)는 `getReportView`·`getSaleContext` 를 한 번씩 부르고 `paywallShown`·`genderPickShown`·`showOffer` 를 셈한다. `sale-screens.tsx:58-67` 의 `applySaleInput` 은 `store` 를 읽지 않는다(구매 기록은 인수 시험의 저장소 대체가 정한다).

### blocked 사유 (2026-11-10)

멈춘 이유: 검증 행이 있는 앞선 task 의 TC 가 이 PR 에서 red 다(래칫) (`regression`)
재개 조건: 깨뜨린 TC 를 green 으로 돌린 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #434 · head d7e2fdc · tests: {"assigned": [], "counts": {"TC-e2-e3-54-23-001": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-002": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-003": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-004": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-005": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-006": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-007": {"run": 1, "skipped": 0}, "TC-e2-e3-54-23-008": {"run": 1, "sk… · 검증: sdlc_task_verify (2026-11-10)

### blocked 사유 (2026-11-10)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 하네스가 회귀로 본 인수 시험 10건은 에픽 기준점 b4381e62 에서도 이름까지 같게 실패한다(로컬과 CI 모두). 이 PR 이 새로 깨뜨린 것이 없고 고치려면 처리방침 골든이나 결과 페이지 이벤트처럼 task 범위 밖을 바꿔야 한다. · 세션 3fedaf38-9da0-49a9-8bca-ec67e0d7a427 · 기록: ultra_run_one (2026-11-10)
