<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: ad-open-global
task-id: TASK-3
deps: [TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-ad-open-global-001, REQ-ad-open-global-002, REQ-ad-open-global-003, REQ-ad-open-global-004, REQ-ad-open-global-006, UX-ad-open-global-01, UX-ad-open-global-02]
tested-by: [TC-ad-open-global-001, TC-ad-open-global-002, TC-ad-open-global-003, TC-ad-open-global-005, TC-ad-open-global-006, TC-ad-open-global-008]
decided-by: [ADR-0037, UXDR-0030]
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/context/TASK-3.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 결과·궁합·두 결제 화면이 판매 판정보다 먼저 브라우저 토큰·구매·광고 열기 기록·모드로 갈래를 골라 광고 열기 카드·상세 열기 화면·광고로 연 상세를 그리게 잇고, 시험 진입점으로 광고 요청에서 서명 확인·상세 본문까지의 흐름을 닫는다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-ad-open-global-001(모드에 따라 결제 요소 대신 광고 열기 제안, 결제 모드는 그대로), 002(서명 확인 뒤에만 본문이 응답에 실림), 003(브라우저마다 따로·30일), 004(영어판은 판매 막힘보다 광고 갈래가 먼저), 006(구매로 연 결과와 광고 열기는 모드를 바꿔도 연 채). 화면 UX-ad-open-global-01·02 를 실제 페이지에 놓는다. ADR-0037 2.1·2.2(페이지 쪽)·2.3·2.7. 원문 사본은 `context/TASK-3.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 광고 모드에서 구매 없는 결과의 결과·궁합 화면에 광고 열기 카드가, 결제 화면 주소에 상세 풀이 열기 화면이 보이고, 광고를 끝까지 보고 서버가 확인하면 그 브라우저에서 30일 동안 상세 본문이 열린다. 영어 해외 방문자도 판매 불가 안내 대신 같은 길을 본다. 결제 모드(기본값)에서는 기록이 없는 한 배포 전과 같은 화면이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/ad-unlock/page-state.ts`: `loadMonetizationSlot`(쿠키가 없으면 열기 저장소를 부르지 않는다, 읽기 throw 는 기록 없음과 서버 로그 한 줄)·`loadAdOpenedDetail`.
  - 결과·궁합 페이지 `apps/web/app/[locale]/result/[id]/page.tsx`·`apps/web/app/[locale]/match/[id]/page.tsx`(와 `LockedMatchBody` 의 `paidSlot` 자리): 갈래가 `unchanged` 가 아니면 `assembleResultBody` 에 `monetization` 을 넘기고 유료 안내 자리에 `RewardCard` 를 둔다(`PurchaseGuideCard`·`StickyBuyBar`·`salesOffSlot` 없음). `unchanged` 면 지금 렌더 그대로다.
  - 결제 화면: `apps/web/components/checkout/checkout-page.tsx` 의 `checkoutPageContent`(또는 두 결제 라우트)에서 판매 판정 앞에 갈래를 본다. `ad_offer` → `RewardUnlockScreen`(상품 이름·소개·미리보기는 `CheckoutScreen` 과 같은 출처), `ad_unlocked` → `AdOpenedDetail`(`loadAdOpenedDetail`), `unchanged` → 지금 그대로. luck-deep 결제 라우트의 기간 상품 갈래(`?product=year-deep|week-deep`)는 바꾸지 않는다.
  - 시험 진입점 `apps/web/test-support/ad-unlock.ts` 의 `adUnlockScreenElement`(TASK-0a 스텁을 채운다. 꼴은 `context/TASK-3.md` 5절 S4a 주).
  - 결제 화면·결과 화면을 렌더해 견주는 비인수 단위 시험이 새 갈래 때문에 깨지면 결제 모드 기대값은 그대로 두고 원인을 고친다(결제 모드는 바뀌면 안 된다).
- 명시적 제외 (non-goals): 저장소·SSV·처리기(TASK-0a·TASK-1), 패널·컴포넌트·조립 함수·이벤트(TASK-2. 결함을 찾으면 고치되 PR 본문에 적는다), opengraph 이미지(쿠키 문맥이 없어 바꾸지 않는다), 결제 시작·결제 진입 판정·구매 표·포트원 코드, 배포 체크리스트(사람, INDEX N절), 인수 시험 경로(QA 소유), `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결제 모드(쿠키 없음)의 결과·궁합·결제 화면 HTML(TC-ad-open-global-001 과 앞 에픽 결제 화면·판매 분기·결과 화면 순서 인수 시험), 산 결과의 리포트 자리(`ReportArea`), 기간 상품 결제 화면, `checkout_view` 이벤트, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-1(D1·파일 저장소와 SSV 처리기. TC-003·005·006·008 이 `STORES` 두 구현과 `openWithAd` 로 돈다), TASK-2(컴포넌트·`assembleResultBody` 의 `monetization` 칸).
- 외부 자원·결정: TASK-0a 확인 기록(`impl/TASK-0a.md`) (다) 시드·화면 도우미 꼴, (라) 구매 조회·`ReportArea` 표지, (사) 사이트 공통 틀.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/ad-open-global/task3-screens.test.ts` 에서 TC-ad-open-global-003·005·006·008 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget·integration]: `corepack pnpm test test/acceptance/ad-open-global/task3-offer.test.tsx integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts` 에서 TC-ad-open-global-002 와 TC-ad-open-global-001 이 통과하고 건너뜀이 0 이다(TC-001 은 처음부터 green 이고 이 task 뒤에도 green 이다).
- [ ] V3 [integration]: `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 에서 이 에픽 TC 열과 env 시험이 모두 통과한다(통합 흐름). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 실패 수가 epic root 보다 늘지 않는다(PR 본문에 앞뒤 실패 수와 새로 실패한 시험이 0 임을 적는다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/ad-unlock/`·`components/checkout/checkout-page.tsx`·`app/[locale]/result/`·`app/[locale]/match/` 아래 새 줄이 0개다(epic root 출력과 견준다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 통합 흐름 task 다. 나머지 구현 task(TASK-1·2) 전부에 기댄다. TC 가 여섯인 까닭: 모두 운영 페이지 렌더(`adUnlockScreenElement`·앞 에픽 진입점)를 단언해 페이지를 잇는 이 task 에서야 green 이 된다(`plan-qa-07`).
- 375·1280 폭·다크·키보드·움직임 줄이기 화면 확인은 광고 모드 환경값과 시드한 결과가 있어야 해 무인 미리보기(`web_preview`)로 띄울 수 없다. S5 화면 확인(ui-quality 5절)이 본다. 이 task 의 V 에 두지 않았다.
- 남은 위험: 결과 페이지가 이미 `assembleResultBody` 앞뒤로 판매 판정을 여러 번 부른다(228~319행). 광고 갈래에서 판매 판정 호출을 남겨 두어도 화면은 같지만 en 판매 꺼짐의 `salesOffSlot: 'omit'` 이 광고 카드를 지우지 않게 순서를 지킨다.
