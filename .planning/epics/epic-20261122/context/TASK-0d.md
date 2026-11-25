# TASK-0d 컨텍스트: 테스트 계획 사본(TC 원문 열둘)

원본과 해시(입력 매니페스트 git_blob):

- `epics/epic-20261122/test-plan.md` 15f95e98e0a7fc43ffb7ef7b14e660676153afb2 (1절 공통 규칙·골든 파일, 2절 TC 열둘, 4절, 5절, N절 일부 사본)
- `epics/epic-20261122/ux/keys.md` a3b8026def47f8af8d040fe6209443fdfdf7a455 (Key 값은 아래 1절 「Key 표기」 에 같은 글자로 있다)
- ADR 6절 시그니처 사본은 `context/TASK-0a.md` 1절에 있다.

이 파일은 워커가 읽는 정본 사본이다. TC 문장과 오라클은 원본 글자 그대로다. 다른 task 의 컨텍스트는 TC 원문을 이 파일의 절 번호로 가리킨다.

## 1. 테스트 계획 1절 공통 규칙(사본)

oracle 표:

| oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
|---|---|---|
| integration | Node 환경 시험 프로세스 안에서 순수 함수·서버 모듈·시험 진입점·git·자식 프로세스를 부르고 반환값·파일 바이트·HTML·종료 코드를 본다. HTML 은 jsdom 의 `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | ADR-0051 6절 `LEGACY_TYPE_ART_REV`·`TYPE_ART_PUBLIC_DIR`·`typeArtFileName`·`typeArtSrc`·`TYPE_ART_MANIFEST_PATH`·`ART_VERSION`·`typeArtDataUri`·`buildTypeArtOutputs`, test-support `SVG_ERA_ART_VERSION`·`TYPE_ART_SCREEN_FILES`·`legacyTypeArtSha256`·`workingTypeArtSha256`·`renderTypeArtScreensForTest`·`fetchPublicAssetForTest`·`ogImageElementForTest`, ADR-0029 `fetchOgImageForTest`·`PASTEL_TOKENS`·`cssThemeTokens`·`lockedMatchPageElement`·`seedInviteForTest`·`submitInviteFormForTest`, ADR-0016 `resultPageElement`, ADR-0023 `submitBirthForm`, ADR-0026 `TYPE_KEYS`, ADR-0032 `typeKeyForSlug`·`typePageSlug`, type-intro-pages-32 계획 1절 「유형 목록」·「페이지 렌더」 가 쓰는 기존 심볼 `TYPE_SLUGS`(slug 목록 모듈)·`TypePage`(유형 해설 페이지 `app/[locale]/type/[slug]/page.tsx` 기본 export), `node:fs`·`node:crypto`·`node:child_process` |
| widget | jsdom 에서 시험 진입점이 낸 요소를 `@testing-library/react` 로 렌더하고 `fireEvent` 로 누르거나 그림 `load` 를 일으키고 관찰자·클립보드 대역과 GA4 대역 호출 목록을 본다 | 위 화면 진입점, ADR-0024 `installGtagProbe`·`trackEvent`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`, ADR-0029 `RESULT_SECTION_KEYS`·`checkoutPageElement`·`submitCheckoutForTest` |
| golden | 이 에픽 epic root 가 갈라진 main 커밋(되돌리기 전, 평면 SVG 판)에서 인수 시험 작성 task 가 뽑아 커밋한 JSON 과 지금 판을 값으로 견준다. 픽셀 비교는 하지 않는다 | 아래 「골든 파일」 |

공통 규칙: 앞 에픽 계획(epics/epic-20261104/test-plan.md) 1절의 같은 이름 항목(「출생 입력 픽스처」 P1·P2, 「브라우저 문맥」, 「초대·궁합·구매 픽스처」, 「GA4 대역」, 「관찰자 대역」, 「공유 대역」, 「결제 대행」, `server-only`, 「시험 자식 실행」)과 type-intro-pages-32 계획 1절의 「유형 목록」·「페이지 렌더」 를 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하는 것만 적는다.

- Key 표기: 새 Key 셋은 keys.md 2절 값이고 테스트 안 상수로 글자째 둔다: `ART_02 = 'ux.epic_20261122.02.type_art'`, `ART_03 = 'ux.epic_20261122.03.type_art'`, `NAME_03 = 'ux.epic_20261122.03.type_name'`. 기존 요소는 원래 에픽 Key 를 쓴다(keys.md N절): 결과 화면 `IMG_01 = 'ux.result_expectation_gap.01.type_image'`·`NAME_01 = 'ux.result_expectation_gap.01.type_name'`, 유형 해설 페이지 제목 `TITLE_02 = 'ux.type_intro_pages_32.01.page_title'`, 궁합 화면 `CARDS_03 = 'ux.epic_20261104.07.type_cards'`·보내기 상자 `ux.epic_20261104.07.share_box`·`share_copy`, 접힌 구획 `ux.result_expectation_gap.02.section_toggle`.
- 글자 조각: 이 에픽 시험 파일과 골든은 TC-009 의 훑기에 스스로 걸리지 않게 `/types/` 뒤에 SVG 확장자가 오는 글을 글자째 적지 않는다. 필요한 곳은 `SVG_EXT = '.s' + 'vg'` 처럼 조각을 이어 만든다. 옛 모듈 이름도 `'typeEmblem' + 'Path'` 로 만든다.
- 그림 주소 뽑기(`typeArtUrls(html)`, 테스트 안 도우미): HTML 을 `JSDOM` 으로 읽어 모든 요소의 `src`·`href`·`srcset`·`imagesrcset` 값을 모은다. `srcset` 꼴은 쉼표와 공백으로 나눠 주소만 남긴다. 주소가 `/_next/image` 이면 쿼리 `url` 값을 꺼낸다. 한 번 퍼센트 디코딩한 뒤 경로에 `/types/` 가 든 것만 `{ path, v }`(`path` 는 쿼리를 뗀 경로, `v` 는 쿼리 `v` 값)로 낸다. 견본을 TC 안에서 먼저 본다: `img` 의 `src`·`link` 의 `href`·`/_next/image?url=` 꼴 `srcset` 셋을 담은 견본 HTML 에서 셋이 모두 나오고 `/other/x.png` 는 나오지 않는다.
- 기준 커밋: 테스트 안 독립 상수 `LEGACY_REV = 'e7968547^'`(PRD 2절). 이 값을 쓰는 TC 는 `LEGACY_TYPE_ART_REV === LEGACY_REV` 와 `TYPE_ART_PUBLIC_DIR === 'apps/web/public/types'` 를 먼저 본다. git 은 `child_process.execFileSync('git', [...], { cwd: REPO_ROOT })` 로 부르고 실패하면 건너뛰지 않고 TC 를 실패시킨다.
- 예전 일러스트 기준표: `legacy = await legacyTypeArtSha256()`(파일 이름 → sha256). 이 표가 작업 트리를 베낀 값이 아닌지 TC-002 가 git 을 직접 불러 확인한다. 다른 TC 는 표의 크기가 64 인지만 먼저 본다.
- 유형 대응(`typeKeyOfResult(결과 id)`, 테스트 안 도우미): 그 결과 화면(`resultPageElement`, 다른 브라우저 문맥) HTML 의 `NAME_01` 글을 읽고, 「유형 목록」 의 32 짝마다 `TypePage` 를 렌더해 `TITLE_02` 글이 그 글과 같은 유형 키를 낸다. 정확히 하나가 아니면 실패다(화면 명세 UX-epic-20261122-01 3절: 유형 이름은 유형 해설 페이지 제목과 같은 글이다). 그림 코드에 기대지 않는 대응이다.
- 픽스처: P1·P2 결과는 `submitBirthForm`, 잠긴 궁합은 P1 초대에 P2 값을 제출해 만든다(앞 에픽 규칙). `kP1 = typeKeyOfResult(P1)`, `kP2 = typeKeyOfResult(P2)`.
- 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(새 Key, 새 진입점)을 견주지 않는다(plan-qa-07).

