<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: omikuji-draw
task-id: TASK-2
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/tasks/TASK-2.md
  - .planning/epics/omikuji-draw/context/TASK-2.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
  - .planning/epics/omikuji-draw/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 결과 화면 컴포넌트·결과 이미지 저장·링크 상자·본편 길과 이벤트 다섯

## 판정 요약

- 만드는 것: 스텁 여섯(`OmikujiResult`·`OmikujiSaveButton`·`OmikujiShareBox`·`OmikujiSajuCta`·`share-image.ts`·`loadResultView`)을 채우고 이벤트 다섯을 `events.ts` 한 곳에 더한다. 새 파일은 코드 둘(`brush-font.ts`·`OmikujiResultActions.tsx`)과 시험 다섯이다. 기존 시험 하나(`events-epic-20261104.test.ts`)와 `omikuji.test.ts` 를 고친다. batch 일곱이고 화면 batch 는 4·5·6 이다. 새 화면 컨테이너는 없다(결과 라우트는 TASK-3 이고 이 task 는 라우트 안 요소다).
- 프로젝트 DESIGN.md: Source 에 `DESIGN.md` 파일이 없다(brief 4.4 가 정본 사본). 화면 batch 는 brief 4.4 의 색 역할(`text`·`muted`·`gold`·`gold-soft`·`card`·`line`)과 `ui.ts` 의 `card`·`buttonPrimary` 와 `fortune-calendar/link-box.ts` 의 `LINK_BOX_CLASS`·`LINK_LINE_CLASS` 를 쓴다.
- 지금 판정할 것(task·ADR·TASK-0a 시그니처와 다르게 가는 결정):
  1. `OmikujiResult` 는 서버 컴포넌트로 두되 저장 버튼과 링크 상자는 새 클라이언트 섬 `OmikujiResultActions` 안에 둔다. 0a 6절 그림은 서버 컴포넌트가 두 버튼에 `copy`(함수 칸 `ordinal`·`redraw` 가 든 객체)를 넘기는 꼴이고 `imageReady` 도 함수다. Next 는 서버에서 클라이언트로 함수 props 를 못 넘겨 TASK-1 때처럼 500 이 난다(commit ddc18d2c). 인수 시험은 jsdom 에서 바로 그려 이 실패를 못 본다. 그래서 섬 파일 하나를 더하고 경계 시험을 더한다. 세 버튼 컴포넌트의 props 시그니처는 0a 그대로다.
  2. `share-image.ts` 는 `next/font` 를 import 하지 않는다. `omikuji.test.ts`·`exports.test.ts` 가 이 파일을 node 환경에서 글꼴 대체 없이 불러서 import 만으로 `Nanum_Brush_Script()` 가 던진다. `OMIKUJI_BRUSH_FONT_FAMILY` 는 대체 글꼴 이름 문자열이고 실제 family 이름은 `brush-font.ts` 가 내서 `renderShareImage` 의 세 번째 선택 인자로 받는다. 0a 가 적은 「next/font 가 준 family 이름」 과 다르다.
  3. 스텁 머리 주석이 「TASK-3 이 그린다」 인 `loadResultView`·`share-image.ts`·세 컴포넌트는 task 2절이 정본이라 이 task 가 채우고 주석도 고친다(`OmikujiDrawTracker` 본문만 TASK-3).
  4. 다시 뽑기 링크는 ADR 2.7 대로 남은 횟수가 0 이면 그리지 않고 1 이상이면 그린다(3 포함, 메인 결정 2026-11-17). 어제 결과 주소를 오늘 열면 남은 횟수가 3 일 수 있다. 문구 함수 `redraw(n)` 의 타입은 `1 | 2` 지만 n 을 그대로 문장에 넣으므로 `copy.redraw(n as 1 | 2)` 로 단언하고 그 까닭을 주석 한 줄로 적는다. 문구 파일(TASK-0a 소관)은 고치지 않는다.
  5. 기존 단위 시험 `events-epic-20261104.test.ts` 한 단언(이벤트별 허용 값 표 `toEqual`)에 다섯 이벤트 칸을 더한다. task 2절이 허용한 변경이다.
  6. 저장 이미지 배치는 수묵화 1080 정사각을 위에 깔고 시조·낙관을 그 위쪽 여백에 얹고 단계 이름·풀이 요약·오늘 해 볼 일·표기를 아래 270px 에 둔다. ADR 2.7 문장 「위쪽 시조 아래 수묵화」 의 해석이다. 1350 높이에 1080 정사각과 글 영역을 함께 넣을 길이 이것뿐이고 그림 명세(위쪽 절반을 시조 여백으로 비움)와도 맞는다.
- 남은 위험: 수묵화 webp 일곱 장이 이 PR 에 없다(무인 권한에서 `node scripts/*.mjs` 실행이 거부된다). 사람이 만들어 넣을 때까지 `omikuji ink assets exist` 가 red 이고 결과 화면 그림이 깨진다. 글꼴은 빌드가 구글 글꼴을 내려받는다(오프라인이면 빌드 red 이고 `subsets` 를 뺀 탓에 한글 범위가 실리는지는 첫 빌드에서 확인한다). V4 캡처는 결과 라우트가 TASK-3 이라 이 task 에서 못 찍는다. V5(TC-017) 저장 이미지 한 장은 실제 브라우저가 있어야 나온다. 둘은 사람·TASK-3 몫이다(`device` 만 받음). `verify_gate_mapping.py` 결과는 4절 끝에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 수묵화 webp 일곱 장 | 사람(무인 권한 제약) | 저장소 루트에서 `node scripts/make-omikuji-ink.mjs` 를 돌려 `apps/web/public/omikuji/ink/<grade>.webp` 일곱 장을 만들어 커밋한다. 그 뒤 `corepack pnpm test apps/web/server/omikuji` 가 green 이다. PR 본문에 크기(1080×1080)와 만든 방법(SVG 직접 그림·sharp 변환·씨앗 고정)을 적는다. 그림에 무섭거나 어두운 덩어리가 없는지 눈으로 본다 |
| V5 저장 이미지 한 장과 V4 폭별 캡처 | 사람·TASK-3(결과 라우트) | 결과 라우트가 서면 375·1280 폭을 찍어 가로 넘침·콘솔 오류 0 을 PR 본문에 적는다. 브라우저에서 「이미지로 저장」 으로 나온 PNG 한 장도 붙인다 |
| 다시 뽑기 남은 횟수 3 일 때 문구 | 닫힘(메인 결정 2026-11-17) | 링크를 그리고 「다시 뽑기(오늘 3번 남음)」 을 낸다. 문구 함수의 타입(`1 \| 2`)만 좁고 문장은 n 을 그대로 쓴다. 타입을 넓히는 일은 TASK-0a 문구 담당이 필요할 때 한다 |

## 1. 가정·전제

