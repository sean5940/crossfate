# TASK-0a 컨텍스트: ADR-0051 6절 시그니처와 Source 확인 기록

원본과 해시(입력 매니페스트 git_blob):

- `decisions/adr/0051-legacy-type-art-restore.md` 9ae2941d9abc1f33772aa61bcc4a92c32fd4610a (6절 사본, 7절 명령 사본, N절 「첫 task 확인 항목」 사본)
- `epics/epic-20261122/ux/keys.md` a3b8026def47f8af8d040fe6209443fdfdf7a455 (2절 레지스트리 사본)
- `epics/epic-20261122/test-plan.md` 15f95e98e0a7fc43ffb7ef7b14e660676153afb2 (N절 「엔지니어 확인 요청」 사본. TC 원문은 `context/TASK-0d.md` 2절)

## 1. ADR-0051 6절 공개 API 시그니처(사본)

ADR-0016·0029 6절에서 바뀌거나 늘거나 없어지는 것만 적는다. 적지 않은 심볼은 그 ADR 그대로다. 경로와 기존 이름은 첫 task 가 N절 확인 항목으로 맞춘다. 응답 타입·저장소 타입·이벤트 타입에 칸을 더하지 않는다. UX Key 는 `data-ux-key` 에 keys.md 값(`uxkey:` 를 뗀 것)을 단다.

