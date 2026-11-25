<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: epic-20261122
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: REQ-epic-20261122-001, REQ-epic-20261122-004, REQ-epic-20261122-005, REQ-epic-20261122-007, UX-epic-20261122-01, UX-epic-20261122-02, UX-epic-20261122-03
tested-by: TC-epic-20261122-001, TC-epic-20261122-005, TC-epic-20261122-006, TC-epic-20261122-007, TC-epic-20261122-008, TC-epic-20261122-010, TC-epic-20261122-011, TC-epic-20261122-012
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 세 화면의 유형 그림·라일락 띠·새 Key

## 1. 목적

결과 화면·유형 해설 페이지·궁합 화면의 유형 그림을 예전 일러스트 webp 주소로 바꾸고, 원 자리에 lilac 띠 4px 와 lilac 자리 바탕을 두고, 새 UX Key 셋을 단다. 화면이 쓰던 옛 경로 함수를 걷는다. 그림 주소가 든 앞 에픽 골든 HTML 은 QA 소유 경로라 이 task 가 고치지 않고 TASK-3(QA)이 다시 뽑는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261122-001(화면 셋의 그림이 예전 일러스트), REQ-epic-20261122-004(첫 화면·좁은 폭에서 흐트러지지 않는다), REQ-epic-20261122-005(토큰과 그림 밖 색 그대로), REQ-epic-20261122-007(이벤트 그대로), UX-epic-20261122-01·02·03
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면·유형 해설 페이지·궁합 화면에서 자기 유형의 예전 일러스트를 라일락 띠 안에서 본다. 그림이 늦게 떠도 유형 이름이 움직이지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 화면: `apps/web/components/TypeArt.tsx`, `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/components/match/LockedMatchBody.tsx`, `apps/web/app/[locale]/type/[slug]/page.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/server/result-view/result-reading.ts`, `apps/web/components/FortunePanels.tsx`(`TypeArt` 를 쓰는 다른 자리. 호출이 그대로 서면 고치지 않는다).
  - 걷기: `apps/web/lib/design/emblem-path.ts` 와 그것을 쓰던 import.
  - 시험 진입점: `apps/web/test-support/type-art.ts` 의 `TYPE_ART_SCREEN_FILES`(실제로 고친 화면 파일에 맞춘다).
  - 실측 스크립트: `apps/web/scripts/qa/type-art-view-check.ts`(새 파일, Playwright).
  - 문서: `.planning/epics/epic-20261122/deploy-checklist.md`(새 파일, `context/TASK-2.md` 4절).
