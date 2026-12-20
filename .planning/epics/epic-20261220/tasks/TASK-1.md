<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-20
last-reviewed: 2026-12-20
status: todo
epic-key: epic-20261220
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261220-004, REQ-epic-20261220-005, REQ-epic-20261220-006, REQ-epic-20261220-007, UX-epic-20261220-02, UX-epic-20261220-03]
tested-by: [TC-epic-20261220-010, TC-epic-20261220-011, TC-epic-20261220-012, TC-epic-20261220-013, TC-epic-20261220-014, TC-epic-20261220-015, TC-epic-20261220-016, TC-epic-20261220-017, TC-epic-20261220-018, TC-epic-20261220-019, TC-epic-20261220-020]
authors: []
decided-by: [ADR-0069, UXDR-0064]
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 쪽지 발급·저장, 문구 풀과 등급 그림, 결과 화면 두 판, 무료 열기

## 1. 목적

서버가 암호 난수로 열 등급·막대 번호·시조·여덟 항목·그림을 한 번에 발급해 새 표 `omikuji_slips` 에 쓴다. 결과 화면은 쪽지 판과 옛 판을 그린다. 유료 자리는 무료 열기 판정 하나로 모두 연다.

- 연결되는 brief 능력: REQ-epic-20261220-004·005·006·007.
- 끝나면: 새 뽑기는 쪽지 판 결과를 보인다. 옛 기록은 옛 판 그대로다. 구매 기록이 없어도 유료였던 리포트를 모두 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - 발급: `apps/web/server/omikuji/`(`drawSlipOutcome`, `handle-draw.ts` 의 새 뽑기를 `issueSlip` 으로, 응답 `stickNo`, 두 표 회차 합 3 상한, 두 표 요청 키 replay). 저장소 세 구현(`d1-draw-store.ts`·`file-draw-store.ts`·`memory-draw-store.ts`), 130일 지우기 두 표, `share-id.ts` 의 두 표 읽기(ADR-0069 2.3).
  - 문구 풀: `apps/web/content/omikuji/slips.ko.ts`(80칸×3줄 이상, 시조 등급마다 3편 이상, 흉·건강 기준표, `validateOmikujiSlips`). 문구는 새로 짓는다(ADR-0069 2.5).
  - 등급 그림: `apps/web/public/omikuji/art/<grade>-<n>.svg` 등급마다 2장 이상, 먹선 1.5~2px·채움 없음·외부 참조 없음(UXDR-0064 2절).
  - 결과 화면: `result-view.ts` 의 `loadResultView`(slips 먼저, 없으면 draws), 결과 페이지 컴포넌트(`apps/web/components/omikuji/`, `apps/web/app/` 의 결과 경로). 쪽지 판 순서와 Key 는 UX-epic-20261220-02. 새 판 흉 계열도 본편 길을 둔다. 옛 판은 옛 흉 규칙 그대로다.
  - 무료 열기: `free-open.ts` 의 `FREE_OPEN = true`, ADR-0069 2.8 판정 순서, 유료 자리(TASK-0a 확인 항목 1 목록) 렌더에서 가격·구매 버튼·결제 링크·붙박이 구매 바·블러 걷기, 결제 화면 주소 307, 결제 시작 서버 함수 `free_open` 거절, 클라이언트 번들에서 `@portone/browser-sdk` 0곳. 리포트 화면 `ux.epic_20261220.03.*` 요소(UX-epic-20261220-03).
  - 공유 페이지 새 등급 미리보기는 공통 그림 한 장(TASK-0a 확인 항목 5).
  - 앞 에픽 결과 화면 렌더 골든이 깨지면 이 PR 에서 다시 뽑는다(`owns.qa.snapshots`).
- 명시적 제외: 상자 장면·판·소리·`lib/analytics/events.ts` 허용 값 표(TASK-2). 약관·환불 문구(PRD 6절). 웹훅·환불 스크립트·구매 기록 표는 지우지 않는다(ADR-0069 2.8). 광고 모드 스위치.
- 건드리면 회귀 나는 것: 옛 표 `omikuji_draws` 의 칸·CHECK·행, 옛 결과 주소, 「기록 칸 여덟」, 하루 3번, 열람 시각 저장 API 를 무료 열기 화면이 부르지 않음(ADR-0001·0002).

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: CIC-0002 인수 명령과 Playwright 단계에서 TC-epic-20261220-010~020 이 모두 green 이다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V3: 단위 시험이 green 이다. 대상은 `validateOmikujiSlips` 위반 0과 양성 대조, 확률표 합 10000, `drawSlipOutcome` 1만 번 카이제곱(α=0.0001)과 번호 1~100 전부 출현, 같은 요청 키 replay, 두 표 회차 합 3 상한(옛 행 2 + 새 행 1 이면 넷째 거절), 무료 열기 판정(ADR-0069 7절 CIC-0001 덮는 목록).
- [ ] V4: `git grep -n "createSeededRandom\|mulberry32\|xorshift" -- apps/web/server apps/web/components apps/web/lib apps/web/content apps/web/app` 이 0줄이다.
- [ ] V5: 로컬 D1 에서 옛 일곱 단계 기록의 결과 주소를 연 뒤 `omikuji_draws` 행 값이 열기 전과 같다는 단위 시험(`loadResultView` 옛 갈래, 쓰기 문장 호출 0)이 green 이다.
- [ ] V6: `corepack pnpm --filter @crossfate/web cf:build` 가 성공하고 `.open-next` 의 클라이언트 청크에 `@portone/browser-sdk` 모듈 식별자(`PortOne`)가 0곳이다. 찾은 명령과 결과를 PR 본문에 적는다.
- [ ] V7: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 이 PR 이 더한 파일에서 위반 0건이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/stacks/nextjs/pitfalls.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 기본 갈래: 유료 자리가 TASK-0a 목록 밖에서 더 나오면 같은 무료 열기 판정을 걸고 구현 문서 「판정 요약」 에 적는다(ADR-0069 2.8).
- 기본 갈래: 문구가 흉·건강 기준표와 겹치는지 애매하면 그 문구를 바꾼다. 기준표 자체는 고치지 않는다(UX-epic-20261220-02 N절).
- 기본 갈래: 결제 화면에서 리포트 주소를 정할 수 없으면 첫 화면으로 307 한다(ADR-0069 2.8).
- 색은 DESIGN.md 의 기존 토큰만 쓴다. 새 색이 필요하면 지어 넣지 않고 기존 토큰으로 푼다(UXDR-0064 2절).
- 남은 위험: 배포 겹침 동안 두 표 회차 겹침은 ADR-0069 3절 Risks 의 배포 뒤 질의로 본다.
