<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-26
last-reviewed: 2026-11-26
status: draft
epic-key: epic-20261122
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261122/brief.md
  - .planning/epics/epic-20261122/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 세 화면의 유형 그림·라일락 띠·새 Key

## 판정 요약

- 만드는 것: 결과 화면·유형 해설 페이지·궁합 화면의 유형 그림이 예전 일러스트 webp(판 값 `?v=` 포함)로 뜬다. 그림 둘레에 lilac 띠 4px 와 lilac 자리 바탕이 선다. 유형 해설 그림과 궁합 카드의 그림·유형 이름에 새 Key 셋이 붙는다. 옛 SVG 경로 함수(`emblem-path.ts`)는 사라진다. 로컬 실측 스크립트와 배포 체크리스트가 더해진다.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정이 하나 있다. 유형 해설 페이지 그림 지름을 brief 4.2(UX-epic-20261122-02 default)의 132px 대신 코드 값 180px 로 둔다. task 2절 「명시적 제외」와 context/TASK-2.md 7절(S4a 결정)이 이미 180 을 정했다. 새로 갈라서는 결정은 아니다. 승인자가 brief 원문과 맞대어 보도록 올린다. 132 로 바꾸라는 답이 오면 batch 3 의 `size` 한 줄이다.
- 남은 위험: (1) 남색 그림이 파스텔 지면에서 어떻게 보이는지와 띠의 인상은 자동 시험이 보지 않는다(S5 화면 검토 몫). (2) Tailwind 가 `ring-[var(--color-lilac)]` 를 색으로 풀지 폭으로 풀지는 실제 브라우저의 계산 스타일로만 확인된다. 워커 세션에서 브라우저를 못 띄우면 batch 5 의 실측이 비고 V5 는 「실측 못 함」 으로 남는다. (3) 앞 에픽 골든 HTML 은 이 task 뒤에 red 다. TASK-3(QA)이 다시 뽑는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 화면이 쓰는 그림 주소는 `typeArtSrcForArt(art)`(`apps/web/lib/design/type-art-path.ts`, TASK-1 산출)가 낸 값 하나다. 값은 `/types/<이름>.webp?v=<ART_VERSION>` 이다. 화면 파일은 `?v=` 를 손으로 붙이지 않는다. 읽어 확인했다.
- A2: 결과 화면과 궁합 카드는 `TypeArt` 를 거치지 않고 `img` 를 직접 그린다(`ResultBody.tsx` 128~133행, `LockedMatchBody.tsx` 56행). 둘을 `TypeArt` 로 바꾸지 않는다. 틀 클래스를 한 곳의 상수(`TYPE_ART_FRAME_CLASS`)로 두고 세 자리(`TypeArt`·`ResultBody`·`LockedMatchTypeCards`)가 함께 쓴다(context 7절).
- A3: `imageSrc` 칸 타입은 글 그대로다. 만드는 쪽(`result-reading.ts`, 궁합 `page.tsx`)이 `typeArtSrcForArt(profile.typeArt)` 로 판 값 붙은 주소를 넣는다. 받는 쪽(`ResultBody`·`LockedMatchTypeCards`)은 그 값을 그대로 `src` 로 쓴다. 이 방식이면 화면 파일에 `ART_VERSION` import 가 남지 않는다(V3). `ResultBody.test.tsx`·`assemble.test.ts` 의 픽스처 `imageSrc: "/types/a.jpg"` 는 값만 통과시키는 용도다. 두 시험 모두 `src` 에 `?v=` 가 붙는다고 단언하지 않음을 읽어 확인했다(`.src`·`getAttribute("src")` 일치 0건). 영향 없다.
- A4: 새 Key 상수는 TASK-0a 가 만든 `apps/web/components/type-art-ux-key.ts` 의 `TYPE_ART_UX_KEYS`(`typePageArt`·`matchArt`·`matchName`)를 쓴다. 파일은 이미 있고 이 task 가 고치지 않는다.
- A5: 유형 해설 페이지 그림 Key 는 `h1` 과 같은 조건(`isKo`)으로 단다. 궁합 카드의 그림·유형 이름 Key 는 언어와 상관없이 단다(앞 에픽 `type_cards` 가 그렇게 단다, context 7절).
- A6: `TypeArt` 는 `img` 하나만 그린다. 감싼 `div`·`LoadingOrbit`·`loaded` 상태·인라인 `borderRadius: 24` 를 걷는다. `failed` 상태와 `Emblem` 물러서기는 남긴다(context 7절 「남겨도 된다」). 사유는 이렇다. 서버가 그린 `img` 가 하이드레이션 전에 실패하면 `onError` 를 놓친다. 그래서 `useEffect` 의 `complete` 검사가 필요하다. `loaded` 만 지운다. `Emblem` 에는 `uxKey` 를 넘기지 않는다(문양은 Key 대상이 아니다).
- A7: 자리 크기는 코드 값 그대로다. 결과 88, 궁합 56, 유형 해설 180, `ProfileHero` 170. 결과·궁합 `img` 에 `width`·`height` 속성만 더한다(88·56). 기존 크기 클래스(`h-22 w-22`·`h-14 w-14`)는 둔다. 인라인 `style` 에 너비·높이를 두지 않는다(TC-005 (2)).
- A8: Tailwind preflight 가 `img { height: auto }` 를 준다. `width`·`height` 속성이 만드는 종횡비 힌트가 있어 정사각 `img` 는 그림이 오기 전에도 속성 크기로 선다. `TypeArt` 는 이 힌트에 기댄다(크기 클래스를 동적으로 만들 수 없고 인라인 style 은 금지다). 틀리면 유형 이름 상자가 움직인다. 그래서 batch 5 의 실측이 그림 상자 크기를 속성 값과 견준다.
- A9: 고리 잘림이 없다. 재확인 결과다.
  - `card`(`components/ui.ts` 12행)는 `rounded-2xl border bg-card` 뿐이고 `overflow-hidden` 이 없다. 궁합 카드 `li` 는 `p-4`(16px)라 고리 4px 가 패딩 안에 든다.
  - 결과 `type_block` 의 `div`(`flex items-center gap-4`)와 유형 해설 머리 감싼 `div`(`mt-5 flex justify-center`)에도 `overflow-hidden` 이 없다. 두 화면 라우트·`result-layout`·`match`·`type-pages`·`TypeArt` 파일에서 `overflow-hidden`·`overflow-x-hidden` 검색 결과는 `FortunePanels.tsx` 둘뿐이다.
  - `ProfileHero`(`FortunePanels.tsx` 30행)의 `section` 에는 `overflow-hidden` 이 있다. 그림 `div` 는 `p-7`(28px) 안쪽에 가운데 정렬로 앉아 고리가 닿지 않는다. `ProfileHero` 를 부르는 곳은 코드에 없다(검색 0건, 죽은 코드). 호출이 그대로 서므로 고치지 않는다.