골든 파일: 인수 시험 작성 task 가 이 에픽 epic root 가 갈라진 main 커밋(되돌리기 전)에서 아래를 뽑아 `test/acceptance/epic-20261122/__golden__/pre-revert.json` 에 커밋한다. 뽑는 코드는 그 커밋에 이미 있는 심볼(`ART_VERSION`, `resultPageElement`, `TypePage`, `lockedMatchPageElement`, 위 픽스처)만 쓰고 HEAD 가 그 커밋일 때만 쓴다. CI 는 이 파일을 읽기만 한다.

- `source_commit`: 뽑은 커밋 sha(40자), `extracted_by`: 뽑은 명령.
- `art_version`: 그 커밋의 `ART_VERSION` 글자 그대로.
- `boxes`: `{ result, typePage, match }`. 화면마다 서버 렌더 HTML 에서 `src`(없으면 `srcset`)를 위 「그림 주소 뽑기」 와 같은 규칙(`/_next/image?url=` 꼴 풀기, 퍼센트 디코딩)으로 풀었을 때 경로에 `/types/` 가 드는 `img` 를 문서 순서대로 모아 `{ width, height }` 로 적는다. 값은 `width`·`height` 속성이 있으면 그 글 그대로 쓴다. 속성이 없으면 `class` 에서 읽는다: `w-<n>`·`h-<n>`·`size-<n>` 은 n×4 를 정수 글로 쓰고(Tailwind 간격 단위 0.25rem 을 16px 기준 4px 로 본다) `w-[<n>px]`·`h-[<n>px]`·`size-[<n>px]` 는 n 을 그대로 쓴다. 기준점 접두(`md:` 등)가 붙은 클래스는 읽지 않는다(그림 지름은 폭과 상관없이 같다, ADR-0051 2.2). 어느 꼴로도 너비와 높이를 둘 다 얻지 못한 `img` 가 있으면 값을 지어 넣지 않고 뽑기를 실패시키고 인수 시험 작성 task 가 그 `img` 의 꼴을 발견 목록에 적는다. 구현이 속성을 넣어도 값이 같아 골든은 그대로다. `result` 는 P1 결과 화면(다른 브라우저 문맥), `typePage` 는 `kP1` 의 유형 해설 페이지, `match` 는 P1·P2 잠긴 궁합 화면이다.
- 그림 주소는 적지 않는다(위 「글자 조각」).

## 2. TC 원문(테스트 계획 2절 사본)

### TC-epic-20261122-001 유형 32개의 결과 화면·유형 해설 페이지·궁합 화면 그림 주소가 그 유형의 예전 일러스트 webp 이고 v 가 그림 판 값이며 요청하면 그 바이트가 오고 SVG 주소가 없다
verifies: AC-epic-20261122-001, AC-epic-20261122-003; oracle: integration