- A1 컨테이너: 새 화면 라우트·모달·바텀시트를 만들지 않는다. 이 task 는 결과 라우트(TASK-3 이고 주소는 `/omikuji/result/<날짜>/<회차>`)가 그릴 화면 안 요소다. 라우트가 주소를 가져야 새로고침과 링크 열기가 되고 모달은 주소가 없어 배제한다(brief 4.3, ADR 2.7). 시안 헤더 모양은 근거로 쓰지 않았다.
- A2 `OmikujiResult` 는 서버 컴포넌트이고 클라이언트 경계는 세 곳이다: `OmikujiResultActions`(저장 버튼·링크 상자)·`OmikujiSajuCta`·`OmikujiDrawTracker`. 세 곳에 넘기는 props 는 문자열·숫자·`ShareImageSpec`(문자열 여섯 칸) 뿐이다. 문구는 클라이언트 쪽 모듈이 `copy.ts` 를 직접 import 한다(`OmikujiDrawPanelKo` 선례).
- A3 새 한글 글 리터럴을 컴포넌트에 쓰지 않는다. 화면 글은 모두 `OMIKUJI_RESULT_COPY_KO` 와 문구 풀에서 온다. 흉 결과 화면 글 전체에 금지 낱말(「병」·「죽」·「사고」 포함)이 0이어야 하므로(TC-008) `aria-label` 등으로 글을 더하지 않는다.
- A4 이미지 한 장은 `ShareImageSlot`(캐시된 `Promise<Blob>`)에 담겨 저장 버튼과 링크 상자가 나눠 쓴다. 저장 버튼이 화면에 가까워지면(IntersectionObserver 와 `rootMargin` 200px) 한 번 미리 그리고 누를 때 그 약속을 쓴다. 미리 그리기가 없거나 실패했으면 누를 때 새로 그린다. 실패한 약속은 캐시에서 지워 다음 누름이 다시 그린다.
- A5 이벤트 `omikuji_draw` 도 이 task 가 표에 더하지만 보내는 쪽(`OmikujiDrawTracker`)은 TASK-3 이다.
- A6 `TrackOnFirstView` 는 자식이 클라이언트 안에서 만든 DOM 요소여야 한다(파일 머리 주석). 그래서 저장 `button` 은 `OmikujiSaveButton` 안에서 본편 `a` 는 `OmikujiSajuCta` 안에서 감싼다.
- A7 `<img>` 로 그린다(`next/image` 는 Workers 에서 이미지 최적화 로더가 필요하다). `@next/next/no-img-element` 경고를 한 줄 주석으로 끈다(이유: 정적 webp 를 그대로 서빙).
- A8 서버와 브라우저가 같은 문자열을 내도록 렌더 중 난수·시각을 쓰지 않는다. 링크 상자 주소는 prop 이다.

## 2. 영향 파일

`apps/web` 아래 경로이고 `scripts/` 만 저장소 루트다. 기존 파일은 모두 Read 로 실재를 확인했다. 신규 파일은 같은 디렉터리의 형제 파일이 실재한다(`components/omikuji/__tests__/` 에 시험 셋). 출처는 `read` 이다. `TrackOnFirstView`·`TypeCtaLink`·`SendLinkBox` 는 qmd 가 0건이라 Grep 으로 찾아 Read 했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/analytics/events.ts` | 수정 | 다섯 이벤트: `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` | read |
| `lib/analytics/__tests__/events-epic-20261104.test.ts` | 수정 | 「이벤트별 허용 값 표」 `toEqual` 에 다섯 칸을 더한다(안 고치면 red) | read |
| `lib/analytics/__tests__/events-omikuji.test.ts` | 신규 | 허용 값 밖 거르기 경계 | read |
| `server/omikuji/result-view.ts` | 수정(스텁→구현) | `loadResultView` | read |
| `server/omikuji/__tests__/result-view.test.ts` | 신규 | 없음·찾음·키 여덟·새로고침 불변 | read |
| `components/omikuji/share-image.ts` | 수정(스텁→구현) | 명세·그리기·iOS 판정·저장·약속 칸 | read |
| `components/omikuji/__tests__/share-image.test.ts` | 신규 | 요약 경계·iOS 판정·저장 갈래·약속 칸 | read |
| `components/omikuji/brush-font.ts` | 신규 | `Nanum_Brush_Script` 호출 한 곳 | read |
| `components/omikuji/OmikujiResult.tsx` | 수정(null→화면) | Key 02 차례 전부. 반환 타입 `JSX.Element` | read |
| `components/omikuji/OmikujiSajuCta.tsx` | 수정(null→화면) | 본편 길과 두 이벤트 | read |
| `components/omikuji/OmikujiResultActions.tsx` | 신규 | 클라이언트 섬: 저장 버튼과 링크 상자가 이미지 약속 칸을 나눠 쓴다 | read |
| `components/omikuji/OmikujiSaveButton.tsx` | 수정(null→화면) | 저장 버튼·상태·실패 띠·이벤트 | read |
| `components/omikuji/OmikujiShareBox.tsx` | 수정(null→화면) | 링크 상자·복사·시스템 공유·이벤트 | read |
| `components/omikuji/__tests__/result-screen.test.tsx` | 신규 | 다시 뽑기 링크 조건부 렌더 | read |
| `components/omikuji/__tests__/result-client-props.test.ts` | 신규 | 서버에서 클라이언트로 가는 props 에 함수 없음 | read |
| `server/omikuji/__tests__/omikuji.test.ts` | 수정 | `omikuji ink assets exist` 하나 더함 | read |
| `../../scripts/make-omikuji-ink.mjs` | 신규(작업트리에 있고 추적 안 됨) | 수묵화 일곱 장 생성(`sharp` 는 루트 `package.json` 에 있음) | read |
| `public/omikuji/ink/{daeun,jungun,soun,botong,sohyung,junghyung,daehyung}.webp` | 신규(사람 몫이고 지금 0건) | 1080×1080 먹 한 색 | read |

**손대지 말 것**: 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`)와 `support/`. `components/omikuji/copy.ts`·`server/omikuji/{grades,paths,verses,token,draw-store,memory-draw-store}.ts`·`content/omikuji/verses.ko.ts`(0a 몫). `OmikujiDrawTracker.tsx`·`OmikujiDrawPanel.tsx`·`draw-client.ts`(TASK-1·3). `app/[locale]/omikuji/**` 라우트(TASK-1·3). `components/invite/SendLinkBox.tsx`·`tagShareUrl`·`TrackOnFirstView.tsx`·`TypeCtaLink.tsx`·`lib/analytics/client.ts`. 기존 이벤트의 매개변수와 값 표(TC-015). 전역 `ANALYTICS_PARAM_VALUES`(`method` 는 `kakao·copy·native` 그대로 두고 이 에픽 값은 이벤트별 표에 둔다). `ultra.config.json`·`.github/workflows/ci.yml`·다른 화면 글꼴.

## 3. Commit 로드맵

