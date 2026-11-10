<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: e2-e3-54-23
task-id: TASK-19
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-19.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-19 판매 자리·앵커 주소 심볼과 진입 관측 꼴을 스텁으로 두고 시험 진입점에 판매 꺼짐 문맥을 더한다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것
  - `apps/web/components/result-layout/luck-deep-checkout-href.ts`(새 파일): ADR-0027 6절의 타입 넷과 함수 셋. `luckDeepCheckoutAnchorOf` 는 `'birth_input'`, `luckDeepCheckoutHref` 는 `''`, `luckDeepSaleSpotOf` 는 `null` 을 돌려준다.
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `LuckDeepEntryObservation`(칸 아홉)을 더하고 `followLuckDeepEntryForTest` 입력을 `{ locale; resultId; country?; salesOpen? }` 로 넓혔다. 스텁 반환은 task 2절 값 그대로다. 앞 판 입력 `entry?` 와 반환 칸 `opened?`·`product?`·`subjectId?` 는 선택 칸으로 남겼다.
  - `apps/web/components/global-launch/__tests__/sale-screens.tsx`: `SaleScreenInput.salesOpen?` 과 판매 문맥을 만드는 `saleContextOfInput` 을 더했다. 페이지 진입점은 이 함수로 문맥을 끼운다.
  - 같은 디렉터리에 단위 시험 `sale-screens-sales-open.test.tsx`.
- 지금 판정할 것
  - `isPaidSaleOpenFor(ctx, 'luck-deep')`(task V3·ADR-0012 이름)는 Source 에 없다. 같은 뜻의 Source 함수는 `isPaidSaleOpen(locale, globalLaunch)`(`apps/web/server/paid-sale/paid-sale-gate.ts:9`)이다. 상품 인자를 받지 않지만 언어 판 판매 열림만 보는 판정이라 뜻이 같다. V3 단언은 `isPaidSaleOpen(ctx.locale, ctx.globalLaunch)` 로 했다. 새 함수를 서버에 더하는 일은 task 5절 허용 경로 밖이라 하지 않았다.
  - `salesOpen: false` 는 언어 스위치 환경값(`GLOBAL_LAUNCH`)은 켠 채 판매 문맥의 `globalLaunch` 만 끈다. 페이지가 영어를 켜진 언어로 그리고(404 없음) `shouldOmitPaidOffer` 가 참이 되어 유료 안내 자리가 없다. 한국어는 `isPaidSaleOpen` 이 늘 참이라 닫힌 문맥을 만들 수 없어 `salesOpen: false` 를 넘기면 던진다(조용히 열린 문맥을 내지 않게 했다).
  - `LuckDeepCheckoutHrefInput` 은 ADR 칸 넷(`locale`·`resultId`·`input`·`paywallRendered`)에 `offerCheckoutHref` 입력과 같은 이름의 선택 칸 `genderPickRendered?` 를 더했다. `LuckDeepSaleSpotInput` 은 ADR 칸 이름 그대로 두고 대응을 아래 표에 적었다.
- 남은 위험: 없음. 옛 `luck-deep-checkout-target.ts`·`luckDeepEntryShownFor`·`LuckDeepEntryProps` 는 손대지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

### 칸 대응

| 새 심볼 칸 | 지금 Source 값 |
|---|---|
| `LuckDeepCheckoutHrefInput.paywallRendered` | `offerCheckoutHref` 의 `paywallRendered`, 결과 페이지 `paywallShown` |
| `LuckDeepCheckoutHrefInput.genderPickRendered` | `offerCheckoutHref` 의 `genderPickRendered`, 결과 페이지 `genderPickShown` |
| `LuckDeepSaleSpotInput.showOffer` | 결과 페이지 `showOffer` |
| `LuckDeepSaleSpotInput.paywallRendered` | 결과 페이지 `paywallShown` |
| `LuckDeepSaleSpotInput.genderSelectRendered` | 결과 페이지 `genderPickShown` |
| 시험 판정 `isPaidSaleOpenFor(ctx, 'luck-deep')` | `isPaidSaleOpen(ctx.locale, ctx.globalLaunch)` |

## 1. 가정·전제