```text
apps/web/lib/design/type-art.ts   // 부수 효과 없음. 새 파일. type-emblems.ts 를 대신한다
  export const LEGACY_TYPE_ART_REV = 'e7968547^'                 // 예전 일러스트의 기준 커밋(PRD 2절)
  export const TYPE_ART_PUBLIC_DIR = 'apps/web/public/types'     // 저장소 루트 기준
  export type TypeArtFormat = 'webp' | 'jpg'
  export function typeArtFileName(typeKey: TypeKey, format: TypeArtFormat): string   // '<이름>.<format>'. 이름 대응은 e7968547^ 그대로(예: 'stone-bee.webp')
  export function typeArtSrc(typeKey: TypeKey): string           // '/types/' + typeArtFileName(typeKey, 'webp') + '?v=' + ART_VERSION. 화면이 쓰는 유일한 그림 주소
  export const TYPE_ART_MANIFEST_PATH: string                    // 반입 스크립트가 쓰는 매니페스트(저장소 루트 기준). 키 집합은 TYPE_KEYS
  export const TYPE_ART_BAND_PX = 4                              // 화면 띠 폭(UXDR-0044)
  export const OG_TYPE_ART: { readonly result: { readonly diameter: 360; readonly band: 16 }; readonly match: { readonly diameter: 300; readonly band: 16 } }

apps/web/lib/design/artVersion.ts   // 기존 파일. 반입 스크립트만 쓴다(손으로 고치지 않는다)
  export const ART_VERSION: string

apps/web/lib/design/type-art-server.ts   // 서버 전용. 새 파일
  export function typeArtDataUri(typeKey: TypeKey): Promise<string>   // 'data:image/jpeg;base64,' + 그 유형 jpg 파일 바이트의 base64. 다시 인코딩하지 않는다. 파일이 없으면 Error

apps/web/components/TypeArt.tsx   // 기존 파일. props 는 그대로 두고 필요한 것만 더한다
  export function TypeArt(props: TypeArtProps): JSX.Element
    // img 하나: src=typeArtSrc(typeKey), width·height 는 호출 자리가 넘기는 값, alt 는 지금 그대로
    // 클래스: rounded-full object-cover + 띠(ring-4, 테마 변수 lilac) + 자리 바탕(bg, 테마 변수 lilac). 색 리터럴·필터·불투명도·전환 없음
    // data-ux-key: 호출 자리가 넘긴 값. 넘길 칸이 지금 없으면 선택 칸 uxKey?: string 하나만 더한다(기존 호출은 그대로 선다)
  // 호출 자리 Key: 결과 화면 유형 덩어리 = ux.result_expectation_gap.01.type_image(그대로),
  //   유형 해설 페이지 머리 = ux.epic_20261122.02.type_art, 궁합 화면 유형 카드 = ux.epic_20261122.03.type_art(카드마다 하나)
  // 궁합 화면 유형 카드의 유형 이름 요소: data-ux-key ux.epic_20261122.03.type_name(카드마다 하나)

apps/web/components/og/og-type-art.tsx   // 새 파일. ImageResponse(Satori) 안에서만 쓴다
  export function OgTypeArt(props: { src: string; diameter: number; band: number }): JSX.Element
    // 바깥 div: display flex, 가운데 정렬, 너비·높이 diameter + 2×band, borderRadius 원, background PASTEL_TOKENS.lilac, margin -band
    // 안 img: src, 너비·높이 diameter, borderRadius 원, objectFit 'cover'. 색 리터럴 없음

apps/web/app/[locale]/result/[id]/opengraph-image.tsx · apps/web/app/[locale]/match/[id]/opengraph-image.tsx   // 기존 파일
  // 그림: <OgTypeArt src={await typeArtDataUri(typeKey)} {...OG_TYPE_ART.result|match} />. 결과 1개, 궁합 2개. typeEmblemPath 를 쓰지 않는다
  // size 1200×630, 배치·글자·바탕은 그대로. 색은 PASTEL_TOKENS 에서만

scripts/import-type-art.mjs   // 기존 파일. e7968547^ 의 래스터 판으로 되돌리고 아래 둘을 더한다
  export function buildTypeArtOutputs(dir: string): Promise<{ manifest: Record<string, unknown>; artVersion: string; files: { path: string; content: string }[] }>   // 스크립트가 쓸 파일 내용을 계산만 한다(쓰지 않는다)
  // 실행: node scripts/import-type-art.mjs <dir>           → files 를 쓴다(지금 동작)
  //       node scripts/import-type-art.mjs <dir> --check   → 디스크와 견줘 같으면 종료 0, 다르면 다른 path 를 한 줄씩 내고 종료 1. 쓰지 않는다

// 없앤다
apps/web/lib/design/type-emblems.ts(typeEmblemPath·svgPaintColors·TYPE_EMBLEM_MANIFEST_PATH), type-emblems.sha256.json, apps/web/public/types/*.svg

// 자산(되살린다. 바이트 그대로)
apps/web/public/types/<이름>.webp × 32, apps/web/public/types/<이름>.jpg × 32   // git checkout e7968547^ -- …

// 시험 진입점(인수·게이트 시험이 쓴다)
apps/web/test-support/type-art.ts   // 새 파일
  export const SVG_ERA_ART_VERSION: string   // 되돌리기 전 커밋의 ART_VERSION 을 글자 그대로. 주석에 그 커밋 sha
  export const TYPE_ART_SCREEN_FILES: readonly string[]   // 이 에픽이 고친 화면 코드 파일(저장소 루트 기준 .tsx). TypeArt.tsx, og-type-art.tsx, 두 opengraph-image.tsx 와 Key·주소를 고친 호출 자리 파일
  export function legacyTypeArtSha256(): Promise<ReadonlyMap<string, string>>   // git ls-tree 로 LEGACY_TYPE_ART_REV 의 TYPE_ART_PUBLIC_DIR 파일 이름을 얻고 git cat-file blob 바이트의 sha256 을 낸다. 키는 파일 이름. 커밋에 닿지 못하면 Error('legacy type art commit unreachable')
  export function workingTypeArtSha256(): Promise<ReadonlyMap<string, string>>  // 작업 트리 같은 폴더의 모든 파일(확장자 무관) 이름 → sha256
  export function renderTypeArtScreensForTest(typeKey: TypeKey, locale?: 'ko'): Promise<{ result: string; typePage: string; match: string }>
    // 그 유형의 결과 화면, 유형 해설 페이지, 그 유형과 픽스처 P1 의 궁합 화면(잠긴 궁합)의 서버 렌더 HTML. 결과는 그 유형이 나오는 생년월일을 결정적으로 찾아 만든다(찾은 값은 기억해 둔다)
  export function fetchPublicAssetForTest(urlPath: string): Promise<{ status: number; contentType: string | null; bytes: Uint8Array }>
    // 쿼리를 뗀 경로를 apps/web/public 에서 찾는다. 있으면 200 과 확장자에서 온 Content-Type('.webp' → 'image/webp', '.jpg' → 'image/jpeg'), 없으면 404
  export function ogImageElementForTest(kind: 'result' | 'match', id: string): Promise<React.ReactElement>   // opengraph-image 가 ImageResponse 에 넘기는 JSX
  // 그대로 쓰는 앞 에픽 진입점: fetchOgImageForTest(kind, id), installGtagProbe, 픽스처 P1·P2 와 초대 제출 진입점(ADR-0029 6절 test-support)

apps/web/scripts/qa/type-art-view-check.ts   // Playwright(개발 의존성). 새 파일. 운영 번들·CI 밖
  // 인자: 개발 서버 주소와 픽스처 지정(first-view-check.ts 와 같은 방식)
  // 출력: 화면·크기별 scrollY, type_image·type_name 화면 안 여부, 세 화면 × 폭 375·1280 의 scrollWidth·innerWidth, 그림 뜨기 전·뒤 유형 이름 상자(x·y·너비·높이), 그림 주소의 상태·Content-Type
  // 종료 코드: 모두 맞으면 0, 하나라도 어긋나면 1, 서버·브라우저를 못 띄우면 2

// 시험(비인수, 필수 게이트)
apps/web/lib/design/__tests__/type-art.test.ts
  it: 'type art files are legacy raster only'      // TYPE_KEYS 마다 webp 1·jpg 1 이 있고 폴더의 .svg 가 0개. webp 머리 'RIFF'…'WEBP', jpg 머리 FF D8 FF. 매니페스트 키 집합 = TYPE_KEYS
  it: 'type art outputs match import script'       // buildTypeArtOutputs(TYPE_ART_PUBLIC_DIR) 의 files 가 디스크 내용과 같고 artVersion === ART_VERSION
  it: 'type art src is versioned webp'             // typeArtSrc(key) === '/types/' + typeArtFileName(key,'webp') + '?v=' + ART_VERSION, 32개가 서로 다르다. ART_VERSION !== SVG_ERA_ART_VERSION
  it: 'type art data uri is the jpg bytes'         // typeArtDataUri(key) 가 'data:image/jpeg;base64,' 로 시작하고 푼 바이트가 jpg 파일과 같다(유형 32개)
  it: 'type emblem module leaves no strings'       // type-emblems.ts·type-emblems.sha256.json 이 없고 apps/web 소스에 옛 이름(조각 이어 붙이기로 만든 'typeEmblem' + 'Path' 등)이 0건
  // 그대로 남는 앞 에픽 게이트 시험: PASTEL_TOKENS 대 전역 CSS 견줌
```