- 명시적 제외 (non-goals): 그림 파일·반입 스크립트·`artVersion.ts`·공유 이미지(TASK-1 몫). 화면의 순서·문구·버튼·배치·자리 크기(결과 88, 궁합 56, 유형 해설 180, `ProfileHero` 170 그대로). 그림 미리 불러오기·`loading`·`decoding` 속성 더하기. `PASTEL_TOKENS`·전역 CSS 값. 이벤트 코드(`trackEvent` 호출, `ANALYTICS_EVENT_PARAMS`). QA 소유 인수 시험 디렉터리 전부(시험 본문과 앞 에픽 골든 HTML. 골든 다시 뽑기는 TASK-3 몫이다). `apps/web/scripts/qa/first-view-check.ts`. Product 저장소의 DESIGN.md.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 화면 첫 화면 구성(앞 에픽 AC-epic-20261104-003), 그림 `img` 의 대체 글과 기존 Key `type_image`, 궁합 카드의 두 열과 유형 이름 줄바꿈, 유형 해설 페이지의 제목·메타·구조화 데이터, `ResultBody.test.tsx`·`assemble.test.ts` 가 쓰는 `typeBlock.imageSrc` 칸의 꼴(글).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(되살린 webp 파일과 `ART_VERSION`, 채워진 `typeArtSrc`·`typeArtSrcForArt` 가 있어야 화면 주소가 선다. TC-008 은 TASK-1 이 고친 공유 이미지 파일도 본다)
- 외부 자원·결정: `context/TASK-2.md`(ADR 2.2·2.4·2.5·2.7 사본, UXDR 부연, 화면 명세 요약, S4a 결정), `context/TASK-0a.md` 1~4절, TC 원문 `context/TASK-0d.md` 2절. 실측 스크립트는 로컬 Playwright(개발 의존성, 이미 있다)를 쓴다. 새 의존성이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261122` 에서 TC-epic-20261122-001·005·006·007·008·010·011·012 가 green 이다(게이트 층: integration·widget·golden). 유형 32개의 세 화면 그림 주소가 그 유형의 webp 이고 `v` 가 `ART_VERSION` 이며, 그림 `img` 에 `width`·`height` 속성이 있고 `load` 앞뒤 DOM 이 같고, 그림 자리 개수·크기가 골든과 같고, 토큰 값과 이벤트 매개변수가 그대로다.
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static·unit). CIC-0001 의 명령과 같다.
- [ ] V3: `grep -rlE "emblemPathForArt|emblem-path" apps/web/app apps/web/components apps/web/lib apps/web/server` 가 0건이다. `grep -n "ART_VERSION" apps/web/components/TypeArt.tsx apps/web/components/result-layout/ResultBody.tsx apps/web/components/match/LockedMatchBody.tsx` 가 0건이다(화면 파일이 `?v=` 를 손으로 붙이지 않고 주소 함수를 쓴다).
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 `TYPE_ART_SCREEN_FILES` 의 파일에서 위반 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적고 고치지 않는다). 띠와 자리 바탕은 테마 변수 lilac 클래스이고 화면 코드에 색 리터럴이 없다.
- [ ] V5: `apps/web/scripts/qa/type-art-view-check.ts` 를 로컬 개발 서버에 돌린 출력(종료 코드 0, 375×667·1280×800 의 `scrollY`, 세 화면 × 폭 375·1280 의 `scrollWidth`·`innerWidth`, 그림 뜨기 전·뒤 유형 이름 상자, 그림 주소의 상태·`Content-Type`)을 PR 본문에 적는다(게이트 층: device 가 아니라 task 검증의 로컬 실측이다. CI job 에서 돌리지 않는다). 워커 세션에서 브라우저를 띄울 수 없으면 스크립트만 넣고 「실측 못 함」 과 까닭을 PR 본문과 배포 체크리스트 ③ 에 적는다.
- [ ] V6: `.planning/epics/epic-20261122/deploy-checklist.md` 가 있고 배포 전 ①~③, 배포 직후 ④~⑦, 판정 기간 중 항목이 `context/TASK-2.md` 4절과 같은 차례로 있다. 항목마다 상태·확인 시각·근거 칸이 있다.
- [ ] V7: `git diff --name-only epic/epic-20261122` 의 경로가 `apps/web/` 와 `.planning/epics/epic-20261122/` 아래에만 있고 `apps/web/public/types/`·`apps/web/lib/artVersion.ts`·`test/`·`integration_test/` 변경이 없다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 렌더 스냅숏: 이 task 가 그림 주소와 `img` 속성을 바꾸면 그림 주소가 든 앞 에픽 렌더 스냅숏(골든 HTML, 목록은 `context/TASK-3.md` 3절)이 깨진다. 그 파일은 QA 소유 경로라 이 PR 에서 고치지 않는다. TASK-3(QA)이 이 task 뒤에 다시 뽑고 TC-epic-20261122-009(묶음 전체 실패 0건)를 닫는다. 그 사이 인수 job(CIC-0002, 비필수)은 그 골든들로 red 이고 이 task 의 `tested-by` 여덟은 그 골든을 읽지 않는다. PR 본문에 화면에서 바뀐 글자(그림 `img` 의 `src`·`class`·`width`·`height`·`data-ux-key`, 궁합 카드 유형 이름의 `data-ux-key`, `TypeArt` 가 걷은 감싼 `div`)를 적어 TASK-3 이 다시 뽑은 diff 와 견줄 수 있게 한다.
- 고리(`ring-4`)가 감싼 요소의 `overflow-hidden` 에 잘리면 그 요소의 잘림을 풀지 말고 고리를 감싼 요소로 옮긴다(감싼 요소의 크기는 그대로). 결과 화면 `type_block`, 궁합 카드 `li`, 유형 해설 머리를 확인한다.
- `TYPE_ART_SCREEN_FILES` 에 든 파일에 이 task 이전부터 색 리터럴이 있으면 TC-008 이 red 다. 그 줄이 이 에픽과 무관하면 고치지 않고 발견 목록에 적은 뒤 사람 판단을 구한다(`needs_human`).
- 남은 위험: 남색 그림이 파스텔 지면에서 어떻게 보이는지와 띠의 인상은 자동 시험이 보지 않는다. S5 화면 검토가 승인된 시안 PNG 와 견준다. UXDR-0044 N절의 틀 질문 답이 「띠 없음」 으로 오면 `TYPE_ART_BAND_PX`·`OG_TYPE_ART` 의 `band` 를 0 으로 두고 띠 클래스를 뺀다(자리 바탕 lilac 은 그대로. 어느 TC 도 띠를 단언하지 않는다).
