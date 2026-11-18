<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i3
task-id: TASK-2
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/tasks/TASK-2.md
  - .planning/epics/omikuji-draw-i3/context/TASK-2.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 결과 화면 본문·라우트·404 찾을 수 없음 화면과 뽑기 화면 Key·재시도 뒤 omikuji_draw

## 판정 요약

- 만드는 것: 결과 라우트(`/omikuji/result/<날짜>/<회차>`)가 쿠키 토큰으로 기록을 읽어 결과 화면(회차 줄 · 단계 이름 · 화선지 판 · 풀이 · 오늘 해 볼 일 · 다시 뽑기 · 본편 길)을 그리고, 기록이 없으면 `notFound()` 로 404 찾을 수 없음 화면을 그린다. 결과 화면이 처음 그려질 때 새 발급 표시가 있으면 `omikuji_draw` 를 한 번 보낸다. 뽑기 화면은 기다림·실패·다시 시도 Key 셋을 `ux.omikuji_draw_i3.01.*` 로 옮기고, 재시도로 받은 `replay` 응답에도 새 발급 표시를 남긴다. 저장 버튼·링크 상자는 TASK-0a 스텁을 자리에 놓기만 한다. batch 는 네 개다.
- 지금 판정할 것 (task V·brief·청사진과 다르게 가는 곳 포함):
  1. 저장 버튼과 링크 상자를 ADR 6절 `OmikujiResult` 가 직접 감싸 놓는 꼴이 아니라 클라이언트 래퍼 `OmikujiResultActions.tsx`(신규 파일 하나)에 담는다. 원문 위치: `context/TASK-2.md` 1절 S4a 주, `context/TASK-0a.md` 3절 `OmikujiResult` 줄. 까닭은 `OmikujiSaveButton`·`OmikujiShareBox` 의 `copy: OmikujiResultCopy` 칸이 함수(`ordinal`·`redraw`)를 품고 있어 서버 컴포넌트가 그대로 넘기면 운영에서 직렬화 오류로 500 이 나기 때문이다(`ddc18d2c` 가 뽑기 화면에서 같은 일을 고쳤다). 스텁(null)을 넘겨도 props 직렬화는 일어나므로 지금도 터진다. 인수 시험은 요소를 jsdom 에 바로 그려 이 실패를 못 본다. 래퍼가 `OMIKUJI_RESULT_COPY_KO` 를 클라이언트 쪽에서 붙이고 서버는 `spec`(문자열만 든 객체)·`url`·`grade` 만 넘긴다. 화면 차례와 Key 는 ADR 2.4 와 같다. 대신 `OmikujiResult` 의 `copy?` 로 준 다른 문구는 저장·공유 자리에 닿지 않는다(한국어판 하나뿐이라 문제 없다).
  2. 화선지 판 안 차례를 ADR 2.4·DESIGN.md 「화선지 판」 대로 시조 세 줄 → 낙관 → 수묵화로 쓴다. 머지된 공유 페이지(`OmikujiShared.tsx`)는 수묵화 → 시조 → 낙관(겹침)이다. 공유 페이지는 UXDR-0033 이 첫 화면 안에 주 버튼이 들게 수묵화를 낮추려고 다르게 정했고 결과 화면은 그 제약이 없다. 낙관은 겹침이 아니라 시조 아래 오른쪽 끝 흐름 배치다(375 폭에서 시조 줄과 겹치지 않게).
  3. 결과 화면 본문에 사이트 이름(홈) 링크를 두지 않는다. 뽑기 화면과 공유 페이지에는 있지만 TC-003 이 `a[href]` 를 뽑기 화면·생년월일 입력·그 결과 주소 셋으로만 허용해 홈 링크(`/`)가 들면 흉 화면 단언이 빨개진다. brief 4.2 에 홈 링크는 없다.
  4. `locale !== 'ko'` 도 ADR 2.4 의 「사이트 공통 404」 가 아니라 이 구역의 `not-found.tsx` 가 그린다(`notFound()` 는 가장 가까운 not-found 경계가 받는다. 공유 페이지와 같은 동작). 영어판은 `ENABLED_LOCALES` 로 꺼져 있어 운영에서는 닿지 않는다.
  5. 본문 폭은 `max-w-md`(뽑기 화면·공유 페이지와 같음)다. brief 4.2·DESIGN.md 는 이 화면 폭을 따로 정하지 않았다.
  6. `exports-i2.test.ts` 의 `renderOmikujiResultPage` 줄 한 줄을 지운다(비인수 시험. 함수를 없애는 task 가 같은 PR 에서 맞추는 항목, task 2절). TASK-1 도 이 파일의 불태우기 줄을 지우므로 그 한 줄만 건드린다.
  7. 이 task 만 머지된 상태의 결과 화면에는 주 버튼(「이미지로 저장」)이 없다(TASK-3 이 채운다). DESIGN.md 화면 규칙 2 와 어긋나 보이는 일시 상태이고 task 가 정한 분할이다.
  8. V3 의 명령 `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 는 vitest 가 경로를 부분 문자열로 맞추므로 `omikuji-draw-i2`·`-i3` 폴더까지 돈다. TASK-1·TASK-3 몫 인수 시험이 red 면 명령 전체가 red 로 보인다. 계획은 끝 슬래시를 붙인 `test/acceptance/omikuji-draw/ integration_test/acceptance/omikuji-draw/` 로 TC-001~004·007 만 판정한다. 원문 명령을 바꾸는 것이라 적는다.
- 남은 위험: (가) 수묵화 일곱 장(`apps/web/public/omikuji/ink/<grade>.webp`)이 Source 에 없어 결과 화면 그림 자리가 깨진 이미지(대체 글만 보임)로 나온다. 지어내지 않고 PR 본문에 「수묵화 파일 없음」 을 적는다(TC 는 `src`·`alt` 만 본다). (나) V5 는 `device` 한 가지만 받는다. `web_shot.py` 가 쿠키를 넣지 못해 결과 화면(토큰 쿠키가 있어야 열린다)을 못 찍으므로 임시 Playwright 스크립트가 필요하다(리스크 7). (다) 404 응답 상태가 스트리밍이면 200 이 될 수 있다(Next 문서). 공유 페이지 선례로 404 일 것으로 보지만 V5 가 확인한다. (라) 이 세션에서 테스트·게이트를 돌리지 못해 아래 시험 이름·단언은 계획이다. (마) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 의 V 줄이 `- [ ] V1 [integration]:` 꼴이라 V 를 못 읽음, 형식 밖)를 냈다. 통과로 세지 않고 V1~V5 가 모두 배정됐고 게이트 값이 다섯 값뿐임을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 지난 날짜(보관 130일 안)의 결과 주소를 열면 `remainingToday` 가 그 날짜 기준이라 「다시 뽑기(오늘 N번 남음)」 의 N 이 오늘 남은 횟수와 다를 수 있다. ADR 2.4·TC-001 은 이 경우를 정하지 않았다 | 제품 판단(운영자 또는 ADR-0042 소유자) | (가) 지금 계획 그대로 `view.remainingToday` 를 보인다 / (나) 그 날짜가 오늘이 아니면 다시 뽑기 줄을 숨긴다(`result-view.ts` 에 오늘 날짜 비교가 필요해 TASK-1 파일을 건드린다). 기본값은 (가)이고 답이 오면 후속 task 로 처리 |

## 1. 가정·전제

- A1: 작업 위치는 cwd worktree(`feat/omikuji-draw-i3-TASK-2`, cut base `origin/epic/omikuji-draw-i3` = 6324cf4e)다. 메인 체크아웃과 다른 worktree 는 읽지도 고치지도 않는다. TASK-1 이 같은 에픽에서 `result-view.ts`·`copy.ts`·`events.ts`·`test-support/omikuji.ts`·불태우기 파일·소리를 동시에 고친다. 이 계획은 그 파일을 고치지 않고 `OmikujiResultView.burned` 칸에도 기대지 않는다(읽지도 않는다).
- A2: 광고 스크립트(TASK-0a 확인 항목 (라))는 없다. 공통 레이아웃이 광고 모듈을 import 하지 않고 `securepubads` 는 `components/ad-unlock/rewarded-ad.ts` 와 그 시험에만 있다. 그래서 task N절의 「멈추지 말고 PR 본문에 적는다」 갈래는 닿지 않는다. 이 task 가 새로 쓰는 파일은 광고 모듈·`getMonetizationConfig` 를 import 하지 않는다.
- A3: 컨테이너는 라우트다(`/omikuji/result/<날짜>/<회차>` 의 서버 렌더 페이지). 모달·바텀시트·화면 안 요소를 배제한 근거는 셋이다. 새로고침해도 같은 결과여야 하고(REQ-001) 서버가 쿠키 토큰으로 기록을 읽어 그려야 하며(ADR 2.3) 기록이 없을 때 404 와 `noindex` 를 응답 단계에서 내야(ADR 2.4) 한다. 뽑기 패널 위 모달이나 화면 안 교체는 이 셋을 못 준다. 패널이 이미 `router.replace(resultPath)` 로 라우트로 넘어간다. 시안 헤더 모양은 근거로 삼지 않았다.
- A4: 판정은 `resolveOmikujiResultPage` 한 함수에 둔다(`parseResultParams` → 쿠키 `readDrawToken` → `loadResultView`). 꼴이 틀린 값(`n='4'`)은 저장소를 열지 않고 `not_found` 다. 꼴만 맞는 틀린 날짜(`2026-13-40`)는 `parseResultParams` 가 통과시키고 저장소 조회가 비어 `not_found` 가 된다(TC-005 (마)). `deps.cookieHeader` 가 `undefined` 면 `next/headers` 의 `cookies()` 에서 읽고 `null` 이면 쿠키 없음으로 본다(시험의 `pd(world, null)` 이 `null` 을 준다). `siteOrigin` 은 기록을 찾은 뒤에만 `deps.siteOrigin ?? getSiteOrigin()` 로 정한다(`getSiteOrigin()` 은 환경값이 없으면 던진다).
- A5: 이동 방식은 `window.location.assign`(TASK-0a 확인 항목 (마)). 일반 클릭은 `trackEventThen('omikuji_saju_cta_click', { grade }, assign)` 뒤 이동, 보조 키·가운데 단추는 이벤트만 보내고 브라우저에 맡긴다(`TypeCtaLink.tsx` 꼴). 기본 export 대역은 `next/headers` 의 `cookies()` 와 `getDrawStore` 둘로 충분하다(확인 항목 (바). 인수 시험 `support/modules.ts` 가 이 둘과 `next/font/local`·`next/navigation`·`next/server` 를 대체한다).
- A6: 사용자에게 보이는 새 문구를 만들지 않는다. 쓰는 글은 모두 `OMIKUJI_RESULT_COPY_KO` 의 기존 칸(`ordinal`·`todoPrefix`·`redraw`·`sajuLead`·`sajuCta`·`notFound*`)과 뷰의 `inkAlt` 다(S4a 주: 새 글을 지어 넣지 않는다). 그래서 해요체 출처 목록·문구 금지어 시험은 건드리지 않는다.
- A7: 색 리터럴을 새로 쓰지 않는다. 색은 `var(--color-*)`, 공용 클래스는 `ui.ts` 의 `card`·`buttonPrimary` 만 쓴다(`ui.ts` 는 고치지 않는다). 「다시 뽑기」 테두리 버튼 클래스는 패널의 `buttonOutline` 과 같은 값을 `OmikujiResult.tsx` 안에 한 번 적는다.
- A8: 결과 화면은 쿠키를 쓰지 않고 찾을 수 없음 화면은 이벤트를 보내지 않으며 남은 횟수를 읽지 않는다. `loadResultView` 만 `ensureShareId` 를 부르므로 `not_found` 경로는 공유 행을 만들지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/OmikujiResultNotFound.tsx` | 수정 | null 스텁을 `<main>` + h1·p·a(주 버튼)로 채우고 반환 타입을 `JSX.Element` 로 좁힌다 | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 수정 | `resolveOmikujiResultPage` 판정을 채우고 기본 export 를 `locale`·`not_found` 분기로 바꾸며 `renderOmikujiResultPage` 를 없앤다 | read |
| `apps/web/server/omikuji/__tests__/exports-i2.test.ts` | 수정 | `renderOmikujiResultPage` 표 항목 한 줄을 지운다 | qmd, read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | null 스텁을 ADR 2.4 차례의 결과 본문으로 채운다 | read |
| `apps/web/components/omikuji/OmikujiResultActions.tsx` | 신규 | 서버가 함수 칸을 넘기지 않도록 이미지 공급자·저장 버튼·링크 상자를 클라이언트 쪽에서 묶는 래퍼 | read |
| `apps/web/components/omikuji/OmikujiSajuCta.tsx` | 수정 | 본편 길 링크(`saju_cta`)와 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이벤트 | read |
| `apps/web/components/omikuji/OmikujiDrawTracker.tsx` | 수정 | `takeFreshDraw` 로 꺼낸 표시가 있을 때만 `omikuji_draw` 한 번 | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | 기다림·실패·다시 시도 Key 셋을 `uxKeyI3('01', …)` 로 옮기고 `if (!replay)` 조건을 없앤다 | qmd, read |
| `apps/web/app/__tests__/omikuji-result-route.test.ts` | 신규 | 결과 라우트 판정·기본 export·`generateMetadata`·소스 금지 줄을 비인수로 고정 | read |
| `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` | 신규 | 찾을 수 없음 화면의 Key·요소·링크 | read |
| `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` | 신규 | 결과 본문 구성·회차 줄·다시 뽑기 경계·흉 화면·본편 길 이벤트·클라이언트 경계(함수 props 0) | read |
| `apps/web/components/omikuji/__tests__/draw-tracker.test.tsx` | 신규 | 새 발급 표시가 있을 때만 `omikuji_draw` 한 번 | read |
| `apps/web/components/omikuji/__tests__/draw-panel-i3.test.tsx` | 신규 | 패널의 새 Key 셋과 `replay` 응답의 새 발급 표시 | read |