한 batch 는 1 책임 1 commit 이다. 단위 시험은 `corepack pnpm test <경로>` 로 돌린다. 인수와 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw [--only <시험 파일>]` 래퍼로만 돈다. 줄 수는 추정이고 200줄을 넘으면 batch 안에서 앞 commit 으로 가른다(batch 3 은 `saveShareImage`·`isIosLike`·약속 칸을 앞으로). 인수 시험은 진행 중 일부 red 가 정상이다(batch 4 까지 009·011 의 저장·공유 단언).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이벤트 다섯 | `lib/analytics/events.ts` `lib/analytics/__tests__/events-epic-20261104.test.ts` `lib/analytics/__tests__/events-omikuji.test.ts` | 단위(경계값): 「draw_index 4·input sensor·grade great·method download·visit 에 토큰 값은 null」/「맞는 값 하나는 통과」/「정해진 키 밖 키는 담기지 않는다」/「전역 `method` 표는 그대로 kakao·copy·native」. 기존 시험의 허용 값 표 단언이 다섯 칸을 포함해 green. 인수 `task2-events.test.tsx` 의 TC-014 와 `task2-prior-events.test.tsx` 의 TC-015 green |
| 2 | 결과 보기 값 | `server/omikuji/result-view.ts` `server/omikuji/__tests__/result-view.test.ts` | 단위(null 빈값·판정 순서): 「토큰 null 이면 null」/「기록이 없으면 null」/「글 번호가 풀에 없으면 null」/「retired 글도 찾는다(있으면)」/「두 번 읽어도 같은 값이고 남은 횟수가 줄지 않는다」/「오늘 기준 남은 횟수(어제 기록은 3)」/「키가 정확히 여덟이고 토큰·뽑기 ID 칸이 없다」 |
| 3 | 저장 이미지 그리기·저장 | `components/omikuji/share-image.ts` `components/omikuji/__tests__/share-image.test.ts` | 단위: 「`buildShareImageSpec` 키 여섯·요약은 첫 마침표·물음표·느낌표까지이고 구분자가 없으면 전체」(경계값)/「`isIosLike`: iPhone·iPad·iPod·MacIntel+터치>1 은 참이고 터치 0·Android 는 거짓」(판정 순서)/「`saveShareImage`: iOS+canShare 참은 share 한 번이고 canShare 거짓은 내려받기이며 AbortError 는 cancelled 이고 그 밖은 throw」/「약속 칸: 두 번 불러도 render 한 번이고 실패하면 비워 다시 그린다」/「`renderShareImage` 가 글꼴을 `fonts.load(font, 글)` 로 부르고 `toBlob` null 이면 throw」. 인수 009 (1) green |
| 4 | 결과 본문 화면과 본편 길 | `components/omikuji/brush-font.ts` `components/omikuji/OmikujiResult.tsx` `components/omikuji/OmikujiSajuCta.tsx` `components/omikuji/__tests__/result-screen.test.tsx` | 인수 `task2-result.test.tsx` 의 TC-008 여덟 `it`(일곱 단계 + 대운 누름 이동)과 `task2-events.test.tsx` 의 TC-012 두 `it` green. 단위(화면 동작 판정 조건부 렌더): 「남은 횟수 0 이면 `02.redraw` 가 없고 1 이상(3 포함)이면 `redraw(n)` 글에 `/omikuji` 링크」(판정 요약 4번 메인 결정). `corepack pnpm build` 가 글꼴을 받는지 한 번 본다(R1). 이 batch 끝에 저장·공유 자리는 비어 있다 |
| 5 | 이미지 저장 버튼 | `components/omikuji/OmikujiResultActions.tsx` `components/omikuji/OmikujiSaveButton.tsx` `components/omikuji/OmikujiResult.tsx` `components/omikuji/__tests__/result-client-props.test.ts` | 인수 TC-009 (1)(2)(3) 과 TC-011 (1)(2)(3) 및 (6) 의 저장 실패·iOS 저장 취소와 (7) 의 보임·저장 부분 green. 단위: 「`OmikujiResult` 가 클라이언트 컴포넌트에 넘기는 props 에 함수가 없다」·「섬 파일 첫 줄이 "use client"」(500 선례를 막는 경계 시험) |
| 6 | 링크 상자 | `components/omikuji/OmikujiShareBox.tsx` `components/omikuji/OmikujiResultActions.tsx` | 인수 TC-009 (4)(5) 와 TC-011 (4)(5) 및 (6) 의 클립보드 거부·공유 취소와 (7) 전부 green. `task2-result.test.tsx`·`task2-events.test.tsx`·`task2-prior-events.test.tsx` 세 파일 모두 건너뜀 0 |
| 7 | 수묵화 자산 시험과 생성 스크립트 | `server/omikuji/__tests__/omikuji.test.ts` `../../scripts/make-omikuji-ink.mjs` | 단위(경계값): 「일곱 파일이 있고 RIFF/WEBP 머리이며 가로세로 1080」. 파일이 없는 동안 이 시험 하나가 red 다(사람 몫이고 미결 표에 있다). 끝에 `gate_verify.sh --base origin/epic/omikuji-draw` 한 번과 `ui_lint.py apps/web --stack nextjs` |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `events-omikuji.test.ts`: 허용 밖 값 여섯과 키 밖 token 과 맞는 호출 | `corepack pnpm test test/acceptance/omikuji-draw/task2-result.test.tsx test/acceptance/omikuji-draw/task2-events.test.tsx test/acceptance/omikuji-draw/task2-prior-events.test.tsx` 에서 TC-omikuji-draw-008·009·011·012·014·015 가 통과하고 건너뜀이 0 이다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 1 | widget | `task2-events.test.tsx` TC-014(다섯 이벤트 허용 값 머리 단언·여섯 호출·`TOKEN_A` 0번)와 `task2-prior-events.test.tsx` TC-015(`checkout_view`·`purchase_button_click` 그대로) | 위와 같음 |
| V1 | 2·3 | unit | `result-view.test.ts`·`share-image.test.ts` 가 TC-008·009 가 쓰는 값(키 여덟·명세 여섯 칸)을 인수 앞에서 본다 | 위와 같음 |
| V1 | 4 | widget | `task2-result.test.tsx` TC-008 일곱 단계(h1·`result_art` 안 시조 셋 순서·`ink_art` alt·src·`reading`·`todo_line`·`saju_cta` href)와 흉 셋의 풀 전체 렌더(금지 낱말·가격·링크 둘뿐)와 대운 누름 뒤 `location.assign` 1번. `task2-events.test.tsx` TC-012(문턱 0.5 보임 1건·클릭 이벤트가 이동보다 앞·거부 문맥 0건) | 위와 같음 |
| V1 | 4 | widget | `result-screen.test.tsx`: 남은 횟수 0·1·2·3 의 `02.redraw`(조건부 렌더 게이트) | 위와 같음 |
| V1 | 5 | widget | TC-009 (1) 명세·캔버스 1080×1350·PNG·`fillText` 에 단계·시조·요약·오늘 해 볼 일·표기와 개인정보 0 / (2) Android 내려받기 1번 / (3) iOS 공유 1번(파일 1개) / TC-011 (1)(2)(3)과 (6) 저장 실패 띠·재누름과 (7) 저장 부분 | 위와 같음 |
| V1 | 6 | widget | TC-009 (4) 복사 주소·`share_url` 글·2100ms 뒤 복귀 / (5) 시스템 공유 1번 / TC-011 (4)(5)와 (6) 클립보드 거부·AbortError 와 (7) | 위와 같음 |
| V1 | 5 | unit | `result-client-props.test.ts` 서버에서 클라이언트로 가는 props 에 함수 없음 | 위와 같음 |
| V2 | 7 | unit | `omikuji.test.ts` 의 `omikuji ink assets exist`(일곱 파일·RIFF/WEBP·1080×1080). 사람이 파일을 넣기 전에는 red | `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji ink assets exist` 가 통과한다(일곱 파일). PR 본문에 일곱 파일의 크기(1080×1080)와 만든 방법을 적는다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 7 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` 가 install·test(인수 제외)·typecheck·lint·build 를 돈다. 글꼴 자체 호스팅은 batch 4 에서 `build` 로 먼저 본다 | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 다섯째 `corepack pnpm build` 가 붓글씨 글꼴을 내려받아 자체 호스팅한다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 4·5·6 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에서 `components/omikuji/` 줄 0(`raw_color` 는 `var(--color-*)` 를 쓰고 `vague_cta`·`arrow_suffix`·`ascii_ellipsis` 에 걸리는 글을 쓰지 않는다) | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 아래 줄이 0개다. `OmikujiResult` 를 담은 화면을 375·1280 폭으로 찍어(`python3 ~/.ai-config/scripts/ultra/web_shot.py`, 결과 라우트가 아직 스텁이면 TASK-3 이 다시 찍는다) 가로 넘침 0, 콘솔 오류 0 을 PR 본문에 적는다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 7 | device | 결과 라우트가 서면 `corepack pnpm dev` 뒤 `web_shot.py` 로 375·1280 캡처. 기록 `.planning/epics/omikuji-draw/measurements/2026-11-17-omikuji-result-shot.md`. 라우트가 스텁이면 TASK-3 이 찍고 이 task 는 PR 본문에 그 사실을 적는다 | 위 V4 와 같음 |
| V5 | 7 | device | PR 본문에 상수(캔버스 1080×1350 과 파일 이름 `crossfate-omikuji.png`)와 TC-017 확인 순서 (1)~(4) 원문을 적는다. 실제 브라우저에서 저장한 PNG 한 장도 붙인다. 기록 `.planning/epics/omikuji-draw/measurements/2026-11-17-omikuji-save-image.md` | TC-omikuji-draw-017(device_manual)은 S5 사람 서명 대상이다. 이 task 는 저장 이미지 한 장(캔버스 출력)을 PR 본문에 붙이고 TC 원문의 확인 순서를 적는 것까지 한다. <!-- style-exempt: task V 원문 인용 --> |