- 전제: `TYPE_KEYS` 가 32개다. `ART_VERSION` 이 빈 글이 아니다. 1절 「그림 주소 뽑기」 견본, 「기준 커밋」, 「예전 일러스트 기준표」(크기 64). 없는 자산 견본으로 `fetchPublicAssetForTest('/types/' + 'no-such-file.webp')` 가 상태 404 인지 먼저 본다(늘 200 을 내는 진입점이 아니다).
- 동작: 유형 키 k 마다 `screens = await renderTypeArtScreensForTest(k)` 를 부르고 `result`·`typePage`·`match` HTML 마다 `typeArtUrls` 를 뽑는다. Key 요소(`IMG_01`, `ART_02`, `ART_03`)를 찾는다. 나온 주소마다(쿼리 포함) `fetchPublicAssetForTest` 를 부르고 받은 바이트의 sha256 을 구한다.
- 관측 결과: (1) k 마다 세 화면 모두 그림 주소가 1개 이상이다. `result` 에 `IMG_01` 이 정확히 1개(그 요소가 `img` 이거나 그 안에 `img` 가 정확히 1개), `typePage` 에 `ART_02` 가 정확히 1개이고 `img` 다, `match` 에 `ART_03` 이 정확히 2개이고 둘 다 `img` 다. 그 `img` 들의 `src` 에서 뽑은 주소가 그 화면의 그림 주소 집합 안에 있다. (2) `result`·`typePage` 의 모든 그림 주소 경로가 `'/types/' + typeArtFileName(k, 'webp')` 와 같고 `.webp` 로 끝난다. 같은 k 의 `result` 주소와 `typePage` 주소가 같다. (3) `match` 의 모든 그림 주소 경로가 `.webp` 로 끝나고 어느 유형 키 j 의 `'/types/' + typeArtFileName(j, 'webp')` 와 같으며 그 가운데 k 의 주소가 하나 이상 있다. k 의 주소가 아닌 `match` 주소를 32 렌더에서 모으면 서로 다른 값이 1개뿐이다(픽스처 P1 의 유형 그림). (4) 96개 HTML 의 그림 주소 가운데 경로가 `SVG_EXT` 로 끝나는 것이 0개이고 HTML 글 어디에도 `/types/` 뒤에 `SVG_EXT` 가 오는 주소가 없다. (5) 주소마다 응답이 상태 200, `contentType` 이 `image/webp` 이고 바이트 머리가 `RIFF`(0~3)·`WEBP`(8~11)이며 sha256 이 `legacy` 표의 그 파일 이름 값과 같다(예전 일러스트 그 파일이다). (6) 32 유형의 `result` 그림 경로가 서로 다르고(32개) 그 sha256 도 서로 다르다. (7) 96개 HTML 의 모든 그림 주소에 쿼리 `v` 가 있고 값이 `ART_VERSION` 과 같다(AC-epic-20261122-003 의 「화면의 유형 그림 주소에 붙는 `v` 값」. 그림 판 값 자체가 파일 묶음과 맞는지는 TC-epic-20261122-003 이 본다).

### TC-epic-20261122-002 그림 폴더의 webp·jpg 64장이 옛 커밋의 같은 파일과 sha256 이 같고 유형마다 한 쌍이며 SVG 파일이 없다
verifies: AC-epic-20261122-002; oracle: integration

- 전제: 1절 「기준 커밋」. `TYPE_KEYS` 가 32개다. 테스트가 직접 `git ls-tree --name-only <LEGACY_REV> apps/web/public/types/` 로 옛 커밋의 파일 이름을 읽는다(`GIT_NAMES`, 폴더 머리를 뗀 이름).
- 동작: `legacy = await legacyTypeArtSha256()`, `working = await workingTypeArtSha256()` 를 부른다. `GIT_NAMES` 를 정렬해 첫 `.webp` 와 마지막 `.jpg` 두 이름에 대해 테스트가 직접 `git cat-file blob <LEGACY_REV>:apps/web/public/types/<이름>` 의 바이트와 작업 트리 같은 파일의 바이트를 `node:crypto` 로 해시한다.
- 관측 결과: (1) `GIT_NAMES` 가운데 `.webp` 가 32개, `.jpg` 가 32개이고 확장자를 뗀 이름 집합이 둘에서 같다. `legacy` 의 키 집합이 그 64개와 같다. 직접 해시한 두 값이 `legacy` 의 같은 이름 값과 같다(기준표가 git 기록에서 온다). (2) 64개 이름마다 `working` 에 있고 `working.get(이름) === legacy.get(이름)` 이다. 직접 해시한 작업 트리 두 값이 `working` 의 값과 같다. (3) `working` 의 이름 가운데 `.webp`·`.jpg` 로 끝나는 것이 정확히 64개이고 `SVG_EXT` 로 끝나는 것이 0개다. (4) 유형 키 k 마다 `typeArtFileName(k, 'webp')` 와 `typeArtFileName(k, 'jpg')` 가 `working` 에 있고 32 키에서 나온 64개 이름이 `GIT_NAMES` 의 64개와 같은 집합이다(유형마다 webp 하나와 jpg 하나). (5) webp 32장의 sha256 이 서로 다르고 jpg 32장도 서로 다르다.

### TC-epic-20261122-003 반입 스크립트가 낼 매니페스트와 그림 판 값이 커밋된 파일과 같고 그림 판 값이 파일 바이트에서 나오며 되돌리기 전 값과 다르다
verifies: AC-epic-20261122-003; oracle: integration

- 전제: 골든 `pre-revert.json` 의 `source_commit` 이 40자 16진이고 `art_version` 이 빈 글이 아닌지 먼저 본다. `buildTypeArtOutputs` 는 `scripts/import-type-art.mjs` 에서 import 한다(import 만으로 파일을 쓰지 않는다). 출력 파일의 디스크 내용 sha256 을 동작 전에 적어 둔다.
- 동작: (1) `out = await buildTypeArtOutputs(<REPO_ROOT>/apps/web/public/types)` 를 부르고 `out.files` 의 경로마다 디스크 글을 읽는다. (2) 저장소 루트에서 `process.execPath` 로 `scripts/import-type-art.mjs apps/web/public/types --check` 를 자식 프로세스로 돌리고 종료 코드를 적은 뒤 출력 파일의 sha256 을 다시 구한다. (3) 임시 폴더에 64장을 복사해 `buildTypeArtOutputs(임시 폴더)` 를 한 번 부르고(대조), `typeArtFileName(TYPE_KEYS[0], 'webp')` 와 `typeArtFileName(TYPE_KEYS[0], 'jpg')` 두 장의 끝에 바이트 하나씩을 덧붙인 뒤 다시 부른다(스크립트가 두 형식 가운데 어느 쪽 바이트로 그림 판 값을 내든 걸리게 둘 다 바꾼다). 화면은 렌더하지 않는다(화면 주소의 `v` 는 TC-epic-20261122-001 (7) 이 본다).
- 관측 결과: (1) `out.files` 가 2개 이상이고 `TYPE_ART_MANIFEST_PATH` 와 `artVersion.ts` 로 끝나는 경로를 담는다. 파일마다 `content` 가 디스크 글과 글자 그대로 같다(스크립트를 다시 돌려도 작업 트리에 차이가 없다). `out.artVersion === ART_VERSION` 이고 `Object.keys(out.manifest)` 의 집합이 `TYPE_KEYS` 와 같다(32개). (2) 종료 코드가 0 이고 출력 파일의 sha256 이 앞뒤로 같다(`--check` 는 쓰지 않는다). (3) 바꾸지 않은 임시 폴더의 `artVersion` 은 `ART_VERSION` 과 같고(폴더 자리가 값에 섞이지 않는다) 두 장을 바꾼 뒤의 `artVersion` 은 `ART_VERSION` 과 다르다(그림 판 값이 파일 바이트에서 나온다). (4) `ART_VERSION` 이 골든 `art_version` 과 다르고 `SVG_ERA_ART_VERSION` 이 골든 `art_version` 과 같다. `typeArtSrc(TYPE_KEYS[0])` 의 쿼리 `v` 가 `ART_VERSION` 과 같다(주소를 내는 한 함수가 그림 판 값을 붙인다).

