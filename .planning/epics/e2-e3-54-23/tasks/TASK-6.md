<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-06
status: dropped
epic-key: e2-e3-54-23
task-id: TASK-6
deps: [TASK-0m, TASK-17]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-e2-e3-54-23-013, UX-e2-e3-54-23-01]
tested-by: [TC-e2-e3-54-23-017, TC-e2-e3-54-23-019]
decided-by: [ADR-0027, UXDR-0021]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-6.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 사지 않았고 판매가 열린 결과에만 시기 특징 바로 다음 형제로 기존 결제 진입과 같은 목적지의 글자 링크 LuckDeepEntry 를 두고 목적지 함수를 두 진입이 함께 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 2.3 첫 줄(`luckDeepEntryShown`)·2.4(luck-deep 진입)와 6절의 `LuckDeepEntry.tsx`·`luck-deep-checkout-target.ts`·`timing-messages.ts`·`luckDeepEntryShownFor`·`apps/web/test-support/luck-deep-entry-flow.ts`, 화면 명세 UX-e2-e3-54-23-01 default·shared·purchased 의 진입 줄(원문 사본 `context/TASK-6.md`, `brief.md` 5.1·5.3·5.4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep 을 사지 않은 결과의 시기 특징 바로 다음에 「10년 단위 인생 흐름 상세 보기 (가격)」 글자 링크가 있고 누르면 그 결과의 기존 luck-deep 결제 화면이 열린다. 결제가 확인된 결과와 판매가 꺼진 언어 판에는 진입이 없고 빈자리도 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/luck-deep-checkout-target.ts`: `luckDeepCheckoutTarget(locale, resultId)`. 기존 유료 안내 자리 진입(`ux.result_expectation_gap.01.paid_checkout_entry`)이 쓰던 목적지 코드를 이 함수로 옮기고 그 진입도 이 함수를 쓴다(링크면 `href`, 폼이면 같은 `action`·숨은 칸. 꼴은 TASK-0a 대응표).
  - `apps/web/components/result-layout/LuckDeepEntry.tsx`: DESIGN.md `entry-link`(gold 글자 14px(small) 700, 밑줄 4px 띄움, 채움·테두리 없음, 누르는 자리 높이 44px, ink 바탕), 끝 화살표·가운데점 없음, Key `ux.e2_e3_54_23.01.luck_deep_entry`.
  - `apps/web/components/result-layout/timing-messages.ts` 와 `apps/web/i18n/<locale>/` 의 `resultTiming.*`: `entryLabel` ko `10년 단위 인생 흐름 상세 보기 ({price})`, en `See your life flow in 10-year steps`. `luckDeepEntryLabel(locale, priceLabel)` 의 `{price}` 는 결제 화면이 쓰는 기존 luck-deep 가격 표기 함수 값이다. 가격 상수를 새로 두지 않는다.
  - `apps/web/server/result-view/assemble.ts`·결과 페이지: `luckDeepEntryShownFor(locale, purchased)` = `!purchased && isPaidSaleOpen(locale)`. 창작자 문맥은 시기 항목 다음 `reaction_list` 의 마지막 자식(`ReactionList` 의 `afterTiming`), 다른 브라우저는 `timing_block` 안 `timing_text` 다음. 거짓이면 요소를 렌더 트리에 넣지 않는다.
  - 필수 칸(ADR-0027 2.7, ADR-0028 7절 ④, 원문 사본 `context/TASK-5.md` 5절): 이 PR 에서 `ResultBodyModel.luckDeepEntryShown` 과 `assembleResultBody` 입력의 `luckDeepEntryShown` 을 선택 칸에서 필수 칸으로 바꾼다. 같은 PR 안에서 `assembleResultBody` 를 직접 부르는 비인수 시험(예: `apps/web/server/result-view/__tests__/assemble.test.ts`)이 그 시험이 본 문맥으로 값을 명시해 넘기게 하고(산 결과면 `false`, 사지 않은 판매 열린 결과면 `true`), 본문 모델을 통째로 견주던 단언은 기존 칸만 견주는 꼴로 고친다.
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `followLuckDeepEntryForTest`(결과 페이지를 렌더해 그 진입의 목적지를 따라가 `checkoutScreenElement` 가 그리는 운영 결제 화면의 상품·대상을 낸다).
- 명시적 제외 (non-goals): 결제 화면 꼴·가격·결제 흐름, 진입을 누를 때 따로 보내는 이벤트(ADR-0027 4절 B 거절안), `checkout_view`·`purchase_button_click` 자리(epic-20261102 그대로), GA4 이벤트(TASK-7), 앞 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 유료 안내 자리 진입의 목적지 값(옮긴 뒤에도 같다), open-to-unlock·global-launch 결제 화면 시험, 판매가 꺼진 언어 판의 유료 안내 자리, 결제 화면이 그려질 때 `checkout_view` 1건(TC-e2-e3-54-23-032 `baseline: green`).

## 3. 의존성

- 선행 task: TASK-0m, TASK-17(dropped 된 TASK-5 를 대신한다. 같은 `assemble.ts`·`ReactionList.tsx`·`TimingBlock.tsx`·결과 페이지에 진입 자리를 잇는다)
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(판매 열림 렌더마다 진입 정확히 1이 시기 특징 다음 요소, 창작자 문맥은 `reaction_list` 마지막 자식, 문구 ko·en, 화살표·가운데점 없음, 목적지가 `luckDeepCheckoutTarget` 과 유료 안내 자리 진입과 같음, 판매 닫힘 `en` 은 0개)의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-019((가)·(나) luck-deep 결제 확인 결과에 진입 0개, (다) match-deep 만 산 결과에 진입 1개, `luckDeepEntryShownFor` false·true·false)의 테스트가 모두 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일에 걸린 위반(특히 `arrow_suffix`·`raw_color`)이 0이다. `rg -n "luckDeepEntryShown\?:" apps/web/server/result-view/assemble.ts` 가 0줄이다. `LuckDeepEntry.tsx` 의 글자 크기 클래스가 DESIGN.md small(14px) 단계이고 16px 단계가 아니다(PR 본문에 그 줄을 옮긴다).
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-014·016·020·021·024·027·031·032 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 2026-11-06 S4a 재계획에서 고쳤다. 화면 명세가 진입 글자를 16px 에서 14px 로 낮춘 것(`context/TASK-6.md` 4절)과 새 판 ADR-0027 2.7 의 `luckDeepEntryShown` 필수 칸(2절 「필수 칸」)을 반영했다.
- 2026-11-07 S4a 재계획에서 `deps` 와 3절의 선행 TASK-5 를 TASK-17 로 바꿨다. TASK-5 가 `needs_human`(유형 이름 앞말)으로 막혀 dropped 됐고 TASK-17 이 그 범위를 넘겨받았다. dropped task 는 선행 완료로 세지 않아 그대로 두면 이 task 가 ready 가 되지 못한다. 나머지 본문은 바꾸지 않았다. 결과 화면 유형 이름(앞말 포함)은 TASK-16 이 정하고 이 task 는 건드리지 않는다.
- 진입은 보조 단계다. 같은 화면 위쪽 유료 안내 자리가 주 행동이라 채운 버튼으로 두지 않는다(UXDR-0021 4절 C). gold 글자는 ink 바탕 위에서만 4.91:1 합격이고 라일락·살구 면 위에는 두지 않는다.
- 두 진입이 같은 결제 화면을 열고 그때 `checkout_view` 가 한 번 나가는지는 GA4 대역을 쓰는 TC-e2-e3-54-23-018 이 TASK-7 에서 본다. 이 task 의 `followLuckDeepEntryForTest` 가 그 TC 의 핵심이므로 TASK-7 에서 018 이 실패하면 이 task 코드부터 본다.

### blocked 사유 (2026-11-08)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: WORKER_RESULT=pr_opened pr=https://github.com/sean5940/crossfate/pull/429 · 세션 fa6d1d2d-79b9-46c8-abe0-58b8dc6dce80 · 기록: ultra_run_one (2026-11-08)