## 2. S4a 가 epic root(main 47c24a63)에서 읽은 Source 의 실제 꼴

ADR 은 Source 를 읽지 못하고 썼다. 아래는 S4a 세션이 작업 디렉터리에서 직접 읽은 값이다. 6절의 경로·수치가 아래와 다르면 아래(머지본)를 따른다(ADR 머리말 「경로와 기존 이름은 첫 task 가 맞춘다」, 2.2·2.3 「코드 값이 다르면 코드 값을 둔다」). 워커는 claim 뒤 머지본에서 다시 확인한다.

- `ART_VERSION` 의 자리는 `apps/web/lib/artVersion.ts` 다(6절의 `lib/design/artVersion.ts` 가 아니다). 옮기지 않는다. epic root 값은 `"bd99a8e23e"` 이고 이것이 `SVG_ERA_ART_VERSION` 이다.
- 유형 키 → 그림 이름 대응은 `packages/narrate/src/typeNames.ts` 의 `TYPE_ART`(값이 `bright-falcon.webp` 처럼 옛 확장자가 붙은 이름)이고 `typeNames("ko")[typeKey].art`·`TYPE_ART_FILES` 로 읽는다. `typeArtFileName` 은 이 이름에서 확장자를 떼고 format 을 붙인다.
- 지금 그림 주소를 만드는 곳은 넷이다.
  - `apps/web/lib/design/emblem-path.ts` 의 `emblemPathForArt(art)`: `/types/<이름>` 뒤에 평면 그림 확장자를 붙인다. 다른 모듈을 import 하지 않아 클라이언트 부품이 써도 `@crossfate/narrate` 가 브라우저 번들에 들지 않는다.
  - `apps/web/components/TypeArt.tsx` 75행, `apps/web/components/result-layout/ResultBody.tsx` 130행, `apps/web/components/match/LockedMatchBody.tsx` 56행: 위 경로 뒤에 `?v=${ART_VERSION}` 을 붙인다.
  - 경로를 넘기는 곳: `apps/web/server/result-view/result-reading.ts` 186행(`imageSrc: emblemPathForArt(profile.typeArt)`), `apps/web/app/[locale]/match/[id]/page.tsx` 306·307행.
  - 그림 미리 불러오기(`link rel="preload"`)를 내는 코드는 `apps/web` 소스에서 찾지 못했다.