### TC-epic-20261122-004 결과·궁합 공유 이미지가 1200×630 PNG 로 오고 그 안 그림이 그 유형의 예전 일러스트 jpg 바이트다
verifies: AC-epic-20261122-004; oracle: integration

- 전제: 1절 「픽스처」(P1·P2 결과, 잠긴 궁합)·「유형 대응」(`kP1`·`kP2`)·「예전 일러스트 기준표」(크기 64). 두 공유 이미지 파일 `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`·`apps/web/app/[locale]/match/[id]/opengraph-image.tsx` 가 있는지 먼저 본다.
- 동작: (1) `fetchOgImageForTest('result', P1 결과 id)`·`('match', 궁합 id)` 를 부른다. (2) `ogImageElementForTest('result', …)`·`('match', …)` 가 낸 요소를 `react-dom/server` 의 `renderToStaticMarkup` 으로 HTML 로 바꿔 `img` 를 모으고 `src` 의 base64 를 풀어 sha256 을 구한다. (3) 유형 키 32개마다 `await typeArtDataUri(k)` 를 불러 같은 방법으로 푼다. (4) 두 파일 글을 읽는다.
- 관측 결과: (1) 두 응답이 상태 200, `image/png` 이고 바이트가 PNG 서명으로 시작하며 IHDR 의 너비 1200·높이 630 이다. (2) 결과 요소의 `img` 가 정확히 1개, 궁합 요소의 `img` 가 정확히 2개다. 모든 `src` 가 `data:image/jpeg;base64,` 로 시작하고 푼 바이트 머리가 `FF D8 FF` 다. 결과 그림의 sha256 이 `legacy.get(typeArtFileName(kP1, 'jpg'))` 와 같다. 궁합 두 그림의 sha256 묶음이 `kP1`·`kP2` 의 같은 값 묶음과 같다(순서 무관, 두 유형이 같으면 같은 값 둘). (3) 32 키 모두 푼 바이트의 sha256 이 `legacy.get(typeArtFileName(k, 'jpg'))` 와 같고 32 값이 서로 다르다(읽는 파일이 모두 예전 일러스트 64장 안이다). (4) 두 파일 글에 `'typeEmblem' + 'Path'` 가 0번, `/types/` 뒤에 `SVG_EXT` 나 `.webp` 가 오는 글이 0번 나오고 둘 다 `typeArtDataUri` 를 쓴다.

### TC-epic-20261122-005 세 화면의 유형 그림 자리는 너비·높이가 고정이고 그림이 떠도 DOM 이 바뀌지 않아 유형 이름 자리가 그대로다
verifies: AC-epic-20261122-005; oracle: widget

- 전제: jsdom. 1절 「픽스처」. P1 결과 화면(`resultPageElement`, 다른 브라우저 문맥)과 잠긴 궁합 화면(`lockedMatchPageElement`)을 `@testing-library/react` 로 렌더한다. `kP1` 의 유형 해설 페이지는 `renderTypeArtScreensForTest(kP1).typePage` HTML 을 `JSDOM` 으로 읽는다(속성만 본다).
- 동작: 화면마다 그림 요소(결과 `IMG_01` 안의 `img` 이거나 `IMG_01` 자신이 `img` 이면 그 요소, 궁합 `ART_03` 둘, 유형 해설 `ART_02`)와 유형 이름 요소(결과 `NAME_01`, 궁합 `NAME_03` 둘, 유형 해설 `TITLE_02`)를 찾는다. 결과·궁합 화면은 렌더 직후 `container.innerHTML` 과 유형 이름 요소 노드를 적어 두고, 그림마다 `fireEvent.load(img)` 를 일으켜 갱신을 다 흘린 뒤 다시 적는다.
- 관측 결과: (1) 렌더 직후(그림이 뜨기 전)부터 그림 `img` 가 결과 1개·궁합 2개·유형 해설 1개 있고 유형 이름 요소가 결과 1개·궁합 2개·유형 해설 1개 있다. 궁합 화면은 `ART_03` 둘과 `NAME_03` 둘이 모두 `CARDS_03` 안에 있고 문서 순서가 그림 → 유형 이름 → 그림 → 유형 이름이다(카드마다 그림 하나와 유형 이름 하나, 화면 명세 UX-epic-20261122-03 default). (2) 그림 `img` 마다 `width`·`height` 속성이 있고 둘 다 양의 정수 글이며 서로 같고 375 보다 작다(자리가 고정이고 그림 하나가 폭 375 를 넘길 수 없다). 그 `img` 의 인라인 `style` 에 `width`·`height` 선언이 없다. (3) `load` 뒤 `container.innerHTML` 이 앞과 글자 그대로 같고 유형 이름 요소가 같은 노드로 문서에 남아 있다(그림이 뜨기 전과 뜬 뒤에 요소·클래스·크기 속성이 같아 유형 이름 자리가 움직일 길이 없다). 그림 `img` 의 `src` 가 `load` 앞뒤로 같다(자리표시 그림을 바꿔 끼우지 않는다).

### TC-epic-20261122-006 세 화면의 유형 그림 자리 개수와 너비·높이가 되돌리기 전 커밋과 같다
verifies: AC-epic-20261122-005; oracle: golden; baseline: green