- A10: 연 궁합(match-deep 을 연 뒤)에 유형 그림이 보이는 별도 자리는 코드에 없다. `apps/web` 의 `<img`·`<TypeArt` 검색 결과가 `ResultBody`·`LockedMatchBody`·`TypeArt`·`og-type-art`·`omikuji` 뿐이다. 궁합 카드 한 곳이 두 상태를 모두 덮는다고 본다.
- A11: 도구 사정. qmd MCP 가 연결에 실패해(`-32603`) 탐색을 Grep·Read 로 했다. `.planning/graphify-out/graph.json` 이 없어 graphify 는 쓰지 못했다. 영향 파일은 모두 Read 로 실재를 확인했다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/type-art-frame.ts` | 신규 | 틀 클래스 상수 `TYPE_ART_FRAME_CLASS` 한 곳. `rounded-full object-cover bg-[var(--color-lilac)] ring-4 ring-[var(--color-lilac)]`. 세 자리가 함께 쓴다 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | `ART_VERSION` import 와 `?v=` 를 걷는다. `src={model.typeBlock.imageSrc}`, `width={88} height={88}`, 클래스 `h-22 w-22 shrink-0 ${TYPE_ART_FRAME_CLASS}`. `data-ux-key` `type_image` 는 그대로 | read |
| `apps/web/server/result-view/result-reading.ts` | 수정 | 14행 `emblemPathForArt` import 를 `typeArtSrcForArt`(`../../lib/design/type-art-path`)로 바꾼다. 186행 `imageSrc` 값을 판 값 붙은 주소로 바꾼다 | read |
| `apps/web/components/match/LockedMatchBody.tsx` | 수정 | `ART_VERSION` import 와 `?v=` 를 걷는다. `img` 에 `width={56} height={56}`, `data-ux-key={TYPE_ART_UX_KEYS.matchArt}`, 클래스 `h-14 w-14 ${TYPE_ART_FRAME_CLASS}`. 유형 이름 `p` 에 `data-ux-key={TYPE_ART_UX_KEYS.matchName}`. `LockedMatchPerson.imageSrc` 주석을 고친다 | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 51행 `emblemPathForArt` import 를 `typeArtSrcForArt` 로 바꾼다. 306·307행 `imageSrc` 값을 바꾼다 | read |
| `apps/web/components/TypeArt.tsx` | 수정 | `img` 하나만 그린다. 감싼 `div`·`LoadingOrbit`·`loaded`·인라인 `borderRadius` 를 걷는다. `ART_VERSION`·`emblemPathForArt` import 를 걷는다. `src={typeArtSrcForArt(art)}`, `width`·`height`=`size`, 클래스 `TYPE_ART_FRAME_CLASS`, 선택 prop `uxKey?: string` 을 `data-ux-key` 로 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | `TypeArt` 호출에 `uxKey={isKo ? TYPE_ART_UX_KEYS.typePageArt : undefined}` 를 더한다. `size={180}` 은 그대로 | read |
| `apps/web/lib/design/emblem-path.ts` | 삭제 | 옛 SVG 경로 함수. 쓰던 세 곳이 모두 옮겨진 뒤 `git rm` | read |
| `apps/web/test-support/type-art.ts` | 수정 | `TYPE_ART_SCREEN_FILES` 에 `apps/web/app/[locale]/match/[id]/page.tsx` 를 더한다. 그 파일이 `type-art-path` 를 import 해 TC-008 의 `TOUCHED` 에 든다. 그 파일에 색 리터럴이 없음을 확인했다 | read |
| `apps/web/components/__tests__/type-art-frame.test.ts` | 신규 | 틀 상수 단위 시험 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | 유형 그림 `img` 단언 `it` 하나를 더한다 | read |
| `apps/web/components/__tests__/locked-match-type-cards.test.tsx` | 신규 | 궁합 카드 Key 순서·크기 속성·틀 클래스 시험 | read |
| `apps/web/components/__tests__/TypeArt.test.tsx` | 신규 | `img` 하나·크기 속성·Key 전달·실패 시 `Emblem` 시험 | read |
| `apps/web/scripts/qa/type-art-view-rules.ts` | 신규 | 실측 판정 순수 함수(상자 같음·넘침·그림 응답·띠 계산 스타일·그림 상자 크기) | read |
| `apps/web/scripts/qa/__tests__/type-art-view-rules.test.ts` | 신규 | 위 판정 함수 시험 | read |
| `apps/web/scripts/qa/type-art-view-check.ts` | 신규 | Playwright 실측 스크립트. `first-view-check.ts` 의 `checkFirstView`·`FIRST_VIEW_SIZES` 와 `contrast-audit.ts` 의 `parseSeedOutput`·`fillPathPlaceholders` 를 import 해 쓴다 | read |
| `apps/web/scripts/qa/__tests__/type-art-view-check.test.ts` | 신규 | 가짜 playwright 로 종료 코드 0·1·2 시험 | read |
| `.planning/epics/epic-20261122/deploy-checklist.md` | 신규 | 배포 체크리스트(context 4절). ①~③ 을 채우고 나머지는 대기 | read |
| `apps/web/scripts/qa/__tests__/type-art-deploy-checklist.test.ts` | 신규 | 체크리스트 꼴 시험(V6). 앞 에픽 `deploy-checklist.test.ts` 와 같은 방식 | read |

**손대지 말 것**:

- `apps/web/components/FortunePanels.tsx`: `TypeArt` 호출(`size={170}`)이 그대로 서므로 고치지 않는다. 글에 `type-art` 가 없어 `TYPE_ART_SCREEN_FILES` 에도 넣지 않는다.
- `apps/web/components/type-art-ux-key.ts`·`apps/web/lib/design/type-art-path.ts`·`type-art.ts`·`type-art-server.ts`: TASK-0a·TASK-1 산출이다. 읽기만 한다.
- `apps/web/public/types/`·`apps/web/lib/artVersion.ts`·공유 이미지 파일(`opengraph-image.tsx` 둘·`og-type-art.tsx`): TASK-1 몫이다.
- `apps/web/scripts/qa/first-view-check.ts`: 고치지 않는다. 내보낸 함수를 import 만 한다.
- `test/`·`integration_test/`(QA 소유)와 앞 에픽 골든 HTML: TASK-3 이 다시 뽑는다.
- `PASTEL_TOKENS`·`globals.css` 값, `trackEvent` 호출, `ANALYTICS_EVENT_PARAMS`, 화면 문구·순서·배치. 그림 미리 불러오기·`loading`·`decoding` 속성도 더하지 않는다.
- 회귀 주의: 결과 화면 첫 화면 구성(AC-epic-20261104-003), 그림 `img` 대체 글, 기존 Key `type_image`, 궁합 카드 두 열과 유형 이름 줄바꿈, 유형 해설 페이지 제목·메타·구조화 데이터.

## 3. Commit 로드맵

batch 마다 한 책임이다. 6 batch 로 나눈다. 메인이 권한 2 batch 안은 파일 13개 이상·200줄 초과라 「파일 5개 또는 200줄 초과 시 분할」 에 걸려 나눴다. 결과 화면(1)부터 화면에 보이게 순서를 잡았다. 옛 `emblem-path.ts` 는 쓰는 곳 셋이 batch 1·2·3 에서 하나씩 빠진 뒤 batch 3 에서 지운다. 그래서 중간 커밋마다 타입 검사가 선다.

공통 검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261122` 이다. batch 중간에는 `--only <시험 파일>` 을 더한다. 커밋 전 마지막 한 번은 `--only` 없이 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면: 틀 상수·webp 주소·띠 | `apps/web/components/type-art-frame.ts`, `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/server/result-view/result-reading.ts`, `apps/web/components/__tests__/type-art-frame.test.ts`, `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 새 시험 `type-art-frame.test.ts`(경계값: 고리 폭이 `TYPE_ART_BAND_PX` 와 같다. 색은 테마 변수뿐이다)와 `ResultBody.test.tsx` 의 새 `it`(화면 동작 판정: 그림 `img` 의 `width`·`height`=88, `src`=`imageSrc` 그대로, 틀 클래스, 기존 Key). `gate_verify.sh --base origin/epic/epic-20261122 --only apps/web/components/__tests__/type-art-frame.test.ts --only apps/web/components/result-layout/__tests__/ResultBody.test.tsx --only apps/web/server/result-view/__tests__/result-reading.test.ts` |
| 2 | 궁합 화면: 카드 그림·새 Key 둘·주소 | `apps/web/components/match/LockedMatchBody.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/test-support/type-art.ts`, `apps/web/components/__tests__/locked-match-type-cards.test.tsx` | 새 시험 `locked-match-type-cards.test.tsx`(화면 동작 판정: 두 카드의 문서 순서가 그림 Key·유형 이름 Key·그림 Key·유형 이름 Key 다. 그림 `width`·`height`=56. 이름 `p` 에 Key 가 있고 사람 이름 `p` 에는 없다). `gate_verify.sh --base origin/epic/epic-20261122 --only apps/web/components/__tests__/locked-match-type-cards.test.tsx --only apps/web/test-support/__tests__/type-art.test.ts` |
| 3 | 유형 해설 그림·`TypeArt` 단순화·옛 경로 걷기 | `apps/web/components/TypeArt.tsx`, `apps/web/app/[locale]/type/[slug]/page.tsx`, `apps/web/lib/design/emblem-path.ts`(삭제), `apps/web/components/__tests__/TypeArt.test.tsx` | 새 시험 `TypeArt.test.tsx`(화면 동작 판정: 뿌리가 `img` 하나, `width`=`height`=`size`, `src`=`typeArtSrcForArt(art)`, `uxKey` 를 주면 `data-ux-key`, 안 주면 속성 없음, `onError` 뒤 `Emblem`). 이 batch 끝에서 전체 게이트와 인수 시험을 돌린다(4절 V1~V4) |
| 4 | 실측 판정 규칙 | `apps/web/scripts/qa/type-art-view-rules.ts`, `apps/web/scripts/qa/__tests__/type-art-view-rules.test.ts` | 새 시험 `type-art-view-rules.test.ts`(경계값·null: 상자 같음의 반올림, 넘침은 `scrollWidth`=`innerWidth` 면 통과이고 1 크면 실패, 그림 응답 상태·`Content-Type`, 띠 계산 스타일). `gate_verify.sh --base origin/epic/epic-20261122 --only apps/web/scripts/qa/__tests__/type-art-view-rules.test.ts` |
| 5 | 실측 스크립트 본체 | `apps/web/scripts/qa/type-art-view-check.ts`, `apps/web/scripts/qa/__tests__/type-art-view-check.test.ts` | 새 시험 `type-art-view-check.test.ts`(종료 코드: 모두 맞으면 0, 하나라도 어긋나면 1, 인자·브라우저 실패 2). 가능하면 로컬 개발 서버로 실제 실행해 출력을 PR 본문에 옮긴다. `gate_verify.sh --base origin/epic/epic-20261122 --only apps/web/scripts/qa/__tests__/type-art-view-check.test.ts` |
| 6 | 배포 체크리스트 | `.planning/epics/epic-20261122/deploy-checklist.md`, `apps/web/scripts/qa/__tests__/type-art-deploy-checklist.test.ts` | 새 시험 `type-art-deploy-checklist.test.ts`(항목 이름·차례, 상태 칸 허용 값, 확인됨 행의 시각 꼴). 이 batch 끝에서 V7 경로 검사와 전체 게이트를 한 번 더 돌린다 |

batch 별 구현 메모(워커가 따른다).

- Batch 1. `type-art-frame.ts` 는 상수 하나와 한 줄 주석(근거 UXDR-0044)만 둔다. `result-reading.ts` 는 `profile.typeArt` 를 `typeArtSrcForArt` 에 넣는다. `ResultBody.tsx` 의 `eslint-disable-next-line @next/next/no-img-element` 는 둔다.
- Batch 2. `page.tsx` 의 두 `imageSrc` 를 `typeArtSrcForArt(profileA.typeArt)`·`typeArtSrcForArt(profileB.typeArt)` 로 바꾼다. 같은 파일에 색 리터럴(hex·rgb)이 없음을 다시 확인하고 `TYPE_ART_SCREEN_FILES` 에 한 줄 더한다.
- Batch 3. `TypeArt` props 는 `art`·`spec`·`name`·`size`·`available` 그대로 두고 `uxKey?: string` 하나만 더한다. `useEffect` 는 `img.complete && naturalWidth === 0` 일 때만 `failed` 를 켠다. 파일 머리 주석의 SVG·`LoadingOrbit` 설명을 새 동작(웹피 한 장, 자리 바탕 lilac)으로 고친다. 이 batch 끝에서 `corepack pnpm build` 를 돌린 뒤 `apps/web/.next` 의 CSS 에 `ring-\[var\(--color-lilac\)\]` 규칙이 생겼는지 단일 디렉터리 grep 으로 확인한다. 없으면 `ring-lilac`(테마 색 유틸리티)로 바꾸고 이유를 Notes 에 적는다. 시험 `TypeArt.test.tsx` 는 `I18nProvider` 로 감싸 그린다(`apps/web/components/__tests__/match-share-box.test.tsx` 와 같은 방식).
- Batch 4. 기대 띠 색은 `PASTEL_TOKENS.lilac`(`../../lib/design/pastel-tokens.ts`, import 가 없는 파일이라 Node 가 직접 읽는다)에서 rgb 로 바꿔 만든다. 색 글자를 다시 적지 않는다. 띠 계산 스타일 판정은 `background-color` 가 lilac 이고 `box-shadow` 에 lilac 과 `4px` 가 든 것을 본다.
- Batch 5. 인자는 `--seed <시드 JSON> [--base http://localhost:3000]`(`first-view-check.ts` 와 같다). 시드는 `seed-fixtures.ts` 출력이다. 측정 순서는 다음과 같다.
  1. (가) 결과 화면을 375×667·1280×800 에서 `checkFirstView`(내보낸 함수 재사용)로 연다. Key 는 `type_image`·`type_name` 이다. `scrollY` 0 과 두 상자 화면 안을 본다.
  2. (나) 세 화면(결과 `/result/{p1ResultId}`, 궁합 `/match/{matchId}`, 유형 해설은 결과 화면의 `ux.epic_20261104.03.type_link` 의 `href`)을 폭 375·1280 으로 열어 `scrollWidth <= innerWidth` 를 본다.
  3. (다) Playwright `page.route` 로 `/types/` 요청을 붙잡고 `waitUntil: "domcontentloaded"` 로 연다(그림이 안 와서 `load` 가 안 선다). `document.fonts.ready` 를 기다린 뒤 유형 이름 상자(결과 `type_name`, 유형 해설 `ux.type_intro_pages_32.01.page_title`, 궁합 `03.type_name` 둘)와 그림 상자 크기를 잰다. 요청을 풀고 `load` 와 `fonts.ready` 뒤 다시 잰다. 이름 상자 앞뒤가 같고 그림 상자가 `width`·`height` 속성과 같아야 한다.
  4. (라) 세 화면 `img` 의 `src` 를 그 서버에 요청해 200 과 `image/webp` 를 본다. 같은 요청의 `Content-Type` 을 출력한다.
  5. (마) 결과 화면 그림의 계산 스타일(`background-color`·`box-shadow`)로 띠와 바탕이 lilac 인지 본다.
  - 종료 코드는 0·1·2 이다(ADR 6절 사본). 출력은 화면·크기마다 한 줄이다. `scrollY`, `scrollWidth`/`innerWidth`, 앞뒤 이름 상자(x·y·너비·높이), 그림 주소 상태·`Content-Type` 을 모두 싣는다. CI 에서 돌리지 않는다.
  - 브라우저를 못 띄우면 종료 2 이고 스크립트만 넣는다. 이때 「실측 못 함」 과 까닭을 PR 본문과 체크리스트 ③ 에 적는다.
- Batch 6. 표는 네 칸(항목·상태·확인 시각·근거)이다. 항목은 다음 순서다: `① 그림 반입 점검`, `② 그림 64장 바이트 그대로`, `③ 화면 실측`, `④ 운영 그림 주소 32개`, `⑤ 운영 공유 이미지 둘`, `⑥ GA4 실시간 이벤트`, `⑦ 배포일 판정 기록`, `판정 기간 중 점검`. 그 뒤 「배포 순서」·「롤백」·「실패 관측」 절을 둔다(context 4절 원문). 근거 칸에 `|` 를 쓰지 않는다. 확인 시각은 오프셋이 붙은 ISO 8601 이다(맥 `date` 에는 `%:z` 가 없다. `date +%Y-%m-%dT%H:%M:%S%z` 뒤 끝 두 자리 앞에 `:` 를 넣는다). ① 은 `node scripts/import-type-art.mjs apps/web/public/types --check` 종료 0 이면 `확인됨` 이다. ② 는 `git diff --stat e7968547^ HEAD -- 'apps/web/public/types/*.webp' 'apps/web/public/types/*.jpg'` 가 빈 출력이면 `확인됨` 이다. 근거에 커밋 sha 와 「배포 커밋에서 한 번 더」 를 적는다. ③ 은 batch 5 실행 결과다. 못 돌렸으면 상태 `미확인`, 근거에 「실측 못 함」 과 까닭을 적는다. ④~⑦ 과 판정 기간 중은 `미확인` 으로 두고 근거 칸에 적을 것을 안내한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | `corepack pnpm test test/acceptance/epic-20261122`(메인이 돌린다). TC-001 은 유형 32개의 세 화면 그림 주소가 그 유형 webp 이고 `v`=`ART_VERSION` 이며 응답이 200 `image/webp` 이고 SVG 주소가 0 인지 본다. TC-006 은 그림 자리 개수·크기가 골든과 같은지 본다. TC-007 은 토큰 열 값이 그대로인지 본다. TC-008 은 목록 파일에 색 리터럴이 없는지 본다 | V1: `corepack pnpm test test/acceptance/epic-20261122` 에서 TC-epic-20261122-001·005·006·007·008·010·011·012 가 green 이다(게이트 층: integration·widget·golden). 유형 32개의 세 화면 그림 주소가 그 유형의 webp 이고 `v` 가 `ART_VERSION` 이며, 그림 `img` 에 `width`·`height` 속성이 있고 `load` 앞뒤 DOM 이 같고, 그림 자리 개수·크기가 골든과 같고, 토큰 값과 이벤트 매개변수가 그대로다. <!-- style-exempt: task V1 원문 인용 --> |
| V1 | 3 | widget | 같은 명령. TC-005 는 결과·궁합 화면을 RTL 로 그려 `img` 마다 `load` 를 일으켜도 `innerHTML`·유형 이름 노드·`src` 가 같은지 본다. `img` 는 양의 정수 `width`=`height`(375 미만)이고 인라인 style 에 너비·높이가 없다. 궁합 문서 순서는 [ART_03, NAME_03, ART_03, NAME_03] 이고 모두 `ux.epic_20261104.07.type_cards` 안이다. TC-010·011·012 는 이벤트 이름·매개변수·횟수가 그대로이고 그림 주소가 안 실리는지 본다 | V1 문구는 위 행과 같다. |
| V1 | 1, 2, 3 | unit | batch 마다 받는 시험이다. 1 은 `type-art-frame.test.ts`·`ResultBody.test.tsx`, 2 는 `locked-match-type-cards.test.tsx`, 3 은 `TypeArt.test.tsx`. `gate_verify.sh --base origin/epic/epic-20261122 --only <시험 파일>`. 인수 시험은 게이트(`--exclude '**/acceptance/**'`)에서 빠진다. 이 시험이 batch 마다 같은 판정을 먼저 지킨다 | V1 문구는 위 행과 같다. |
| V2 | 3, 6 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261122` 가 `corepack pnpm test --exclude '**/acceptance/**'` 를 포함해 돈다. batch 3·6 끝에 `--only` 없이 한 번씩 돌린다 | V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static·unit). CIC-0001 의 명령과 같다. |
| V2 | 3, 6 | static | 같은 래퍼가 `corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 를 돈다. 마지막 줄 `GATE_VERIFY_RESULT=green` | V2 문구는 위 행과 같다. |
| V3 | 3 | static | 명령 두 개다. `grep -rlE "emblemPathForArt&#124;emblem-path" apps/web/app apps/web/components apps/web/lib apps/web/server` 가 0건이고 `grep -n "ART_VERSION"` 세 파일이 0건이다. 다중 디렉터리 grep 이 hook 에 막히면 Grep 도구로 같은 패턴을 돌린다 | V3: `grep -rlE "emblemPathForArt\|emblem-path" apps/web/app apps/web/components apps/web/lib apps/web/server` 가 0건이다. `grep -n "ART_VERSION" apps/web/components/TypeArt.tsx apps/web/components/result-layout/ResultBody.tsx apps/web/components/match/LockedMatchBody.tsx` 가 0건이다(화면 파일이 `?v=` 를 손으로 붙이지 않고 주소 함수를 쓴다). |
| V4 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 `TYPE_ART_SCREEN_FILES` 의 파일 위반이 0건이다. 이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적고 고치지 않는다. 목록 파일에 이 task 이전 색 리터럴이 있어 TC-008 이 red 면 고치지 않고 `needs_human` 으로 적는다 | V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 `TYPE_ART_SCREEN_FILES` 의 파일에서 위반 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적고 고치지 않는다). 띠와 자리 바탕은 테마 변수 lilac 클래스이고 화면 코드에 색 리터럴이 없다. |
| V4 | 1 | unit | `type-art-frame.test.ts` 는 틀 상수가 `bg-[var(--color-lilac)]`·`ring-[var(--color-lilac)]` 와 `ring-${TYPE_ART_BAND_PX}` 를 담고 hex·rgb 리터럴이 없음을 단언한다 | V4 문구는 위 행과 같다. |
| V5 | 4, 5 | unit | `type-art-view-rules.test.ts`·`type-art-view-check.test.ts` 가 가짜 playwright 로 종료 코드를 단언한다. 0 은 모두 맞음이다. 1 은 앞뒤 이름 상자 어긋남·넘침·그림 응답 404·띠 색 어긋남이다. 2 는 인자·브라우저 실패다 | V5: `apps/web/scripts/qa/type-art-view-check.ts` 를 로컬 개발 서버에 돌린 출력(종료 코드 0, 375×667·1280×800 의 `scrollY`, 세 화면 × 폭 375·1280 의 `scrollWidth`·`innerWidth`, 그림 뜨기 전·뒤 유형 이름 상자, 그림 주소의 상태·`Content-Type`)을 PR 본문에 적는다(게이트 층: device 가 아니라 task 검증의 로컬 실측이다. CI job 에서 돌리지 않는다). 워커 세션에서 브라우저를 띄울 수 없으면 스크립트만 넣고 「실측 못 함」 과 까닭을 PR 본문과 배포 체크리스트 ③ 에 적는다. |
| V5 | 5 | integration | 로컬 개발 서버(`corepack pnpm dev`)와 시드(`node apps/web/scripts/qa/seed-fixtures.ts > seed.json`)를 띄우고 `node apps/web/scripts/qa/type-art-view-check.ts --seed seed.json --base http://localhost:3000` 를 실제 Chromium 으로 돌린다. 종료 0 과 출력 전체를 PR 본문에 옮긴다. 기록 경로는 PR 본문이다(CI 밖이라 `integration_test` 파일이 없다). 못 돌리면 「실측 못 함」 이다 | V5 문구는 위 행과 같다. |
| V6 | 6 | unit | `type-art-deploy-checklist.test.ts` 가 파일 존재, 항목 여덟이 context 4절 차례(① ~ ⑦, 판정 기간 중)와 같음, 상태 칸 허용 값(`확인됨`·`해당 없음`·`미확인`), 확인됨 행의 오프셋 ISO 8601 시각, 근거 칸이 비지 않음을 단언한다 | V6: `.planning/epics/epic-20261122/deploy-checklist.md` 가 있고 배포 전 ①~③, 배포 직후 ④~⑦, 판정 기간 중 항목이 `context/TASK-2.md` 4절과 같은 차례로 있다. 항목마다 상태·확인 시각·근거 칸이 있다. |
| V7 | 6 | static | `git diff --name-only origin/epic/epic-20261122` 출력에서 `apps/web/` 와 `.planning/epics/epic-20261122/` 밖 경로가 0줄이고 `apps/web/public/types/`·`apps/web/lib/artVersion.ts`·`test/`·`integration_test/` 도 0줄이다. 매 batch 커밋 전에도 돌린다 | V7: `git diff --name-only epic/epic-20261122` 의 경로가 `apps/web/` 와 `.planning/epics/epic-20261122/` 아래에만 있고 `apps/web/public/types/`·`apps/web/lib/artVersion.ts`·`test/`·`integration_test/` 변경이 없다. |