읽기만 하는 파일: `copy.ts`·`ux-key.ts`·`draw-client.ts`·`brush-font.ts`·`OmikujiShared.tsx`·`OmikujiShareNotFound.tsx`(이상 `apps/web/components/omikuji/`), `components/ui.ts`, `components/type-pages/TypeCtaLink.tsx`(이벤트 뒤 이동 꼴), `components/analytics/TrackOnFirstView.tsx`, `lib/analytics/client.ts`, `server/omikuji/{result-view,paths,token}.ts`, `server/guides/guide-routing.ts`(`birthInputPath`), `server/seo/site-origin.ts`. 결과 라우트의 `not-found.tsx` 는 이미 `<OmikujiResultNotFound />` 를 그려 바꿀 것이 없다.

**손대지 말 것**: `OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx`·`share-image.ts`·`share-image-context.tsx`·`share-actions.ts`(TASK-3. 스텁을 자리에 놓기만 한다). `result-view.ts`·`copy.ts`·`events.ts`·`test-support/omikuji.ts`·불태우기 파일·`SoundToggle.tsx`·`sound.ts`(TASK-1). 발급 API(`handle-draw.ts`·`app/api/omikuji/draws/**`)·`drawPageReducer`(`draw-state.ts`)·게이지·흔들기 센서·뽑기 화면 라우트(`app/[locale]/omikuji/page.tsx`)·공유 페이지. 패널의 옛 Key(`ux.omikuji_draw.01.*` 중 기다림·실패·다시 시도 셋 밖)와 TASK-0a 가 놓은 소리 자리(`soundOn`·`playerRef`·`gateRef`·`unlockIfOn`·`onSoundChange`·`SoundToggle` 줄). `test/acceptance/**`·`integration_test/acceptance/**`·`ultra.config.json`·`.github/`. 기존 `omikuji-i3.test.ts`·`draw-panel-sound-slot.test.tsx`·`burned-view.test.tsx` 는 TASK-0a·TASK-1 이 만지는 파일이라 새 시험은 새 파일에 둔다.