`python3 ~/.ai-config/scripts/verify_gate_mapping.py omikuji-draw TASK-2` 결과는 N절 끝에 적었다.

## 5. 리스크·트레이드오프

- R1 글꼴 빌드: `next/font/google` 은 빌드 때 글꼴을 내려받는다. 타입 선언이 `subsets` 를 `latin` 만 받고 `preload: false` 면 필수가 아니라서 `subsets` 를 뺀다. 그러면 글꼴 CSS 에 한글 범위가 실리는지 첫 빌드 산출물(`.next` 의 글꼴 CSS `unicode-range`)로 본다. 한글 범위가 없으면 시조가 대체 글꼴로 나오므로 batch 4 에서 막힌다. 네트워크가 없어 빌드가 red 면 `next/font/local` 로 OFL 글꼴 파일을 저장소에 넣는 길을 PR 본문에 적고 멈춘다(ADR 2.7 을 바꾸는 일이라 사람이 정한다).
- R2 서버에서 클라이언트로 가는 직렬화: 위 판정 1 로 막는다. `result-client-props.test.ts` 가 `OmikujiResult` 반환 트리에서 섬·본편 길·트래커 props 를 훑어 함수를 센다. TASK-1 의 `omikuji-page-client-props.test.ts` 와 같은 꼴이다.
- R3 iOS 공유 시트는 사용자 동작 안에서 불러야 한다. 미리 그리기(A4)로 누른 뒤 `await` 가 마이크로태스크 한두 번이다. 미리 그리기 전에 누르면 그 자리에서 그리므로 느린 기기에서는 시트가 막힐 수 있다. 실기기 확인은 TC-017 이다.
- R4 캔버스 글꼴: `document.fonts.load(font)` 는 글자를 안 주면 공백이 쓰는 라틴 조각만 받는다. 한글 조각을 받게 `fonts.load(font, 시조와 단계 이름)` 로 부른다(N절 C3). 안 지키면 개발 서버에서는 보여도 저장 이미지 시조가 대체 글꼴로 찍힌다.
- R5 클라이언트 번들: `share-image.ts` 가 `readingSummary` 를 위해 `server/omikuji/verses.ts` 를 import 한다(0a 6절과 `verses.ts` 머리 주석이 정한 꼴). 문구 풀 21편과 `copy.ts` 가 클라이언트 번들에 딸려 온다(수 KB). 번들을 줄이려고 요약 함수를 복제하지 않는다(두 곳이 어긋난다).
- R6 공용 심볼 fan-in: graphify 는 worktree 에서 MCP 가 막혀 Grep 으로 갈음했다. `events.ts` 를 쓰는 곳은 `client.ts`·`TrackOnMount.tsx`·`TrackOnFirstView.tsx`·시험 둘이고 모두 이름 집합이 넓어지는 변경이라 호환된다. 스텁 컴포넌트의 호출처는 인수 도우미 `support/render.ts` 와 `exports.test.ts` 이고 props 시그니처가 그대로다(`OmikujiResult` 반환 타입만 `JSX.Element | null` 에서 `JSX.Element` 로 좁힌다). 새로 export 하는 심볼(`createShareImageSlot`·`ShareImageSlot`·`OMIKUJI_BRUSH_FONT`)은 이 task 안에서만 쓴다. caller 0 은 대조군이 없어 근거로 쓰지 않았다.
- R7 흉 화면 금지 낱말: A3 으로 막는다. 새 글을 더하지 않으므로 `omikuji.test.ts` 의 고정 문구 검사가 그대로 받는다.
- R8 수묵화 파일이 없는 동안 결과 화면 그림이 깨진다. 에픽 가지를 main 에 합치기 전에 파일이 들어와야 한다(미결 표 1행).
- R9 `.open-next` 사본: `cf:preview` 를 돌린 worktree 는 사본 시험 때문에 게이트가 거짓 red 가 된다. 정적 자산이 늘어 프로젝트 규칙상 workerd 프리뷰 연기 테스트가 권장되나 webp 가 들어온 뒤의 일이다. 돌렸다면 `apps/web/.open-next` 를 지우고 게이트를 돈다.
- 대응: 점검은 batch 검증 칸과 N절 계약에 걸었다. 되돌리기는 batch 단위 revert 다. 이벤트 표는 이름 추가뿐이라 되돌려도 기존 이벤트가 그대로다.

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
| 1 | V1 충족(batch 1 몫) · unit `apps/web/lib/analytics/__tests__/events-omikuji.test.ts` + `events-epic-20261104.test.ts` green, 인수 `task2-prior-events.test.tsx` TC-015 green, `task2-events.test.tsx` TC-014 green(나머지 여덟 `it` 은 `loadResultView` 스텁 때문에 batch 2 앞에서 red 가 정상). 게이트 래퍼 전체(install·test·typecheck·lint·build) green | skip: worktree 에서 graphify MCP 가 막혀 호출하지 못했다. `events.ts` 변경은 이벤트 이름 집합을 넓히는 추가뿐이고 기존 시그니처·값은 그대로다 | 판별자: `omikuji_draw.draw_index` 허용 값에 "4" 를 임시로 더하면 「draw_index 가 4 이면 null」이 red 로 바뀌었다가 되돌린 뒤 green | 테스트: apps/web/lib/analytics/__tests__/events-omikuji.test.ts ← V1 — 케이스 9개 / 경계값 7·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (나머지 둘은 정해진 키 밖 키를 거르는 것과 전역 `method` 표가 그대로인 것으로, 계획의 batch 1 검증 칸이 지목해 둔 회귀 방어라 결함 종류 다섯에는 들지 않는다)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V1·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · unit `apps/web/server/omikuji/__tests__/result-view.test.ts` green. 인수 `task2-events.test.tsx` 는 `loadResultView` 가 null 을 내던 실패가 사라지고 이제 batch 4 이후 컴포넌트 스텁(`02.saju_cta`·`02.save_image` 없음)에서 red 이며 이는 이 batch 범위 밖이다. `exports.test.ts` green | skip: worktree 에서 graphify MCP 가 막혀 호출하지 못했다. `loadResultView`·`OmikujiResultView`·`inkArtSrc` 의 시그니처는 스텁 그대로이고 본문만 채웠다 | 판별자: 남은 횟수를 `clock.now()` 대신 인자 `kstDay` 로 계산하게 임시로 바꾸면 「어제 뽑은 결과를 오늘 열면 3」이 red(받은 값 2)였고 되돌린 뒤 green | 테스트: apps/web/server/omikuji/__tests__/result-view.test.ts ← V1 — 케이스 6개 / 경계값 1(오늘 기준 남은 횟수)·단위 변환 0·판정 순서 0·null 빈값 3(토큰 null·기록 없음·글 번호 풀에 없음)·화면 동작 0 (나머지 둘은 키 여덟·토큰 미포함과 두 번 읽어도 같고 횟수가 줄지 않는 것으로, 계획의 batch 2 검증 칸이 지목한 개인정보·읽기 전용 방어다). 모킹 0(메모리 저장소 실물, 토큰 null 시험의 `findDraw` 감시 한 곳만 spy)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 단계 이름·수묵화 주소를 옮겨 담는 매핑 확인은 「쓰지 않는 것」 항목이라 쓰지 않았다. 계획의 「retired 글도 찾는다」는 현 문구 풀에 `retired` 글이 없어 쓰지 못했다(`verseFor` 의 retired 탐색은 문구 풀 시험 소관)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(batch 3 몫) · unit `apps/web/components/omikuji/__tests__/share-image.test.ts` green. 인수 `task2-result.test.tsx` TC-009 (1) green(13개 중 1개 통과, 나머지 열두 개는 batch 4~6 컴포넌트 스텁 때문에 red 가 정상). 게이트 래퍼 전체(install·test·typecheck·lint·build) green(batch 2·3 코드 포함) | skip: worktree 에서 graphify MCP 가 막혀 호출하지 못했다. `share-image.ts` 의 export 이름·시그니처는 스텁 그대로이고 `renderShareImage` 에 선택 인자 `fontFamily` 와 `createShareImageSlot`·`ShareImageSlot` 을 새로 더했다(기존 호출은 인수 시험 둘뿐이고 인자 추가는 호환) | 판별자: `isIosLike` 의 `maxTouchPoints > 1` 을 `> 0` 으로 임시로 바꾸면 「MacIntel 이어도 터치 지점이 1개 이하면 거짓」이 red 였고 되돌린 뒤 green | 테스트: apps/web/components/omikuji/__tests__/share-image.test.ts ← V1 — 케이스 16개 / 경계값 4(요약 물음표·구분자 없음, 터치 2개와 1개)·단위 변환 0·판정 순서 7(iPhone·안드로이드 판정 2, 저장 갈래 5)·null 빈값 0·화면 동작 0 (나머지 다섯은 명세 키 여섯, 약속 칸 둘, 글꼴 받기 인자·toBlob null 던짐 둘로 계획 batch 3 검증 칸이 지목한 방어다)<br>모킹: navigator·document 대체 객체와 `share` 함수(저장 갈래 시험에서 협력자 3 이내, 각각 갈래 판정의 유일한 관측점)<br>테스트 이름: 제목 16개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V1·결함 종류 또는 계획 지정 방어에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족(batch 4 몫) · widget `test/acceptance/omikuji-draw/task2-result.test.tsx` TC-008 여덟 `it` green, `task2-events.test.tsx` TC-012 두 `it`·TC-014 green(TC-009 (2)~(5) 넷과 TC-011 여섯은 batch 5·6 저장·공유 몫이라 red 가 정상), widget `apps/web/components/omikuji/__tests__/result-screen.test.tsx` green. V4 ui_lint `components/omikuji/` 줄 0. 게이트 래퍼 전체(install·test·typecheck·lint·build) green. 다만 결과 화면을 부르는 라우트가 아직 없어(TASK-3) 빌드 산출물에 붓글씨 글꼴 CSS·파일이 없다. 글꼴 내려받기와 한글 범위(R1)는 이 batch 에서 확인하지 못했다. 다시 뽑기 링크는 계획의 `Link` 대신 `a` 로 그렸다(뽑기 화면을 서버에서 다시 그려 남은 횟수를 새로 읽고 `OmikujiDrawPanel` 의 `last_result_link` 와 같은 꼴) | skip: worktree 에서 graphify MCP 가 연결 오류로 막혔다. `OmikujiResult`·`OmikujiSajuCta` 는 props 그대로이고 반환 타입만 `JSX.Element \| null` 에서 `JSX.Element` 로 좁혔다(호출처는 인수 도우미 `support/render.ts` 와 `exports.test.ts`, 계획 R6). 새 export `OMIKUJI_BRUSH_FONT` 는 이 task 안에서만 쓴다 | 판별자: 링크 조건을 계획 옛 판(`1·2` 만)으로 임시로 바꾸면 「남은 뽑기가 3번이면 3번 남았다는 글의 링크가 보인다」 가 red 였고 되돌린 뒤 green | 테스트: apps/web/components/omikuji/__tests__/result-screen.test.tsx ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3(조건부 렌더 게이트. 0 과 1 은 경계 양옆이고 3 은 메인 결정이 연 값). 대체한 협력자는 `next/font/google` 모듈 하나<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V1·화면 동작 판정 대응. 2 는 1 과 같은 쪽이라 쓰지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족(batch 5 몫) · widget `test/acceptance/omikuji-draw/task2-result.test.tsx` TC-009 (1)(2)(3) green, `task2-events.test.tsx` TC-011 (1)(2)·(3) green이고 (6)·(7) 은 저장 실패·iOS 저장 취소·보임·저장 단언을 지나 `02.copy_link` 를 찾는 줄(batch 6 몫)에서 멈춘다. 남은 red 여섯(TC-009 (4)(5), TC-011 (4)(5)(6)(7))은 링크 상자 몫이다. unit `apps/web/components/omikuji/__tests__/result-client-props.test.ts` green, `result-screen.test.tsx` green. V4 ui_lint `components/omikuji/` 줄 0. 게이트 래퍼 전체 green. 계획 C7 의 「언마운트 뒤 상태 갱신은 무시한다」 는 따로 막지 않았다(React 19 는 언마운트된 컴포넌트의 상태 갱신을 경고 없이 버린다) | skip: worktree 에서 graphify MCP 가 연결 오류로 막혔다. `OmikujiSaveButton` 에 선택 props `slot` 을 더했고 기존 props 는 그대로다. 호출처는 새 섬 `OmikujiResultActions` 하나이고 `exports.test.ts` 는 이름만 본다. 새 export `OmikujiResultActions` 는 이 task 안에서만 쓴다 | 판별자: `OmikujiResult` 가 섬에 문구 객체를 함께 넘기게 임시로 바꾸면 「props 에 함수가 하나도 없다」 가 `props.copy.ordinal`·`props.copy.redraw` 로 red, 섬 파일 첫 줄 "use client" 를 지우면 「클라이언트 컴포넌트로 시작한다」 가 red 였고 되돌린 뒤 둘 다 green | 테스트: apps/web/components/omikuji/__tests__/result-client-props.test.ts ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (둘 다 계획 batch 5 검증 칸과 R2 가 지목한 서버·클라이언트 경계 방어로, TASK-1 의 500 선례를 막는다). 대체한 협력자는 `next/font/google` 모듈 하나<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 저장 버튼 동작(바쁨·실패 띠·이벤트)은 인수 TC-009·011 이 이미 보고 있어 단위 시험을 더 쓰지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족(batch 6 몫) · widget `test/acceptance/omikuji-draw/task2-result.test.tsx` 13개(TC-008 여덟·TC-009 다섯), `task2-events.test.tsx` 9개(TC-011 여섯·TC-012 둘·TC-014 하나), `task2-prior-events.test.tsx` 1개(TC-015) 모두 green이고 세 파일에 `skip`·`todo`·`only` 표지가 없어 건너뜀 0. V4 ui_lint `components/omikuji/` 줄 0(남은 아홉 줄은 이 task 밖 기존 파일). 게이트 래퍼 전체 green. V4 의 375·1280 캡처는 결과 라우트가 TASK-3 이라 찍지 않았다. 링크 상자의 공유 파일 이름 `crossfate-omikuji.png` 는 `share-image.ts`(batch 3 파일)의 비공개 상수와 같은 글을 따로 적었다 | skip: worktree 에서 graphify MCP 가 연결 오류로 막혔다. `OmikujiShareBox` 의 props 는 0a 시그니처 그대로이고 호출처는 섬 `OmikujiResultActions` 하나다(`exports.test.ts` 는 이름만 본다) | 판별자: 복사 글 복귀 시간을 2000ms 에서 2200ms 로 임시로 바꾸면 TC-009 (4) 「2.1초 뒤 버튼 글이 돌아온다」 가 red 였고 되돌린 뒤 green | 테스트: 미작성 — 이 batch 의 판정(복사 성공·실패 갈래, 공유 파일 싣기, 이벤트 보내기)은 인수 TC-009 (4)(5)·TC-011 (4)(5)(6)(7) 이 같은 조작으로 이미 보고 있어 단위 시험을 더하면 중복이다. 이벤트 보내기 판정은 「쓰지 않는 것」 항목이다<br>테스트 이름: 새로 쓴 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 미충족 · unit `apps/web/server/omikuji/__tests__/omikuji.test.ts` 의 `omikuji ink assets exist` 가 red(`/omikuji/ink/daeun.webp 이 없다`). 생성 스크립트 `scripts/make-omikuji-ink.mjs`(SVG 를 sharp 로 webp 로 옮김, 1080×1080, 씨앗 고정)를 커밋했지만 무인 권한에서 `node scripts/make-omikuji-ink.mjs` 가 거부돼 webp 일곱 장을 만들지 못했다. 사람이 저장소 루트에서 그 명령을 돌리고 일곱 파일을 커밋하면 green 이 된다(미결 사안). 같은 파일의 나머지 59개는 green | skip: worktree 에서 graphify MCP 가 막혔다. 시험 파일에 `it` 하나와 webp 머리 읽기 도우미만 더했고 export 변화는 없다 | 판별자: 파일이 아직 없어 지금 상태 자체가 red 다. 파일이 생긴 뒤의 크기 판정(머리의 가로·세로)은 사람이 파일을 넣은 뒤 확인한다 | 테스트: apps/web/server/omikuji/__tests__/omikuji.test.ts ← V2 — 케이스 1개 / 경계값 0·단위 변환 1(webp 세 꼴의 머리에서 가로·세로 읽기)·판정 순서 0·null 빈값 1(파일 없음)·화면 동작 0<br>테스트 이름: task V2 가 정한 이름 `omikuji ink assets exist` 그대로<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

