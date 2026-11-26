# TASK-2 컨텍스트: 화면의 그림·걷기·시험 맞추기·배포 체크리스트

원본과 해시(입력 매니페스트 git_blob):

- `decisions/adr/0051-legacy-type-art-restore.md` 9ae2941d9abc1f33772aa61bcc4a92c32fd4610a (2.2·2.4·2.5·2.7 사본)
- `decisions/uxdr/0044-legacy-type-art-lilac-band.md` 998d42734d52ffb63a454e5142eef6a54b80422f (2절 부연 사본)
- `epics/epic-20261122/ux/screens/UX-epic-20261122-01.md` 151eec4fa7e1729dfdfc6021baca56263824dc0d, `UX-epic-20261122-02.md` b8772bc4ffcbb49da448f717e57ee6c1220af84f, `UX-epic-20261122-03.md` 1fd31cd699894f53eec5698c78f5c1a5d9f308da (default·loading 절 요약)
- 이 task 가 green 으로 만드는 TC 원문은 `context/TASK-0d.md` 2절에 있다: TC-epic-20261122-001·005·006·007·008·010·011·012(TC-009 는 TASK-3 몫이다). 6절 시그니처 사본, Source 확인 기록, Key 레지스트리는 `context/TASK-0a.md` 1~4절에 있다.

## 1. ADR-0051 2.2 화면의 그림(REQ-001·004, AC-001·005) 사본

- 화면이 쓰는 그림 주소는 `typeArtSrc(typeKey)` 하나다: `/types/<이름>.webp?v=<ART_VERSION>`. 결과 화면 유형 덩어리, 유형 해설 페이지 머리, 궁합 화면 유형 카드(연 궁합 포함)와 같은 부품을 쓰는 다른 자리가 모두 `components/TypeArt.tsx` 를 거쳐 이 주소를 쓴다. 그림 미리 불러오기(`link rel="preload"`)가 지금 있으면 그 `href` 도 같은 함수 값이다. 소스에서 `/types/` 주소를 글자로 만드는 곳은 `type-art.ts` 뿐이다.
- `TypeArt` 는 `img` 요소 하나를 그린다. 틀 규칙(UXDR-0044):
  - 원형 자리: `rounded-full`, `object-cover`, 너비·높이는 호출 자리가 지금 넘기는 값 그대로(`width`·`height` 속성으로 고정). 결과 화면 88, 유형 해설 132, 궁합 카드 56 이 UXDR 표의 값이고 코드 값이 다르면 코드 값을 둔다(UX-02·03 N절).
  - 띠: `img` 자신의 상자 그림자 고리 4px(`TYPE_ART_BAND_PX`), 색은 테마 변수 lilac. 클래스는 `ring-4 ring-[var(--color-lilac)]` 꼴이다(테마 변수 이름은 첫 task 확인). 고리는 상자 그림자라 `img` 의 테두리 상자와 이웃 요소 자리가 띠가 없을 때와 같다. `img` 를 감싼 요소가 `overflow-hidden` 이라 고리가 잘리면 그 감싼 요소에서 잘림을 풀지 말고 고리를 감싼 요소로 옮긴다(감싼 요소의 크기는 그대로).
  - 자리 바탕: `img` 의 바탕색이 lilac(`bg-[var(--color-lilac)]`)이다. 파일이 오기 전에는 같은 크기의 lilac 원이 보이고 그림이 그 위를 덮는다. 자리표시 그림·뼈대·나타남 전환·필터·불투명도를 두지 않는다.
  - 선·그림자·그라데이션을 더하지 않는다. 화면 코드에 색 리터럴이 없다(`ui_lint` `raw_color`).
