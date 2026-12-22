<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-screens
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-newyear-screens-001, REQ-newyear-screens-002, REQ-newyear-screens-003, REQ-newyear-screens-005, REQ-newyear-screens-006, REQ-newyear-screens-007, UX-newyear-screens-01, UX-newyear-screens-02]
tested-by: [TC-newyear-screens-002, TC-newyear-screens-004, TC-newyear-screens-005, TC-newyear-screens-008, TC-newyear-screens-009, TC-newyear-screens-010, TC-newyear-screens-011, TC-newyear-screens-012, TC-newyear-screens-013, TC-newyear-screens-014, TC-newyear-screens-016, TC-newyear-screens-019, TC-newyear-screens-020, TC-newyear-screens-022, TC-newyear-screens-025]
authors: []
decided-by: [ADR-0077, UXDR-0069, UXDR-0070, UXDR-0071]
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 입력 화면·내 결과·공유로 연 결과, 공유 버튼과 카카오 도우미, 미리보기 그림, 기다림 로띠, 이 화면들의 지표 이벤트

## 1. 목적

입력 화면(UX-01)과 결과 화면(UX-02)을 두 언어·두 판으로 연다. 결과 화면은 내 결과와 공유 주소로 연 결과 두 길이다. 결과를 생년월일 없는 주소와 미리보기 그림으로 보낸다. 기다리는 동안은 로띠 하나를 둔다.

- 연결되는 brief 능력: REQ-newyear-screens-001(입력), 002(결과), 003(공유·미리보기), 005(영어 결과 세 설명), 006(개인 운세 입구), 007(그림 자리·로띠 정지 그림).
- 끝나면: `/newyear`·`/en/newyear` 에서 넣은 입력이 `/newyear/me` 결과로 간다. 결과는 카카오톡·웹 공유·주소 복사로 보낸다. `/newyear/r/<token>` 이 같은 결과와 1200×630 미리보기를 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - 라우트(`apps/web/app/[locale]/newyear/` 아래):
    - `page.tsx`(입력)
    - `me/page.tsx`(내 결과, `kakaoJsKey()` 를 prop 으로 넘김)
    - `r/[token]/page.tsx`: 깨진 토큰은 상태 200·noindex 로 `NewyearResultError` 를 그린다. 꺼진 언어만 404 다.
    - `r/[token]/opengraph-image.tsx`(2.5)
    - 세 페이지 모두 `robots noindex` 다(ADR-0077 2.1·2.4·2.7).
  - 부품(`apps/web/components/newyear/` 아래):
    - `NewyearForm.tsx`(01.* Key, 칸 옆 오류, `sessionStorage`)
    - `NewyearMyResult.tsx`(상태 넷)
    - `NewyearResultSheet.tsx`(02.* Key, 띠 패 하나·둘 규칙, 머리 판·띠 패·책 그림 자리, 영어 세 설명, 낙관 `data-seal-stamp`)
    - `NewyearResultError.tsx`
    - `NewyearShareActions.tsx`(`pickShareMethod`, 카카오 → 웹 공유 → 복사, `role="status"`)
    - `LottieWait.tsx`(동적 `import('lottie-web/build/player/lottie_light')` 은 이 파일 한 곳, 1초 뒤 시작, 5초 넘김·실패는 정지 그림)
    - `newyear-og.tsx`(밝은 판 조각보 OG, `kitOgDataUri`)
  - 카카오 도우미: TASK-0a 스텁 경로의 `useKakaoShare`·`kakaoShareArgs`·`kakaoJsKey` 구현과 시험 도우미 `withKakaoKeyForTest`(ADR-0077 2.6). SDK 를 부르는 길은 `context/TASK-2.md` 3절이다.
  - 문구 `apps/web/i18n/{ko,en}/newyear.json`: UX-01·02 3절 문구와 `newyear.explain.*`. 지원 밖 문구는 1940 이다.
  - 지표 이벤트 배선. 표는 TASK-0a 가 이미 채웠다.
    - 입력: `newyear_form_view`·`tojeong_form_view`
    - 내 결과: `newyear_result_view`·`newyear_content_view`·`tojeong_result_view`·`tojeong_month_view`·`ddi_result_view`
    - 공유·입구: `newyear_share_view`·`newyear_share`·`newyear_cross_view`·`newyear_cross_click`
    - 공유로 연 결과: `newyear_shared_open`·`newyear_content_view`
    - `TrackOnMount`·`TrackOnFirstView`·`trackEventThen` 을 쓰고 동의 전에는 보내지 않는다(ADR-0077 2.10).
  - 이 화면들의 단위 시험: `pickShareMethod`, `lottie-web` 가져오기가 `LottieWait.tsx` 한 곳의 동적 `import()` 뿐, `newyearMotionBudgetForTest` 상한(ADR-0077 7절).
