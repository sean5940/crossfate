<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i4
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-i4-001, REQ-omikuji-draw-i4-002, REQ-omikuji-draw-i4-003, UX-omikuji-draw-i4-02]
tested-by: [TC-omikuji-draw-i4-001, TC-omikuji-draw-i4-002, TC-omikuji-draw-i4-003, TC-omikuji-draw-i4-004, TC-omikuji-draw-i4-012]
decided-by: [ADR-0044, UXDR-0036]
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/context/TASK-1.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 결과 화면 한 묶음 — 개인 결과 주소 robots(`noindex`·`nofollow`)와 404 본문 지시, 지난 날짜 결과(`isPast`·`redraw_past`·회차 줄), 수묵화 일곱 장(2:1 틀·파일·만드는 스크립트)과 저장 이미지의 2:1 그리기, 결과 화면 Key 를 i4 로 옮기기

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i4-001(색인·링크 따라가기 제외), REQ-omikuji-draw-i4-002(지난 날짜 결과), REQ-omikuji-draw-i4-003(수묵화 일곱 장·375 폭). 화면 UX-omikuji-draw-i4-02. ADR-0044 2.1·2.2·2.3·2.6. 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 개인 결과 주소와 그 404 화면이 검색·링크 따라가기에서 빠진다. 저장해 둔 결과 주소를 다음 날 열면 오늘 남은 횟수 줄 없이 「오늘의 운세 뽑으러 가기」 길이 보인다. 일곱 단계 모두 수묵화가 판 안에 2:1 틀로 보이고 저장 이미지에도 같은 그림이 든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이 task 는 결과 화면 파일을 혼자 고친다(TASK-2·3 은 이 파일들을 고치지 않는다).
  - robots(2.1): `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` 의 `generateMetadata` 가 `robots: OMIKUJI_RESULT_ROBOTS`(TASK-0a 가 `paths.ts` 에 둔 상수)를 돌려준다(지금 `{ index: false }`). `apps/web/components/omikuji/OmikujiResultNotFound.tsx` 가 `<meta name="robots" content="noindex, nofollow" />` 를 함께 그린다(React 19.2.8 이라 `head` 로 오른다. TASK-0a 확인 항목 1 이 React 판이 다르다고 적었으면 `next.config.*` 의 `headers()` 에 `/omikuji/result/:day/:n` 용 `X-Robots-Tag: noindex, nofollow` 로 바꾸고 N절에 적는다). 같은 디렉터리의 `not-found.tsx` 가 `OmikujiResultNotFound` 를 그린다(비어 있으면 채운다). 공유 페이지 `generateMetadata`·사이트맵·`llms.txt` 는 고치지 않는다.
  - 지난 날짜(2.2): `apps/web/server/omikuji/result-view.ts` 의 `loadResultView` 가 `kstDateKey(deps.clock.now()) > kstDay`(없으면 기본 시계)로 `isPast` 를 채운다. 읽기만 한다(`ensureShareId` 는 지금대로). `apps/web/components/omikuji/copy.ts` 의 `formatPastRoundLine(kstDay, drawIndex)` 를 채운다(`2026년 11월 26일 첫 번째 뽑기` 꼴, 월·일에 0 을 붙이지 않는다. 문구 묶음에 함수 칸을 더하지 않는다). `apps/web/components/omikuji/OmikujiResult.tsx`: `view.isPast` 면 회차 줄을 `formatPastRoundLine` 으로, `redraw`(「다시 뽑기(오늘 N번 남음)」) 대신 같은 자리에 `copy.redrawPast` 링크(`redraw_past`, `href={redrawHref}`, 횟수 숫자 없음)를 그린다. 거짓이면 지금 꼴 그대로다.
  - 수묵화(2.3): `OmikujiResult.tsx` 의 그림을 `aspect-ratio: 2 / 1; width: 100%` 틀 안 `img` 로 바꾼다(대체 글은 접근성 이름으로만, 그림 틀 안에 글 노드·점선 자리표시 없음, 요청 실패해도 글이 보이지 않게 `font-size: 0; color: transparent`). 375 보다 큰 고정 픽셀 너비를 두지 않는다. 파일 일곱: `apps/web/public/omikuji/ink/{daeun,jungun,soun,botong,sohyung,junghyung,daehyung}.<ext>`(확장자는 TASK-0a 기록, 가로 1200 세로 600, 투명, 먹 한 색, 그림 안 글자·낙관·테두리 없음, 일곱 장이 같은 먹의 양, 200KB 이하 목표 120KB). 만드는 스크립트 `apps/web/scripts/omikuji-ink/render.mts`(손으로 쓴 `sources/<grade>.svg` 를 `@resvg/resvg-js` 로 그려 쓴다. `.webp` 면 `sharp` 로 인코딩하되 TASK-0a 가 `sharp` 를 쓸 수 있다고 적었을 때만. 붓 질감 난수는 `createSeededRandom` 고정 씨앗)와 `apps/web/package.json` 의 `omikuji:ink` 스크립트. 장면은 `OMIKUJI_RESULT_COPY_KO.inkAlt` 일곱 문구가 말하는 그림이다. 외부 자산이나 5만 원 넘는 지출이 필요해지면 만들지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.
  - 저장 이미지: `apps/web/components/omikuji/share-image.ts` 의 `renderShareImage` 가 수묵화를 너비 기준 2:1(높이 = 너비 / 2)로 그린다(`drawImage(art, dx, dy, dw, dh)`, `dw / dh` = 2). 캔버스 크기 1080×1350 과 칸 배치는 그대로다. `buildShareImageSpec` 의 `inkSrc` 는 지금 그대로다.
  - Key 옮기기(2.6): 결과 화면과 찾을 수 없음 화면의 Key `grade_name`·`result_art`·`ink_art`·`reading`·`save_image`·`redraw`·`not_found_title`·`not_found_link` 를 `uxKeyI4('02', …)` 로 바꾼다(`OmikujiResult.tsx`·`OmikujiResultNotFound.tsx`·`OmikujiSaveButton.tsx`). 새 Key `redraw_past` 도 `uxKeyI4('02','redraw_past')` 다. 이 Key 를 글자로 찾는 기존 비인수 시험(`components/omikuji/__tests__/omikuji-result.test.tsx`·`omikuji-result-not-found.test.tsx`)도 같은 PR 에서 맞춘다. 앞 증분 Key(`save_status`·`todo_line`·`sijo_*`·`saju_cta` 등 열두 개 밖)는 `uxKeyI3` 그대로다.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i4-ink.test.ts` 에 `omikuji ink assets exist`(일곱 파일, 머리가 맞고 가로세로 2:1, 가로 1200 이상, 200KB 이하. i2 의 같은 이름 시험이 1080×1080 을 보면 이 시험으로 바꾼다)를 둔다. 결과 화면·`loadResultView`·`formatPastRoundLine`·`renderShareImage` 의 비인수 단위 시험은 `components/omikuji/__tests__/` 에 더한다.
- 명시적 제외 (non-goals): 흉 풀이 글·미리보기 그림·공유 페이지(`OmikujiShared.tsx`)(TASK-2). `OmikujiDrawPanel.tsx`·`SoundToggle.tsx`·`sound.ts`(TASK-3). `uxKeyI4`·`redrawPast`·`isPast` 칸·`OMIKUJI_RESULT_ROBOTS` 의 정의(TASK-0a 가 이미 채웠다). 인수 시험 경로(QA 소유). 패키지 추가. 영어판. 이벤트 이름·매개변수 변경(없다). `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i3-001·005·009(결과 화면 서버 렌더·찾을 수 없음·재시도 뒤 이벤트), 공유 페이지(TC-omikuji-draw-i2-007·013·020), 사이트맵·llms.txt·등록표 시험, `OmikujiResultActions` 클라이언트 경계(함수가 든 문구 묶음을 서버에서 클라이언트로 넘기지 않는다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(스텁·공용 값·인수 테스트·옛 인수 시험 Key 정리가 epic root 에 있다).
- 외부 자원·결정: ADR-0044 2.1·2.2·2.3·2.6(사본 `context/TASK-1.md`), UXDR-0036(결과 화면 지난 날짜·수묵화), 화면 명세 UX-omikuji-draw-i4-02. 확장자 결정은 `impl/TASK-0a.md`(없으면 `inkArtSrc` 의 지금 확장자)를 따른다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` 에서 TC-omikuji-draw-i4-001·002·003 이 두 저장소(sqlite·file)에서 모두 통과하고 건너뜀이 0 이다. 001 은 `generateMetadata()` 의 `robots` 두 값과 404 본문의 `noindex, nofollow` 와 사이트맵·llms.txt 에 `/omikuji/result` 0번과 공유 페이지의 `noindex` 0번을 본다. 002 는 `T_EDGE_NEXT` 를 포함해 지난 날짜에서 `COUNT_LINE_RE` 일치 0개와 `redraw_past` 1개를 본다. 003 은 일곱 파일의 규격과 틀(2:1·너비 100%)과 대체 글 0개를 본다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx` 에서 TC-omikuji-draw-i4-004 가 통과한다. `drawImage` 기록에 그 단계 수묵화가 정확히 1개이고 `dw / dh` 가 2 다. 저장 마침 뒤에만 `omikuji_share` 가 `image` 로 1건이다.
- [ ] V3 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4-ink.test.ts` 가 통과하고 건너뜀이 0 이다(`omikuji ink assets exist`). `corepack pnpm test apps/web/components/omikuji/__tests__` 가 통과한다.
- [ ] V4 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0건이다(남기면 줄마다 이유를 PR 본문에 적는다). `rg -n "omikuji_draw_i3\.02\.(grade_name|result_art|ink_art|reading|save_image|redraw|not_found)|uxKeyI3\('02', '(grade_name|result_art|ink_art|reading|save_image|redraw|not_found_title|not_found_link)'" apps/web/components/omikuji apps/web/app/[locale]/omikuji/result` 가 0줄이다. `rg -n "border-dashed" apps/web/components/omikuji/OmikujiResult.tsx` 가 0줄이다.
- [ ] V5 [diff]: `git diff --stat epic/omikuji-draw-i4 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. `git diff --stat epic/omikuji-draw-i4 -- apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/components/omikuji/sound.ts apps/web/components/omikuji/OmikujiShared.tsx apps/web/server/omikuji/verses.ts` 출력이 비어 있다.
- [ ] V6 [device]: TC-omikuji-draw-i4-012(실기기 이미지 저장, `oracle: device_manual`) 서명이 S5 에서 나온다. 이 task 는 서명을 만들지 않는다. PR 본문에 서명자가 볼 것(저장 이미지에 수묵화가 보이고 깨진 그림·대체 글이 없는 것)을 적는다.
- [ ] V7: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 375px 폭 `scrollWidth <= innerWidth` 는 S5 화면 확인의 측정 몫이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 한 task 에 묶은 까닭: `OmikujiResult.tsx`·`result-view.ts`·결과 라우트가 robots·지난 날짜·수묵화 틀에서 겹쳐 고쳐진다. 나누면 같은 파일을 병렬 task 가 고친다. TC-003 은 틀(소스)과 파일을 함께 봐서 한 task 로 green 이 된다.
- 남은 위험: (1) 수묵화 일곱 장의 먹 농담·질감은 사람 눈이 본다(S5·TC-012 서명). 손으로 쓴 SVG 라 고르지 않을 수 있다. 시안 세 장을 기준으로 한다. (2) `.png` 로 가면 1200×600 한 장이 200KB 를 넘기 쉽다. 투명 바탕에 먹 한 색 농담만 쓰고 색 수를 줄여 줄이며 넘으면 장면을 단순화한다. 그래도 넘으면 `BLOCK_REASON=needs_human` 으로 멈춘다. (3) 수묵화·미리보기 스크립트(`omikuji:ink`)는 CIC-0001 에서 돌지 않는다. 파일 규격 시험이 결과물을 본다. (4) 지난 날짜 판정이 서버 렌더 시각 기준이라 열어 둔 화면은 자정을 넘겨도 새로고침 전까지 바뀌지 않는다(UX 명세 N절).
- 지난 날짜 회차 줄의 조사: 화면 명세는 1회차 예시를 「2026년 11월 26일 첫 번째 뽑기」, 2·3회차를 「…에 두 번째 뽑기」 로 달리 적었다. ADR 2.2 와 N절이 「N년 N월 N일 두(세) 번째 뽑기」 로 통일하기로 했다. 이 줄은 AC·TC 가 보지 않는다.