- 전제: 1절 「골든 파일」 의 `boxes`. 골든의 `result` 가 1개, `typePage` 가 1개, `match` 가 2개이고 모든 `width`·`height` 가 양의 정수 글인지 먼저 본다(빈 골든으로 통과하지 않는다). 그림 자리 크기는 이 에픽이 바꾸지 않으므로 쓰자마자 green 이다. 이 TC 는 골든을 뽑을 때와 같은 기존 진입점만 쓴다.
- 동작: 골든을 뽑을 때와 같은 세 화면(P1 결과 화면, `kP1` 의 유형 해설 페이지, P1·P2 잠긴 궁합 화면)을 서버 렌더 HTML 로 만들고 골든을 뽑을 때와 같은 규칙(1절 「골든 파일」 `boxes`)으로 `/types/` 아래를 가리키는 `img` 를 문서 순서대로 모아 `{ width, height }` 를 읽는다.
- 관측 결과: 화면마다 모은 목록이 골든 `boxes` 의 같은 화면 목록과 개수·순서·값이 같다. 그림 자리 크기가 되돌리기 전과 같으므로 결과 화면 첫 화면 구성(앞 에픽 AC-epic-20261104-003 이 잰 판)과 세 화면의 가로 폭을 정하는 상자가 그대로다. 브라우저 실측 값(`scrollY`·테두리 상자·`scrollWidth`)은 task 검증의 `type-art-view-check.ts` 와 S5 화면 실측이 낸다(N절).

### TC-epic-20261122-007 파스텔 토큰 열 값과 전역 CSS 테마 변수 값이 되돌리기 전 값 그대로다
verifies: AC-epic-20261122-006; oracle: integration; baseline: green

- 전제: 테스트 안 독립 상수 `EXPECT_TOKENS = { ink: '#fbf7f2', inkSoft: '#f5eee8', card: '#ffffff', line: '#ece2da', gold: '#b4475f', goldSoft: '#8f3550', text: '#2e2530', muted: '#6e6169', lilac: '#ebe4f7', peach: '#fce6dc' }`(ADR-0029 6절이 적은 되돌리기 전 값, ADR-0051 2.4). 전역 CSS 는 TC-epic-20261104-036 이 읽는 테마 변수 파일이다. 이 에픽이 토큰을 바꾸지 않으므로 쓰자마자 green 이다.
- 동작: `PASTEL_TOKENS` 를 읽고 `cssThemeTokens(전역 CSS 글)` 을 부른다.
- 관측 결과: `PASTEL_TOKENS` 의 열 이름이 `EXPECT_TOKENS` 의 열과 같은 집합이고 값이 소문자 hex 로 견줘 모두 같다. 열 이름마다 같은 이름의 전역 CSS 테마 변수가 있고 값이 `EXPECT_TOKENS` 와 같다(견줌 꼴은 TC-epic-20261104-036 과 같다). `cssThemeTokens` 결과가 비어 있지 않다.

### TC-epic-20261122-008 공유 이미지 코드와 이 에픽이 고친 화면 코드 파일에 색 리터럴이 없고 공유 이미지의 띠·바탕은 OgTypeArt 와 PASTEL_TOKENS 에서만 온다
verifies: AC-epic-20261122-006; oracle: integration

- 전제: `TYPE_ART_SCREEN_FILES`(저장소 루트 기준). 테스트 파일 안 판정 함수 둘: `uiLintColorViolations(path, text)` 는 TC-epic-20261104-039 와 같은 `raw_color`·`ai_tell_hex` 판정, `colorLiterals(text)` 는 TC-epic-20261104-037 과 같은 색 리터럴 찾기(hex, `rgb(`·`rgba(`·`hsl(`·`hsla(`·`oklch(`, 값으로 쓴 CSS 색 이름)다. 견본을 먼저 본다: `"className='bg-card'"` 는 0건, `"color: '#3a3a3a'"` 는 `raw_color` 1건, `"background: '#F3F0EA'"` 는 `raw_color`·`ai_tell_hex` 각 1건, `"background: 'rgb(1,2,3)'"` 과 `"color: 'white'"` 는 `colorLiterals` 가 잡는다.
- 동작: `TYPE_ART_SCREEN_FILES` 의 파일 글을 읽어 두 함수를 부른다. `apps/web/app`·`apps/web/components` 아래 `.tsx` 정규 파일(시험 디렉터리 제외) 가운데 글에 `ux.epic_20261122.` 이나 모듈 이름 `type-art` 가 든 파일을 모은다(`TOUCHED`).
- 관측 결과: (1) 견본 판정이 위와 같다. (2) `TYPE_ART_SCREEN_FILES` 가 비지 않았고 파일마다 있으며 확장자가 `.tsx` 이고 `ui_lint` 가 건너뛰는 자리(`tailwind.config.*`, `app/globals.css`, 이름이 `theme.` 로 시작하는 파일, 시험 디렉터리)가 아니다. 이름이 `TypeArt.tsx` 인 파일 하나, `og-type-art.tsx` 하나, `opengraph-image.tsx` 로 끝나는 파일 둘을 담는다. `TOUCHED` 의 모든 파일이 목록 안에 있다(고친 파일을 목록에서 빼 검사를 피하지 않았다). (3) 목록의 모든 파일에서 `raw_color`·`ai_tell_hex` 위반이 0건이다(있으면 `path:line rule text` 를 실패 메시지에 싣는다). (4) 두 `opengraph-image.tsx` 와 `og-type-art.tsx` 의 `colorLiterals` 가 0개다. `og-type-art.tsx` 가 `PASTEL_TOKENS` 를 쓰고 두 `opengraph-image.tsx` 가 `OgTypeArt` 를 쓴다. `ui_lint` 의 나머지 규칙은 S4b·S5 하네스가 실제 `ui_lint` 로 돌린다. 그 결과와 이 TC 가 갈리면 판정 함수를 `ui_lint` 에 맞춰 고친다.

