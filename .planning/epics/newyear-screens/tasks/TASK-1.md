<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-screens
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-newyear-screens-002, REQ-newyear-screens-005, REQ-newyear-screens-007]
tested-by: [TC-newyear-screens-003, TC-newyear-screens-021]
authors: []
decided-by: [ADR-0077, UXDR-0070, UXDR-0071]
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 신년 화면 값·영어 글 묶음·공유 토큰, 키트 그림·로띠 반입, 한국 판 토큰·서체·공용 그림 부품

## 1. 목적

화면 task 둘(TASK-2·3)이 부르는 바탕을 만든다.

- 서버 계산·글: 입력 검사, ADR-0072 계산을 화면 값 `NewyearView` 로 묶기, 영어 글 묶음, 공유 토큰, 경로 함수, 저장 없는 서버 액션.
- 그림 소재: korean-3d-kit 정지 그림 사본 서른일곱 장과 기다림 로띠 JSON 반입.
- 한국 판 꼴: `kr-*` 색·두 판·서체, 그림 자리 `KitFigure` 와 자개·조각보 부품, 신년 레이아웃.

- 연결되는 brief 능력: REQ-newyear-screens-002(결과 값과 글), 005(영어 글), 007(그림 소재·자리).
- 끝나면: `submitNewyearInput` 이 두 언어 기준 표본에 신년 계산과 글자까지 같은 view 를 낸다. `public/newyear/kit/`·`public/newyear/motion/` 에 반입 산출물과 매니페스트가 있다. 신년 라우트가 `kr-*` 판 변수와 세 서체를 단다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - 순수 모듈: `apps/web/server/newyear/` 아래 `constants.ts`·`input.ts`·`texts.ts`·`view.ts`·`share.ts`·`paths.ts`·`kit.ts`·`kit-version.ts`·`motion.ts`·`motion-version.ts`(ADR-0077 2.2·2.3·2.4·2.11·2.14, 6절).
  - 서버 액션 `apps/web/app/[locale]/newyear/actions.ts`: 입력을 D1·KV·로그·GA4 어디에도 쓰지 않는다(2.2).
  - 영어 글 묶음 `apps/web/content/newyear/readings.en.ts`: 144괘 총평·열두 달, 2027 띠 글 열둘, 삼재 단계 넷, 기준 설명·참고용 문장이다. 새로 쓰고 한글 0자다(2.3). 한국어 글의 뜻을 따르되 겁주는 글·건강·투자 조언을 넣지 않는다(PRD N절 계산과 글).
  - 반입:
    - `scripts/import-newyear-kit.mjs` 와 출력 `apps/web/public/newyear/kit/`(사본 37장, `manifest.json`)
    - `scripts/import-newyear-motion.mjs` 와 출력 `apps/web/public/newyear/motion/`(`gfx-06.json`, `manifest.json`)
    - 버전 파일 둘(2.11·2.14)
  - 한국 판 꼴:
    - `apps/web/lib/newyear/kr-tokens.ts`: `KR_COLORS` 스물일곱 값은 brief 4.8 DESIGN.md 사본 「한국 판」 색 표 그대로다. `KR_THEMES`·`krThemeCss`·`krCssVariables` 도 둔다.
    - `apps/web/components/newyear/fonts.ts`
    - `apps/web/assets/fonts/`: Hahmlet·Gothic A1 woff2, 낙관 부분집합 ttf, `OFL-*.txt`
    - `apps/web/app/[locale]/newyear/layout.tsx`: 판 스타일·낙관 CSS 한 번(2.13·2.14)
  - 공용 그림 부품(`apps/web/components/newyear/` 아래): `KitFigure.tsx`·`JagaeBand.tsx`·`JagaeHero.tsx`·`JogakHeroDay.tsx`
  - 그림 대체 글: `apps/web/i18n/{ko,en}/newyear-kit.json`(`newyear.kit.alt.<자리>.<키트 이름>`, UX-01~03 3절)
  - ADR-0077 7절 단위 시험 가운데 이 task 몫:
    - 토큰 파싱, 태어난 해 1940~2027 띠 일치, `oneLineSummary`, 영어 글 한글 0개와 키 대응
    - `checkKitOutputs`, `kitAssetOfBranch` 열두 대응, `checkMotionOutputs`, 로띠 채움 색이 `KR_COLORS` 안
    - `KR_COLORS`·`KR_THEMES`·`krThemeCss`, 자개 부품 색 값 0, 낙관 ttf 12자, 바깥 글꼴 주소 0, 신년 소스 3D·`.glb` 0
    - 시험은 각 모듈 옆 `__tests__/` 에 둔다.
- 명시적 제외:
  - 화면·라우트 페이지·OG·공유 버튼·`LottieWait`·카카오 도우미 구현과 `newyear.json` 문구(TASK-2)
  - 공개 쪽·등록표·첫 화면 입구(TASK-3)
  - `packages/narrate`·`packages/engines` 계산과 한국어 글(형제 에픽, 고치지 않는다)
  - 책력·소나무·산통·`.glb` 반입(2.11)