## 3. Commit 로드맵

각 batch 끝에서 그 batch 시험과 `corepack pnpm typecheck` 를 돌린다. 마지막 batch 뒤에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i3` 를 돌린다(`~` 를 절대 경로로 풀지 않는다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 찾을 수 없음 화면과 결과 라우트 판정 | `OmikujiResultNotFound.tsx` · `page.tsx` · `exports-i2.test.ts` · `omikuji-result-route.test.ts`(신규) · `omikuji-result-not-found.test.tsx`(신규) | `corepack pnpm test apps/web/app/__tests__/omikuji-result-route.test.ts apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx apps/web/server/omikuji/__tests__` · `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result-server.test.ts -t "TC-omikuji-draw-i3-005"` |
| 2 | 결과 본문·저장 공유 자리·본편 길 | `OmikujiResult.tsx` · `OmikujiResultActions.tsx`(신규) · `OmikujiSajuCta.tsx` · `omikuji-result.test.tsx`(신규) | `corepack pnpm test apps/web/components/omikuji/__tests__/omikuji-result.test.tsx apps/web/app/__tests__/omikuji-result-route.test.ts` · `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result-server.test.ts test/acceptance/omikuji-draw-i3/task2-result.test.tsx` |
| 3 | 뽑기 이벤트 추적기 | `OmikujiDrawTracker.tsx` · `draw-tracker.test.tsx`(신규) | `corepack pnpm test apps/web/components/omikuji/__tests__/draw-tracker.test.tsx` |
| 4 | 뽑기 화면 Key 셋과 재시도 표시 | `OmikujiDrawPanel.tsx` · `draw-panel-i3.test.tsx`(신규) | `corepack pnpm test apps/web/components/omikuji/__tests__ apps/web/app/__tests__/omikuji-page-client-props.test.ts` · `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` · `corepack pnpm test test/acceptance/omikuji-draw/ integration_test/acceptance/omikuji-draw/` 와 마지막에 `gate_verify.sh` 전체 |

batch 별 작업 메모.

- **batch 1**: `OmikujiResultNotFound` 는 `OmikujiShareNotFound.tsx` 와 같은 꼴이다. `<main className="mx-auto w-full max-w-md px-6 pt-14 sm:px-8 sm:pt-20">` 안에 `h1`(Key `not_found_title`, `font-display text-3xl font-bold break-keep`)·`p`(`not_found_message`, `mt-3 text-base leading-relaxed text-[var(--color-muted)]`)·`Link`(`not_found_link`, `buttonPrimary mt-8 w-full break-keep`, `href={drawHref}`)를 둔다. Key 는 `uxKeyI3('02', …)`, 기본값은 `copy = OMIKUJI_RESULT_COPY_KO`·`drawHref = omikujiPath()`, 반환 타입은 `JSX.Element`. 단계 이름·화선지 판·풀이·저장·링크 상자·본편 길은 그리지 않고 이벤트·쿠키도 없다. 그림·아이콘·부가 링크를 더하지 않는다(UXDR-0034 기본값 대조).
  - `page.tsx`: 머리 주석을 새 동작에 맞게 다시 쓴다. `export const dynamic = "force-dynamic"` 은 그대로. `resolveOmikujiResultPage(params, deps?)` 는 `parseResultParams(params.day, params.n)` 이 null 이면 곧바로 `not_found`(요소 `<OmikujiResultNotFound />`)다. 아니면 쿠키 머리를 정하고(A4) `readDrawToken` → `loadResultView(token, kstDay, drawIndex, deps)` 가 null 이면 `not_found`, 아니면 `found` 와 `<OmikujiResult view shareUrl sajuHref redrawHref />` 를 낸다. `shareUrl = omikujiShareUrl(deps?.siteOrigin ?? getSiteOrigin(), view.shareId)`, `sajuHref = birthInputPath("ko")`, `redrawHref = omikujiPath()`. 이 batch 에서 `OmikujiResult` 는 아직 null 스텁이라 found 화면은 빈 본문이다. 이어지는 batch 2 가 채운다.
  - 기본 export 는 `const { locale, day, n } = await params;` 뒤 `locale !== "ko"` 면 `resolveOmikujiResultPage` 를 부르지 않고 `notFound()`, `not_found` 면 `notFound()`, 아니면 `out.element` 를 돌려준다. `redirect`·`renderOmikujiResultPage` 는 쓰지 않는다. `generateMetadata` 는 지금 그대로(`robots: { index: false }`, 쿠키·저장소를 읽지 않음). 쿠키 읽기는 뽑기 화면 라우트와 같은 `(await cookies()).get(DRAW_TOKEN_COOKIE)?.value` 를 `${DRAW_TOKEN_COOKIE}=${value}` 머리로 바꿔 `readDrawToken` 에 넘긴다.
  - `exports-i2.test.ts`: 120줄 `["app/[locale]/omikuji/result/[day]/[n]/page.tsx", ["renderOmikujiResultPage"]],` 한 줄만 지운다(`omikuji-i3.test.ts` 가 `resolveOmikujiResultPage`·`OmikujiResultPageOutcome`·`dynamic`·`generateMetadata` 를 이미 본다).
  - `omikuji-result-route.test.ts`(`// @vitest-environment node`): 머리에서 `server-only`·`next/font/local`(`default: () => ({ className: "brush" })`)을 대체하고 `next/headers` 의 `cookies` 와 `@/server/omikuji/draw-store` 의 `getDrawStore` 를 모듈 변수(토큰·세계)를 읽는 대역으로 바꾼다(`omikuji-page-client-props.test.ts` 와 인수 `support/modules.ts` 의 꼴). 세계는 `createOmikujiTestWorld({ db: "memory" })`, 기록은 `seedOmikujiDraw`, deps 는 `omikujiPageDeps(world, { token, siteOrigin: "https://crossfate.example" })`. `it` 은 다음이다. (a) 소유 토큰 + 기록 → `found` 이고 `element.type` 이 `OmikujiResult`, props `shareUrl` 이 `omikujiShareUrl(origin, 행의 공유 ID)` 와 같고 `sajuHref` 가 `/birth`, `redrawHref` 가 `/omikuji`. (b) 토큰 없음·다른 토큰·기록 없는 회차·날짜 꼴만 맞고 값이 틀린 `2026-13-40` → `not_found` 이고 `element.type` 이 `OmikujiResultNotFound`. (c) 회차 `4`·날짜 꼴 자체가 틀린 `abc` → `not_found` 이고 `findDraw` 호출 0번(`vi.spyOn`). (d) `not_found` 경우들 뒤 `listShareRows()` 가 늘지 않는다. (e) `deps` 없이 기본 export 를 부르면 `cookies()` 의 토큰을 쓴다: 남의 토큰은 Next 의 not-found 오류(`digest` 가 `NEXT_HTTP_ERROR_FALLBACK;404`)이고 `NEXT_REDIRECT` 가 아니며, `locale: "en"` 은 `getDrawStore` 호출 0번으로 같은 오류다. (f) `generateMetadata()` 의 `robots` 가 `{ index: false }`. (g) `page.tsx` 소스를 `readFileSync` 로 읽어 `/redirect\(|renderOmikujiResultPage/` 가 없다.
  - `omikuji-result-not-found.test.tsx`(`// @vitest-environment jsdom`, `afterEach(cleanup)`): h1 하나(글이 `notFoundTitle`)·p 하나·`a` 하나(글이 `notFoundLink`, `href` `/omikuji`), 문서의 `data-ux-key` 가 세 Key 뿐, `drawHref` 를 주면 그 값, `main` 하나, 단계 이름 일곱이 글에 0번.
