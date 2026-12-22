<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: crossfate-s3-design-md
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0078]
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0078 6절 진입점 스텁, 공용 파일 자리, 시험 빌드 길, 확인표

## 1. 목적

구현 task 셋과 인수 시험(TASK-0d)이 기댈 이름·타입·파일 자리를 먼저 만든다. ADR-0078 N절이 이 task 로 넘긴 확인 일곱과 테스트 계획이 맡긴 값도 여기서 정해 `impl/TASK-0a.md` 에 적는다. 화면은 아직 바뀌지 않는다.

- 연결되는 brief 능력: REQ-crossfate-s3-design-md-001~007 의 바탕.
- 끝나면: TASK-0d 의 시험이 컴파일되고, 구현 task 가 서로의 파일을 건드리지 않고 자기 파일만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 스텁. 시그니처는 ADR-0078 6절 그대로 두고 타입 기본값을 돌려준다.
    - `apps/web/lib/design/kr-tokens.ts`: 색은 빈 문자열, `CONTRAST_PAIRS` 는 빈 배열, `contrastRatio` 는 0
    - `apps/web/components/ui/{Button,Patch,Field,ScreenFrame,LanguageLinks}.tsx`: 자식만 그리거나 null
    - `apps/web/lib/i18n/stretch.ts`: 받은 값을 그대로 돌려준다
    - `apps/web/lib/home/feature-entries.ts`·`apps/web/lib/home/layout.ts`
    - `apps/web/components/omikuji/santong-scene.ts`·`SceneFrame.tsx`·`GradeFigure.tsx`
  - 기존 파일에 더하는 것:
    - `apps/web/lib/i18n/language-links.ts`: 이미 있는 `languageLinksFor` 는 두고 `LOCALE_ROUTE_TABLE`·`hasLocaleRoute`·`languageAlternateHref` 스텁을 더한다
    - `apps/web/lib/analytics/events.ts`: `home_view.layout` 허용 값과 타입에 `jogakbo` 를 더한다. `dashboard` 는 남긴다
  - 문구 파일 자리: 첫 화면 `home-jogakbo.json`, 공통 틀 `frame.json`, 뽑기 `omikuji-santong.json` 을 `apps/web/i18n/{ko,en}/` 에 빈 묶음으로 두고 등록한다. 뒤 task 는 자기 파일만 채운다.
  - 시험 빌드 길: `apps/web/next.config.ts` 와 `apps/web/package.json` 의 `build:stretch`(`CF_TEXT_STRETCH=1.5`)·장면 탐침 빌드(`CF_SCENE_PROBE=1`). 두 빌드의 산출 디렉토리는 운영 빌드의 `.next` 와 겹치지 않게 나눈다.
  - `apps/web/test-support/`: 6절 이름과 타입을 확인하는 `__tests__/adr-0078-exports.test.ts`.
  - `.planning/epics/crossfate-s3-design-md/impl/TASK-0a.md`: 아래 확인표.
- 확인표에 적을 것:
  1. 배포 전 커밋 SHA(epic root). 계획 때 본 값은 newyear-screens 를 합친 `ded7a42a` 다.
  2. 6절 경로와 실제 경로의 짝. 문구는 `messages/` 가 아니라 `apps/web/i18n/<언어>/*.json` 이다.
  3. 배포 전 `home_view` 값이 `dashboard` 이고 `design_v3` 가 코드에 없다는 확인.
  4. 배포 전 한국어·영어 첫 화면의 `<a href>` 대상 전부. 가격 절 안 링크와 결제 경로는 따로 표시한다.
  5. `[locale]` 아래 라우트를 언어마다 펼친 `LOCALE_ROUTE_TABLE` 값. `/ko/…` 요청이 접두어 없는 주소로 옮겨 가는지도 적는다.
  6. `PUBLIC_SCREENS` 열세 화면의 주소, 주 행동 Key, 언어 고르기 기대 대상.
  7. calm 부품의 모듈 경로·내보낸 이름·DOM 표지(`CALM_MARKERS` 재료)와 paywall 상자·고정 구매 줄 부품의 쓰는 곳.
  8. Rapier wasm 이 Vitest(node)에서 도는지와 그에 따른 이탈 검사 길.
  9. 배포 전 색인 페이지의 머리·바닥 글이 어느 요소에 들어 있는지(AC-008 비교에서 뺄 선택자).
  10. README 3절 값마다 지금 장면 상수의 자리(`box-3d/scene.ts`·`hex-walls.ts`·`proto-constants.ts`).
- 명시적 제외 (non-goals): 화면 모양 변경, `test/acceptance/**`·`integration_test/acceptance/**`(QA, TASK-0d), `.github/`, `ultra.config.json`, 옛 부품 삭제.
- 건드리면 회귀 나는 것: 지금 첫 화면의 `layout: "dashboard"` 전송, 신년 화면의 `KR_COLORS`, `languageLinksFor` 와 그 단위 시험, 운영 빌드 산출물.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `corepack pnpm test apps/web/test-support/__tests__/adr-0078-exports.test.ts` 가 green 이다. 이 시험은 context 의 6절 목록에서 새로 만드는 이름마다 모듈 경로·내보내기·타입을 견준다.
- [ ] V2: `corepack pnpm typecheck` 가 오류 0 이다.
- [ ] V3: `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 인수 시험은 `--exclude` 로 필수 체크에서 빠진다(plan-infra-07).
- [ ] V4: `corepack pnpm --filter @crossfate/web build:stretch` 가 끝나고 산출 디렉토리가 운영 빌드의 `.next` 와 다르다. 이어서 `corepack pnpm build` 를 돌려도 두 산출물이 함께 남는다.
- [ ] V5: `.planning/epics/crossfate-s3-design-md/impl/TASK-0a.md` 에 2절 확인표 열 항목이 값과 근거 파일·줄로 채워져 있고 빈칸이 없다.
- [ ] V6: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V7: `git diff --name-only epic/crossfate-s3-design-md...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/` 아래 파일이 0개다.

층: widget(단위)·빌드. 인수 TC 는 TASK-0d 가 쓴다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: 스텁 때문에 배포 전 화면이 달라지면 안 된다. 새 모듈을 화면에 잇지 않고 두며 신년 `kr-tokens.ts` 도 이 task 에서 고치지 않는다(ADR-0078 2.1 의 옮기기는 TASK-1).
- 기본 갈래: `simulateDraw` 인자에 선택 칸 `action?: 'shake' | 'hold'` 를 더한다. 선택 칸이라 6절 꼴과 맞고 TC-013 이 두 동작을 따로 잴 수 있다(test-plan 판단 6).
- 기본 갈래: 6절의 `OmikujiSimState` 는 Source 에 없는 타입이다. 이 에픽이 `santong-scene.ts` 에 새로 만든다. 칸은 막대마다의 위치·방향과 통의 자세로 한다(ADR-0078 2.8).
- 기본 갈래: Rapier wasm 이 Node 에서 돌면 `CF_SCENE_PROBE` 빌드와 `window.__omikujiSceneProbe` 를 만들지 않고 그 사실을 확인표에 적는다(ADR-0078 2.8, test-plan 4절).
- 기본 갈래: 이미 있는 이름과 6절 이름이 겹치면 있는 것을 지우지 않고 6절 이름을 더한 뒤 짝을 확인표에 적는다.