### TC-epic-20261122-009 인수 시험 묶음을 통째로 돌리면 실패가 0건이고 골든 HTML 과 시험 글에 /types/ 아래 SVG 주소가 남아 있지 않다
verifies: AC-epic-20261122-007; oracle: integration

- 전제: 1절 「글자 조각」 과 앞 에픽 계획 1절 「시험 자식 실행」(리포트 거짓 통과 방지 단언 포함). 훑는 정규식은 조각을 이어 만든다: `'/types/'` 다음에 공백·따옴표·꺾쇠·닫는 괄호가 아닌 글자가 0개 이상 오고 `SVG_EXT` 가 오는 꼴. 견본을 먼저 본다: 조각으로 만든 `'/types/' + 'stone-bee' + SVG_EXT + '?v=1'` 은 잡고 `'/types/stone-bee.webp?v=1'` 과 `'/icons/x' + SVG_EXT` 는 잡지 않는다. 이 TC 의 파일 안 시간 제한은 20분이다.
- 동작: (가) `test/acceptance/` 와 `integration_test/acceptance/` 아래 모든 정규 파일(글로 읽히는 `.ts`·`.tsx`·`.js`·`.mjs`·`.json`·`.html`·`.snap`·`.txt`·`.md`)을 줄마다 훑는다. 이 에픽 디렉터리도 훑는다. (나) CIC-0002 와 같은 작업 디렉터리에서 `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261122/**' --reporter=json --outputFile.json=<임시 파일>` 을 자식 프로세스로 돌리고 리포트를 읽는다(자기 자신을 다시 돌리지 않는다). 자식 환경에 표지 `TYPE_ART_SUITE_CHILD=1` 을 넣는다. 이 TC 가 그 표지가 이미 있는 프로세스에서 돌면(다른 에픽의 묶음 재실행 TC 가 이 TC 의 자식 안에서 다시 이 디렉터리를 돌린 경우) (나)를 다시 돌리지 않고 (가)만 본다. 자식 실행이 끝없이 겹치는 것을 막는 장치이고 CIC-0002 job 이 직접 도는 실행에는 표지가 없어 (나)가 늘 돈다.
- 관측 결과: (가) 훑은 파일이 1개 이상이고 그 가운데 `.html` 골든이 1개 이상이다(골든을 훑는 범위에 넣었다). 일치가 0건이다(있으면 `path:line` 을 실패 메시지에 싣는다). (나) 자식 종료 코드가 0 이고 리포트의 `numFailedTests` 가 0, `numPassedTests` 가 1 이상이다. 「시험 자식 실행」 의 리포트 단언(파일이 JSON 으로 읽힌다, 개수가 `assertionResults` 를 센 값과 같다, 종료 코드와 실패 0 이 같은 참·거짓)이 모두 선다. 이 에픽 디렉터리의 TC 는 이 인수 job 자체의 리포트가 본다.

### TC-epic-20261122-010 동의한 문맥에서 결과 화면을 열고 접힌 구획을 펼치면 result_view 와 result_section_open 이 앞 에픽 매개변수로만 한 번씩 나가고 그림 주소가 실리지 않는다
verifies: AC-epic-20261122-008; oracle: widget; observes: EVT-epic-20261122-01, EVT-epic-20261122-02; baseline: green

- 전제: 이 에픽은 이벤트 코드를 바꾸지 않으므로 쓰자마자 green 이다(기존 심볼만 쓴다). 「GA4 대역」(허용, 대역이 1건을 잡는지 먼저 본다). 테스트 안 독립 상수 `EXPECT_PARAMS = { result_view: ['type_key', 'type_changed'], result_section_open: ['section'] }`(analytics-spec 1절)가 `ANALYTICS_EVENT_PARAMS` 의 같은 이름 값과 같은 집합인지 먼저 본다. P1 결과를 「결과를 만든 브라우저」 문맥으로 렌더한다. 금지 글 목록 `FORBIDDEN`: `/types/`, `.webp`, `.jpg`, `SVG_EXT`, `data:image`, P1 의 `1990-05-17`·`19900517`·`08:30`·`별빛테스트`, P1 결과 id.
- 동작: 결과 화면을 렌더하고 이벤트를 모은다. 처음에 접혀 있는 구획의 `section_toggle` 하나를 눌러 펼치고, 같은 것을 눌러 접었다가 다시 펼친다.
- 관측 결과: `result_view` 가 정확히 1건이고 사용자 정의 매개변수 키 집합이 `EXPECT_PARAMS.result_view` 와 같으며 `type_key` 값이 `TYPE_KEYS` 안의 키다. `result_section_open` 이 정확히 1건이고 키가 `section` 하나이며 값이 `RESULT_SECTION_KEYS` 안의 그 구획 키다(다시 펼쳐도 늘지 않는다). 두 이벤트의 매개변수 값을 글로 이은 것에 `FORBIDDEN` 의 어느 글도 없다(유형 그림 주소·생년월일·결과 아이디 0개).

### TC-epic-20261122-011 동의한 문맥에서 궁합 보내기 상자가 보이고 주소 복사를 누르면 match_share_box_view 와 match_share_click 이 앞 에픽 매개변수로만 한 번씩 나가고 그림 주소가 실리지 않는다
verifies: AC-epic-20261122-008; oracle: widget; observes: EVT-epic-20261122-03, EVT-epic-20261122-04; baseline: green

- 전제: 이 에픽은 이벤트 코드를 바꾸지 않으므로 쓰자마자 green 이다(기존 심볼만 쓴다). 「GA4 대역」(허용)·「관찰자 대역」·「공유 대역」. `EXPECT_PARAMS = { match_share_box_view: ['state'], match_share_click: ['state', 'method'] }` 가 `ANALYTICS_EVENT_PARAMS` 의 같은 이름 값과 같은 집합인지 먼저 본다. P1·P2 잠긴 궁합 화면을 렌더한다. `FORBIDDEN`: TC-010 의 그림 글 다섯과 P1·P2 의 생년월일 글(`1990-05-17`·`1985-11-03`), 두 결과 id, 궁합 id.
- 동작: `ux.epic_20261104.07.share_box` 를 `intersectionRatio: 0.6` 으로 `fire` 한다. `ux.epic_20261104.07.share_copy` 를 한 번 누른다. 이벤트와 클립보드 대역 기록을 모은다.
- 관측 결과: `match_share_box_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ state: 'locked' }` 다. `match_share_click` 이 정확히 1건이고 사용자 정의 매개변수가 `{ state: 'locked', method: 'copy' }` 다(키가 이 둘뿐이다). 클립보드 대역이 글을 1번 받았다. 두 이벤트의 매개변수 값을 글로 이은 것에 `FORBIDDEN` 의 어느 글도 없다.