각 계약은 인수 시험이 정한 정확한 값이다. 시험 파일은 QA 소유라 고치지 않는다.

**C1 이벤트 표(`events.ts`)**
- `AnalyticsEventParamMap` 추가: `omikuji_draw: { grade: OmikujiGrade; draw_index: "1" | "2" | "3"; input: OmikujiInput; visit: OmikujiVisit }` 와 `omikuji_share_view: { grade }` 와 `omikuji_share: { grade; method: "image" | "link" | "native" }` 와 `omikuji_saju_cta_view: { grade }` 와 `omikuji_saju_cta_click: { grade }`. 타입은 `@/server/omikuji/grades` 에서 `import type` 으로 가져온다. 값 `OMIKUJI_GRADES`·`OMIKUJI_VISITS` 는 일반 import 다(이 모듈은 순수하고 `events.ts` 는 이미 `result-view/timing-item` 값을 가져온다).
- `ANALYTICS_EVENT_PARAMS`: 순서가 시험과 같아야 한다. `omikuji_draw` 는 `["grade","draw_index","input","visit"]` 이고 `omikuji_share_view` 는 `["grade"]` 이고 `omikuji_share` 는 `["grade","method"]` 이고 본편 둘은 `["grade"]` 다.
- `ANALYTICS_EVENT_PARAM_VALUES`: 다섯 이벤트 모두 `grade: OMIKUJI_GRADES`. `omikuji_draw` 에 `draw_index ["1","2","3"]`·`input ["shake","alt"]`·`visit OMIKUJI_VISITS`. `omikuji_share` 에 `method ["image","link","native"]`(이벤트별 표가 전역 표보다 먼저라 `ANALYTICS_PARAM_VALUES.method` 는 그대로다). 기존 `events-epic-20261104.test.ts` 의 `toEqual` 은 다섯 칸을 더한 값으로 고친다.