- `img` 의 대체 글과 기존 Key 는 그대로다. 결과 화면 그림은 `ux.result_expectation_gap.01.type_image` 를 계속 단다. 새 Key 셋은 keys.md 값 그대로 단다: 유형 해설 페이지 머리 그림 `ux.epic_20261122.02.type_art`, 궁합 화면 유형 카드의 그림 `ux.epic_20261122.03.type_art`(카드마다 하나, 화면에 둘)와 유형 이름 `ux.epic_20261122.03.type_name`(둘). 그 요소에 이미 다른 Key 가 있으면 한 요소에 Key 하나를 지켜 S4a 가 한쪽을 남기고 N절에 적는다(keys.md N절).
- 그림을 불러오는 속성(미리 불러오기, `loading`, `decoding`, `next/image` 를 쓰는지)은 지금 코드 그대로 둔다. 이 에픽은 주소와 틀 클래스만 바꾼다. 그림이 늦게 떠도 `img` 의 너비·높이가 고정이라 유형 이름이 움직이지 않는다(AC-005 마지막 구절).
- 폭 1280 구성은 UXDR-0043 과 화면 명세 1절 그대로이고 이 에픽이 틀·단·최대 폭을 바꾸지 않는다. 그림 지름은 폭과 상관없이 같다.
- AC-001·005 관측:
  - 주소·형식(AC-001)은 렌더 환경에서 본다. 시험 진입점 `renderTypeArtScreensForTest(typeKey)` 가 그 유형의 결과 화면·유형 해설 페이지·그 유형이 든 궁합 화면의 서버 렌더 HTML 셋을 돌려준다. 시험은 HTML 에서 `/types/` 주소(`img` 의 `src`, `link` 의 `href`)를 모두 뽑아 경로가 `typeArtFileName(typeKey, 'webp')` 로 끝나고 `.svg` 가 0개인지, 32 유형의 주소가 서로 다른지 본다. 「요청하면 200 `image/webp`」 는 `fetchPublicAssetForTest(주소)` 가 `public/` 정적 자산 규칙으로 응답을 만들어 본다(상태, 확장자에서 온 `Content-Type`, 바이트). 바이트 머리가 webp(`RIFF`…`WEBP`)인지도 함께 본다. 실제 서버 응답은 아래 스크립트와 2.7 배포 직후 점검이 한 번 더 본다.
  - 첫 화면·넘침·자리 고정(AC-005)은 실제 브라우저가 잰다. 렌더 환경(jsdom)은 배치를 계산하지 않는다. 개발용 스크립트 `apps/web/scripts/qa/type-art-view-check.ts`(Playwright, ADR-0029 2.10 의 `first-view-check.ts` 와 같은 픽스처 방식)가 개발 서버에서 (가) 375×667·1280×800 에서 결과 화면을 처음 열어 `scrollY === 0` 과 `type_image`·`type_name` 테두리 상자가 화면 안인지, (나) 폭 375·1280 에서 세 화면의 `scrollWidth <= innerWidth`, (다) `/types/` 요청을 붙잡아 둔 채 잰 유형 이름 상자(결과 `type_name`, 유형 해설 `ux.type_intro_pages_32.01.page_title`, 궁합 `03.type_name` 둘)와 요청을 풀어 그림이 뜬 뒤 잰 상자가 같은지, (라) 세 화면의 유형 그림 주소를 그 서버에 요청해 200·`image/webp` 인지를 내고 하나라도 어긋나면 종료 1 이다. CI job 에서 돌리지 않는다(브라우저 설치 단계를 두지 않는다, ADR-0030 4절 B). task 검증이 로컬에서 돌려 출력을 PR 본문에 적고 S5 화면 실측(`scripts/sdlc/web/measure.mjs`)이 독립으로 다시 잰다. 이 관측을 어느 oracle 로 둘지는 테스트 계획이 정한다.

## 2. ADR-0051 2.4 그대로 두는 것(REQ-005·007, AC-006·008) 사본