배정 근거. 틀 상수의 고리 폭은 경계값이라 `unit` 이 받는다. 그 값이 화면 `img` 에 닿았는지는 `widget`(TC-005)이 본다. 그림 상자가 그림이 오기 전에도 속성 크기로 서는지는 jsdom 이 배치를 계산하지 않아 닿지 못한다. 이 상태는 batch 5 실측이 실제 브라우저로 본다.

## 5. 리스크·트레이드오프

- 리스크 1: `ring-[var(--color-lilac)]` 가 색이 아니라 폭 유틸리티로 풀리면 고리가 글자색(어두운 색)으로 그려진다. 같은 모양의 `border-[var(--color-line)]` 가 `card` 에서 색으로 풀리고 있어 가능성은 낮다. 대응은 batch 3 의 빌드 CSS grep 과 batch 5 의 계산 스타일 검사(`box-shadow` 에 lilac)다. 안 풀리면 `ring-lilac`(`@theme` 의 `--color-lilac` 에서 나오는 유틸리티)로 바꾼다.
- 리스크 2: preflight 의 `img { height: auto }` 때문에 `TypeArt` 의 `img` 가 그림이 오기 전에 속성 크기로 서지 않을 수 있다. 정사각 `width`·`height` 속성은 종횡비 힌트가 되어 서는 것이 정상이다. 대응은 batch 5 (다)가 그림 상자 크기를 속성 값과 견주는 것이다. 어긋나면 `TypeArt` 가 쓸 크기 클래스를 `size` 별 고정 맵(170·180 만)으로 둔다. 인라인 style 은 TC-005 가 금지하므로 쓰지 않는다.
- 리스크 3: `TypeArt` 를 걷어도 `Emblem` 물러서기가 남아 DOM 이 바뀌는 경우가 있다. 그림 파일이 없을 때(`available` 거짓)와 로드 실패 때뿐이다. TC-005 는 결과·궁합 화면만 `load` 앞뒤로 비교하고 유형 해설은 서버 HTML 만 읽으므로 걸리지 않는다. 정상 경로에서는 `img` 하나로 끝난다.
- 리스크 4: 결과 화면 `imageSrc` 에 `?v=` 가 들어가면서 그 값을 쓰는 다른 곳이 생기면 이중으로 붙는다. 읽은 범위에서 `typeBlock.imageSrc` 를 쓰는 곳은 `ResultBody` 하나다. 대응은 `ResultBody.test.tsx` 새 `it` 가 `src` 와 `imageSrc` 가 같음을 단언하는 것이다.
- 리스크 5: 앞 에픽 골든 HTML(`fortune-calendar` 19개와 `seo-geo-aeo` 둘)은 그림 `img` 의 `src`·`class`·`width`·`height`·`data-ux-key` 와 궁합 카드 유형 이름 `p` 의 `data-ux-key` 가 바뀌어 깨진다. 인수 job(CIC-0002, 비필수)은 TASK-3 이 다시 뽑을 때까지 red 다. 이 task 의 `tested-by` 여덟은 그 골든을 읽지 않는다. PR 본문에 바뀐 글자를 적는다(task N절). 유형 해설 페이지에 `TypeArt` 를 쓰는 골든이 있으면 감싼 `div` 가 사라진 것도 직접 결과다.
- 리스크 6: UXDR-0044 N절의 틀 질문 답이 「띠 없음」 으로 오면 `TYPE_ART_BAND_PX`·`OG_TYPE_ART.band` 를 0 으로 두고 틀 상수에서 `ring-4 ring-[...]` 를 뺀다(자리 바탕 lilac 은 그대로다). 틀 상수가 한 곳이라 한 줄이다. 어느 TC 도 띠를 단언하지 않는다. 단 batch 4 의 띠 계산 스타일 검사와 `type-art-frame.test.ts` 는 함께 고친다.
- 공용 심볼 fan-in. 검색은 Grep 으로 했다. graphify 는 `.planning/graphify-out/graph.json` 이 없어 skip 했다(graphify skip 사유: graph.json 미존재).
  - `TypeArt`: 호출 두 곳이다. 유형 해설 페이지(batch 3 에서 같이 고친다)와 `ProfileHero`(호출하는 곳 0, 죽은 코드). props 는 선택 칸 하나만 늘어 기존 호출이 그대로 선다. caller 5 이하라 분할하지 않는다.
  - `emblemPathForArt`: importer 셋(`TypeArt`·`result-reading.ts`·궁합 `page.tsx`). 셋을 batch 1·2·3 에서 하나씩 옮기고 마지막에 파일을 지운다. 대조군으로 `typeArtSrcForArt` 를 같은 방법으로 세면 호출이 `type-art.ts` 와 `type-art-server.ts` 에서 잡혀 검색이 동작함을 확인했다.
  - `LockedMatchTypeCards`·`LockedMatchPerson`: 호출 한 곳(궁합 `page.tsx`). props 모양이 그대로다.
  - `ResultBody`·`ResultBodyModel.typeBlock.imageSrc`: 칸의 타입이 그대로이고 값의 뜻만 「판 값 포함 주소」 로 바뀐다. 만드는 곳은 `result-reading.ts` 하나, 받는 곳은 `ResultBody` 하나다.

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
| 1 | V1(unit 행) 충족 · unit `apps/web/components/result-layout/__tests__/ResultBody.test.tsx`·`apps/web/server/result-view/__tests__/result-reading.test.ts` (`GATE_PARTIAL_RESULT=green checks=1 sha=d8796809 files=3`). V1 의 integration·widget 행과 V2·V3 static 은 batch 3 배정이라 이번에 돌리지 않았다. V4(unit 행) 충족 · unit `apps/web/components/__tests__/type-art-frame.test.ts`. V4 static(ui_lint) 은 batch 3 배정 | skip: `.planning/graphify-out/graph.json` 이 없다. Grep 으로 셌다. 새 상수 `TYPE_ART_FRAME_CLASS` 를 쓰는 곳은 `ResultBody` 하나(batch 2·3 이 둘을 더한다). `typeBlock.imageSrc` 를 읽는 곳은 `ResultBody` 하나, 만드는 곳은 `result-reading.ts` 하나다. 칸 타입은 그대로다 | 판별자: `ResultBody` 의 `img` 를 옛 꼴(`src` 뒤에 `?v=` 덧붙임, `width`·`height` 없음, 틀 클래스 없음)로, 틀 상수를 `ring-2 ring-[#c8b6e2]` 로 임시로 바꿨다. 결과 red 3건(`GATE_PARTIAL_RESULT=red checks=1 sha=d8796809 files=2`): 새 `it` 가 `src` 이중 판 값과 `width`·`height` null 로, 틀 시험 둘이 폭 2 와 lilac 변수 없음으로 실패했다. 되돌린 뒤 green. 색 글자 단언(`not.toMatch`)은 같은 회차에서 앞 단언이 먼저 실패해 따로 red 를 보지 못했다 | 테스트: `apps/web/components/__tests__/type-art-frame.test.ts` ← V4 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트: `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` 새 `it` 1개 ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 3개 대조, 걸린 것 없음(「띠 폭 클래스는 하나이고 그 px 값이 화면 그림 띠 폭과 같다」, 「띠 색과 그림 바탕은 lilac 테마 변수로만 칠하고 hex·rgb 색 글자가 없다」, 「판 값이 붙은 그림 주소를 넘기면 그림 img 가 그 주소 그대로 88px 크기 속성과 띠 틀 클래스를 단다」)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 둘째 틀 케이스는 색 판정이라 첫째(폭)를 지우면 폭 변이를 못 잡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(unit 행) 충족 · unit `apps/web/components/__tests__/locked-match-type-cards.test.tsx`·`apps/web/test-support/__tests__/type-art.test.ts` (`GATE_PARTIAL_RESULT=green checks=1 sha=37d9f7c5 files=2`). V1 의 integration·widget 행(TC-005 궁합 문서 순서 포함)과 V2·V3·V4 static 은 batch 3 배정이라 이번에 돌리지 않았다. `LockedMatchBody.tsx` 의 `ART_VERSION` 은 Grep 으로 0건을 확인했다. `emblemPathForArt` 를 쓰는 곳은 `TypeArt.tsx` 하나만 남았다. 궁합 `page.tsx` 에 hex·rgb·hsl 색 글자가 없음을 Grep 으로 확인하고 `TYPE_ART_SCREEN_FILES` 에 더했다 | skip: `.planning/graphify-out/graph.json` 이 없다. Grep 으로 셌다. `LockedMatchTypeCards` 를 부르는 곳은 궁합 `page.tsx` 하나이고 props 모양은 그대로다. `LockedMatchPerson.imageSrc` 는 타입이 그대로이고 값만 판 값 포함 주소로 바뀐다. 만드는 곳은 궁합 `page.tsx` 하나다. `TYPE_ART_SCREEN_FILES` 를 읽는 곳은 인수 시험 `test/acceptance/epic-20261122/ui-lint-files.test.ts` 다 | 판별자: `LockedMatchTypeCards` 의 `img` 에서 `width`·`height` 를 빼고 클래스를 옛 `h-14 w-14 rounded-full object-cover` 로 두고, `matchName` Key 를 유형 이름 `p` 에서 사람 이름 `p` 로 옮겼다(Edit 로 임시 수정). 결과 red 2건(`GATE_PARTIAL_RESULT=red checks=1 sha=37d9f7c5 files=1`): 크기 시험은 `width`·`height` null 로, Key 차례 시험은 이름 `p` 의 글자가 사람 이름으로 바뀌어 실패했다. 되돌린 뒤 green. 틀 클래스 단언은 같은 회차에서 앞 단언이 먼저 실패해 따로 red 를 보지 못했다 | 테스트: `apps/web/components/__tests__/locked-match-type-cards.test.tsx` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(「두 사람 카드를 그리면 새 Key 는 카드마다 그림과 유형 이름 두 곳에만 그 차례로 달린다」, 「판 값이 붙은 그림 주소를 넘기면 카드 그림 img 가 그 주소 그대로 56px 크기 속성과 띠 틀 클래스를 단다」)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 앞 케이스는 Key 를 단 요소와 차례를 보고 뒤 케이스는 그림 `img` 의 주소·크기 속성·틀 클래스를 본다. 한쪽만 깨는 변이(Key 이동·크기 속성 삭제)가 각각 있다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(unit 행) 충족 · unit `apps/web/components/__tests__/TypeArt.test.tsx` (`GATE_PARTIAL_RESULT=green checks=1 sha=3efebb1c files=1`). V1 의 integration·widget 행(인수 시험 `test/acceptance/epic-20261122`)은 메인 몫이라 돌리지 않았다. V2 는 전체 래퍼 `GATE_VERIFY_RESULT=green checks=4 sha=3efebb1c` 로 바뀐 파일 관련 시험·`typecheck`·`lint` 가 green 이다. 래퍼가 task 묶음 모드(묶음 머지 task 4/16)로 돌아 `build` 와 전체 시험은 필수 CI 몫으로 빼서 이 batch 에서 돌지 않았다. 그래서 계획 메모의 빌드 CSS 에서 `ring-[var(--color-lilac)]` 찾기도 못 했다(Tailwind 컴파일 API 탐침도 무인 권한에 막혔다). 띠가 색으로 풀리는지는 batch 5 계산 스타일 검사가 본다. V3 static 충족 · Grep 도구로 `emblemPathForArt\|emblem-path` 를 `apps/web/{app,components,lib,server}` 에서 0건, `ART_VERSION` 을 세 화면 파일에서 0건 확인했다. base 에서는 `TypeArt.tsx` 가 둘 다 걸렸다. 같은 범위·같은 도구로 `typeArtSrcForArt` 는 6파일이 잡혀 검색이 동작한다. V4 static(ui_lint) 은 메인 몫 | skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 메인 체크아웃 그래프 MCP 호출은 worktree 훅이 막았다. Grep 으로 셌다. `TypeArt` 를 부르는 곳은 유형 해설 `page.tsx`(이번에 `uxKey` 를 넘긴다)와 `FortunePanels.tsx` 둘이다. props 는 선택 칸 `uxKey` 하나만 늘어 `FortunePanels.tsx` 호출이 그대로 선다. `emblemPathForArt` 를 쓰는 곳은 0이 돼 `emblem-path.ts` 를 `git rm` 으로 지웠다 | 판별자: `TypeArt` 의 `img` 에서 `width`·`height` 를 빼고 `data-ux-key={uxKey ?? ""}` 로 바꾸고 `onError` 를 빈 함수로 바꿨다(Edit 로 임시 수정). 결과 red 3건(`GATE_PARTIAL_RESULT=red checks=1 sha=3efebb1c files=1`). 첫 시험은 크기 속성 null 로 실패했다. 둘째는 빈 Key 속성이 남아 실패했다. 셋째는 오류 뒤에도 `img` 가 남아 실패했다. 되돌린 뒤 green | 테스트: `apps/web/components/__tests__/TypeArt.test.tsx` ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음(「그림 파일이 있으면 그 유형 웹피 주소의 img 하나만 받은 크기 속성과 띠 틀 클래스와 Key 를 달고 그려진다」, 「Key 를 넘기지 않으면 그림 img 에 Key 속성이 없다」, 「그림을 받다 실패하면 img 가 사라지고 도형 문양 svg 로 바뀐다」)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 둘째는 부정 단언이고 첫째가 같은 부품에서 Key 가 달리는 양성 대조다. 세 변이가 각각 한 케이스만 깨뜨렸다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V5(unit 행 중 `type-art-view-rules.test.ts` 몫) 충족 · unit `apps/web/scripts/qa/__tests__/type-art-view-rules.test.ts` (`GATE_PARTIAL_RESULT=green checks=1 sha=5f3b78e3 files=1`). 판정 규칙(상자 같음·크기 속성 견줌·넘침·그림 응답·띠 계산 스타일)만 이 batch 에서 닿는다. V5 의 종료 코드 시험(`type-art-view-check.test.ts`)과 실제 브라우저 실측은 batch 5 배정이라 돌리지 않았다. 이번 batch 는 `--only` 부분 실행이라 `typecheck`·`lint` 는 돌지 않았다(전체 게이트는 batch 3·6 끝 몫) | skip: 새 파일 둘이고 기존 export 의 이름·시그니처를 바꾸지 않아 공용 심볼 변경이 없다. 새 export 는 batch 5 의 `type-art-view-check.ts` 가 쓸 예정이다 | 판별자: `overflowPassed` 의 `<=` 를 `<` 로, `BOX_TOLERANCE_PX` 를 1.5 로, `imageResponsePassed` 에서 `Content-Type` 비교를 빼고, 띠 겹 판정을 `lengths.length > 0` 으로, 바탕 판정에서 채널 비교를 뺐다(Edit 로 임시 수정). 첫 회차 red 6건(`GATE_PARTIAL_RESULT=red checks=1 sha=5f3b78e3 files=1`): 넘침 경계·상자 1px 차이·크기 속성 1px 차이·svg 응답·헤더 없음·고리 폭 2px 가 잡혔다. 바탕 채널 변이는 첫 회차에서 잡히지 않았다(투명 바탕 견본이 알파 검사로 먼저 걸림). 견본을 불투명 흰색으로 바꾸고 그 변이만 남겨 다시 돌리니 red 1건으로 잡혔다. 모두 되돌린 뒤 green | 테스트: `apps/web/scripts/qa/__tests__/type-art-view-rules.test.ts` ← V5 — 케이스 17개 / 경계값 8(상자 2·크기 2·넘침 2·고리 폭 1·띠 폭 상수 1)·단위 변환 0·판정 순서 0·null 빈값 3(상자 없음·크기 속성 없음·헤더 없음)·화면 동작 6(응답 통과·404·svg, 띠 통과·바탕 어긋남·고리 색 어긋남)<br>테스트 이름: 제목 17개 대조, 걸린 것 없음(예: 「scrollWidth 가 innerWidth 보다 1 크면 넘친 것이다」, 「고리가 글자색으로 그려지면 box-shadow 만 어긋난다」)<br>케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응. 같은 방향 반복은 3개 미만이다(그림 응답 실패 셋은 원인이 상태·형식·헤더 없음으로 서로 다르고 띠 어긋남 셋은 고쳐진 항목이 바탕·고리 색·고리 폭으로 다르다). 마지막 케이스는 화면 코드 상수와 이 파일 상수가 같은지 보는 경계값 1개다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V5(unit 행 중 `type-art-view-check.test.ts` 몫) 충족 · unit `apps/web/scripts/qa/__tests__/type-art-view-check.test.ts` (`GATE_PARTIAL_RESULT=green checks=1 sha=54f000a1 files=1`). 가짜 playwright 로 종료 코드 0(모두 맞음)·1(이름 상자 어긋남·넘침·그림 응답 형식·그림 상자 크기·띠 어긋남·화면 404·유형 풀이 링크 없음)·2(인자·시드 값·playwright 불러오기 실패)를 단언한다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=4 sha=54f000a1 tree=e8996bf4418dc43738c070aa0189437bebb5cc1e`(관련 시험·`typecheck`·`lint`). 래퍼가 묶음 모드라 `build` 와 전체 시험은 필수 CI 몫이다. V5 integration 행(실제 Chromium 으로 개발 서버에 돌린 출력)은 이 batch 에서 돌리지 않았다. 메인이 따로 돌려 PR 본문과 체크리스트 ③ 에 옮긴다. 그 전까지 V5 실측은 미확인이다 | skip: 새 파일 둘이고 기존 export 의 이름·시그니처를 바꾸지 않아 공용 심볼 변경이 없다. 이 batch 는 `first-view-check.ts` 의 `checkFirstView`·`FIRST_VIEW_SIZES`·`KEY_WAIT_MS`·`firstViewPassed` 와 `contrast-audit.ts` 의 `parseSeedOutput`·`fillPathPlaceholders`·`AuditSetupError` 를 import 만 한다 | 판별자: 스크립트의 판정 조립 다섯을 임시로 무력화했다(Edit). 넘침 비교를 `scrollWidth` 끼리로, 이름 상자 앞뒤 비교를 앞값끼리로, 그림 상자 크기 비교에서 로드 전 상자를 뺐고, 응답 판정에 `image/webp` 를 고정으로 넣고, `box-shadow` 불일치 항목을 걸러 뺐다. 결과 red 5건(`GATE_PARTIAL_RESULT=red checks=1 sha=54f000a1 files=1`, 12건 중 5건 실패): 이름 상자·넘침·크기·응답 형식·띠 시험이 각각 종료 코드 0 으로 실패했다. 되돌린 뒤 전체 게이트 green | 테스트: `apps/web/scripts/qa/__tests__/type-art-view-check.test.ts` ← V5 — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 7<br>테스트 이름: 제목 12개 대조, 걸린 것 없음(예: 「그림이 뜬 뒤 유형 이름 상자가 아래로 밀리면 세 화면의 측정이 실패이고 종료 코드 1이다」, 「base 로 준 서버 주소가 그림 파일 요청 주소에 쓰인다」)<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응. 종료 코드 1 케이스 일곱은 서로 다른 판정 하나씩을 스크립트가 규칙 함수에 연결했는지 본다(규칙 자체의 경계는 batch 4 시험 몫). 한 판정만 깨는 변이가 케이스마다 있었다. 넘침 케이스는 폭 375 에 376 을 넣어 375 측정만 실패하고 1280 측정은 통과함을 함께 본다<br>주석 문체: 직역·의인화·자리 0건<br>메인이 커밋 크기 가드(200줄) 때문에 브라우저 도구·한 화면 측정·진입점 셋으로 나눴다. 동작과 시험은 그대로다 |
| 6 | V6 충족 · unit `apps/web/scripts/qa/__tests__/type-art-deploy-checklist.test.ts` (`GATE_PARTIAL_RESULT=green checks=1 sha=35bb0555 files=1`). 파일 존재, 항목 여덟의 이름·차례, 상태 칸 허용 값, 확인됨 행의 오프셋 ISO 8601 시각, 근거 칸이 비지 않음, 뒤 세 절(배포 순서·롤백·실패 관측)의 차례를 단언한다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=4 sha=35bb0555 tree=7bfc380c059b5a1a3b322b444efc1be6d76a5e08 tests=unset`(관련 시험·`typecheck`·`lint`). 래퍼가 묶음 모드라 `build` 와 전체 시험은 필수 CI 몫이다. V2 는 이 전체 게이트로 충족이다(`build` 제외). V7 은 이 batch 가 고친 파일 셋이 모두 `.planning/epics/epic-20261122/` 와 `apps/web/` 아래라 범위를 지킨다. 다만 워커 권한이 `git diff` 를 거부해 명령은 돌리지 못했다. 메인이 커밋 전에 돌린다. 체크리스트 상태: ① 미확인(간접 확인만 했고 직접 명령은 거부돼 배포 커밋에서 운영자가 돌린다), ② 확인됨(이 브랜치 기준, 배포 커밋에서 다시), ③ 미확인(실측 못 함, 까닭을 근거 칸에 적었다), ④~⑦·판정 기간 중 미확인 | skip: 새 파일 둘이고 export 가 없다. 공용 심볼 변경이 없다 | 판별자: 체크리스트에서 ② 의 상태를 `통과` 로, 확인 시각의 오프셋을 뺀 꼴로, `## 4. 롤백` 제목을 `## 4. 되돌리기` 로 임시로 바꿨다(Edit). 결과 red 3건(`GATE_PARTIAL_RESULT=red checks=1 sha=35bb0555 files=1`, 6건 중 3건 실패): 상태 허용 값·확인 시각 꼴 둘·절 차례가 각각 실패했다. 되돌린 뒤 green. 확인됨 행 시각 단언은 상태 `통과` 변이에서 대상 행이 빠져 따로 red 를 보지 못했다(확인 시각 값 있음 단언이 같은 변이를 잡았다) | 테스트: `apps/web/scripts/qa/__tests__/type-art-deploy-checklist.test.ts` ← V6 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (여섯 케이스 모두 문서 꼴 판정이라 다섯 종류에 속하지 않는다)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음(예: 「확인됨인 항목은 오프셋이 붙은 ISO 8601 확인 시각이 있다」, 「배포 순서·롤백·실패 관측 절이 항목 표 뒤에 이 차례로 있다」)<br>케이스 판단: 시나리오 6개 = 케이스 6개, V6 대응. 문서 꼴 시험이라 결함 종류 다섯에 들어맞지 않는 케이스가 있고 V6 이 이 꼴 검사를 직접 요구해 둔다. 확인됨 행 시각 단언과 값 있음 단언은 전제가 달라(확인됨인데 시각이 빈 경우는 앞 것만 잡는다) 한쪽만 깨는 변이가 있다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1(unit 행) 충족 · unit `apps/web/components/__tests__/TypeArt.test.tsx` (`GATE_PARTIAL_RESULT=green checks=1 sha=d58eabec files=1`). 사전 리뷰 지적 둘을 고쳤다. (1) 스크립트가 붙기 전에 이미 실패한 그림을 마운트 직후 잡는 경로에 시험이 없었다. 시험 둘을 더했다. (2) 유형 해설 페이지끼리 옮겨 가면 앞 유형의 실패 상태가 남을 수 있었다. `TypeArt` 호출에 `key={found.key}` 를 더했다 | skip: 시험 둘과 호출부 `key` 한 줄이라 공용 심볼 변경이 없다 | 판별자: `TypeArt.tsx` effect 의 `naturalWidth === 0` 을 `=== -1` 로 임시로 바꿨다(Edit). 결과 red 1건(`GATE_PARTIAL_RESULT=red checks=1 sha=d58eabec files=1`): 「이미 실패했으면 붙은 직후 도형 문양」 시험이 `img` 가 남아 실패했다. 되돌린 뒤 green | 테스트: `apps/web/components/__tests__/TypeArt.test.tsx` 새 `it` 2개 ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 「스크립트가 붙기 전에 그림 받기가 이미 실패했으면 붙은 직후 도형 문양 svg 로 바뀐다」, 「스크립트가 붙기 전에 그림 받기가 끝났으면 img 를 그대로 둔다」<br>케이스 판단: 실패·성공 한 쌍이다. 뒤 케이스가 없으면 늘 문양으로 바꾸는 변이를 못 잡는다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`.
- 렌더 스냅숏: 그림 주소가 든 앞 에픽 골든 HTML 은 QA 소유라 이 PR 에서 고치지 않는다. TASK-3 이 다시 뽑고 TC-epic-20261122-009 를 닫는다. PR 본문에 화면에서 바뀐 글자를 적는다. 그림 `img` 의 `src`(`.svg` 주소에서 `.webp?v=` 주소로)·`class`(`h-22 w-22 shrink-0 rounded-full object-cover` 에서 틀 클래스가 더해진 꼴)·`width`·`height`(결과 88 과 궁합 56 은 새로 생기고 유형 해설 180 은 그대로)·`data-ux-key`(유형 해설 그림과 궁합 카드 그림에 새로 생긴다)가 바뀐다. 궁합 카드 유형 이름 `p` 의 `data-ux-key` 도 새로 생긴다. `TypeArt` 가 걷은 감싼 `div` 도 적는다.
- 첫 화면 영향: 결과 화면 `type_block` 의 그림 지름과 간격(16)이 그대로다. 고리가 상자 그림자라 테두리 상자가 변하지 않는다. TC-006 의 골든은 크기 클래스보다 속성이 먼저 읽히므로 값이 같다(88·56·180).
- 시험이 위치한 곳: 새 단위 시험 다섯은 `apps/web` 안이라 CIC-0001 게이트(`--exclude '**/acceptance/**'`)가 돈다. 인수 시험(`test/acceptance/epic-20261122`)은 게이트 밖이라 메인이 따로 돌린다.
- 실측 스크립트의 계산 스타일 검사(마)와 그림 상자 크기 검사(다)는 task 의 V5 요구 목록(`scrollY`·`scrollWidth`·앞뒤 상자·그림 주소 응답)에 더한 것이다. 리스크 1·2 를 jsdom 이 못 잡아 두는 이중 확인이다.
- 착수 지점: _N/A_