- 화면의 그림 요소.
  - 결과 화면: `ResultBody.tsx` 가 `img` 를 직접 그린다. `data-ux-key` 는 `img` 자신에 있다(`type_image`). 크기는 속성 없이 클래스 `h-22 w-22 shrink-0 rounded-full object-cover`(88).
  - 궁합 카드: `LockedMatchBody.tsx` 의 `LockedMatchTypeCards` 가 `img` 를 직접 그린다. 크기는 클래스 `h-14 w-14 rounded-full object-cover`(56). 그림과 유형 이름 `p` 에 Key 가 없다.
  - 유형 해설 페이지: `apps/web/app/[locale]/type/[slug]/page.tsx` 153행이 `TypeArt` 를 `size={180}` 으로 부른다(UXDR 표의 132 가 아니다. 180 을 둔다). 그림에 Key 가 없다. `h1` 의 Key 는 한국어 판에서만 단다(`isKo`).
  - `TypeArt` 의 다른 호출 자리: `apps/web/components/FortunePanels.tsx` 의 `ProfileHero`(`size={170}`).
  - `TypeArt` 는 `"use client"` 부품이다. props 는 `art`(그림 이름)·`spec`·`name`·`size`·`available` 이고 유형 키를 받지 않는다. `img` 를 `div`(인라인 너비·높이)로 감싸고 받는 동안 `LoadingOrbit` 을 겹치며 실패하면 `Emblem` 문양으로 바꾼다. `img` 는 `width`·`height` 속성과 인라인 `borderRadius: 24`(둥근 사각)다.
- 공유 이미지.
  - 두 `opengraph-image.tsx` 는 `shareArtSrc(typeEmblemPath(typeKey), await requestOrigin())`(`apps/web/lib/typeArt.ts`)로 그림을 얻는다. 정적 자산을 자기 주소로 `fetch` 해 data URI 로 싣는 길이다. `lib/typeArt.ts` 머리말: Cloudflare Workers 에는 파일 읽기가 없어(`fs.readFile is not implemented`) 파일 시스템을 건드리지 않는다. 못 가져오면 `null` 이고 문양(`EmblemBars`)이나 번지는 판으로 물러선다.
  - 지금 그림 자리: 결과 380×380(`borderRadius: 28`, line 2px 테두리), 궁합 220×220(`borderRadius: 24`, line 2px 테두리, 사람 칸 너비 280).
  - 시험 환경에서는 자기 주소 `fetch` 가 실패한다. 앞 에픽 시험 도우미(`integration_test/acceptance/epic-20261116/support/regression-after.ts`, `apps/web/scripts/ops/subtype-plain-renderer.ts`)는 `localhost` 의 `/types/` 요청을 `apps/web/public` 에서 읽어 주는 `fetch` 대역을 건다.
- 반입 스크립트 `scripts/import-type-art.mjs`.
  - 모듈 최상위에서 바로 실행한다. `process.argv` 에 폴더가 없으면 `process.exit(1)` 이다. export 가 없다. 그래서 지금은 import 만 해도 실행된다.
  - 저장소 루트를 cwd 로 가정한 상대 경로를 쓴다(`packages/narrate/src/typeNames.ts`, `apps/web/lib/design/pastel-tokens.ts`, `apps/web/public/types`).
  - 평면 그림만 읽고(색·금지 요소 검사) 유형 키 → sha256 목록을 `apps/web/lib/design/type-emblems.sha256.json` 에, 그림 판 값을 `apps/web/lib/artVersion.ts` 에 쓴다. 그림 판 값은 폴더의 그림 파일을 이름 차례로 이름과 내용을 이어 sha256 한 앞 10자다.
