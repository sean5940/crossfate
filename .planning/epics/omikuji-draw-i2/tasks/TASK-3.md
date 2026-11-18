<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i2
task-id: TASK-3
deps: [TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-i2-005, UX-omikuji-draw-i2-02]
tested-by: [TC-omikuji-draw-i2-008, TC-omikuji-draw-i2-009, TC-omikuji-draw-i2-010, TC-omikuji-draw-i2-011]
decided-by: [ADR-0041, UXDR-0033, UXDR-0030]
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/context/TASK-3.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 광고 모드 흉 결과의 불태우기(이관 0013·D1/파일 저장소·요청과 상태 API·SSV `burn-` 갈래·불태우기 묶음·먹 그을림 연출·재 상태 자산)를 만들어 서명이 맞는 SSV 콜백 뒤에만 재가 되게 하고, 결과 화면과 공유 페이지의 재 상태까지 통합 흐름을 닫는다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i2-005(should). 화면 UX-omikuji-draw-i2-02 의 burn_offer·loading·empty·error·offline·burned 상태와 Key `02.burn_*`·`02.burned_*`. ADR-0041 2.6·2.9(불태우기 이벤트 넷), ADR-0037 2.4·2.5·2.6(드라이버·SSV·`retryPlan`). 원문 사본은 `context/TASK-3.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 광고 모드가 켜진 날 소흉·중흉·대흉 결과에서 「광고 보고 불태우기」 를 누르면 그때 비맞춤형 보상형 광고가 뜨고, Google 서버의 서명된 SSV 콜백을 서버가 확인했을 때만 종이가 먹으로 그을려 재가 되며 새로고침해도, 그 뽑기의 공유 페이지에서도 재 상태다. 광고 모드가 꺼져 있으면 아무것도 바뀌지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 서버: 이관 `apps/web/migrations/0013_omikuji_burns.sql`(2.6 표 둘과 색인), `apps/web/server/omikuji/d1-burn-store.ts`·`file-burn-store.ts`(`.data/omikuji-burns.json`), `burn-store.ts` 의 `getOmikujiBurnStore`, `burn.ts` 의 `handleBurnRequest`·`handleBurnStatus`, 라우트 `apps/web/app/api/omikuji/burns/route.ts`·`burns/[requestId]/route.ts`. 세 `DrawStore` 구현의 `purgeIssuedBefore` 가 지울 뽑기의 불태우기 행·요청 행도 같은 batch 에서 지우게 한다.
  - SSV 갈래: `apps/web/server/ad-unlock/handlers.ts` 의 `AdUnlockDeps.omikujiBurns`(선택, 기본 `getOmikujiBurnStore()`)와 `handleSsvCallback` 의 `BURN_REQUEST_ID_PATTERN` 갈래(서명 확인 뒤). 32자 hex 갈래는 그대로다.
  - 브라우저: `apps/web/components/omikuji/burn-client.ts`(`postBurnRequest`·`waitForBurnGrant`), `OmikujiBurnBlock.tsx`(ADR-0037 `rewardUnlockReducer`·`retryPlan`·`gptRewardedAdDriver` 를 그대로 쓴다, `TrackOnFirstView`), `OmikujiBurnStage.tsx`(2400ms·`cubic-bezier(0.4, 0, 0.6, 1)`, `aria-busy`, 움직임 줄이기면 건너뜀, 끝나면 `burned_title` 포커스, `reward_ad_granted`·`omikuji_burn_done` 한 번씩). 결과 라우트·`OmikujiResult` 의 자리는 TASK-2 가 놓았다. 이 task 는 자리 안의 컴포넌트를 채우고 결과 라우트의 deps 에 실제 `getOmikujiBurnStore()` 를 넘기는 데까지만 고친다.
  - 자산 `apps/web/public/omikuji/burn/ashes.webp`·`char-mask.webp`(1080×1080)와 비인수 시험 `omikuji burn assets exist`(`omikuji-i2.test.ts`).
  - `getOmikujiBurnStore` 를 고른 구현으로 바꾸면서 깨지는 비인수 시험(`apps/web/**/__tests__/`)의 기대값을 같은 PR 에서 맞춘다(ADR 2.10).
- 명시적 제외 (non-goals): 메모리 불태우기 저장소·불태우기 상수·문구·`burnOfferVisible`(TASK-0a), `OmikujiBurnedView`·`reward_*` 값 표(TASK-1), 결과 화면 배치·저장·공유(TASK-2), 광고 모드 스위치·GPT 드라이버·SSV 서명 확인 본체(ad-open-global, 바꾸지 않는다), 아동 처리 신호(PRD 6절 다음 증분), `ad_reward_counts` 셈(불태우기는 세지 않는다), 인수 시험 경로(QA 소유), `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ad-open-global SSV 32자 hex 갈래와 그 인수 시험, `AdUnlockStore`·`ad_reward_counts`, 광고 모드가 꺼진 결과 화면(불태우기 묶음과 GPT import 가 응답에 없다), 공유 기록 표·발급 API, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-1(`OmikujiBurnedView`, `reward_*` 확장 값), TASK-2(결과 라우트·`OmikujiResult` 의 불태우기 자리).
- 외부 자원·결정: 재 그림·그을림 마스크 자산(자체 제작, 어려우면 Fable 5.2 로 만든다, PRD N절). epic root 에 없으면 지어내지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX N절 사람 대기). 불태우기는 should 라 기한에 걸리면 시간 상자로 다음 증분에 넘긴다(PRD N절, ADR 3절 Risks).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task3-burn-server.test.ts` 에서 TC-omikuji-draw-i2-008 이 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task3-burn-ui.test.tsx` 에서 TC-omikuji-draw-i2-009·010·011 이 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration]: 통합 흐름으로 `corepack pnpm test test/acceptance/omikuji-draw-i2` 의 자동 TC 스물과 env 시험이 모두 통과하고 건너뜀이 0 이다. `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 의 실패 수가 epic root 보다 늘지 않는다(PR 본문에 앞뒤 수를 적는다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji burn assets exist`·`omikuji burn copy` 가 통과한다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 아래 줄이 0개다.
- [ ] V5 [device]: 로컬 개발 서버에서 광고 모드 대역(`fakeRewardedAdDriver` 를 쓰는 로컬 빌드)으로 대흉 결과를 열어 불태우기 묶음·확인 중·재 상태를 375·1280 폭으로 찍고(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 연출 색이 DESIGN.md text·muted 뿐인지를 PR 본문에 적는다. 찍지 못하면 막힌 까닭을 적는다(S5 화면 확인이 다시 본다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 이 task 를 마지막 통합 흐름 task 로 둔 까닭: 불태우기 TC 넷이 결과 화면(TASK-2)·재 상태 공유 페이지(TASK-1)·이벤트 값(TASK-1)을 함께 본다. 불태우기는 should 라 must task 둘이 이 task 에 기대지 않는다. 시간 상자로 넘기면 이 task 를 `dropped` 로 두고 AC-005 를 미룸 기록(WVR `defer: timebox`)으로 뺀다. 그때 must 범위의 통합 확인(V3 의 스무 TC)은 TASK-1·TASK-2 의 V 가 나눠 맡는다.
- 남은 위험: 운영에서 GPT 웹 보상형 `custom_data` 와 SSV 서명 꼴이 ad-open-global 가정과 다르면 대역 시험은 green 이어도 운영에서 재가 되지 않는다. 광고 모드 스위치를 켜기 전 운영 점검(ADR-0037 2.11)이 ad-open-global 과 함께 확인한다. 이관 번호 `0013` 이 다른 에픽과 겹치면 머지 때 다시 매긴다(ADR Risks).