- `PASTEL_TOKENS`(ADR-0029 6절의 열 값)와 전역 CSS 테마 변수 값을 바꾸지 않는다. 띠와 자리 바탕은 이미 있는 lilac 을 쓴다. 새 색·새 토큰이 없다. DESIGN.md 는 이 에픽 설계에서 고치지 않고 구현 PR 이 U-14 줄과 Components 를 맞춘다(UXDR-0044 2절).
- AC-006 관측: `cssThemeTokens(전역 CSS)` 의 열 값이 `PASTEL_TOKENS` 와 같고 `PASTEL_TOKENS` 가 ADR-0029 6절에 적힌 열 값(ink `#fbf7f2`·inkSoft `#f5eee8`·card `#ffffff`·line `#ece2da`·gold `#b4475f`·goldSoft `#8f3550`·text `#2e2530`·muted `#6e6169`·lilac `#ebe4f7`·peach `#fce6dc`)과 같다. 이 열 값이 「되돌리기 전 커밋의 값」 의 독립 기준이다. 두 `opengraph-image.tsx` 의 색 리터럴 0개는 TC-epic-20261104-037 과 같은 검사로, 고친 화면 코드 파일(`TYPE_ART_SCREEN_FILES`, 첫 task 가 채운다)의 `ui_lint` 위반 0건은 TC-epic-20261104-039 의 판정 함수와 같은 꼴로 본다. 실제 `ui_lint` 는 S4b·S5 하네스가 따로 돌린다.
- 이벤트 코드를 바꾸지 않는다. `TypeArt`·`OgTypeArt`·`type-art.ts` 는 `trackEvent` 를 부르지 않고 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`(ADR-0024·0029)에 칸을 더하지 않는다. 그림 주소가 이벤트 매개변수에 실릴 길이 없다. GA4 는 동의한 세션에서만 부르고(ADR-0024 2.2·2.3) 측정 ID 는 빌드 환경 값 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받는다. 값을 코드나 문서에 적지 않는다.
- 판단: AC-008 은 네 이벤트의 매개변수를 `section`·`state`·`state`+`method` 로 적고 `result_view` 에는 매개변수를 적지 않았다. 앞 에픽 정의의 `result_view` 는 `type_key`·`type_changed` 를 싣는다(epic-20261104 analytics-spec EVT-02, e2-e3-54-23). REQ-007 이 「앞 에픽 분석 명세의 이벤트 이름과 매개변수로만」 이라 정했으므로 단언은 「이벤트마다 매개변수 키 집합이 `ANALYTICS_EVENT_PARAMS[이름]` 과 같다」 다(`result_view` 는 `type_key`·`type_changed`, 나머지 셋은 AC 문장 그대로). `type_key` 값은 유형 키이고 그림 주소(`/types/`·`.webp`·`.jpg` 가 든 글)가 아니다. `result_view` 에서 두 칸을 걷으면 앞 에픽 지표가 깨진다.

## 3. ADR-0051 2.5 걷는 것과 시험 맞추기(REQ-006, AC-007) 사본

- 걷는 코드: `apps/web/lib/design/type-emblems.ts`(`typeEmblemPath`·`svgPaintColors`·`TYPE_EMBLEM_MANIFEST_PATH`), `type-emblems.sha256.json`, `apps/web/public/types/*.svg`. `typeEmblemPath` 를 부르던 곳은 화면이면 `typeArtSrc`, 공유 이미지면 `typeArtDataUri` 로 옮긴다. 옛 이름이 소스에 남지 않음을 필수 게이트 시험이 본다(6절).
- 바뀌는 앞 에픽 시험(모두 PRD 가 뒤집은 AC-epic-20261104-034 와 AC-epic-20261104-035 의 「파스텔 유형 그림」 대목의 직접 결과다. 그 밖의 단언은 고치지 않는다):
  - TC-epic-20261104-036(유형 그림 32개가 파스텔 토큰 색만 쓰고 기준 해시와 같다): SVG 색·SVG 해시 단언을 걷는다. `PASTEL_TOKENS` 대 전역 CSS 견줌은 남긴다(이 에픽 AC-006 이 같은 것을 본다).
  - TC-epic-20261104-037(공유 이미지 코드): 「둘 다 `typeEmblemPath` 를 import 한다」 를 「둘 다 `typeArtDataUri` 를 쓴다」 로 바꾼다. 1200×630·색 리터럴 0·`PASTEL_TOKENS` import 단언은 그대로다.
  - TC-epic-20261104-038(사람 확인, 「새 파스텔 그림」): 이 에픽의 AC-004 TC 가 대신한다. 옛 서명은 그 시점 기록으로 남는다.
  - `task3-pastel` 등 SVG 주소·SVG 파일을 글자로 단언하는 epic-20261104 인수 시험: 예전 일러스트 기준(`typeArtSrc`·`typeArtFileName` 에서 읽은 값)으로 고친다. 기대 주소를 시험에 글자로 다시 적지 않는다.
  - 앞 에픽 골든 HTML(그림 주소가 든 것): 갱신 명령으로 다시 뽑는다. 바뀌는 곳은 파일마다 그림 주소(`link rel="preload"` 의 `href`, `img` 의 `src`)와 `img` 의 틀 클래스뿐이어야 한다. 다른 글자가 바뀌면 다시 뽑지 않고 원인을 먼저 본다(epic-20261104 발견 목록 2026-11-13 TASK-9 줄과 같은 확인).
- AC-007 관측: 인수 시험 전체를 돌려 실패 0건(CIC-0002 와 같은 명령의 리포트), 그리고 `test/acceptance/**` 의 골든 HTML·시험 글 가운데 `/types/` 뒤에 `.svg` 주소를 담은 것이 0개다. 뒤쪽은 이 에픽 시험 파일이 스스로 걸리지 않게 찾는 글자를 조각 이어 붙이기로 만든다.
- 누가 고치는지: 시험 코드와 골든은 QA 소유 경로다. 그림을 되돌리는 구현 task 가 머지되면 앞 에픽 SVG 단언이 red 가 되므로 S4a 계획이 시험 고침과 골든 다시 뽑기를 같은 웨이브에 둔다. 응답 타입·공용 타입에 필수 칸을 더하지 않아 통째 비교로 줄줄이 깨지는 시험은 없다(design-engineer-03).
- 결정 기록: 이 ADR 이 ADR-0029 2.10 의 해당 줄을 대신한다(머리말). ADR-0029 파일 자체는 고치지 않는다. 다른 에픽의 승인 묶음이 그 blob 을 묶고 있다.

## 4. ADR-0051 2.7 배포 체크리스트(사본)

- 배포 체크리스트는 Source `.planning/epics/epic-20261122/deploy-checklist.md` 에 앞 에픽과 같은 형식(항목마다 상태, 확인 시각(오프셋이 붙은 ISO 8601), 근거)으로 둔다.
  - 배포 전: ① `node scripts/import-type-art.mjs apps/web/public/types --check` 종료 0. ② `git diff --stat e7968547^ <배포 커밋> -- 'apps/web/public/types/*.webp' 'apps/web/public/types/*.jpg'` 가 빈 출력(64장이 바이트 그대로). ③ `type-art-view-check.ts` 종료 0 과 출력 요약, Chromium 판.
  - 배포 직후: ④ `curl -sI https://crossfate.app/types/<이름>.webp?v=<ART_VERSION>` 를 유형 32개에 돌려 모두 200·`content-type: image/webp`. ⑤ 운영의 결과 하나·궁합 하나의 `opengraph-image` 가 200·`image/png` 이고 그림이 보이는지(카카오톡 미리보기는 캐시가 있어 새 링크로 본다). ⑥ GA4 실시간에서 `result_view`·`result_section_open` 이 앞 에픽 매개변수로 오는지. ⑦ 배포일을 판정 기록에 적는다.
  - 판정 기간 중: 깨진 그림(빈 그림·다른 유형 그림)이나 그림 없는 공유 미리보기가 확인되면 그날 판정 기간을 멈춘다(hypothesis 3절 조기 중단 둘째 문장). GA4 로 셀 수 없어 운영자 점검이 맡는다.
- 롤백: 되돌린 커밋을 revert 한다. SVG 32장과 SVG 판 `ART_VERSION` 이 돌아오고 주소의 `v` 값이 달라 캐시된 옛 그림이 남지 않는다. 데이터·이관이 없어 정리할 것이 없다.
- 실패 관측: Workers 로그의 `/result/*/opengraph-image`·`/match/*/opengraph-image` 오류, `/types/*` 404 수, 위 ④·⑤. 빌드·시험 실패는 CIC-0001 이 막는다.

이 task 는 파일을 만들고 배포 전 항목 ①~③ 을 채운다. 배포 직후·판정 기간 항목은 「대기」 로 두고 운영자가 채운다.

## 5. UXDR-0044 2절 부연(사본)

- 그림 꼴: 파일을 자르거나 다시 그리지 않는다. 화면에서 원형 자리에 꽉 차게(`object-fit: cover`) 놓고 원 밖을 가린다. 그림 위에 색 겹침·필터·불투명도·그라데이션을 얹지 않는다. 운영자가 만든 그림이 그대로 보여야 한다.
- 자리 크기(그림 지름)는 지금 그대로다.
- 띠: lilac(#ebe4f7) 한 색의 고른 띠다. 그림 상자 밖에 그려 배치를 밀지 않는다(그림 요소의 테두리 상자와 이웃 요소의 자리가 띠가 없을 때와 같다). 띠 폭은 여백 단계 4 와 16 에서 왔다.
- 띠에 두지 않는 것: line 선, 그림자, 흰 띠, 살구→라일락 그라데이션, 번짐(글로우). 띠는 장식 면이라 글자를 얹지 않고 경계·상태를 알리는 일을 맡기지 않는다(DESIGN.md: lilac 은 면 장식 전용).
- 자리 바탕: 그림 자리의 바탕색이 lilac 이다. 그림 파일이 오기 전에는 같은 크기의 lilac 원이 보이고 그림이 뜨면 그 위를 덮는다. 자리의 너비·높이가 고정이라 유형 이름이 움직이지 않는다(AC-epic-20261122-005). 자리표시 그림·뼈대 줄·깜빡임을 따로 두지 않는다.
- 유형 그림을 쓰는 같은 부품(`TypeArt`)이 화면 셋 밖의 자리에도 쓰이면 그 자리도 같은 규칙(원형 자리, 띠 4px, lilac 바탕)이다. 그 자리의 크기와 배치는 바꾸지 않는다(PRD N절).
- 그림 요소의 대체 글과 기존 Key 는 그대로다. 새 Key 는 지금 Key 가 없는 유형 해설 페이지의 그림과 궁합 화면 유형 카드의 그림·유형 이름에만 단다(`epics/epic-20261122/ux/keys.md`).
- 새 색·서체·토큰을 더하지 않는다.

## 6. 화면 명세 요약(UX-epic-20261122-01·02·03 의 default·loading 절)

- 결과 화면(UX-01): 유형 덩어리(기존 `type_block`)는 왼쪽 유형 그림, 오른쪽 유형 이름과 「유형 풀이 보기」 링크다. 배치와 간격(그림과 글 사이 16)은 지금 그대로다. 유형 그림(기존 `type_image`)은 원 자리에 그 결과 유형의 예전 일러스트를 꽉 채워 보인다. 그림 둘레에 lilac 4px 띠 하나. 그림 요소의 대체 글은 지금 그대로다. 그림 파일이 오기 전에는 같은 크기의 lilac 원이 보이고 그림이 오면 그 원을 덮는다. 뼈대 줄·깜빡임·나타남 움직임을 두지 않는다. 동작 줄이기와 상관없이 같다. 유형 이름·링크·그 아래 덩어리는 그림을 기다리지 않고 바로 보이고 눌린다.
- 유형 해설 페이지(UX-02): 페이지 머리는 유형 그림 → 유형 이름(`h1`) → 한 줄 소개다. 가운데 정렬과 순서·간격은 지금 그대로다. 유형 그림 `type_art` 는 원 자리에 그 유형의 예전 일러스트를 꽉 채워 보인다. 띠·그림 뜨기 전 모습은 결과 화면과 같다. 그림은 누를 수 없고 포커스를 받지 않는다. 코드의 자리 크기가 다르면 코드의 크기를 그대로 두고 띠와 자리 바탕만 이 명세대로 한다(N절). 영어 유형 페이지도 같은 유형 그림 부품을 쓰면 같은 그림과 띠가 보인다. 영어판 배치와 문구는 바꾸지 않는다.
- 궁합 화면(UX-03): 두 사람 유형 카드(기존 `type_cards`)는 카드마다 위에서 유형 그림 → 이름(13px muted) → 유형 이름(14px 600)이다. 카드 꼴과 순서는 지금 그대로다. 유형 그림 `type_art` 는 카드마다 지름 56px 원 자리다. 유형 이름 `type_name` 의 위치가 그림이 뜨기 전과 뜬 뒤에 같다. 두 사람의 유형이 같으면 같은 그림이 두 카드에 보인다. 연 궁합(누가 match-deep 을 연 뒤)에서 유형 그림이 보이는 자리도 같은 부품이라 같은 그림과 띠가 보인다. 연 궁합의 배치는 지금 그대로다.
- 세 화면 모두 문구를 바꾸지 않는다. 그림 밖의 색은 바꾸지 않는다. 띠 색은 lilac 토큰이고 화면 코드에 색 리터럴을 두지 않는다.

## 7. S4a 가 머지본에 맞춰 정한 것

`context/TASK-0a.md` 2·3절의 Source 확인 기록을 먼저 읽는다. 아래는 이 task 에 걸리는 것만 적는다.

- 지금 결과 화면과 궁합 카드는 `TypeArt` 를 거치지 않고 `img` 를 직접 그린다(`ResultBody.tsx` 130행, `LockedMatchBody.tsx` 56행). 1절의 「모두 `TypeArt` 를 거쳐」 는 「모두 `type-art-path.ts`·`type-art.ts` 가 낸 주소와 같은 틀 클래스를 쓴다」 로 맞춘다. 두 `img` 를 `TypeArt` 로 바꾸지 않아도 된다. 틀 클래스(원·`object-cover`·고리·자리 바탕)는 한 곳의 상수로 두고 세 자리가 함께 쓴다.
- 자리 크기는 코드 값이다: 결과 88, 궁합 카드 56, 유형 해설 180, `ProfileHero` 170.
- 결과 화면과 궁합 카드의 `img` 에 `width`·`height` 속성을 더한다(88·56). TC-005 가 속성을 보고 TC-006 의 골든은 속성이 있으면 그 글을 읽어 값이 같다. 기존 크기 클래스(`h-22 w-22`·`h-14 w-14`)는 그대로 둔다. `img` 의 인라인 `style` 에 `width`·`height` 를 두지 않는다.
- `TypeArt`: `img` 하나만 그린다. 감싼 `div`·`LoadingOrbit`·`loaded`/`failed` 상태로 요소를 바꿔 끼우는 일·인라인 `borderRadius: 24` 를 걷는다(ADR 2.2, UXDR-0044 「뼈대·깜빡임을 두지 않는다」, UX error 절 「받지 못한 때에는 자리 바탕과 브라우저 기본 대체 글 표시가 남는다」). props(`art`·`spec`·`name`·`size`·`available`)는 그대로 받고 선택 칸 `uxKey?: string` 하나를 더한다. `available` 이 거짓인 때의 문양 대체는 남겨도 된다(유형 목록 밖 이름).
- 주소: 클라이언트 부품(`TypeArt`)은 `typeArtSrcForArt(art)`(`type-art-path.ts`)를, 유형 키를 쥔 서버 코드는 `typeArtSrc(typeKey)` 를 쓴다. `?v=` 를 붙이는 곳이 화면 파일에 남지 않는다(지금 세 곳). `result-reading.ts` 186행과 궁합 `page.tsx` 306·307행이 넘기는 `imageSrc` 를 판 값이 붙은 주소로 바꾸거나 화면 쪽에서 위 함수를 부른다. 어느 쪽이든 `imageSrc` 칸의 타입은 그대로 글이다. `emblem-path.ts` 를 지운다.
- Key: 유형 해설 페이지 그림에 `TYPE_ART_UX_KEYS.typePageArt`(`h1` 과 같은 조건, 지금은 한국어 판), 궁합 카드 그림에 `matchArt`, 유형 이름 `p` 에 `matchName` 을 단다. 궁합 카드는 언어와 상관없이 단다(앞 에픽 `type_cards` 가 그렇게 단다).
- 앞 에픽 골든 HTML: `test/acceptance/fortune-calendar/__golden__/`(결과·궁합 19개)와 `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`·`private-match.ko.html` 이 그림 주소를 담는다(`toMatchFileSnapshot`). QA 소유 경로라 이 task 는 손대지 않고 TASK-3(QA)이 이 task 뒤에 그 시험 파일만 `-u` 로 돌려 다시 뽑는다(task N절 「렌더 스냅숏」. 3절 사본의 골든 대목도 TASK-3 이 한다). 바뀌어도 되는 글자는 그림 `img` 자신의 속성(`src`·`class`·`width`·`height`·`data-ux-key`)과 궁합 카드 유형 이름 `p` 의 `data-ux-key` 뿐이다. `TypeArt` 가 든 화면의 골든이 있으면 감싼 `div` 와 불러오는 중 표시가 사라진 것도 이 변경의 직접 결과다.
- `apps/web/scripts/qa/type-art-view-check.ts` 는 `first-view-check.ts` 의 픽스처·인자 방식을 따른다. `first-view-check.ts` 는 고치지 않는다.