- 지금 그림 파일을 지키는 비인수 시험: `apps/web/lib/__tests__/typeArt.test.ts`(평면 그림 32장 있음, 래스터 없음, 그림 판 값 계산), `apps/web/lib/design/__tests__/type-emblems.test.ts`·`type-emblems-render.test.ts`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts` 123행(옛 모듈 export 표).
- 테마 변수 lilac 의 이름은 `--color-lilac`(`apps/web/app/globals.css` 20행, 값 `#ebe4f7`)이다. 화면 코드는 `bg-[var(--color-ink-soft)]` 꼴로 테마 변수를 쓴다.
- 시험 진입점: `apps/web/test-support/epic-20261104/` 에 `screens.ts`(`fetchOgImageForTest`, `screenTextForTest`), `match.ts`(`lockedMatchPageElement`), `forms.ts`(`submitBirthFormForTest`·`submitInviteFormForTest`), `fixtures.ts`(`seedInviteForTest`, `fixtureDbModule`, `fixtureHeadersModule`)가 있다. 인수 시험은 `vi.mock` 으로 `@/lib/db`·`next/headers` 등을 이 픽스처 모듈로 바꾼다(`integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 머리 참고).
- CI: `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 job 이 이미 있다. CIC-0002 checkout 에 `fetch-depth` 가 없다(기본 깊이 1).
- S4a 가 확인하지 못한 것(git 을 부를 수 없었다): `e7968547^` 가 닿는지와 그 커밋의 `apps/web/public/types/` 파일 이름, 그 커밋의 반입 스크립트·`TypeArt`·공유 이미지 코드.

## 3. S4a 가 정한 것(6절을 머지본에 맞춘 결정)

- `ART_VERSION` 은 `apps/web/lib/artVersion.ts` 에 그대로 둔다. `buildTypeArtOutputs` 의 `files` 는 그 경로를 담는다(TC-003 은 `artVersion.ts` 로 끝나는 경로를 본다).
- `OG_TYPE_ART` 는 지금 코드 값을 둔다: `{ result: { diameter: 380, band: 16 }, match: { diameter: 220, band: 16 } }`. 6절 타입의 360·300 대신 이 수가 리터럴 타입이 된다(ADR 2.3 「지금 코드의 그림 지름이 다르면 코드 값을 두고 띠만 16 으로 둔다」).
- 화면 자리 크기는 코드 값을 둔다: 결과 88, 궁합 카드 56, 유형 해설 180, `ProfileHero` 170.
- 그림 주소를 내는 모듈은 둘로 나눈다. 클라이언트 부품 `TypeArt` 가 `@crossfate/narrate` 를 끌어오지 않게 하려는 것이다.
  - `apps/web/lib/design/type-art-path.ts`(새 파일, 다른 앱 모듈을 import 하지 않는다. `ART_VERSION` 만 import): `typeArtFileNameForArt(art: string, format: TypeArtFormat): string`, `typeArtSrcForArt(art: string): string`. `emblem-path.ts` 를 대신한다. `/types/` 주소를 글자로 만드는 곳은 이 파일 하나다.
  - `apps/web/lib/design/type-art.ts`(6절 그대로의 공개 심볼): `typeArtFileName(typeKey, format)`·`typeArtSrc(typeKey)` 는 유형 키를 그림 이름으로 옮겨 위 두 함수를 부른다.
  - 6절의 「소스에서 `/types/` 주소를 글자로 만드는 곳은 `type-art.ts` 뿐」 은 「`type-art-path.ts` 뿐」 으로 읽는다. 공개 시그니처와 값은 6절과 같다.
- `TYPE_ART_MANIFEST_PATH`: `e7968547^` 의 반입 스크립트가 매니페스트 파일을 썼으면 그 경로를 쓴다. 쓰지 않았으면 `apps/web/lib/design/type-art.manifest.json` 으로 둔다. TASK-0a 가 확인해 상수에 적고 TASK-1 이 그 상수를 따른다.
- 새 Key 셋의 상수는 `apps/web/components/type-art-ux-key.ts`(새 파일)에 둔다: `TYPE_ART_UX_KEYS = { typePageArt: 'ux.epic_20261122.02.type_art', matchArt: 'ux.epic_20261122.03.type_art', matchName: 'ux.epic_20261122.03.type_name' }`. 그 요소들에 이미 달린 Key 가 없어(2절) 한쪽을 고를 일이 없다.
- `typeArtDataUri` 가 jpg 바이트를 얻는 길은 TASK-1 이 정한다(`context/TASK-1.md` 3절). TASK-0a 의 스텁은 빈 글을 돌려준다.

## 4. keys.md 2절 레지스트리(사본)

| UXKEY | 화면 UX ID | 설명 |
|---|---|---|
| uxkey:ux.epic_20261122.02.type_art | UX-epic-20261122-02 | 유형 해설 페이지 머리의 유형 그림. 그 유형의 예전 일러스트(webp)를 지름 132 원 자리에 보인다. 페이지에 하나 |
| uxkey:ux.epic_20261122.03.type_art | UX-epic-20261122-03 | 궁합 화면 유형 카드 안의 유형 그림. 그 사람 유형의 예전 일러스트(webp)를 지름 56 원 자리에 보인다. 카드마다 하나, 화면에 둘 |
| uxkey:ux.epic_20261122.03.type_name | UX-epic-20261122-03 | 궁합 화면 유형 카드 안의 유형 이름. 카드마다 하나, 화면에 둘. 그림이 뜨기 전과 뜬 뒤에 위치가 같다 |

## 5. ADR-0051 7절 CI 체크 명령(사본)

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`, job name `CIC-0001 local gates`). 필수. 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- 로컬 게이트와 차이: 없다. 입력 사본 `settings/local-gates.json`(출처 Source `ultra.config.json`)의 `gates` 다섯 명령과 순서·글자가 같다. 2는 인수 테스트를 뺀 꼴이다(`**/acceptance/**` 제외, 이 저장소는 vitest).
- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`). 비필수. 명령:
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
- 이 에픽이 지킬 전제: 시험은 네트워크·운영 GA4·운영 D1 을 쓰지 않는다. `GA4_MEASUREMENT_ID` 를 두 job 환경에 넣지 않는다. AC-002 의 기준(`legacyTypeArtSha256`)은 git 기록에서 읽는다. 닿지 못하면 진입점이 오류를 던져 시험이 실패한다. 건너뛰지 않는다. `type-art-view-check.ts` 는 CI job 에서 실행하지 않는다. 인수 시험은 그림 주소·파일 이름을 글자로 다시 적지 않고 `typeArtSrc`·`typeArtFileName`·`ART_VERSION` 에서 읽는다.

## 6. ADR-0051 N절 「첫 task 확인 항목」(사본)과 S4a 가 이미 본 답

1. `e7968547^` 가 main 에서 닿는지, 그 커밋의 `apps/web/public/types/` 에 webp 32·jpg 32 가 있는지와 파일 이름 꼴. `TypeKey` 와 파일 이름의 대응 함수(지금 이름과 자리). → 앞의 둘은 S4a 가 보지 못했다. 워커가 `legacyTypeArtSha256()` 을 돌려 확인한다. 대응은 2절.
2. `components/TypeArt.tsx` 의 지금 props·그리는 요소·호출 자리 전부(화면 셋 밖 자리 포함)와 자리 크기(88·132·56 과 같은지), 미리 불러오기를 누가 내는지, Key 를 넘기는 칸이 있는지. 유형 해설 페이지 머리 그림과 궁합 카드의 그림·유형 이름에 이미 Key 가 있는지. → 2절(크기 88·180·56·170, 미리 불러오기 없음, Key 칸 없음, 기존 Key 없음).
3. 두 `opengraph-image.tsx` 가 지금 SVG 를 읽는 길과 `e7968547^` 에서 jpg 를 읽던 길(파일 읽기·자기 출처 fetch·자산 묶음 가운데 무엇인지), 그 길이 OpenNext Workers 빌드에서 서는지. 지금 그림 지름(360·300 과 같은지)과 그림을 감싼 배치. → 지금 길은 자기 출처 fetch, 지름 380·220(2절). 옛 길은 워커가 본다.
4. `scripts/import-type-art.mjs`·매니페스트·`artVersion.ts` 의 자리와 `e7968547^` 판과의 차이. 같은 계산을 하는 기존 시험(발견 목록 2026-11-13 TASK-3 셋째 줄)의 자리. 그 시험이 6절 `type art outputs match import script` 와 겹치면 하나로 합친다. → 자리는 2절. 같은 계산을 하는 시험은 `apps/web/lib/__tests__/typeArt.test.ts` 다. 옛 판과의 차이는 워커가 본다.
5. 테마 변수 lilac 의 이름(`--color-lilac` 꼴인지)과 Tailwind 에서 고리·바탕에 쓰는 클래스 꼴. → `--color-lilac`. `ring-4 ring-[var(--color-lilac)] bg-[var(--color-lilac)]`.
6. `typeEmblemPath`·`svgPaintColors`·`TYPE_EMBLEM_MANIFEST_PATH` 를 쓰는 소스와 시험의 목록(2.5 의 대상). `/types/` 뒤 `.svg` 를 담은 골든 HTML 목록과 갱신 명령. → 소스: 두 `opengraph-image.tsx`, `lib/design/type-emblems.ts`, `server/result-view/result-reading.ts`(다시 내보낸 `emblemPathForArt` 만), 시험 넷(2절). 인수 시험과 골든 목록은 `context/TASK-0d.md` 6절. 골든은 `toMatchFileSnapshot` 이라 그 시험 파일을 `-u` 로 돌려 다시 뽑는다.
7. 유형 32개마다 그 유형이 나오는 생년월일을 결정적으로 찾는 길(`renderTypeArtScreensForTest`)과 궁합 픽스처를 만드는 기존 진입점 이름. → 궁합 픽스처는 2절의 `test-support/epic-20261104/`. 생년월일 찾기는 워커가 정한다.
8. main 의 CIC-0002 checkout 깊이와 리포트 단계 유무. → 깊이 기본값(1), 리포트 단계 있음(`if-no-files-found: ignore`).

## 7. 테스트 계획 N절 「엔지니어 확인 요청」(사본)

엔지니어 확인 요청(S4a 첫 task 가 ADR-0051 N절 「첫 task 확인 항목」 에 적으면 인수 시험 작성 task 가 그대로 쓴다):

1. `scripts/import-type-art.mjs` 를 import 만 해서는 파일을 쓰지 않는지(CLI 진입 판정), `buildTypeArtOutputs` 의 `files[].path` 가 저장소 루트 기준인지, 저장소 밖 폴더를 넘겨도 계산하는지, 그림을 디코딩하지 않고 바이트만 읽는지(TC-003 (3) 은 임시 폴더 사본과 끝에 바이트를 덧붙인 두 장으로 부른다. 디코딩해 거부하면 사본을 바꾸는 방법만 고치고 단언은 그대로 둔다).
2. 결과 화면 `IMG_01` 이 `img` 자신에 달렸는지 감싼 요소에 달렸는지(TC-001·005 는 둘 다 받는다), `width`·`height` 를 `img` 속성으로 내는지(`next/image` 를 쓰면 속성 꼴). 되돌리기 전 커밋의 그림 `img` 가 크기를 어떤 꼴로 정하는지(속성, `w-`·`h-`·`size-` 클래스, 대괄호 px 클래스 가운데 무엇인지. 1절 「골든 파일」 `boxes` 가 읽는 꼴 밖이면 뽑기가 실패하므로 그 꼴을 알려 준다).
3. `resultPageElement`·`lockedMatchPageElement` 가 낸 요소를 `@testing-library/react` 로 렌더할 수 있는지(TC-005·010·011). 안 되면 앞 에픽 widget TC(TC-epic-20261104-040·042)가 쓰는 렌더 진입점을 그대로 쓴다. 단언 내용은 그대로다.
4. 유형 해설 페이지 기본 export 의 이름·자리와 「유형 목록」 심볼(`TYPE_SLUGS`·`typeKeyForSlug`·`typePageSlug`)의 지금 이름(1절 「유형 대응」, 골든).
5. `fetchOgImageForTest` 가 돌려주는 값의 꼴(상태·`Content-Type`·바이트를 읽는 법)과 `ogImageElementForTest` 가 낸 요소를 `renderToStaticMarkup` 으로 바꿀 수 있는지(TC-004).
6. 인수 job 실행 환경에 브라우저 자동화가 이미 있는지. 있으면 `type-art-view-check.ts` 의 측정을 integration TC 로 더한다.
7. 골든을 뽑는 커밋(epic root 가 갈라진 main 커밋)의 sha 와 그 커밋의 `ART_VERSION`(`SVG_ERA_ART_VERSION` 과 같은 값이어야 한다, TC-003).

S4a 가 이미 본 답: 1번은 지금 import 만으로 실행된다(TASK-0a 가 진입 판정을 넣는다). 2번은 `img` 자신에 달렸고 결과·궁합은 클래스 `h-22 w-22`·`h-14 w-14`, 유형 해설은 속성 180 이다. 5번의 `fetchOgImageForTest` 는 `{ status, contentType, width, height }` 를 돌려주고 바이트는 돌려주지 않는다. 7번은 main `47c24a63`(워커가 40자 sha 를 `git merge-base` 로 얻는다)·`bd99a8e23e` 다. 3·4·6번은 워커가 본다.