### TC-epic-20261122-012 동의한 문맥에서 luck-deep 결제 화면을 열고 결제 버튼을 누르면 checkout_view 와 purchase_button_click 이 앞 에픽 정의 그대로 한 번씩 나간다
verifies: AC-epic-20261122-008; oracle: widget; observes: EVT-epic-20261122-05, EVT-epic-20261122-06; baseline: green

- 전제: 이 에픽은 이벤트 코드를 바꾸지 않으므로 쓰자마자 green 이다. 「GA4 대역」(허용)·「결제 대행」. 결과 픽스처와 결제 진입은 TC-epic-20261115-2-007 과 같은 렌더 진입점과 결제 제출 도우미(`submitCheckoutForTest`, 동의 칸을 채운 제출)다. `ANALYTICS_EVENT_PARAMS.checkout_view` 와 `.purchase_button_click` 이 `['product']` 인지 먼저 본다. `FORBIDDEN` 은 TC-010 과 같다.
- 동작: P1 결과 화면을 렌더해 이벤트를 모은다. GA4 대역을 다시 놓고 결과 화면 결제 안내 카드로 luck-deep 결제 화면에 들어가 그린 뒤 동의 칸을 채워 결제 버튼을 누른다.
- 관측 결과: 결과 화면 렌더에서는 `checkout_view` 가 0건이다. 결제 화면에서 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. `purchase_button_click` 이 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. 실제 결제 대행 요청은 대역 목록에만 남는다. 두 이벤트의 매개변수 값에 `FORBIDDEN` 의 어느 글도 없다.

## 3. 테스트 계획 4절 실행 환경(사본)