- A1: 쓰지 않는 인자는 이름 앞에 `_` 를 붙여 린트를 지킨다(task 2절).
- A2: 앞 판 인수 시험(TC-018·028·029)은 모두 `opened === true` 를 요구해 base 에서도 실패한다. 반환에서 `opened` 등을 빼도 통과·실패 상태가 같다(V4 로 확인).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/result-layout/luck-deep-checkout-href.ts` | 새 파일 | 판매 자리·앵커 주소 스텁 | ADR-0027 6절 |
| `apps/web/test-support/luck-deep-entry-flow.ts` | 수정 | 새 관측 꼴과 입력 | ADR-0027 6절 |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | `salesOpen` 칸, `saleContextOfInput` | 테스트 계획 1절 |
| `apps/web/components/global-launch/__tests__/sale-screens-sales-open.test.tsx` | 새 파일 | V3 단위 시험 | task 2절 |

**손대지 말 것**: 인수 시험 경로, 결과 페이지, `assemble.ts`, `LuckDeepEntry`, 옛 진입 심볼.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 판매 자리·진입 관측 스텁과 판매 꺼짐 문맥 | 위 네 파일, 이 문서 | V1~V5 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 전체 게이트 | 다섯 명령 모두 종료 코드 0 |
| V2 | 1 | static | task V2 의 `rg` 두 줄 | 일곱 이름·여섯 이름마다 한 줄 이상 |
| V3 | 1 | unit | `sale-screens-sales-open.test.tsx` | 영어 판매 닫힘 렌더가 던지지 않고 판매 열림이 거짓 |
| V4 | 1 | integration | base 와 PR 인수 시험 JSON 리포트를 시험 이름으로 견줌 | 두 표가 같다 |
| V5 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 허용 경로뿐 |

## 5. 리스크·트레이드오프

- 스텁이라 동작이 없다. TASK-20 의 새 판 TC 는 이 스텁 위에서 assertion 으로 실패하고 TASK-21 이 몸체를 채운다.
- `salesOpen: false` 문맥(영어 화면은 켜고 판매만 닫음)은 운영에서 나오지 않는 조합이다. 운영은 `GLOBAL_LAUNCH` 하나가 영어 화면과 판매를 함께 연다. 테스트 계획 1절이 판매 여부를 시험 입력으로 정하라고 해서 만든 시험 문맥이다. TASK-20 은 이 렌더를 운영 화면의 근거로 읽지 않는다.
- `salesOpen: true` 는 비운 것과 같다. `globalLaunch: false` 와 함께 넘기면 닫힌 문맥이 된다.
- 새 판 TC 가 `entryHref === saleSpotHref` 만 단언하면 스텁의 두 null 이 같아 통과한다. TASK-20 은 `saleSpotHref !== null` 같은 선행 단언을 둔다.
- `salesOpen: false` 는 문맥의 `globalLaunch` 를 끄므로 `resolveSaleOffer` 가 국내 판매 제안을 낸다. 페이지는 `shouldOmitPaidOffer` 로 유료 안내 자리를 그리지 않아 화면에는 판매 제안이 드러나지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green`(첫 회차)<br>V2 충족 · static 일곱 이름이 49·42·36·31·27·17·10번 줄에, 여섯 이름이 22·28·30·32·36·51번 줄 등에 있다<br>V3 충족 · unit 새 시험 네 건 통과<br>V4 충족 · integration base(epic root `b4381e62`, 별도 worktree)와 PR 모두 918건 중 908 통과·10 실패, 실패 시험 이름 집합이 같다<br>V5 충족 · static 허용 경로뿐 | 새 export 는 호출자 0(TASK-20 이 처음 쓴다). `sale-screens` 의 `applySaleInput` 은 `saleContextOfInput` 을 거쳐도 `salesOpen` 을 비우면 같은 인자로 `saleContextFor` 를 부른다. 이 진입점을 쓰는 기존 단위 시험은 전체 게이트에서 통과했다 | 돌림 · `saleContextOfInput` 의 `salesOpen` 분기를 Edit 로 빼자 새 시험 두 건(판매 열림 판정, 안내 자리 수 1)이 실패했고 되돌린 뒤 통과 | 테스트: `apps/web/components/global-launch/__tests__/sale-screens-sales-open.test.tsx` — `salesOpen 거짓인 영어 판매 문맥은 luck-deep 유료 판매가 닫혀 있다`, `salesOpen 을 비우면 지금처럼 스위치를 켠 판매 문맥이다`, `한국어 판은 늘 판매가 열려 있어 salesOpen 거짓을 넘기면 던진다`, `salesOpen 거짓인 영어 결과 페이지는 404 없이 그려지고 유료 안내 자리가 없다`<br>케이스 판단: 닫힘 문맥·비운 칸·한국어 거절·렌더 = 네 케이스<br>주석 문체: 직역·의인화 0건 |

### V4 인수 시험 실패 목록 (base·PR 같음)

- TASK-6 luck-deep 진입 TC-e2-e3-54-23-017, TC-e2-e3-54-23-019
- TASK-7 결과 흐름 TC-e2-e3-54-23-018, 028, 029
- TASK-7 이벤트 컴포넌트 TC-e2-e3-54-23-022, 023, 025, 026
- TC-epic-20261102-040 ko 처리방침 골든

### 래칫 막힘 재확인 (2026-11-10)

하네스가 이 PR(head `d7e2fdc`)을 「앞선 task 의 TC 가 red」로 막아 다시 열었다. 다시 돌린 결과는 이렇다.

- base(epic root `b4381e62`, 별도 detached worktree)와 PR head 를 같은 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 으로 돌렸다. 두 쪽 모두 918건 중 908 통과·10 실패이고 실패 testcase 이름 열 개가 글자까지 같다. 목록은 위 절과 같다.
- PR CI(run `42733413854`)의 `CIC-0002 acceptance` 실패 목록도 같은 열 개다.
- 실패 원인은 이번 변경 파일과 닿지 않는다.
  - TC-022·023·025·026·018·028·029 는 `result_section_view 이벤트 1건이 대역에 잡혀야 한다` 에서 멈춘다. 진입 관측(`followLuckDeepEntryForTest`)까지 가기 전이다.
  - TC-017·019 는 `진입 문구가 화면 명세와 다른 칸` 에서 멈춘다. 옛 진입 심볼은 이 PR 이 바꾸지 않았다.
  - TC-epic-20261102-040 ko 는 처리방침 본문이 골든의 「2026년 11월 6일부터 바뀝니다」 고지 대신 「마지막 개정 2026-11-06」을 낸다. 처리방침 페이지와 골든은 이 task 범위 밖이다.
- 그래서 이 PR 이 새로 깨뜨린 TC 는 없다. 래칫이 가리킨 red 를 green 으로 돌리려면 task 2절 범위 밖(처리방침 페이지·골든 또는 결과 페이지 이벤트)을 고쳐야 해서 이 task 에서는 고치지 않는다.

## N. Notes