- **batch 2**: `OmikujiResult` 는 async 가 아닌 서버 컴포넌트다(요소를 jsdom 이 바로 그린다). 뿌리는 `<main className="mx-auto w-full max-w-md px-6 pb-16 pt-8 sm:px-8 sm:pt-20">` 이고 안에서 위에서부터 다음 차례로 둔다. 모든 Key 는 `const key = (e: string) => uxKeyI3("02", e)`.
  1. `<OmikujiDrawTracker kstDay={view.kstDay} drawIndex={view.drawIndex} grade={view.grade} />`(batch 3 이 채울 때까지 null).
  2. 회차 줄 `<p className="text-sm text-[var(--color-muted)]">{copy.ordinal(view.drawIndex)}</p>`(Key 없음).
  3. `h1`(`grade_name`, `mt-1 break-keep font-display text-4xl font-bold leading-tight`, 글 `view.gradeName`).
  4. `figure`(`result_art`, `${card} mt-4 overflow-hidden`) 안: 시조 묶음 `div`(`brushFont.className` + `px-5 pt-5 text-[22px] leading-snug`)에 `p` 셋(`sijo_chojang`·`sijo_jungjang`·`sijo_jongjang`, 각 `break-keep`, 글 `verse.chojang`·`jungjang`·`jongjang`) → 낙관 `div.flex.justify-end.px-5.pt-3` 안 `span`(`aria-hidden="true"`, `flex size-12 items-center justify-center rounded-md bg-[var(--color-gold-soft)] font-display text-base text-[var(--color-card)]`, 글 `view.gradeName`) → `img`(`ink_art`, `src={view.inkSrc}`, `alt={view.inkAlt}`, `mt-3 h-48 w-full object-contain`, `@next/next/no-img-element` 는 공유 페이지처럼 JSX 주석으로 끈다). 판 안에 다른 상자를 넣지 않는다(DESIGN.md 화선지 판).
  5. 풀이 `p`(`reading`, `mt-6 text-base leading-relaxed`, 글 `verse.reading`)와 오늘 해 볼 일 `p`(`todo_line`, `mt-3 text-base font-semibold`, 글 `${copy.todoPrefix}${verse.todo}`). 일곱 단계 모두 그린다.
  6. `<OmikujiResultActions spec={buildShareImageSpec(view, copy)} url={shareUrl} grade={view.grade} />`.
  7. 다시 뽑기: `view.remainingToday` 가 1 또는 2 일 때만 `Link`(`redraw`, `href={redrawHref}`, 테두리 버튼 `mt-8 flex h-11 w-full items-center justify-center rounded-full border border-[var(--color-line)] text-sm font-semibold text-[var(--color-text)] break-keep`, 글 `copy.redraw(n)`). 0 이면 요소가 없다. 0·1·2 밖의 값은 그리지 않는다.
  8. 본편 안내 구획 `div.mt-8.border-t.border-[var(--color-line)].pt-5` 안에 `p`(`copy.sajuLead`, `text-sm leading-relaxed text-[var(--color-muted)]`)와 `<OmikujiSajuCta grade={view.grade} href={sajuHref} label={copy.sajuCta} />`.
  - `OmikujiResultActions.tsx`(`"use client"`): props `{ spec: ShareImageSpec; url: string; grade: OmikujiGrade }`. `OMIKUJI_RESULT_COPY_KO` 를 직접 import 해 `<OmikujiShareImageProvider spec={spec}><div className="mt-8 flex flex-col gap-6 empty:hidden"><OmikujiSaveButton grade={grade} copy={COPY} /><OmikujiShareBox url={url} grade={grade} copy={COPY} /></div></OmikujiShareImageProvider>` 를 돌려준다. 스텁이 null 인 동안 구획이 비어 `empty:hidden` 으로 빈 여백이 안 생긴다. `render` prop 은 넘기지 않는다(함수라 직렬화 불가). 두 자식 안쪽 여백·Key·이벤트는 TASK-3 몫이다.
  - `OmikujiSajuCta.tsx`(`"use client"`, props 는 지금 그대로 `{ grade, href, label }`): `<TrackOnFirstView event="omikuji_saju_cta_view" params={{ grade }}><a data-ux-key={uxKeyI3("02", "saju_cta")} href={href} onClick={onClick} onAuxClick={onAuxClick} className="inline-flex min-h-11 items-center break-keep text-sm font-bold text-[var(--color-gold)] underline underline-offset-4">{label}</a></TrackOnFirstView>`. `TrackOnFirstView` 의 자식은 이 컴포넌트 안에서 만든 HTML 요소여야 한다(그 파일 머리 주석). `onClick`: `event.button !== 0` 이면 무시, 보조 키(meta·ctrl·shift·alt)면 `trackEvent('omikuji_saju_cta_click', { grade })` 만, 아니면 `preventDefault()` 뒤 `trackEventThen('omikuji_saju_cta_click', { grade }, () => window.location.assign(href))`. `onAuxClick` 은 가운데 단추(`button === 1`)만 `trackEvent`. 보조 진입 링크 꼴(DESIGN.md `entry-link`: gold 14px 700 밑줄, 채움·테두리 없음, 높이 44, 화살표 없음)이다.
  - 결과 화면의 `a[href]` 는 다시 뽑기(`/omikuji`)와 본편 길(`/birth`) 둘이다(TC-003 이 셋까지 허용). 광고·결제 모듈·「불태우기」 글을 import 하거나 쓰지 않는다.
  - `omikuji-result.test.tsx`(`// @vitest-environment jsdom`, `afterEach(cleanup)`): `next/font/local` 대체, `@/lib/analytics/client` 의 `trackEvent`·`trackEventThen`(`next` 를 바로 부르는 `vi.fn`) 대체, `IntersectionObserver` 대역(관찰 시작 즉시 보임으로 알림), `window.location` 을 `assign: vi.fn()` 객체로 교체. 뷰는 `verseFor` 로 만든 값으로 직접 짓는다. `it`: (1) 일곱 단계마다 Key 1개씩(`grade_name` 은 h1, `result_art` 안 `ink_art`(img, alt)·시조 세 줄(문서 순서)·낙관(`aria-hidden`)·`reading`·`todo_line`·`saju_cta`), 시조·풀이·todo 글이 풀과 같다. (2) 회차 1·2·3 이 「오늘 첫·두·세 번째 뽑기」. (3) 다시 뽑기 경계: 남은 0 이면 `redraw` 0개, 1·2 면 글 `다시 뽑기(오늘 N번 남음)` 과 `href` `/omikuji`. (4) 흉 셋: 화면 글에 `불태우기`·가격 꼴(`/\d[\d,]*\s*원/`)·`결제`·`구매` 0번이고 `a[href]` 가 `/omikuji`·`/birth` 뿐. (5) 본편 길: 일반 클릭 → `trackEventThen` 이 `('omikuji_saju_cta_click', { grade }, 함수)` 로 1번 불리고 `assign` 이 `/birth` 로 1번, Ctrl 클릭 → `trackEvent` 만 1번에 `assign` 0번, 보임 알림 → `omikuji_saju_cta_view` 1번. (6) 클라이언트 경계: `OmikujiResult(props)` 를 함수로 불러 나온 요소 트리에서 `OmikujiResultActions`·`OmikujiSajuCta`·`OmikujiDrawTracker` 요소를 모으고 각 `props` 에 함수가 하나도 없다(깊이 제한 없이 객체·배열 속까지, `omikuji-page-client-props.test.ts` 의 `functionPaths` 를 깊게 돌린 꼴). 이 시험이 판정 요약 1 의 500 을 막는다.