- 건드리면 회귀 나는 것: 형제 에픽 인수 시험 TC-newyear-tojeong-ddi-001~016, 다른 화면의 지금 토큰·서체(신년 레이아웃 밖에서 `kr-*`·새 서체를 불러오지 않는다), ADR-0051 그림 자산과 `ART_VERSION`.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: 키트 원본 `~/Product/crossfate/references/korean-3d-kit/render/`, 로띠 원본 `~/Product/crossfate/epics/newyear-screens/ux/assets/gfx-06.lottie`(ADR-0077 N절). 글꼴 OFL 파일 출처는 기존 의존(@fontsource 계열)이나 공개 저장소다(2.13).

## 4. 검증 기준

- [ ] V1: CIC-0002 인수 명령 `corepack pnpm test test/acceptance/newyear-screens/core.test.ts` 에서 TC-newyear-screens-003·021 이 green 이다(widget).
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다.
- [ ] V3: 2절 단위 시험이 CIC-0001 의 `corepack pnpm test --exclude '**/acceptance/**'` 안에서 green 이다. 시험 이름 목록을 PR 본문에 적는다. 다음 셋을 반드시 포함한다.
  - 1940~2027 모든 해의 `yearOnlyBirth` 띠가 `yearGanji(year).branch` 와 같고 `birth_after_target` 이 아니다.
  - `checkKitOutputs(apps/web/public/newyear/kit)` 가 `ok: true` 이고 사본 37장이다.
  - `checkMotionOutputs(apps/web/public/newyear/motion)` 가 `ok: true` 이고 JSON 이 40960 바이트 이하다.
- [ ] V4: `node scripts/import-newyear-kit.mjs ~/Product/crossfate/references/korean-3d-kit/render --check` 와 `node scripts/import-newyear-motion.mjs ~/Product/crossfate/epics/newyear-screens/ux/assets/gfx-06.lottie --check` 가 종료 코드 0 이다. 두 출력을 PR 본문에 붙인다.
- [ ] V5: `git grep -nE "#[0-9a-fA-F]{6}" -- apps/web/components/newyear/JagaeBand.tsx apps/web/components/newyear/JagaeHero.tsx apps/web/components/newyear/JogakHeroDay.tsx 'apps/web/app/[[]locale]/newyear/layout.tsx'` 와 `git grep -n "next/font/google\|fonts.googleapis\|fonts.gstatic" -- apps/web/components/newyear 'apps/web/app/[[]locale]/newyear'` 가 모두 0줄이다.
- [ ] V6: `git grep -nP "[\x{AC00}-\x{D7AF}]" -- apps/web/content/newyear/readings.en.ts` 가 0줄이다.
- [ ] V7: `git diff --name-only epic/newyear-screens...HEAD` 에 `packages/narrate/`·`packages/engines/`·`test/acceptance/`·`integration_test/acceptance/` 가 0줄이다.

층: unit·widget.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 입력 결손(멈춤): 키트 원본이나 `gfx-06.lottie` 에 닿지 못하면 사본·JSON 을 지어내지 않는다. 이 작업 기계에서 Product 경로를 읽을 수 없는 경우다. 반입 스크립트와 `checkKitOutputs`·`checkMotionOutputs` 만 넣고 PR 을 draft 로 둔 뒤 `spec_gap` 사유에 「원본 그림·로띠를 Source 로 옮겨 줄 사람 손이 필요하다」 와 두 경로를 적는다. 그림 소재는 운영자가 만든 것이라 워커가 대신 그릴 수 없다(REQ-newyear-screens-007).
- 기본 갈래: `sharp` 를 설치할 수 없는 환경이면 반입 스크립트만 그 판단을 적고 진행한다. 사본 크기·형식은 ADR-0077 2.11 대로 다른 줄이기 도구로 만든다. 매니페스트에는 쓴 도구를 적는다.
- 기본 갈래: Hahmlet ttf 를 OFL 로 얻을 수 없으면 OG 제목은 기존 OG 글꼴로 둔다. 낙관 부분집합 ttf 는 반드시 커밋한다(ADR-0077 2.5·2.13).
- 기본 갈래: 영어 글 묶음의 문장 길이는 한국어 글과 비슷하게 둔다. 띠 글 i 번째에는 `DDI_NAMES_EN[i]` 의 영어 이름과 「2027」 을 넣는다(TC-021). 첫 문장은 `oneLineSummary` 가 60자에서 자르므로 한 문장 안에 뜻이 서게 쓴다(2.5).
- 기본 갈래: 1940년대 입춘 표가 비어 `computeDdi` 가 `year_out_of_range` 를 낸다. 그러면 아래 끝을 바꾸지 않고 그 해 목록을 PR 본문과 구현 문서 「판정 요약」 에 적는다. 상류 확인 요청 2(ADR-0077 N절)로 넘긴다.
- 「다음 증분」 의 실시간 3D 를 넣지 않는다(PRD 6절).