**C2 `loadResultView`**: `token === null` 이면 null. `store ?? getDrawStore()` 와 `clock ?? systemClock`(기본값은 부를 때만 만든다). `findDraw(token, kstDay, drawIndex)` 가 null 이면 null. `verseFor(grade, verseNo)`(retired 포함)가 null 이면 null. `remainingToday = remainingFor(store, token, kstDateKey(clock.now()))`(오늘 기준). 반환 키는 정확히 `kstDay·drawIndex·grade·gradeName·verse·inkSrc·inkAlt·remainingToday` 이다. `gradeName = OMIKUJI_GRADE_NAMES_KO[grade]` 이고 `inkSrc = inkArtSrc(grade)` 이고 `inkAlt = OMIKUJI_RESULT_COPY_KO.inkAlt[grade]` 다. 토큰·뽑기 ID 는 담지 않는다.

**C3 `share-image.ts`**(`next/font` import 금지)
- `buildShareImageSpec(view, copy = OMIKUJI_RESULT_COPY_KO)` 는 키 여섯뿐이다: `gradeName` 과 `sijo [chojang, jungjang, jongjang]` 과 `readingSummary(verse.reading)` 와 `todoLine = copy.todoPrefix + verse.todo` 와 `artSrc = view.inkSrc` 와 `footer = copy.imageFooter`.
- `renderShareImage(spec, doc = document, fontFamily = OMIKUJI_BRUSH_FONT_FAMILY)`: 캔버스 `SHARE_IMAGE_SIZE`(1080×1350)를 `doc.createElement("canvas")` 로 만든다. 순서는 `doc.fonts.load("64px " + fontFamily, 시조 세 줄 + 단계 이름)` 다음 `new Image()` 에 `src = artSrc` 다음 `decode()` 다음 그리기 다음 `toBlob(cb, "image/png")` 이고 null 이면 throw 한다. 배치(시험 대역은 `fillText(text)`·`drawImage(img)` 만 모으고 `measureText` 폭은 글자 수×10 이다): 흰 바탕에 수묵화를 (0,0) 1080×1080 으로 깐다. 시조 세 줄을 위쪽 여백(y 약 120~420)에 붓글씨 글꼴로 얹고 낙관(단계 이름)을 오른쪽에 gold-soft 색 사각 안에 찍는다. 아래 270px 에 단계 이름·풀이 요약(최대 2줄)·오늘 해 볼 일·표기를 둔다. 줄바꿈은 글자 단위로 `measureText` 폭을 보고 정한다. 글자를 자르거나 말줄임표를 쓰지 않는다(시험이 공백을 지운 글에 원문이 통째로 든다고 본다). 글이 넘치면 글꼴 크기를 낮춘다. 명세에 없는 글(토큰·날짜·회차)을 그리지 않는다.
- `OMIKUJI_BRUSH_FONT_FAMILY`: `'"Nanum Brush Script", cursive'` 같은 대체 이름 문자열이다(import 없이).
- `isIosLike(nav)`: `/iPad|iPhone|iPod/.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1)`.
- `saveShareImage(blob, env = { nav: navigator, doc: document })`: 파일은 `File([blob], "crossfate-omikuji.png", { type: "image/png" })`. iOS 이고 `nav.canShare?.({ files: [file] })` 가 참이면 `await nav.share({ files: [file] })` 로 `"saved"` 를 낸다. `AbortError` 면 `"cancelled"` 이고 그 밖은 throw 한다. 아니면 `URL.createObjectURL(blob)` 주소를 단 `a`(`download="crossfate-omikuji.png"`)를 `doc.body` 에 붙여 `click()` 하고 떼고 `"saved"` 를 낸다. 주소 해제는 `setTimeout` 으로 미룬다. 안드로이드·데스크톱에서는 `navigator.share` 가 있어도 쓰지 않는다.
- `createShareImageSlot(render: () => Promise<Blob>): ShareImageSlot` 와 `interface ShareImageSlot { ensure(): Promise<Blob>; peek(): Promise<Blob> | null }`: `ensure` 는 진행 중이거나 끝난 약속을 돌려주고 없으면 `render()` 를 한 번 부른다. 약속이 reject 하면 칸을 비운다(다음 `ensure` 가 다시 그린다). 비운 약속에 붙인 `catch` 가 미처리 거부를 막고 `ensure` 가 돌려주는 약속의 거부는 호출자가 받는다.