- **batch 3**: `OmikujiDrawTracker` 는 `useEffect` 한 곳에서 `takeFreshDraw(kstDay, drawIndex, storage)` 를 부르고 null 이면 끝, 아니면 `trackEvent('omikuji_draw', { grade, draw_index: String(drawIndex) as "1" | "2" | "3", input: fresh.input, visit: fresh.visit })` 를 보낸다. 매개변수는 정확히 이 넷뿐이다(토큰·뽑기 ID·공유 ID·시조·풀이 없음). 의존성은 `[kstDay, drawIndex, grade, storage]` 이고 반환은 `null`(타입 `null` 유지). 개발 모드의 효과 두 번 실행은 첫 실행이 표시를 꺼내 지우므로 둘째가 null 이라 이벤트가 한 번이다(별도 ref 가 필요 없다). 새로고침·「오늘 마지막 결과 다시 보기」 는 표시가 없어 0건이다.
  - `draw-tracker.test.tsx`(jsdom): `@/lib/analytics/client` 의 `trackEvent` 를 `vi.fn` 으로 대체, 저장소는 `window.sessionStorage` 를 `afterEach` 에서 비운다. `it`: (1) 표시 없음 → 0건. (2) `rememberFreshDraw({ kstDay, drawIndex: 2, input: "alt", visit: "repeat" })` 뒤 `drawIndex={2}` 로 그리면 `('omikuji_draw', { grade, draw_index: "2", input: "alt", visit: "repeat" })` 1건이고 `FRESH_DRAW_KEY` 가 지워진다. (3) 같은 컴포넌트를 다시 그리면 늘지 않는다(새로고침). (4) 표시의 날짜나 회차가 다르면 0건이고 표시는 그대로 지워진다(`takeFreshDraw` 가 꺼내며 지운다). (5) 표시 값이 허용 밖(`input: "x"`)이면 0건. (6) `storage` 를 넘기면 그 저장소를 쓴다.