- 테스트 루트: 자동 TC 는 모두 `test/acceptance/epic-20261122/` 에 둔다(ADR-0051 7절 CIC-0002). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든은 같은 디렉터리의 `__golden__/pre-revert.json` 하나다.
- 실행기: vitest. integration·golden TC(001~004·006~009) 파일 머리에 `// @vitest-environment node`, widget TC(005·010~012) 파일 머리에 `// @vitest-environment jsdom` 을 둔다. HTML 읽기는 jsdom `JSDOM` 이다. `vi.mock('server-only', () => ({}))` 를 쓴다.
- git 기록: TC-001·002·004 는 `e7968547^` 에 닿는 checkout 에서 돈다(ADR-0051 7절 전제: 로컬 worktree 는 전체 기록을 갖고 GitHub 실행기라면 CIC-0002 checkout 에 `fetch-depth: 0`). 닿지 못하면 진입점과 테스트의 git 호출이 오류를 던져 TC 가 실패한다. 건너뛰지 않는다.
- 자식 프로세스: TC-003 은 `node`(`process.execPath`)로 반입 스크립트 `--check` 를, TC-009 는 `corepack pnpm test` 를 돌린다. 자식 환경에서 `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 지운다. TC-003 의 임시 폴더는 `os.tmpdir()` 아래에 만들고 끝에서 지운다. 작업 트리의 파일은 어느 TC 도 쓰지 않는다.
- 저장소: 결과·궁합 픽스처는 앞 에픽 계획과 같은 시험 저장소(`sqliteD1()`)를 쓴다. 운영 D1·운영 GA4·네트워크에 닿지 않는다. 그림 자산은 `fetchPublicAssetForTest` 가 `apps/web/public` 에서 읽고 서버를 띄우지 않는다.
- 환경 값: `GA4_MEASUREMENT_ID` 를 CI job 환경에 넣지 않는다(ADR-0051 7절). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘긴다. `TZ` 를 정하지 않는다.
- 브라우저: 두 CI job 에 브라우저가 없다. `apps/web/scripts/qa/type-art-view-check.ts`(Playwright)는 TC 가 부르지 않는다. task 검증과 배포 체크리스트(ADR-0051 2.7 ③)가 로컬에서 돌린다.
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. 새 의존성을 들이지 않는다.

## 4. 테스트 계획 5절 회귀 보존(사본)

- 앞 에픽 인수 시험 가운데 같은 웨이브에서 고치는 것은 ADR-0051 2.5 가 적은 것뿐이다. 모두 PRD 가 운영자 결정으로 뒤집은 AC-epic-20261104-034 와 AC-epic-20261104-035 의 「파스텔 유형 그림」 대목의 직접 결과다.
  - TC-epic-20261104-036: SVG 색·SVG 해시 단언을 걷는다. `PASTEL_TOKENS` 대 전역 CSS 견줌은 남긴다(이 계획 TC-007 이 같은 값을 독립 상수로 다시 본다).
  - TC-epic-20261104-037: 「둘 다 옛 그림 경로 함수를 import 한다」 를 「둘 다 `typeArtDataUri` 를 쓴다」 로 바꾼다. 1200×630·색 리터럴 0·`PASTEL_TOKENS` import 단언은 그대로다.
  - TC-epic-20261104-038(사람 확인, 「새 파스텔 그림」): 이 계획 TC-004 가 대신한다. 옛 서명은 그 시점 기록으로 남는다.
  - `task3-pastel` 등 SVG 주소·SVG 파일을 글자로 단언하는 시험: 기대 주소를 글자로 다시 적지 않고 `typeArtSrc`·`typeArtFileName` 에서 읽은 값으로 고친다.
  - 그림 주소가 든 앞 에픽 골든 HTML: 갱신 명령으로 다시 뽑는다. 바뀌는 곳은 파일마다 그림 주소(`link rel="preload"` 의 `href`, `img` 의 `src`)와 `img` 의 틀 클래스, 새 Key 셋의 `data-ux-key` 뿐이어야 한다. 다른 글자가 바뀌면 다시 뽑지 않고 원인을 먼저 본다.
- 그 밖의 앞 에픽 시험은 기대값을 고치지 않는다. 다른 이유로 red 가 되면 고치지 않고 발견 목록에 적는다. TC-009 가 묶음 전체의 실패 0건을 본다.
- 결과 화면 첫 화면(AC-epic-20261104-003), 결과 순서·접힌 구획·결제 안내, 궁합 보내기 상자, 공유 링크 표지(epic-20261115-2), 유형 해설 페이지의 제목·메타·대표 주소·사이트맵(type-intro-pages-32, PRD 5절)은 이 에픽이 바꾸지 않아 기대값 그대로다.
- 이벤트 여섯의 이름·매개변수·세는 시점은 앞 에픽 TC(TC-epic-20261104-040·042·043·044, TC-epic-20261115-2-003·007)가 그대로 지킨다. 이 계획 TC-010~012 는 그 동작을 이 에픽 AC 로 다시 보는 보증이다.
- 그림 요소의 대체 글과 기존 Key(`IMG_01`·`NAME_01` 등)는 그대로다. 앞 에픽 시험이 그 Key 로 찾던 요소는 그대로 찾힌다.

## 5. 테스트 계획 N절 가운데 이 task 가 쓰는 줄(사본)

- baseline: green 다섯의 까닭(design-engineer-02): 다섯 모두 이 에픽이 바꾸지 않는 동작을 보존하는지 보는 TC 이고 기존 심볼만 써서 인수 시험을 쓰는 시점에 green 이다. TC-006 은 그림 자리 크기(되돌리기 전 커밋에서 뽑은 골든과 같은 커밋에서 견준다), TC-007 은 토큰 값, TC-010~012 는 앞 에픽 이벤트 규격이다. AC-005·006·008 은 「흐트러지지 않는다」·「그대로다」·「그대로 난다」 를 정한 보존 AC 다. 나머지 TC 는 쓰는 시점에 red 다: TC-001(주소가 아직 SVG, 새 Key 없음), TC-002(webp·jpg 없음, SVG 있음), TC-003(스크립트 출력 함수와 그림 판 값), TC-004(공유 이미지가 아직 SVG 를 읽는다), TC-005(새 Key 셋), TC-008(두 공유 이미지가 `OgTypeArt` 를 쓰지 않는다), TC-009(SVG 주소를 담은 시험·골든이 남아 있다). baseline TC 가 쓰는 시점에 red 이면 앞 에픽 코드의 결함이라 baseline 이 아니라 구현 task 가 고친다.
- AC-007 의 위험: 문장이 「인수 시험 전체 실패 0건」 이라 TC-009 는 이 에픽과 무관한 앞 에픽 시험의 실패에도 red 가 된다(예: 시각을 고정하지 않은 골든, discoveries 2026-11-13 TASK-8·10 줄). 그런 실패가 나오면 TC-009 를 느슨하게 고치지 않고 그 시험의 소유 쪽에서 고친다.
- TC-010 은 `result_view` 의 매개변수를 `type_key`·`type_changed` 로 단언한다(상류 확인 요청 선택지 (가), ADR-0051 2.4 판단).

## 6. S4a 가 epic root(main 47c24a63)에서 읽은 시험 쪽 사실

워커가 머지본에서 다시 확인한다. 다르면 머지본이 이긴다.

- 그림 `img` 의 크기 꼴(골든 `boxes` 가 읽는 꼴): 결과 화면 `apps/web/components/result-layout/ResultBody.tsx` 의 `img` 는 속성 없이 클래스 `h-22 w-22`(88·88), 궁합 카드 `apps/web/components/match/LockedMatchBody.tsx` 의 `img` 는 클래스 `h-14 w-14`(56·56), 유형 해설 페이지는 `TypeArt` 가 `width`·`height` 속성 180 을 낸다. 그래서 뽑은 골든은 `result` 1개(88·88), `typePage` 1개(180·180), `match` 2개(56·56)일 것으로 본다. 이 값은 대조용이다. 골든에 손으로 적지 않고 뽑은 값이 다르면 원인을 먼저 본다.
- `ART_VERSION` 은 `apps/web/lib/artVersion.ts` 에 있고 epic root 값은 `bd99a8e23e` 다(골든 `art_version` 과 같아야 한다).
- 앞 에픽 공유 이미지 시험 진입점: `apps/web/test-support/epic-20261104/screens.ts` 의 `fetchOgImageForTest(kind, id)` 는 `{ status, contentType, width, height }` 를 돌려준다(바이트는 돌려주지 않는다). TC-004 (1) 의 PNG 서명·IHDR 단언은 이 값(너비·높이는 IHDR 에서 읽은 값이고 PNG 서명이 아니면 0 이다)으로 본다.
- 앞 에픽 시험에서 SVG 그림을 글자로 기대하는 곳: `integration_test/acceptance/epic-20261104/task3-pastel.test.ts`(TC-036 의 SVG 색·해시·매니페스트 단언과 옛 모듈 import, TC-037 의 옛 경로 함수 import 단언), `integration_test/acceptance/epic-20261116/support/regression-after.ts` 76·85행(주석의 그림 주소 글과 `fetch` 대역의 응답 `content-type`). `task5-result.test.ts`·`ad-open-global/task2-panel.test.tsx` 의 `/types/a.jpg` 는 픽스처 값이라 고치지 않는다.
- 그림 주소가 든 골든 HTML 은 `test/acceptance/fortune-calendar/__golden__/*.result.html`·`*.match.html`·`result-r-x.closed.html`(19개)와 `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`·`private-match.ko.html` 이다(`toMatchFileSnapshot`). 이 골든은 TASK-2 가 화면을 고친 뒤 TASK-3(QA)이 다시 뽑는다. 이 task 는 손대지 않는다.