**C4 `brush-font.ts`**: `export const OMIKUJI_BRUSH_FONT = Nanum_Brush_Script({ weight: "400", display: "swap", preload: false });` 한 줄이다(옵션은 리터럴이어야 SWC 가 푼다). 시험은 `@/node_modules/next/font/google/index.js` 대체로 `{ className: "brush", style: { fontFamily: "Brush" } }` 를 받는다. `OmikujiResult` 는 `.className` 을 쓰고 섬은 `.style.fontFamily` 를 쓴다. 이 모듈은 결과 화면 쪽에서만 import 한다.

**C5 `OmikujiResult`**(서버이고 `"use client"` 없음): 최상위 `section`. 차례와 Key(`ux.omikuji_draw.02.`): 회차 줄 `p`(`copy.ordinal(drawIndex)`) → `h1`(`grade_name` 과 `gradeName` 과 제목 서체 36px) → `figure`(`result_art` 와 `card` 바탕과 격자로 겹침) 안에 시조 `p` 셋(`sijo_chojang`·`sijo_jungjang`·`sijo_jongjang` 과 붓글씨 `className` 과 `break-keep`)·낙관 `span`(`aria-hidden` 과 단계 이름과 gold-soft)·`img`(`ink_art` 와 `src=view.inkSrc` 와 `alt=view.inkAlt` 와 `width`·`height` 1080 과 `h-auto w-full`) → 풀이 `p`(`reading`) → `p`(`todo_line` 과 `copy.todoPrefix + verse.todo`) → `<OmikujiResultActions spec shareUrl grade />` → 다시 뽑기 `a`(`redraw` 와 `omikujiPath()` 와 테두리 버튼이고 `remainingToday` 가 1 이상일 때만. 판정 요약 4번) → 구분선 → 본편 안내 `p`(`copy.sajuLead`) → `<OmikujiSajuCta grade href=sajuHref label=copy.sajuCta />`. `<OmikujiDrawTracker kstDay drawIndex grade />` 를 함께 둔다(본문은 TASK-3). 저장·링크 자리는 batch 5·6 전에는 비워 둔다. 시조 세 줄은 칸마다 한 요소이고 글에 줄바꿈이 없다. 일곱 단계가 같은 꼴이다.