- 명시적 제외: 순수 모듈·영어 글·반입·토큰·서체·`KitFigure`·자개 부품·레이아웃(TASK-1, 고칠 일이 생기면 그 결함을 PR 본문에 적고 이 task 파일 안에서 감싸 쓴다), 공개 쪽·등록표·첫 화면 입구(TASK-3), `lib/analytics/events.ts` 표(TASK-0a), 공유 버튼 보자기 움직임(넣지 않는다, 2.14).
- 건드리면 회귀 나는 것: 기존 `ShareBar.tsx`·`captureOutgoingShares` 한 인자 호출, 기존 OG 그림(ADR-0029·0051) 시험, 동의 전 미호출 시험, `/birth` 화면.

## 3. 의존성

- 선행 task: TASK-1(`buildNewyearView`·`buildSharedNewyearView`·`newyearTexts`·`shareTokenOf`·`kitImageSrc`·`kitOgDataUri`·`KitFigure`·`JagaeHero`·`JogakHeroDay`·`newyearMotionSrc`·레이아웃을 import 하고 TC 가 그 실제 값을 본다).
- 외부 자원·결정: 카카오 JavaScript SDK 2.7.9(공개 CDN). 시험은 대역만 쓴다.

## 4. 검증 기준

- [ ] V1: CIC-0002 인수 명령 `corepack pnpm test test/acceptance/newyear-screens/result.test.tsx integration_test/acceptance/newyear-screens/share.test.ts` 가 green 이다. 그 안에서 TC-newyear-screens-002·004·005·008·009·010·011·012·013·014·016·019·020·022·025 가 모두 green 이다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다.
- [ ] V3: `git grep -n "lottie-web" -- apps/web/components/newyear 'apps/web/app/[[]locale]/newyear' apps/web/server/newyear` 가 `apps/web/components/newyear/LottieWait.tsx` 한 줄뿐이고, 그 줄이 `import(` 꼴이다.
- [ ] V4: `git grep -nE "sessionStorage|console\.(log|error|warn)" -- 'apps/web/app/[[]locale]/newyear/actions.ts' apps/web/server/newyear` 가 0줄이다. 서버 쪽은 입력을 저장·기록하지 않는다(ADR-0077 2.2).
- [ ] V5: `corepack pnpm --filter @crossfate/web cf:build` 가 성공한다. `.open-next` 의 첫 화면·입력 화면 청크에 `lottie_light` 가 0곳이다. 찾은 명령과 결과를 PR 본문에 적는다.
- [ ] V6: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 이 PR 이 더한 파일에서 위반 0건이다.

층: unit·widget·integration.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/stacks/nextjs/pitfalls.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 기본 갈래: Worker 에 `KAKAO_JS_KEY` 가 없으면 `kakaoJsKey()` 가 `null` 을 낸다. 그때 주 버튼은 웹 공유나 「결과 주소 복사하기」 다(ADR-0077 2.6, AC-newyear-screens-005).
  - 키 등록과 Worker 시크릿 설정은 이 task 밖(S6·운영자)이다. PR 본문에 적고 진행한다.
  - SDK 주소·무결성 값을 공개 문서로 확인하지 못하면 판 2.7.9 공개 CDN 주소를 쓴다. 확인 못 한 사실을 구현 문서 「판정 요약」 에 적는다.
- 기본 갈래: 화면 배치·크기·색이 brief 4.1·4.2(UX-01·02)와 4.8(DESIGN.md 「한국 판」)에 없는 값을 요구하면 기존 `kr-*` 토큰으로 푼다. 새 색은 넣지 않는다(UXDR-0070).
- 기본 갈래: UX-02 wide 절의 「책 96」 과 DESIGN.md 「5차 책 칸」 152 가 다르다. 152 를 따른다(ADR-0077 2.11, N절).
- 기본 갈래: en 한 줄 총평은 60자다(ADR-0077 2.5, N절). 낙관 움직임 easing 은 CSS 기본 `ease` 다(2.14).
- 남은 위험: 카카오 봇이 noindex 쪽의 og:image 를 읽는지는 배포 뒤 TC-017 이 본다(TASK-3).