- **batch 4**: `OmikujiDrawPanel.tsx` 는 네 곳만 바꾼다. `import { uxKeyI3 } from "./ux-key";` 를 더하고 `const KEY_I3 = (element: string) => uxKeyI3("01", element);` 를 `UX` 옆에 둔다. `waiting_message`·`fail_message`·`retry_button` 세 `data-ux-key` 를 `KEY_I3(...)` 로 바꾼다(나머지 `${UX}…` 는 그대로). 발급 응답 처리는 `const { kstDay, drawIndex, remaining, resultPath, visit } = result.body;`(`replay` 를 구조 분해에서 뺀다)와 `rememberFreshDraw({ kstDay, drawIndex, input, visit });`(조건 없이)로 바꾼다. 머리 주석에 「응답이 `replay` 여도 새 발급 표시를 남긴다(ADR-0042 2.3)」 한 줄을 덧붙인다. `gateRef.current?.onIssued()`·`router.replace` 순서와 소리 줄은 건드리지 않는다.
  - `draw-panel-i3.test.tsx`(jsdom): `draw-panel-sound-slot.test.tsx` 와 같은 대체(`next/navigation` 의 `useRouter` 를 `replace: vi.fn()` 으로, `matchMedia` 스텁)를 쓰고 `../sound` 는 `createFeedbackGate` 만 빈 게이트로 바꾼다. `fetch` 는 `vi.stubGlobal` 로 `new Response(JSON.stringify({ status: "issued", kstDay: "2026-12-01", drawIndex: 1, remaining: 2, resultPath: "/omikuji/result/2026-12-01/1", replay, visit: "first" }))` 를 돌려준다. 게이지는 `pointerDown` 뒤 `HOLD_DURATION_MS` 만큼 가짜 타이머를 앞당겨 채운다. `it`: (1) 응답을 기다리는 동안 `ux.omikuji_draw_i3.01.waiting_message` 1개(`role="status"`)이고 `ux.omikuji_draw.01.waiting_message` 0개. (2) `fetch` 가 reject 하면 `ux.omikuji_draw_i3.01.fail_message`(`role="alert"`)·`retry_button` 이 1개씩이고 옛 Key 셋이 0개. (3) `replay: false` 응답 → `window.sessionStorage` 의 `omikuji:fresh` 가 `{ kstDay, drawIndex, input: "alt", visit: "first" }` 이고 `router.replace` 가 결과 경로로 1번. (4) `replay: true` 응답에도 같은 표시가 남는다(바뀐 조건). (5) 실패 뒤 「다시 시도」 를 누르면 같은 `requestKey` 로 정확히 1건 더 나간다.

## 4. 검증 매핑