**C6 `OmikujiResultActions`**(`"use client"` 이고 props 는 `{ spec: ShareImageSpec; grade: OmikujiGrade; shareUrl: string }`): `useState(() => createShareImageSlot(() => renderShareImage(spec, undefined, OMIKUJI_BRUSH_FONT.style.fontFamily)))` 로 약속 칸 하나를 만든다. 그 칸을 `<OmikujiSaveButton spec grade copy slot />` 과 `<OmikujiShareBox url grade copy imageReady={() => slot.peek()} />` 가 나눠 쓴다. `copy` 는 이 파일이 `OMIKUJI_RESULT_COPY_KO` 로 직접 읽는다. `OmikujiSaveButton` 에 선택 props `slot?: ShareImageSlot` 를 더한다(없으면 자기 칸을 만든다).

**C7 `OmikujiSaveButton`**: `TrackOnFirstView event="omikuji_share_view" params={{ grade }}` 가 `button`(`save_image` 와 `buttonPrimary`)을 직접 감싼다. 같은 `button` 에 자기 `ref` 를 달아 IntersectionObserver(없으면 마운트 때)로 `slot.ensure()` 를 한 번 부른다(결과는 버린다). 누르면 이 순서다: 바쁨이면 무시한다. 글자를 `saveBusy` 로 바꾸고 `disabled` 로 둔다. `ensure()` 를 기다린다. `saveShareImage(blob)` 를 부른다. `"saved"` 면 상태 `done`(`save_status` 글 `saveDone`)과 `trackEvent("omikuji_share", { grade, method: "image" })` 이다. `"cancelled"` 면 조용히 처음 상태로 돌아간다. throw 면 `failed` 다. `save_status` 요소는 `aria-live="polite"` 이고 `failed` 일 때만 그것을 감싼 띠에 `role="alert"`(느낌표 아이콘은 장식 svg 이고 글은 `saveFailed`)가 붙는다. 실패 뒤 버튼은 `disabled` 가 아니다. 저장 안내 `p` 는 `saveNote` 다. 언마운트 뒤 상태 갱신은 무시한다.

**C8 `OmikujiShareBox`**: `div`(`share_box` 와 `LINK_BOX_CLASS`) 안에 이름 `p`(`shareBoxLabel`)와 `p`(`share_url` 과 `LINK_LINE_CLASS` 와 글 `displayShareUrl(url)`)와 같은 너비 버튼 둘이 든다. 「공유」(`native_share` 와 글자 gold-soft)는 `navigator.share` 가 있으면 이렇게 부른다. `imageReady?.()` 가 약속이면 `Promise.race([약속, Promise.resolve(null)])` 로 이미 끝난 것만 받는다(기다리지 않는다). 파일이 있고 `navigator.canShare?.({ files })` 가 참이면 `{ files, url }` 로 아니면 `{ url }` 로 한 번 부른다. 끝나면 `omikuji_share` 의 `native` 를 보낸다. `AbortError` 와 그 밖 실패는 이벤트가 없다. `navigator.share` 가 없으면 복사와 같은 처리다(`link`). 「링크 복사」(`copy_link` 와 테두리와 `aria-live="polite"`)는 `navigator.clipboard.writeText(url)` 이 성공하면 글자가 2000ms 동안 `copyDone` 이고 `omikuji_share` 의 `link` 를 보낸다. 실패면 이벤트도 글자 변화도 없다. 누름이 겹치면 이전 타이머를 지운다. 언마운트 때 타이머를 지운다.

**C9 `OmikujiSajuCta`**: `TrackOnFirstView event="omikuji_saju_cta_view" params={{ grade }}` 가 `a`(`saju_cta` 와 `href`)를 직접 감싼다. 클릭·가운데 단추 처리는 `TypeCtaLink` 와 같다. 보조 키 없는 왼쪽 클릭은 `preventDefault` 뒤 `trackEventThen("omikuji_saju_cta_click", { grade }, () => window.location.assign(href))` 를 부른다. 보조 키는 `trackEvent` 만 부르고 `onAuxClick` 의 가운데 단추도 `trackEvent` 만 부른다. 글은 `label` 이고 모양은 보조 진입 링크(밑줄 gold)다.

**C10 `omikuji ink assets exist`**: `omikuji.test.ts` 의 상수 describe 근처에 `it` 하나를 더한다. `OMIKUJI_GRADES` 마다 `new URL("../../../public/omikuji/ink/<grade>.webp", import.meta.url)` 를 읽어 `existsSync` 를 보고 앞 30바이트에서 `RIFF` 와 `WEBP` 를 확인한다. 청크 이름으로 크기를 읽는다(`VP8 ` 는 26~29바이트의 14비트 둘이고 `VP8L` 은 21바이트부터 14비트 둘에 1 을 더하며 `VP8X` 는 24~29바이트의 24비트 둘에 1 을 더한다). 가로세로 모두 1080 이다. 이름은 이 글자 그대로 둔다(필수 게이트가 이름으로 찾는다).

**C12 게이트 매핑 검사**: `verify_gate_mapping.py omikuji-draw TASK-2` 는 `GATE_MAPPING=red` 다(`task 에 없는 V 번호가 있다: V1, V2, V5 (task: V3, V4)`). task 의 V 줄이 `V1 [widget]:` 꼴이라 스크립트 정규식(`V3:`·`V4:` 꼴만)이 두 줄만 읽고 나머지를 「task 에 없는 V」 로 센다(TASK-1 문서와 같은 원인). 4절은 V1~V5 를 모두 배정했고 게이트 칸 값은 `unit`·`widget`·`static`·`device` 뿐이다. task 파일은 시점 박제라 고치지 않았다.

**C11 PR 본문에 적을 것**: 일곱 파일 크기와 만든 방법. 글꼴 자체 호스팅 확인(`build` 결과). 인수 시험 세 파일 결과. `ui_lint` 출력. TC-017 확인 순서 원문. V4·V5 가 사람·TASK-3 몫이라는 사실.