task 의 V 문구는 첫 행에 원문 그대로 옮기고 같은 V 의 다른 행은 「같은 문구」 로 줄인다. 이 세션은 인수 시험을 돌리지 못했다. 워커가 batch 마다 위 「검증」 칸을 돌려 건너뜀 0 을 확인한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | integration | `task2-result-server.test.ts` 가 sqlite·file 두 세계에서 TC-001·005 를 통과한다. 005 는 batch 1 뒤, 001 은 batch 2 뒤 | `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` 에서 TC-omikuji-draw-i3-001·005 가 통과하고 건너뜀이 0 이다. |
| V1 | 1, 2 | unit | `omikuji-result-route.test.ts`(판정 (a)~(g))와 `omikuji-result-not-found.test.tsx` | 같은 문구 |
| V2 | 2, 3, 4 | widget | `task2-result.test.tsx` 의 TC-003 은 batch 2 뒤, `task2-draw-panel.test.tsx` 의 TC-002 는 batch 4 뒤, TC-009 는 batch 3·4 뒤 | `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result.test.tsx test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` 에서 TC-omikuji-draw-i3-002·003·009 가 통과하고 건너뜀이 0 이다. |
| V2 | 2, 3, 4 | widget | 비인수 `omikuji-result.test.tsx`(구성·회차 줄·다시 뽑기 0/1/2 경계·흉 화면·본편 길 이벤트와 이동·클라이언트 경계 함수 props 0), `draw-tracker.test.tsx`(표시 있을 때만 1건), `draw-panel-i3.test.tsx`(새 Key 셋·`replay` 응답의 표시) | 같은 문구 |
| V3 | 4 | integration | `corepack pnpm test test/acceptance/omikuji-draw/ integration_test/acceptance/omikuji-draw/`(끝 슬래시로 `-i2`·`-i3` 폴더를 빼고)의 `task1-draw-server.test.ts` 가 통과한다. 그 `support/constants.ts` 의 `waitingMessage` 등 옛 Key 상수는 어느 단언에서도 쓰이지 않아 Key 이동에 안전하다(Grep 확인) | `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 에서 TC-omikuji-draw-001~004·007 이 통과한다. |
| V3 | 4 | widget | 같은 명령의 `task1-draw-panel.test.tsx`(TC-001·002·004)와 `env.test.tsx` 가 통과한다 | 같은 문구 |
| V4 | 1, 2, 3, 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i3` 가 다섯 명령 green. 아래 두 `rg` 가 0줄(두 번째는 새 `OmikujiResultActions.tsx` 도 포함). `ui_lint.py` 출력에서 이 task 가 만진 `.tsx` 다섯(`OmikujiResult`·`OmikujiResultActions`·`OmikujiResultNotFound`·`OmikujiSajuCta`·`OmikujiDrawPanel`)과 `page.tsx` 줄이 0개. 라우트 시험 (g)가 소스에 `redirect(`·`renderOmikujiResultPage` 가 없음을 batch 1 에서 고정 | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `rg -n "redirect\(\|renderOmikujiResultPage" "apps/web/app/[locale]/omikuji/result"` 가 0줄이다. `rg -n "ad-unlock\|rewarded-ad\|getMonetizationConfig" apps/web/components/omikuji/OmikujiResult.tsx apps/web/components/omikuji/OmikujiResultNotFound.tsx apps/web/components/omikuji/OmikujiSajuCta.tsx "apps/web/app/[locale]/omikuji/result"` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 이 task 가 고친 네 컴포넌트 파일과 결과 라우트 줄이 0개다. |
| V5 | 1 | unit | 결과 라우트 시험 (f): `generateMetadata()` 의 `robots` 가 `{ index: false }` 이고 쿠키·저장소를 읽지 않는다(기계로 받는 몫) | 로컬 개발 서버에서 `/omikuji` 로 한 번 뽑아 결과 화면과 없는 결과 주소(`/omikuji/result/2000-01-01/1`)를 375·1280 폭으로 찍고(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 결과 HTML 의 `<meta name="robots"` 에 `noindex` 가 있는지, 새로고침 뒤 단계 이름이 같은지, 없는 주소의 응답 상태가 404 인지를 PR 본문에 적는다. 개발 서버를 띄울 수 없으면 막힌 명령과 까닭을 적는다. |
| V5 | 4 | device | 마지막 batch 뒤 `cd apps/web && corepack pnpm dev`. `curl -sS -c /tmp/omikuji.jar -H 'content-type: application/json' -d '{"requestKey":"<UUID>"}' http://localhost:3000/api/omikuji/draws` 로 한 번 뽑고 받은 `resultPath` 를 `curl -b` 로 두 번 열어 상태·`<meta name="robots"`·`<h1` 글을 견준다. 없는 주소의 상태(404 기대)는 `curl -o /dev/null -w '%{http_code}'`. 375·1280 캡처는 없는 주소를 `web_shot.py --out <디렉토리> <경로>` 로, 결과 화면은 쿠키 인자가 없는 `web_shot.py` 대신 `/tmp` 의 임시 Playwright 스크립트로 찍는다(가로 넘침·콘솔 오류 수). 기록은 PR 본문. 못 하면 막힌 명령과 까닭 | 같은 문구 |

## 5. 리스크·트레이드오프

- 리스크 1: 서버 컴포넌트가 함수 칸이 든 `copy` 를 클라이언트 컴포넌트에 넘기면 운영에서 렌더가 실패한다(`ddc18d2c` 선례). 결과 라우트는 `force-dynamic` 이라 빌드 때 잡히지 않고 인수 시험도 못 본다. 대응은 `OmikujiResultActions` 래퍼(판정 요약 1)와 batch 2 의 경계 시험(6)이다. 클라이언트 요소 셋(`Actions`·`SajuCta`·`DrawTracker`)의 props 는 문자열·숫자·`spec` 객체뿐이다. V5 의 개발 서버 열기가 이 500 을 한 번 더 본다.
- 리스크 2: `buildShareImageSpec` 를 서버 컴포넌트에서 부른다(ADR 6절). 지금 스텁은 순수하지만 TASK-3 이 `share-image.ts` 의 모듈 최상위에 브라우저 전역(`document`·`window`·`Image`)을 쓰면 서버 렌더가 깨진다. 대응은 Notes 에 제약을 적는 것이다(함수 안에서만 브라우저 전역을 읽는다). 이 task 의 시험은 스텁 위라 그 회귀를 못 본다.
- 리스크 3: 수묵화 파일이 없다. `<img>` 가 깨져 대체 글이 나오고 높이 `h-48` 이 빈 칸으로 남는다. 대응은 경로만 쓰고(`inkArtSrc`) PR 본문에 「수묵화 파일 없음」 을 적는 것이다. 실제 그림 비율을 몰라 `h-48 object-contain` 은 임시 값이다. 파일이 들어오면 사람이 비율을 보고 조정한다(DESIGN.md 는 「판 너비의 수묵화」 만 정한다).
- 리스크 4: 404 상태. Next 문서는 스트리밍 응답이면 `not-found` 가 200 을 낸다고 적는다. 이 라우트는 `generateMetadata` 가 데이터를 읽지 않고 페이지가 응답 시작 전에 `notFound()` 를 던져 공유 페이지(`/omikuji/s/**`, 앞 증분 404 확인)와 같은 모양이다. V5 의 `curl` 이 확인한다. 200 이면 `noindex` 는 Next 가 자동으로 붙이므로 색인 사고는 아니다. 그 경우 판정은 사람에게 넘긴다.
- 리스크 5: 인수 시험은 요소를 jsdom·`renderToStaticMarkup` 으로 그려 서버/클라이언트 경계·하이드레이션을 못 본다. `Link`(`next/link`)를 앱 라우터 문맥 없이 jsdom 에서 그리다 TC-003 이 던지면 `OmikujiResult` 의 다시 뽑기만 `<a href>` 로 바꾼다(패널의 `last_result_link` 가 이미 `<a>` 다). 렌더 중 `Date`·난수를 쓰지 않는다.
- 리스크 6: 같은 에픽의 TASK-1 과 겹칠 수 있는 곳은 `exports-i2.test.ts` 뿐이다(줄이 떨어져 있다). 패널은 TASK-1 이 `SoundToggle` 파일만 고친다는 task 2절 전제로 본다.
- 리스크 7: `web_shot.py` 는 쿠키를 못 넣어 토큰이 있어야 열리는 결과 화면을 못 찍고, 없는 주소의 404 를 HTTP 오류로 셀 수 있다. 대응은 `curl` 로 상태를 따로 적고 결과 화면은 임시 Playwright 로 찍는 것이다.
- 리스크 8: 패널에서 `replay` 조건을 없애면 재시도가 아닌 경로에서도 이벤트가 늘 수 있는지. 패널은 한 요청 키로 `issued` 를 한 번만 받고(성공하면 `sending` 이 풀리지 않은 채 `router.replace` 로 떠난다) 새로고침·「오늘 마지막 결과 다시 보기」 는 패널 응답을 거치지 않아 표시가 없다. 시험 (3)(4)와 TC-009 (다)가 본다.
- fan-in 확인: graphify 는 worktree 에 `graph.json` 이 없어 skip 했다(`graphify explain "OmikujiDrawPanel"` 이 `graph file not found`). qmd lex 로 대신 셌고 대조군으로 호출된다고 아는 `OmikujiDrawPanelKo` 가 `app/[locale]/omikuji/page.tsx` 로 잡히는 것을 먼저 봤다. `OmikujiDrawPanel`(공용, 수정)의 운영 호출처는 그 `page.tsx` 하나이고 시험이 다섯이다. props 시그니처를 바꾸지 않아 호환 전략이 필요 없고 바뀌는 것은 안쪽 `data-ux-key` 세 값과 `rememberFreshDraw` 호출 조건이다. 스텁을 채우는 `OmikujiResult`·`OmikujiResultNotFound`·`OmikujiSajuCta`·`OmikujiDrawTracker` 는 호출처가 결과 라우트(와 `OmikujiResult` 안)뿐이고 반환 타입만 좁혀진다. `rememberFreshDraw`·`takeFreshDraw` 는 고치지 않는다. caller 모두 5 이하.
- 트레이드오프: 래퍼 한 겹이 ADR 6절 꼴보다 파일이 하나 많은 대신 500 을 구조로 막는다. batch 네 개는 커밋이 늘지만 한 책임씩이라 되돌리기 쉽다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미충족(batch 2 대기) · unit `apps/web/app/__tests__/omikuji-result-route.test.ts`·`apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` 통과(14건) · integration `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` red 4건: TC-001(sqlite·file)과 TC-005 「모든 경우를 거친 뒤 … 남길 뽑기는 대운으로 그려진다」(sqlite·file). TC-005 (가)~(바)는 두 세계 모두 통과. TC-005 마지막 경우는 행 수·공유 행 수 단언(363·364줄)까지 통과하고 367줄 대조 렌더의 `02.grade_name` 글(`OmikujiResult` 본문, batch 2 파일)에서만 red 라 「005 는 batch 1 뒤」 매핑과 어긋난다 · V4 static: `gate_verify.sh --base origin/epic/omikuji-draw-i3` 전체 green(checks=5), 두 `rg` 조건 Grep 0줄, `ui_lint.py apps/web --stack nextjs` 출력 0줄, 시험 (g) 통과 · V5 unit (f) 통과 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 는 훅이 막는다. Grep 으로 대신 셈: `renderOmikujiResultPage`(삭제) 호출처 0(apps/web·test·integration_test), `OmikujiResultNotFound`(반환 타입 좁힘·기본값 추가) 운영 호출처 1(`not-found.tsx`)·page.tsx 1, `resolveOmikujiResultPage`(시그니처 그대로) 시험 호출처 omikuji-i3.test.ts·인수 시험 | 판별자 `readDrawToken(...) && null`(토큰 고정 null): 라우트 시험 4건 red(자기 토큰 found, findDraw 양성 대조, 공유 행 양성 대조, 기본 export 자기 토큰). Notes 가 적은 「(b) 다른 토큰이 red」 는 실제로 green 이다(토큰이 null 이면 모든 경우가 not_found 라 (b) 는 못 문다). Edit 로 되돌린 뒤 green | 테스트: `apps/web/app/__tests__/omikuji-result-route.test.ts` ← V1·V4·V5 — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 6<br>테스트: `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 11개 대조(it.each 1개 포함), 「메타데이터는 … 색인을 막는다」(판단하지 않는 것이 주어) → 「쿠키와 시험 세계 없이 메타데이터를 만들면 색인 금지 값이 나온다」<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응. 부정 단언(findDraw 0번·공유 행 0)은 같은 시험 안에 양성 대조를 짝으로 둠. 기본 export 남의 토큰 404 는 자기 토큰 found 시험과 짝<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` 전체 green(TC-001·005, sqlite·file. batch 1 에서 red 였던 TC-005 마지막 경우도 통과) · unit `apps/web/app/__tests__/omikuji-result-route.test.ts` green · V2 중 batch 2 몫 충족 · widget `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` 전체 green(TC-003 일곱 단계와 본편 길 이동. 이 파일에 TC-009 단언은 없다) · widget `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` green(19건). TC-002·009 는 batch 3·4 대기 · V4 static: `gate_verify.sh --base origin/epic/omikuji-draw-i3` 전체 green(checks=5), 이 batch 세 컴포넌트에서 `ad-unlock`·`rewarded-ad`·`getMonetizationConfig`·`burned` Grep 0줄, `ui_lint.py apps/web --stack nextjs` 출력 0줄 · V5 는 batch 1·4 몫 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 는 훅이 막는다. Grep 으로 대신 셈: `OmikujiResult`(반환 타입 `JSX.Element \| null` → `JSX.Element`, props 그대로) 운영 호출처 1(결과 `page.tsx`)·시험 2(라우트 시험·새 시험)·export 표 1(`exports.test.ts`), `OmikujiSajuCta`(반환 타입만 좁힘, props 그대로) 호출처 1(`OmikujiResult.tsx`), `OmikujiResultActions`(신규) 호출처 1(`OmikujiResult.tsx`). 인수 시험 지원 `test/acceptance/omikuji-draw/support/render.ts` 는 주석에서만 이름을 말한다. caller 모두 5 이하 | 판별자 1(Notes 의 batch 2 판별자): `redrawCount` 를 `remainingToday <= 2 ? … : null` 로 바꿔 0 을 거르는 검사를 뺐다. 「오늘 뽑기를 다 썼으면 다시 뽑기가 없다」 1건만 red(19 통과·1 실패, 당시 20건). 판별자 2: `OmikujiSajuCta` 보조 키 검사에서 `ctrlKey` 를 뺐다. 「Ctrl 을 누른 채 누르면 …」 1건만 red(18 통과·1 실패). 분석 클라이언트 대역을 뺀 최종 시험에서 한 번 더 돌려 같은 결과. 둘 다 Edit 로 되돌린 뒤 green, 전체 게이트 green(그 뒤 시험 파일 머리 주석 한 줄만 고치고 그 파일을 `--only` 로 다시 green) | 테스트: `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` ← V2 — 케이스 19개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 16<br>테스트 이름: 제목 8개 대조(it.each 4개 포함), 「본편 길이 화면에 보이면 보임 이벤트를 한 번 보낸다」 는 분석 이벤트를 보낼지 보는 시험이라 지웠고(test-conventions 「쓰지 않는 것」) 「누름 이벤트를 보낸 뒤 … 이동한다」 → 「브라우저 이동을 막고 생년월일 입력으로 한 번 이동한다」 로 이벤트 대신 이동 결과를 제목에 적었다<br>케이스 판단: 시나리오 8개 = 케이스 19개, 차이 11은 it.each 다. 구성 7은 V2 원문 「일곱 단계 결과 화면」, 흉 3은 V2 원문 「흉 결과」 가 단계 전부를 요구해 남겼다. 회차 줄 3은 값마다 다른 글이다. 계획 (5)의 보임 이벤트 시험과 클릭 이벤트 호출 단언은 분석 이벤트 확인이라 뺐다. 부정 단언(다시 뽑기 0개·Ctrl 이동 0번)은 양성 짝(1·2번 남음, 그냥 누름)과 같은 파일에 둠. 대역은 글꼴 로더(빌드 전용)와 `location` 둘이다. 분석 클라이언트는 시험에 측정 ID 가 없어 실제 함수가 곧바로 이동을 부르므로 대역을 뺐다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | | | | |
| 4 | | | | |

## N. Notes

착수 지점: 6324cf4e

revert-to-red 권장 판별자(워커는 되돌리기에 `git checkout`·`git stash` 를 쓰지 않고 Edit 로 임시 복구한다). batch 1 은 `resolveOmikujiResultPage` 에서 `readDrawToken` 결과를 `null` 로 고정하는 것이다(다른 토큰·소유자 대조 (b)가 red). batch 2 는 다시 뽑기 조건에서 `remainingToday` 0 검사를 빼는 것이다(경계 (3)이 red). batch 3 은 `takeFreshDraw` 가 null 이어도 `trackEvent` 를 보내는 것이다(표시 없음 (1)이 red). batch 4 는 `rememberFreshDraw` 앞에 `if (!replay)` 를 되돌리는 것이다((4) 와 인수 TC-009 (다)가 red).

PR 본문에 적을 것: 수묵화 파일 없음(경로만 씀), 확인 항목 (라) 답(광고 스크립트 없음 → 멈추지 않음), 판정 요약 1~8, V5 측정 기록(없으면 막힌 명령과 까닭), 이 task 가 만든 심볼 상태(`resolveOmikujiResultPage`·`OmikujiResult`·`OmikujiResultNotFound`·`OmikujiSajuCta`·`OmikujiDrawTracker`·`OmikujiResultActions`: 실제 값, 저장·공유 두 컴포넌트: 스텁 그대로).

TASK-3 에 남기는 제약(이 문서는 TASK-3 을 읽지 않고 적는다). 저장 버튼·링크 상자는 `OmikujiResultActions` 안 `div`(`mt-8 flex flex-col gap-6 empty:hidden`)의 두 자식 자리에 이미 놓였고 `copy` 는 래퍼가 `OMIKUJI_RESULT_COPY_KO` 로 넘긴다. 서버 컴포넌트가 `buildShareImageSpec(view, copy)` 를 부르므로 `share-image.ts` 모듈 최상위에서 브라우저 전역을 읽지 않는다. 래퍼는 `render` prop 을 넘기지 않아 기본 `renderShareImage` 가 쓰인다. 두 자식 안쪽 여백(DESIGN.md 「공유 묶음 앞 56」)은 TASK-3 이 정한다.

공유 페이지 대조: 찾을 수 없음 화면은 `OmikujiShareNotFound.tsx` 와 같은 꼴·문구이고 Key 머리만 `uxKeyI3('02', …)` 다. 화선지 판은 `OmikujiShared.tsx` 의 `card`·`brushFont`·낙관 클래스를 재사용하되 차례(판정 요약 2)와 풀이 전문·오늘 해 볼 일이 다르다.
