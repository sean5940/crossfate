<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-25
last-reviewed: 2026-11-25
status: active
epic-key: epic-20261122
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261122/brief.md
  - .planning/epics/epic-20261122/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 인터페이스 스텁과 시험 진입점

## 판정 요약

- 만드는 것: ADR-0051 6절의 새 심볼 스텁 다섯 파일이다. 반입 스크립트의 실행 진입 판정과 `buildTypeArtOutputs` 스텁과 `--check` 도 만든다. 게이트 시험 하나와 시험 진입점 일곱 이름도 만든다. 화면·공유 이미지·그림 파일·`ART_VERSION` 값은 그대로다.
- 지금 판정할 것: 없음. task V·brief 와 다르게 가는 결정은 없다. `TYPE_ART_MANIFEST_PATH` 는 context 3절 규칙을 적용해 `apps/web/lib/design/type-art.manifest.json` 으로 정했다(1절 A3).
- 남은 위험: CI 의 얕은 checkout 에서는 `legacyTypeArtSha256` 이 던진다. 시험 진입점의 상시 회귀 시험은 없다(CI 에서 못 도는 시험을 게이트에 넣지 않으려는 선택이다). `ogImageElementForTest` 가 라우트 요소를 붙잡는 길은 batch 5 실측 전까지 미확정이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `legacyTypeArtSha256` 의 키가 97개다(`e7968547^` 폴더에 svg 32·webp 32·jpg 32·README). svg 를 지운 작업 트리와 전부 견주면 늘 다르다 | TASK-0d(견줌 단언)·TASK-1 | 견줌 범위를 webp·jpg 로 좁힐지 정한다. 이 task 는 시그니처 글자대로 97개를 낸다 |
| CIC-0002 checkout 깊이가 1(기본값)이라 CI 에서 `e7968547^` 에 닿지 못한다. 그때 `legacyTypeArtSha256` 이 던져 AC-002 시험이 실패한다 | ci.yml 을 맡는 task·사람 | `fetch-depth: 0` 을 더하거나 기준 해시를 파일로 박는다. 이 task 는 ci.yml 을 고치지 않는다(task 2절 제외) |
| ADR 6절은 `e7968547^` 를 래스터 판으로 본다. 그 커밋의 스크립트와 `ART_VERSION` 은 SVG 판이다. 래스터 판은 `edd23e00^` 에 있다 | TASK-1 | 되돌릴 스크립트 판·`ART_VERSION` 계산식(webp·jpg 만 해시)·`<dir>` 인자 뜻(PNG 원본 폴더인지 완성 폴더인지)을 정한다 |
| 6절 `typeArtDataUri` 는 "jpg 파일 바이트" 라 적었다. Workers 는 파일 읽기가 없다(AGENTS.md) | TASK-1 | 옛 길(자기 주소 fetch. N절 확인 3번)로 구현하고 6절 문구를 그렇게 읽는다고 확인한다 |
| `ogImageElementForTest` 가 라우트를 고치지 않고 요소를 붙잡는 길이 서는지(1절 A9) | batch 5 실측 | 서면 해소다. 안 서면 라우트를 고치지 않고 까닭을 PR 발견 목록에 적는다. TASK-1 이 맞춘다 |

## 1. 가정·전제

새 화면·뷰가 없어 컨테이너 대안은 해당 없다. 결함 수정 task 가 아니라 근본 원인 표는 뺀다. Gate 1(모호성)은 통과했다. 영향 모듈이 파일 단위로 정해져 있고 V1~V7 이 명령과 기대 출력을 적는다.

- A1: `e7968547^` 는 main 에서 닿는다. `git merge-base --is-ancestor e7968547 origin/main` 이 0 이다. `git log -1 --format=%H "e7968547^"` 은 `7191bc7b777fb5d5ad02e35754ee5ee29750ce0d` 다. task Notes 의 멈춤 조건은 성립하지 않는다.
- A2: 그 폴더는 97개다. `git show "e7968547^:apps/web/public/types/"` 가 README 하나와 유형 32개마다 jpg·svg·webp 를 낸다. `legacyTypeArtSha256` 은 6절 글자대로 걸러 내지 않고 97개를 키로 낸다(미결 사안 1행).
- A3: `TYPE_ART_MANIFEST_PATH` 는 `apps/web/lib/design/type-art.manifest.json` 이다. `e7968547^` 의 스크립트가 쓰는 매니페스트는 `type-emblems.sha256.json` 이다. 6절이 이 파일을 없앤다. 래스터 판(`edd23e00^`)은 매니페스트를 쓰지 않았다. 없앨 파일을 새 상수가 가리키면 6절 `type emblem module leaves no strings` 와 부딪친다.
- A4: `SVG_ERA_ART_VERSION` 은 `"bd99a8e23e"` 다. epic root 의 `apps/web/lib/artVersion.ts` 와 `git show 47c24a633b2aa766ae16383d01034495837b2bb2:apps/web/lib/artVersion.ts` 가 같은 값이다. 주석에 이 40자 sha 를 적는다(`git merge-base origin/main HEAD` 값).
- A5: 스텁은 타입 기본값(빈 글·빈 `div`)만 돌려준다. `node:fs` 도 `server-only` 도 쓰지 않는다. `type-art-server.ts` 에 `import "server-only"` 를 넣지 않는 것은 선택이다. 넣으면 이 모듈을 부르는 모든 시험이 mock 두 줄을 더 걸어야 한다. 진짜 구현을 쓰는 TASK-1 이 정한다.
- A6: `apps/web/test-support/type-art.ts` 는 Node API 를 써도 된다. `@/test-support` 를 import 하는 파일 27개는 모두 `__tests__` 나 `*.test.ts` 라 운영 번들에 들지 않는다(Grep 확인). `node:fs`·`node:crypto` 는 같은 폴더의 `clock-scan.ts`·`ad-unlock.ts`·`judgment-base.ts` 가 쓴다. `node:child_process` 는 `apps/web/scripts/dump-*.ts` 와 시험 파일들이 쓴다.
- A7: 진입점은 시험 파일이 `vi.mock` 을 건 뒤 부르는 꼴이다. 앞 에픽 진입점(`epic-20261104/*.ts`)은 머리 주석에 그렇게 적혀 있다. 거는 mock 은 `server-only`(원문과 `@/node_modules/server-only/index.js` 둘)와 `@/lib/db`→`fixtureDbModule` 과 `@/server/purchases/purchase-store`→`fixturePurchaseStoreModule` 과 `@/node_modules/next/headers.js`→`fixtureHeadersModule` 등이다(`integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 25~34행). 새 진입점은 이 mock 을 스스로 걸지 않는다. 예외는 `next/og` 대역이다(A9). `type-art.ts` 머리 주석에 이 전제를 적는다.
- A8: 저장 대역을 확인한다. `renderTypeArtScreensForTest` 는 `storeKind()` 가 `"file"` 이면 던진다. mock 없이 부르면 `apps/web/.data/store.json` 에 생년월일이 쌓이기 때문이다(AGENTS.md 개인정보 규칙).
- A9: `ogImageElementForTest` 는 `next/og` 의 `ImageResponse` 를 대역으로 바꿔 첫 인자를 붙잡는다. `vi.doMock` 으로 바꾼 뒤 라우트를 쿼리 접미(`?type-art-og`)를 붙인 지정자로 불러 별도 모듈 인스턴스를 만든다. 원래 인스턴스는 `fetchOgImageForTest` 가 그대로 쓴다. `screens.ts` 의 `stubConnection` 이 같은 `vi.doMock` 방식이다. 이 길이 서는지는 batch 5 probe 가 본다.
- A10: `pastel-tokens.test.ts` 의 PASTEL_TOKENS 대 전역 CSS 견줌은 그대로 남는다. `apps/web/lib/__tests__/typeArt.test.ts` 는 건드리지 않는다. 그 시험은 SVG 판 값을 지킨다. TASK-1 이 `type art outputs match import script` 와 합친다.

## 2. 영향 파일

신규 파일은 폴더 실재를 확인했다. `apps/web/components/og/` 폴더는 지금 없어 이 task 가 만든다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/design/type-art-path.ts` | 신규 | `TypeArtFormat` 정의와 `typeArtFileNameForArt`·`typeArtSrcForArt` 스텁. 다른 앱 모듈을 import 하지 않는다 | read |
| `apps/web/lib/design/type-art.ts` | 신규 | 상수 다섯(`LEGACY_TYPE_ART_REV`·`TYPE_ART_PUBLIC_DIR`·`TYPE_ART_MANIFEST_PATH`·`TYPE_ART_BAND_PX`·`OG_TYPE_ART`)과 `TypeArtFormat` 다시 내보내기. `typeArtFileName`·`typeArtSrc` 스텁 | read |
| `apps/web/lib/design/type-art-server.ts` | 신규 | `typeArtDataUri` 스텁(빈 글로 풀리는 Promise) | read |
| `apps/web/components/og/og-type-art.tsx` | 신규 | `OgTypeArt` 스텁(색 리터럴 없는 빈 `div`). `.tsx` 라 화면 batch 로 표시한다 | read |
| `apps/web/components/type-art-ux-key.ts` | 신규 | `TYPE_ART_UX_KEYS` 새 Key 셋 | read |
| `scripts/import-type-art.mjs` | 수정 | 실행 진입 판정·`buildTypeArtOutputs` 스텁·`--check` | read |
| `apps/web/lib/design/__tests__/type-art.test.ts` | 신규 | 게이트 시험 `type art script import has no side effects` | read |
| `apps/web/test-support/type-art.ts` | 신규 | 시험 진입점 일곱 이름 | read |
| `apps/web/test-support/__tests__/type-art-probe.test.ts` | 신규(임시) | 진입점이 실제로 도는지 보는 일회용 시험. 커밋하지 않고 batch 5 끝에 지운다 | read |
| `.planning/epics/epic-20261122/impl/TASK-0a.md` | 신규 | 이 문서. V4 허용 경로다 | read |

**손대지 말 것**:

- 그림·판 값: `apps/web/public/types/` 아래 모든 파일. `apps/web/lib/artVersion.ts`. `apps/web/lib/design/type-emblems.ts`·`type-emblems.sha256.json`·`emblem-path.ts`.
- 화면·공유 이미지: `apps/web/components/TypeArt.tsx`·`ResultBody.tsx`·`LockedMatchBody.tsx`·`FortunePanels.tsx`. `app/[locale]/type/[slug]/page.tsx`·`app/[locale]/match/[id]/page.tsx`. 두 `opengraph-image.tsx`. `apps/web/lib/typeArt.ts`.
- 기존 시험: `apps/web/lib/__tests__/typeArt.test.ts`. `apps/web/lib/design/__tests__/type-emblems*.test.ts`. `apps/web/test-support/__tests__/adr-0029-exports.test.ts`(123행 옛 모듈 export 표).
- 앞 에픽 진입점: `apps/web/test-support/epic-20261104/*.ts` 는 불러 쓰기만 한다.
- 범위 밖: `test/`·`integration_test/`·`apps/web/app/` 아래 모든 파일. `.github/workflows/ci.yml`. `ultra.config.json`.
- 새 export 이름은 기존과 겹치지 않는다. `apps/web` 과 `scripts` 에서 이름 열아홉 개를 Grep 한 결과가 0건이었다.

## 3. Commit 로드맵

편집은 각 batch 의 포함 파일로만 연다. diff 줄 수는 `git diff -w` 로 센다(batch 2 는 본문을 함수 안으로 옮겨 들여쓰기만 바뀐 줄이 많다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 스텁과 상수(화면 batch: `og-type-art.tsx` 가 `.tsx`. 어디에도 import 하지 않아 화면은 안 바뀐다) | `apps/web/lib/design/type-art-path.ts` `apps/web/lib/design/type-art.ts` `apps/web/lib/design/type-art-server.ts` `apps/web/components/og/og-type-art.tsx` `apps/web/components/type-art-ux-key.ts` | `corepack pnpm typecheck` 오류 0. V6·V7 grep. `corepack pnpm --filter @crossfate/web lint` 오류 0 경고 2개 그대로. `gate_verify.sh` 로 기존 시험 |
| 2 | 반입 스크립트 실행 진입 판정과 게이트 시험 | `scripts/import-type-art.mjs` `apps/web/lib/design/__tests__/type-art.test.ts` | `corepack pnpm test apps/web/lib/design/__tests__/type-art.test.ts` green. revert-to-red: 진입 판정을 지우면 import 만으로 `process.exit(1)` 이 불려 시험이 red. 인자 없이 `node scripts/import-type-art.mjs` 가 종료 1 과 같은 안내 문구 |
| 3 | `--check` 인자 | `scripts/import-type-art.mjs` | `node scripts/import-type-art.mjs apps/web/public/types --check` 가 종료 1. 뒤에 `git status --porcelain` 이 batch 2 커밋 직후와 같다(아무것도 쓰지 않음). Bash 허용 목록이 `node` 를 막으면 코드 대조로 갈음하고 까닭을 발견 목록에 적는다 |
| 4 | 시험 진입점 상수와 해시 둘 | `apps/web/test-support/type-art.ts` `apps/web/test-support/__tests__/type-art-probe.test.ts`(임시) | probe: `legacyTypeArtSha256().size` 97. `stone-bee.webp` 키 있음. 값이 `git cat-file blob` 해시와 같음. `workingTypeArtSha256().size` 33(svg 32·README). `SVG_ERA_ART_VERSION` 이 `ART_VERSION` 과 같음. `corepack pnpm typecheck` |
| 5 | 시험 진입점 렌더·정적 자산·공유 이미지 요소 | `apps/web/test-support/type-art.ts` `apps/web/test-support/__tests__/type-art-probe.test.ts`(임시. batch 끝에 삭제) | probe: 유형 입력 Map 크기 32. 두 유형(`TYPE_KEYS` 첫째·마지막)의 세 화면 HTML 이 비어 있지 않고 유형 이름을 담음. `fetchPublicAssetForTest` 200·404. `ogImageElementForTest` 두 종류가 요소를 냄. 같은 파일에서 `fetchOgImageForTest` 가 여전히 200. 최종 `gate_verify.sh --base origin/epic/epic-20261122` |

batch 별 편집 내용이다. 코드는 윤곽만 적는다. 줄 단위 구현은 워커가 정한다.

**Batch 1**

- `type-art-path.ts`: `export type TypeArtFormat = "webp" | "jpg"`. `typeArtFileNameForArt(art, format)` 와 `typeArtSrcForArt(art)` 는 빈 글을 돌려준다. 안 쓰는 인자는 `void art;` 로 받아 lint 경고를 늘리지 않는다. import 가 없다.
- `type-art.ts`: `import type { TypeKey } from "@crossfate/axes"` 와 `export type { TypeArtFormat } from "./type-art-path"`.
  - 값은 `LEGACY_TYPE_ART_REV = "e7968547^"` `TYPE_ART_PUBLIC_DIR = "apps/web/public/types"` `TYPE_ART_MANIFEST_PATH = "apps/web/lib/design/type-art.manifest.json"` `TYPE_ART_BAND_PX = 4` 이다.
  - `OG_TYPE_ART = { result: { diameter: 380, band: 16 }, match: { diameter: 220, band: 16 } } as const`. 6절의 360·300 대신 지금 코드 값을 쓴다(context 3절).
  - 주석에 `e7968547` 이 한 번 이상 든다(V6).
  - `typeArtFileName`·`typeArtSrc` 스텁은 빈 글을 낸다. `typeNames`·`ART_VERSION` 은 아직 import 하지 않는다.
- `type-art-server.ts`: `export async function typeArtDataUri(typeKey: TypeKey): Promise<string>` 이 빈 글로 풀린다.
- `og-type-art.tsx`: `export function OgTypeArt(props: { src: string; diameter: number; band: number }): JSX.Element` 가 `<div />` 를 낸다. `import type { JSX } from "react"`. 색 문자열을 주석에도 적지 않는다(V7).
- `type-art-ux-key.ts`: context 3절의 `TYPE_ART_UX_KEYS` 를 `as const` 로 둔다. 세 Key 는 각각 한 번만 나온다. 주석에 Key 글자를 다시 적지 않는다(V6 grep 이 세 줄을 기대한다).

**Batch 2**

- 모듈 최상위 실행을 없앤다. 순수 보조 함수(`typeArtPairs`·`pastelTokenValues`·`svgPaintColors`·`FORBIDDEN`)는 최상위에 둔다. 지금 최상위의 `process.argv` 읽기와 `typeArtPairs()` 호출과 쓰기 흐름은 `runImport(sourceDir)` 로 옮긴다. 동작과 메시지는 그대로다.
- 진입 판정은 `realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))` 이다. `process.argv[1]` 이 없거나 `realpathSync` 가 던지면 거짓이다. vitest 에서 `process.argv[1]` 은 vitest 실행 파일이라 거짓이다.
- 진입일 때만 `const [, , sourceDir] = process.argv` 를 읽는다. 폴더가 없으면 지금 안내 문구를 `console.error` 로 내고 `process.exit(1)` 이다. 있으면 `runImport(sourceDir)` 를 부른다.
- `export async function buildTypeArtOutputs(dir)` 스텁은 `{ manifest: {}, artVersion: "", files: [] }` 를 돌려준다. JSDoc `@returns {Promise<{ manifest: Record<string, unknown>, artVersion: string, files: { path: string, content: string }[] }>}` 를 단다. `apps/web` 의 tsconfig 는 `allowJs` 라 이 JSDoc 이 `typeof script.buildTypeArtOutputs` 타입이 된다. `scripts/ops/refund-adapters.mjs` 도 `.d.mts` 없이 `apps/web/scripts/ops/*.ts` 가 import 한다.
- 게이트 시험은 `describe("type art")` 안에 `it("type art script import has no side effects")` 하나다.
  - 저장소 루트는 `fileURLToPath(new URL("../../../../..", import.meta.url))` 다.
  - 앞뒤로 `apps/web/lib/artVersion.ts` 글과 `TYPE_ART_MANIFEST_PATH` 글을 읽는다. 매니페스트가 없으면 `null` 이다. TASK-1 이 만들 때까지 없다.
  - 사이에 `await import("../../../../../scripts/import-type-art.mjs")` 를 둔다. 앞뒤가 같고 `typeof buildTypeArtOutputs === "function"` 이다.
  - 같은 파일에 TASK-1 이 `it` 다섯을 더한다. 이 task 는 하나만 쓴다.
- cwd 가정: 스크립트의 상대 경로(`packages/narrate/...`)는 `runImport` 안에서만 읽는다. import 때는 아무 경로도 읽지 않아 시험 cwd 와 무관하다.

**Batch 3**

- 진입 분기에서 `args = process.argv.slice(2)` 를 읽는다. `--check` 를 뺀 첫 인자가 폴더이고 `--check` 포함 여부가 `check` 다. 폴더만 주면 지금 동작이다.
- `check` 가 참이면 `runImport` 도 `mkdirSync` 도 부르지 않는다. 안내 한 줄(`--check 는 아직 구현하지 않았다(TASK-1)`)을 `console.error` 로 내고 `process.exit(1)` 이다.
- 폴더 없이 `--check` 만 주면 폴더 없음 안내와 종료 1 이다.

**Batch 4** (`type-art.ts` 의 첫 절반. 약 90줄)

- 머리 주석: 시험 도움 모듈이라 운영 코드가 import 하지 않는다. A7 의 mock 전제를 적는다.
- `SVG_ERA_ART_VERSION = "bd99a8e23e"` 와 주석의 40자 sha(A4).
- `TYPE_ART_SCREEN_FILES` 처음 일곱 줄(저장소 루트 기준): `apps/web/components/TypeArt.tsx` `apps/web/components/og/og-type-art.tsx` `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` `apps/web/components/result-layout/ResultBody.tsx` `apps/web/components/match/LockedMatchBody.tsx` `apps/web/app/[locale]/type/[slug]/page.tsx`.
  - TASK-2 가 `FortunePanels.tsx`(TypeArt 호출 자리 `size={170}`)나 `app/[locale]/match/[id]/page.tsx`(`emblemPathForArt` 호출 306·307행)를 고치면 그 task 가 목록에 더한다.
  - 파일이 실재하는지는 batch 5 probe 가 `existsSync` 로 본다.
- `legacyTypeArtSha256()`:
  - `execFile`(promisify)로 `git ls-tree -z --name-only <LEGACY_TYPE_ART_REV> <TYPE_ART_PUBLIC_DIR>/` 를 부른다. 이름은 `basename` 으로 자른다.
  - 이름마다 `git cat-file blob <rev>:<dir>/<name>` 바이트(`encoding: "buffer"` `maxBuffer` 크게)를 sha256 hex 로 해시한다.
  - git 호출이 하나라도 실패하면 `new Error("legacy type art commit unreachable", { cause })` 를 던진다. 성공한 결과만 모듈 안에 기억한다.
  - 호출은 저장소 루트 cwd 에서 한다.
- `workingTypeArtSha256()`: `readdir` 로 `TYPE_ART_PUBLIC_DIR` 의 파일(폴더 제외 확장자 무관)을 읽어 이름 순 Map 으로 낸다.

**Batch 5** (`type-art.ts` 의 나머지. 약 150줄)

- 유형 입력 찾기(모듈 안에 기억): `syntheticSample604()`(`timing-sample.ts:40`)를 id 순으로 돈다. `computeAxes(input).typeKey` 별 첫 입력을 `Map<TypeKey, BirthInput>` 에 담는다. `typeCoveragePasses`(`timing-sample.ts:182`)가 이 604명이 32유형을 다 채운다고 이미 요구한다. Map 크기가 32 가 아니면 던진다. 이 입력은 위치와 시각이 든 완전한 입력이라 `saveReading(input)` 에 그대로 넣는다.
- `renderTypeArtScreensForTest(typeKey, locale = "ko")`:
  - `storeKind()` 가 `"file"` 이면 던진다(A8).
  - `saveReading(input)` 으로 그 유형의 결과를 만든다. 픽스처 P1 은 `submitBirthForm`(`@/components/start-intent/birth-flow`)으로 만든다. P1 값은 `birthDate 1990-05-17` `birthTime 08:30` `birthPlace Seoul` `gender male` `nickname 별빛테스트` 이다(원문 `integration_test/acceptance/epic-20261104/support/fixtures.ts:37`). test-support 가 acceptance 폴더를 import 하지 못해 이 파일에 복사하고 출처를 주석에 적는다.
  - `saveMatch(그 유형 결과 id, P1 결과 id)` 로 잠긴 궁합을 만든다. 구매를 시드하지 않아 잠겨 있다.
  - 세 요소: `resultPageElement(locale, id)`. `TypePage`(`@/app/[locale]/type/[slug]/page` 의 default)를 `typePageSlug(typeKey)`(`@/server/type-pages/type-page-content`)로 불러 `withI18nProvider` 로 감싼 것. `lockedMatchPageElement(locale, matchId)`.
  - 결과와 유형 해설은 쿠키 없는 요청으로 그린다(`setFixtureCookieHeader("")`). `submitBirthForm` 이 P1 만든 사람 쿠키를 남기기 때문이다.
  - 렌더는 `screens.ts` 의 `screenTextForTest` 와 같다. `renderToReadableStream` 뒤에 `await stream.allReady` 와 `new Response(stream).text()` 를 쓴다. 세 화면은 차례로 그린다(쿠키 jar 가 전역이다).
- `fetchPublicAssetForTest(urlPath)`: `?`·`#` 뒤를 자르고 `apps/web/public` 아래로 푼다. `..` 로 밖에 나가면 404 다. 파일이 있으면 200 과 확장자별 Content-Type 을 낸다(`.webp`→`image/webp` `.jpg`→`image/jpeg` `.svg`→`image/svg+xml` `.png`→`image/png` 그 밖은 `null`). 없으면 404 와 `null` 과 빈 바이트다.
- `ogImageElementForTest(kind, id)`:
  - A9 의 대역을 쓴다. `vi.doMock("next/og", …)` 로 `ImageResponse` 를 첫 인자를 모듈 변수에 담는 클래스로 바꾼다. 안 풀리면 `@/node_modules/next/og.js` 꼴로 건다(conventions 5절).
  - 라우트를 쿼리 접미 지정자로 불러 인스턴스를 만들고 기억한다. `import()` 직후 `vi.doUnmock` 으로 되돌린다.
  - 호출마다 `route.default({ params: Promise.resolve({ locale: "ko", id }) })` 를 부르고 붙잡은 요소를 낸다.
  - 호출 동안 `globalThis.fetch` 를 대체한다. 같은 출처(`localhost`)의 `/types/` 요청은 `fetchPublicAssetForTest` 로 답한다. 나머지는 원래 fetch 로 넘긴다. 끝나면 되돌린다. 시험 환경의 자기 주소 fetch 가 실패하는 문제(context 2절)를 라우트 수정 없이 푼다.
  - 요소를 못 붙잡으면 던지고 까닭을 발견 목록에 적는다.

## 4. 검증 매핑

task 4절의 V1~V7 을 전부 옮긴다. V4·V5 의 `epic/epic-20261122` 는 이 worktree 에서 `origin/epic/epic-20261122` 로 읽는다(cut base `5853a146`). V4 는 batch 를 커밋한 뒤에 돌린다(새 파일은 추적되기 전에는 `git diff --name-only` 에 안 나온다). V4~V7 은 명령이 소스를 읽어 판정하므로 `static` 이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | static | `corepack pnpm typecheck` 가 오류 0건이다. 새 심볼과 진입점 일곱을 import 하는 줄이 batch 1·4·5 에서 컴파일된다. batch 마다 돌리고 마지막은 5 에서 | `corepack pnpm typecheck` 가 오류 0건이다. 6절의 새 심볼(`typeArtFileName`·`typeArtSrc`·`typeArtDataUri`·`OgTypeArt`·`OG_TYPE_ART`·`TYPE_ART_UX_KEYS`)과 시험 진입점 일곱이 `context/TASK-0a.md` 1·3절 시그니처대로 import 된다(게이트 층: static). |
| V2 | 5 | unit | `gate_verify.sh --base origin/epic/epic-20261122` 가 `corepack pnpm test --exclude '**/acceptance/**'` 를 돈다. 기존 시험 전부와 새 게이트 시험이 green 이다. 임시 probe 는 지운 뒤라 돌지 않는다 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 인수 테스트를 뺀 CI 필수 체크(CIC-0001 2번)와 같은 명령이고 기존 시험이 모두 그대로 선다(게이트 층: unit). |
| V3 | 2 | unit | `type-art.test.ts` 의 `type art script import has no side effects`. 스크립트를 import 한 앞뒤로 `artVersion.ts` 글과 매니페스트 글(없으면 null)이 같다. `buildTypeArtOutputs` 는 함수다 | `corepack pnpm test apps/web/lib/design/__tests__/type-art.test.ts` 에서 `type art script import has no side effects` 가 green 이다. 스크립트를 import 한 앞뒤로 `apps/web/lib/artVersion.ts` 글이 같다(게이트 층: unit). |
| V4 | 5 | static | batch 5 를 커밋한 뒤 `git diff --name-only origin/epic/epic-20261122` 를 돈다. 출력 경로가 허용 여섯 아래에만 있다. 임시 probe 가 안 남았는지도 여기서 본다 | `git diff --name-only epic/epic-20261122` 의 경로가 `apps/web/lib/design/`, `apps/web/components/og/`, `apps/web/components/type-art-ux-key.ts`, `apps/web/test-support/`, `scripts/import-type-art.mjs`, `.planning/epics/epic-20261122/impl/` 아래에만 있다. `test/`·`integration_test/`·`apps/web/public/`·`apps/web/app/` 변경이 없다. |
| V5 | 5 | static | `git diff origin/epic/epic-20261122 -- apps/web/lib/artVersion.ts apps/web/components/TypeArt.tsx apps/web/lib/design/type-emblems.ts apps/web/lib/design/emblem-path.ts` 출력이 비어 있다 | `git diff epic/epic-20261122 -- apps/web/lib/artVersion.ts apps/web/components/TypeArt.tsx apps/web/lib/design/type-emblems.ts apps/web/lib/design/emblem-path.ts` 가 빈 출력이다(값과 화면을 바꾸지 않았다). |
| V6 | 1 | static | `grep -nE "ux\.epic_20261122\.0[23]\.type_(art\|name)" apps/web/components/type-art-ux-key.ts` 가 세 줄(`02.type_art`·`03.type_art`·`03.type_name`)을 낸다. `grep -c "e7968547" apps/web/lib/design/type-art.ts` 가 1 이상이다 | `grep -nE "ux\.epic_20261122\.0[23]\.type_(art\|name)" apps/web/components/type-art-ux-key.ts` 의 출력에 `02.type_art`·`03.type_art`·`03.type_name` 세 Key 가 `context/TASK-0a.md` 4절 글자 그대로 한 번씩 있다. `grep -c "e7968547" apps/web/lib/design/type-art.ts` 가 1 이상이다. |
| V7 | 1 | static | `grep -cE "#[0-9a-fA-F]{3,8}\|rgba?\(\|hsla?\(\|oklch\(" apps/web/components/og/og-type-art.tsx` 가 0 이다. 주석에도 색 글자를 적지 않는다 | `grep -cE "#[0-9a-fA-F]{3,8}\|rgba?\(\|hsla?\(\|oklch\(" apps/web/components/og/og-type-art.tsx` 가 0 이다(스텁에도 색 리터럴이 없다). |

## 5. 리스크·트레이드오프

- 리스크: CI 얕은 checkout(미결 2행). 대응: 이 task 의 게이트 시험과 probe 는 `legacyTypeArtSha256` 을 부르지 않는다. 게이트(CIC-0001)가 `e7968547^` 에 의존하지 않는다. AC-002 시험(CIC-0002 비필수)만 영향을 받는다.
- 리스크: 반입 스크립트를 함수로 감싸는 diff 가 크다. 대응: `git diff -w` 로 동작 변화가 없음을 대조한다. 인자 없는 호출의 종료 코드와 안내 문구를 batch 2 에서 직접 부른다. 인자 하나로 진짜 실행하면 SVG 와 `artVersion.ts` 를 다시 쓴다. 검증에서 돌리지 않는다.
- 리스크: `.mjs` import 가 `typecheck` 를 깬다(`allowJs` 추론). 대응: JSDoc `@returns` 로 시그니처를 고정한다. 깨지면 batch 2 안에서 JSDoc 을 고친다. `.d.mts` 는 만들지 않는다(V4 가 `scripts/` 에서 이 파일만 허용한다).
- 리스크: `ogImageElementForTest` 의 쿼리 접미 인스턴스가 vitest 에서 안 서거나 `vi.doMock` 이 `next/og` 의 모듈 id 를 못 푼다. 대응: batch 5 probe 가 먼저 본다. 둘 다 안 되면 라우트를 고치지 않고 던진다. 까닭은 PR 발견 목록에 적는다(task Notes).
- 리스크: 유형별 입력을 `computeAxes` 로 찾았는데 결과 화면이 다른 유형을 보인다. 대응: batch 5 probe 가 두 유형의 결과 HTML 에 `typeNames("ko")[typeKey].name` 이 드는지 본다.
- 리스크: `renderTypeArtScreensForTest` 가 유형 32개 × 세 화면(TC-001 의 96번 렌더)에서 느리다. 대응: 입력 찾기만 기억한다. 렌더는 호출마다 저장 행을 새로 만든다. 시간 한도는 부르는 시험 파일이 `vi.setConfig({ testTimeout: 60_000 })` 로 올린다(AGENTS.md 선례).
- 공용 심볼 fan-in: graphify skip 사유: 영향 파일이 신규 아홉 개와 수정 하나(`scripts/import-type-art.mjs`)뿐이다. 그 스크립트를 import 하는 코드는 없다(Grep 결과 주석 여섯 곳이 가리킬 뿐이다). graphify MCP 는 이 worktree 에서 hook 이 막았다. 기존 export 는 바뀌지 않는다.
- 트레이드오프: 진입점 상시 회귀 시험(`adr-00NN-exports.test.ts` 꼴)을 더하지 않는다. `legacyTypeArtSha256` 이 CI 에서 던지고 task 가 "게이트 시험 하나"를 정했다. 진입점의 실동작은 probe 와 TASK-0d 인수 시험이 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V6 충족 · static Grep: `type-art-ux-key.ts` 에서 세 Key 가 7·8·9행에 한 번씩 나오고 `type-art.ts` 의 `e7968547` 은 2건이다<br>V7 충족 · static Grep: `og-type-art.tsx` 0건(양성 대조로 같은 패턴을 `globals.css` 에 돌려 18건)<br>V1(batch 5 배정) 중간 확인: `gate_verify.sh --base origin/epic/epic-20261122` 의 typecheck ok<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=5853a146`(install·vitest --changed·typecheck·lint). lint 경고 수는 래퍼 출력에 없어 세지 못했다 | skip: 새 파일 다섯에 새 export 만 더했고 기존 export 는 바꾸지 않아 기존 caller 가 없다. graphify MCP 는 이 worktree 에서 hook 이 막는다 | 해당 없음: 이 batch 는 시험을 쓰지 않았다 | 테스트: 미작성 — 스텁은 타입 기본값만 돌려주고 상수만 실제 값이라 결함 종류 다섯 중 새로 쓴 판정이 없다. V6·V7 은 static grep 이 확인한다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit apps/web/lib/design/__tests__/type-art.test.ts: `type art script import has no side effects` green(스크립트를 import 한 앞뒤로 `artVersion.ts` 글과 매니페스트 글(없으면 null)이 같고 `buildTypeArtOutputs` 는 함수다)<br>인자 없는 `node scripts/import-type-art.mjs` 호출은 Bash 가 `node` 를 거부해 돌리지 못했다. 코드 대조로 갈음: 폴더가 없으면 진입 분기가 같은 문구를 `console.error` 로 내고 `process.exit(1)` 이다<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=e6072ffa`(install·vitest --changed·typecheck·lint). `.mjs` import 로 typecheck 가 깨지지 않았다 | skip: 영향 파일이 수정 하나(`scripts/import-type-art.mjs`)와 신규 시험 하나다. 그 스크립트를 import 하는 코드는 없고 새 export `buildTypeArtOutputs` 만 더했다. graphify MCP 는 이 worktree 에서 hook 이 막는다 | 진입 판정 반환식을 `return true` 로 고쳐 최상위 실행과 같게 만든 뒤 시험을 돌렸다. 판별자: `realpathSync\(process\.argv` Grep 0건(복구 뒤 1건). red: `process.exit unexpectedly called with "1"`(`scripts/import-type-art.mjs:173`, 폴더 없음 안내 뒤 종료). 되돌림 변형을 안전하다고 본 까닭: vitest 에서 폴더 인자가 없거나 `.svg` 32장을 가진 폴더가 아니어서 `runImport` 의 쓰기 단계(`writeFileSync`)에 닿기 전에 안내나 "없는 그림" 종료로 끝난다. 복구 뒤 시험 green 을 다시 확인했다 | 테스트: apps/web/lib/design/__tests__/type-art.test.ts ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (매니페스트가 없으면 null 로 읽어 견주는 칸이 null 빈값 종류다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(`type art script import has no side effects` 는 task V3 와 TASK-1 이 지키는 골든 이름이라 영어 그대로 둔다)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 영향 없음: 같은 시험이 `--check` 분기를 넣은 뒤에도 green(batch 2 와 3 을 이어서 한 위임이라 마지막 게이트가 둘을 함께 덮었다)<br>`--check` 호출(`node scripts/import-type-art.mjs apps/web/public/types --check`)은 Bash 가 `node` 를 거부해 돌리지 못했다. 코드 대조로 갈음: 진입 분기가 `args` 에서 `--check` 를 빼고 폴더를 고른 뒤 `check` 가 참이면 안내 한 줄을 `console.error` 로 내고 `process.exit(1)` 이다. 그 앞에서 `runImport` 도 `mkdirSync` 도 부르지 않는다(둘 다 `runImport` 안에 있다). 폴더만 주면 `runImport(sourceDir)` 로 지금 동작과 같고 `--check` 만 주면 폴더 없음 안내와 종료 1 이다<br>`git status --short` 는 `M scripts/import-type-art.mjs` 와 새 파일뿐이라 추적 파일이 다른 곳에서 바뀌지 않았다(스크립트를 폴더 인자로 실행하지 않았다) | skip: batch 2 와 같다(같은 파일의 같은 새 export 하나) | 해당 없음: `--check` 분기는 시험이 닿지 못하는 CLI 진입 분기다. 스크립트를 실제 실행하는 시험은 쓰기 위험이 있어 쓰지 않았다. 판정을 따로 뽑지 않은 까닭은 분기가 둘뿐이고 TASK-1 이 `--check` 를 구현하며 시험을 붙이기 때문이다 | 테스트: 미작성 — `--check` 는 안내와 종료 1 만 하는 임시 스텁이다. 결함 종류 다섯 중 새로 쓴 판정이 없고 대응하는 V 도 없다(V3 는 import 부작용만 본다)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | batch 4 몫 probe 단언 충족(임시 probe `type-art-probe.test.ts`, 지운 뒤 기록): `legacyTypeArtSha256().size` 97(약 0.35~1.1초), `stone-bee.webp` 키 있음, 값이 `git cat-file blob` 바이트의 sha256 과 같음, 두 번째 호출이 같은 Map 객체를 냄. `workingTypeArtSha256().size` 33(README 하나와 svg 32), 키가 이름 순. `SVG_ERA_ART_VERSION` 이 `ART_VERSION` 과 같음. `TYPE_ART_SCREEN_FILES` 일곱 경로가 모두 실재<br>V1(batch 5 배정) 중간 확인: 4 와 5 를 이어서 한 위임이라 마지막 게이트 한 번이 둘을 덮었다(batch 5 행) | skip: 새 파일 하나(`apps/web/test-support/type-art.ts`)에 새 export 만 더했고 기존 export 는 바꾸지 않아 기존 caller 가 없다. graphify MCP 는 이 worktree 에서 hook 이 막는다 | 해당 없음: batch 4 몫 판별은 batch 5 행에 묶어 적었다(같은 위임, 같은 probe) | 테스트: 미작성 — 시험 도움 모듈이라 상시 회귀 시험을 두지 않기로 했다(판정 요약, 5절 트레이드오프). 실동작은 임시 probe 가 봤고 지웠다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음(상시 시험 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(`붙잡는`·`자리` 두 곳을 `담아 두는`·`커밋` 으로 고쳤다) |
| 5 | V1 충족 · static `corepack pnpm typecheck`: 래퍼 typecheck ok(진입점 일곱 이름이 context 1절 시그니처대로 컴파일된다)<br>V2 충족 · unit 래퍼: `GATE_VERIFY_RESULT=green checks=4 sha=60635b6a`(install·vitest --changed·typecheck·lint). 묶음 모드라 `--changed` 관련 시험만 돌았다. 임시 probe 는 지운 뒤라 돌지 않았다<br>V5 충족 · static `git diff origin/epic/epic-20261122 -- artVersion.ts TypeArt.tsx type-emblems.ts emblem-path.ts`: 빈 출력<br>V4 커밋 전 동등 확인: `git diff --name-only origin/epic/epic-20261122` 일곱 경로(batch 1~3 파일)와 `git status --short` 의 새 파일 `apps/web/test-support/type-art.ts` 가 모두 허용 여섯 아래에 있다. probe 둘은 지웠다. 정식 V4(batch 5 커밋 뒤 명령)는 메인이 커밋 뒤 다시 돈다<br>batch 5 몫 probe 단언 충족(임시 probe 둘, 지운 뒤 기록): 유형 입력 Map 크기가 `TYPE_KEYS.length` 와 같다(다르면 진입점이 던진다. 렌더가 성공했으므로 통과). 두 유형(`TYPE_KEYS` 첫째 `발산-순환-속전-확장-만기`·마지막 `축적-축적-만전-심화-조기`)의 결과·유형 해설·궁합 HTML 세 개가 모두 비어 있지 않고 유형 이름(`구름을 딛는 매`·`옛 뜰의 반딧불이`)을 담는다(길이 결과 약 27.7천·유형 해설 약 20.8천·궁합 약 4.1천 글자. 첫 호출 1.3~4.6초, 둘째 약 0.02~0.04초). `fetchPublicAssetForTest` 는 존재 파일 200(쿼리·해시를 뗌)·svg 의 Content-Type `image/svg+xml`·없는 파일 404·`/../package.json` 404·폴더 404. `ogImageElementForTest` 두 종류가 요소를 내고 `renderToStaticMarkup` 이 `img` 를 결과 1·궁합 2 로, 모두 `src="data:` 로 그렸다. 같은 파일에서 `fetchOgImageForTest` 가 결과·궁합 모두 200 `image/png` 1200x630 이라 대역이 새지 않았다. 저장소가 파일이면 던진다<br>`git status --short` 에 `apps/web/.data` 나 probe 가 남지 않았다 | skip: batch 4 와 같다(같은 파일의 새 export 만) | 변형 셋을 차례로 걸어 probe 가 red 가 됨을 확인했고 복구했다(`git checkout` 계열은 쓰지 않고 Edit 로 되돌렸다). (1) `sha256Hex` 가 첫 바이트를 빼고 해시: `stone-bee.webp` 값 불일치로 red(Expected `248f5fb6…` Received `9cfcab03…`). 판별자: `legacy.get("stone-bee.webp")` 와 git blob 해시 비교. (2) `renderTypeArtScreensForTest` 가 늘 `TYPE_KEYS[0]` 입력을 씀: 마지막 유형의 결과 HTML 에 `옛 뜰의 반딧불이` 가 없어 red(HTML 은 `구름을 딛는 매`). 판별자: 결과 HTML 이 유형 이름을 담는 단언. (3) `fetch` 대역의 호스트 조건을 어긋나게 함: 라우트가 문양으로 물러서 `<img` 가 없어 red. 판별자: 요소 HTML 에 `<img` 와 `src="data:` 가 드는 단언. 복구 뒤 probe 일곱 단언 green | 테스트: 미작성 — batch 4 와 같다. 임시 probe 둘은 지웠다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

메인 세션 기록(2026-11-25):

- 커밋 묶음: batch 1 은 `e6072ffa` 다. batch 2 와 3 은 한 커밋(`60635b6a`)이다. 같은 파일을 이어 고치는 batch 라 워커 한 번에 맡겼다. batch 4 와 5 도 워커 한 번에 맡겼고 커밋은 둘이다. 한 파일 263줄이 커밋 규모 훅(200줄)에 걸려 `23d5bd84`(상수·해시·정적 자산·화면 렌더)와 `f7a7aa62`(공유 이미지 요소)로 나눴다. 나눈 자리는 3절 표의 batch 4·5 경계와 다르다.
- probe 를 지운 뒤 메인이 `apps/web/test-support/type-art.ts` 를 한 곳 고쳤다. 워커가 파일 안에 다시 적어 둔 `LEGACY_TYPE_ART_REV`·`TYPE_ART_PUBLIC_DIR` 두 줄을 지우고 `@/lib/design/type-art` 에서 import 한다. 두 글자 값은 같다(`"e7968547^"`·`"apps/web/public/types"`). 이 고침 뒤에는 probe 를 다시 돌리지 않았다. 확인은 게이트 래퍼의 typecheck 와 lint 다. 마지막 코드 커밋 뒤 결과는 `GATE_VERIFY_RESULT=green checks=4 sha=f7a7aa62 tree=da6dd4edcb9be0a035b1c937443fceceb29d1470` 다.
- 리뷰 1회차(2026-11-25, cut base 기준): 변경필요 0건, 확인필요 3건, 제안 3건이다. 확인필요 둘을 같은 가지에서 닫았다.
  - 진입점에 상시 시험이 없다는 지적: mock 과 git 기록 없이 도는 둘(`workingTypeArtSha256`·`fetchPublicAssetForTest`)에 시험을 더했다. 판정 요약의 「상시 회귀 시험은 없다」 는 이 둘에 한해 바뀌었다. git 기록이 필요한 `legacyTypeArtSha256` 과 mock 이 필요한 화면 진입점 둘은 여전히 상시 시험이 없다.
  - 테스트: apps/web/test-support/__tests__/type-art.test.ts ← 리뷰 지적(대응 V 없음) — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (모르는 확장자의 Content-Type null, 빈 경로·폴더·없는 파일의 404)
  - revert-to-red: `fetchPublicAssetForTest` 의 public 밖 막기 조건을 Edit 로 꺼서 돌렸다. 판별자: 조건 줄이 `inside === "REVERT_TO_RED_PROBE"` 인 상태. red: `/../package.json: expected 200 to be 404`. 복구 뒤 green.
  - 위 「probe 를 다시 돌리지 않았다」 는 이 시험으로 풀렸다. 같은 파일에 임시 `it` 를 두고 `legacyTypeArtSha256()` 크기 97 과 `stone-bee.webp`·`stone-bee.svg`·`README.md` 키를 확인한 뒤 그 `it` 를 지웠다(`GATE_PARTIAL_RESULT=green checks=1 sha=54f5b971 files=1`).
  - `ogImageElementForTest` 를 겹쳐 부르면 fetch 대역과 받아 둔 요소가 섞인다는 지적: 코드는 바꾸지 않고 JSDoc 에 차례로 부른다고 적었다. 화면 진입점도 쿠키 jar 가 전역이라 같은 전제다. 인수 시험을 쓰는 쪽이 이 전제를 알아야 한다.
  - 리뷰 반영 뒤 게이트(커밋 `52a0114c` 의 내용을 커밋하기 직전 작업트리에서 돌렸다): `GATE_VERIFY_RESULT=green checks=4 sha=54f5b971 tree=cd192718e9c1b9e1b1fdf2511da8fea1c0b89822`. 묶음 모드라 전체 시험과 build 는 돌지 않았다.
  - 남긴 것: 직접 실행 분기(인자 없음·`--check`)를 실행으로 확인하지 못한 것. 대역 fetch 가 `localhost` 만 가로채는 것(부르는 시험의 자기 주소가 다르면 라우트가 문양으로 물러서 `img` 가 0개가 된다). `type-art-server.ts` 에 `server-only` 를 두지 않은 것(A5).
- `node scripts/import-type-art.mjs` 직접 호출은 메인 세션에서도 권한에 막혔다. 인자 없는 호출과 `--check` 호출의 종료 코드는 실행으로 확인하지 못했고 코드 대조뿐이다.

## N. Notes

착수 지점: 5853a146

### 확인 기록 (task 2절. PR 본문 발견 목록에 옮긴다)

표기: 확정은 이 계획 단계에서 근거를 확인했다. batch n 은 그 batch 의 워커가 답을 채운다. TASK-1 은 이 task 가 스텁이라 답이 없고 그 task 가 채운다.

**context 6절 「첫 task 확인 항목」**

1. 확정. `e7968547^`(`7191bc7b…`)는 닿는다. 폴더는 97개다(README 하나와 유형 32개 × jpg·svg·webp). 파일 이름 꼴은 `<이름>.webp|jpg|svg` 이다. 이름 32개는 지금 `public/types` 의 svg 이름 32개와 같다. 대응 함수는 `typeNames("ko")[typeKey].art`(`packages/narrate/src/typeNames.ts:139~145`. 값은 `bright-falcon.webp` 꼴)와 `TYPE_ART_FILES`(84행)다. `TYPE_ART` 표 자체는 export 하지 않는다. 런타임 확인(batch 4 probe, 2026-11-25): `legacyTypeArtSha256()` 크기 97, `stone-bee.webp` 키 있음, 값이 `git cat-file blob` 해시와 같다. 호출은 약 0.35~1.1초다.
2. 확정. `TypeArt.tsx` 는 `"use client"` 부품이다. props 는 `art`·`spec`·`name`·`size`(기본 170)·`available` 이다. `div` 에 크기를 두고 `img`(속성 `width`·`height` 와 인라인 `borderRadius: 24`)와 `LoadingOrbit`·`Emblem` 물러서기가 든다. 호출 자리는 둘이다. 유형 해설 페이지(`page.tsx:153` `size={180}`)와 `FortunePanels.tsx:38`(`size={170}`)이다. 결과 `ResultBody.tsx:129~132` 와 궁합 `LockedMatchBody.tsx:56` 은 `img` 를 직접 그린다. 크기는 클래스 `h-22 w-22`·`h-14 w-14`(88·56)다. 미리 불러오기(`link rel="preload"`)를 내는 코드는 없다. `TypeArt` 에 Key 를 넘기는 칸은 없다(TASK-2 가 `uxKey?` 하나를 더한다). 결과 그림의 `type_image` 만 이미 있다. 유형 해설 그림과 궁합 카드 그림·이름에는 Key 가 없다.
3. 부분 확정. 지금 길은 자기 출처 fetch 다(`lib/typeArt.ts:47` `shareArtSrc`. 두 `opengraph-image.tsx` 가 `requestOrigin()` 과 함께 부른다). 지름은 결과 380(`borderRadius: 28`)과 궁합 220(`24`)이다. 옛 길(`edd23e00^:apps/web/lib/typeArt.ts`)도 같은 자기 출처 fetch 였다. `/types/<이름>.jpg?v=ART_VERSION` 을 받아 `data:image/jpeg;base64,` 로 싣고 `fs` 를 쓰지 않는다(Workers 제약을 머리 주석이 밝힌다). 옛 길은 2026-09-25(`49c1dadc`)부터 SVG 전환(2026-11) 전까지 운영에서 돌았다. 이 이력이 OpenNext Workers 에서 선다는 근거다. 새 빌드에서의 동작은 TASK-1 의 workerd 프리뷰가 본다. 옛 지름은 미확인이다. S4a 결정(코드 값 380·220)을 따른다.
4. 부분 확정. 자리: 스크립트 `scripts/import-type-art.mjs`. SVG 판 매니페스트 `apps/web/lib/design/type-emblems.sha256.json`. 판 값 `apps/web/lib/artVersion.ts`. 옛 판과의 차이는 셋이다.
   - `e7968547^` 의 스크립트는 SVG 판이다. 지금 스크립트와 다른 점은 `<style>`·`<use>`·`<image>` 금지와 32쌍 검사가 없다는 것뿐이다. 래스터 판은 `edd23e00^` 에 있다. PNG 원본 폴더에서 `sharp` 로 512 웹피와 400 jpg 를 만든다. `--prefix`·`--offset`·`--size` 를 받고 매니페스트는 쓰지 않는다. `sharp` 는 루트 `package.json` 에 있다.
   - 판 값 계산식이 다르다. 래스터 판은 `/\.(webp|jpg)$/` 파일을 이름 순으로 이름과 바이트를 이어 sha256 앞 10자를 낸다. `e7968547^` 의 `ART_VERSION` 은 SVG 계산이라 `bd99a8e23e`(epic root 와 같다)다. 래스터 판 값은 `edd23e00^` 의 `1f5307ed7f` 다. webp·jpg 바이트가 두 시점 사이에 안 바뀌었으므로(`git diff --stat --diff-filter=MD edd23e00^ "e7968547^" -- apps/web/public/types` 에서 README 만 바뀜) 복원 뒤 새 값이 `1f5307ed7f` 일 것으로 예측한다. 계산해 보지는 않았다. TASK-1 이 확인한다.
   - ADR 의 `buildTypeArtOutputs(dir)` 는 완성 폴더를 읽어 쓸 내용을 계산한다. 래스터 판의 입력은 PNG 원본 폴더다. 뜻이 달라 TASK-1 이 정한다.
   - 같은 계산을 하는 기존 시험은 `apps/web/lib/__tests__/typeArt.test.ts` 다. 세 `it`(SVG 존재·웹피 없음·svg 해시)이 복원과 부딪친다. TASK-1 이 `type art files are legacy raster only` 와 `type art outputs match import script` 에 합친다. 이 task 는 건드리지 않는다.
5. 확정. 이름은 `--color-lilac`(`apps/web/app/globals.css` 20행 `#ebe4f7`)이다. `PASTEL_TOKENS.lilac` 도 같은 값이다. 클래스 꼴은 `ring-4 ring-[var(--color-lilac)] bg-[var(--color-lilac)]` 다.
6. 확정(소스). 인수 쪽은 TASK-0d 소관이다. `typeEmblemPath` 를 쓰는 소스는 `lib/design/type-emblems.ts`(정의)와 두 `opengraph-image.tsx` 다. `emblemPathForArt` 를 쓰는 곳은 `TypeArt.tsx`·`match/[id]/page.tsx:306~307`·`server/result-view/result-reading.ts:186`·`type-emblems.ts`(다시 내보내기)다. `LockedMatchBody.tsx` 는 주석에만 나온다. `svgPaintColors`·`TYPE_EMBLEM_MANIFEST_PATH` 를 쓰는 시험은 `type-emblems*.test.ts`·`adr-0029-exports.test.ts:123`·`typeArt.test.ts` 와 인수 시험이다. 골든 HTML 목록과 갱신 명령은 `context/TASK-0d.md` 소관이라 읽지 않았다.
7. batch 5. 유형 입력은 `syntheticSample604()` 에서 `computeAxes(input).typeKey` 가 처음 나온 입력으로 정한다(결정적. id 순). 궁합 픽스처는 `submitBirthForm`(P1)·`saveReading`·`saveMatch`·`lockedMatchPageElement` 로 만든다. 확정(batch 5 probe, 2026-11-25): 유형 입력 Map 크기가 `TYPE_KEYS.length` 와 같고(아니면 진입점이 던진다) 두 유형(`TYPE_KEYS` 첫째·마지막)의 결과·유형 해설·궁합 HTML 세 개가 모두 그 유형 이름을 담는다. 첫 호출은 입력 찾기 때문에 1.3~4.6초, 다음 호출은 약 0.04초 안이다. 부르는 시험이 거는 mock 은 `server-only` 둘, `@/lib/db`, `@/server/purchases/purchase-store`, `next/headers`·`next/navigation`·`next/cache`(`@/node_modules/next/...js` 꼴)다. `@/i18n/config`·request-cookie·paid-sale-gate 대체는 한국어만 그릴 때 필요하지 않았다.
8. 확정. CIC-0002 는 `actions/checkout@v5` 에 `fetch-depth` 가 없어 깊이 1 이다. 리포트 단계(`upload-artifact` `if: always()` `if-no-files-found: ignore`)가 있다. CIC-0001 도 깊이 1 이다.

**context 7절 「엔지니어 확인 요청」**

1. 부분. import 만으로는 실행되지 않는다. batch 2 가 판정을 넣고 게이트 시험이 지킨다(확정 예정). 계산 쪽 세 질문(`files[].path` 기준·저장소 밖 폴더·바이트만 읽기)은 TASK-1 이 답한다. 옛 판의 해시 단계는 `readFileSync` 바이트만 읽었다. 디코딩은 PNG 를 줄이는 단계에서만 했다.
2. 확정. `IMG_01` 은 `img` 자신에 달린다(`ResultBody.tsx:129`). `width`·`height` 는 결과와 궁합에서 속성이 아니고 클래스(`h-22 w-22`·`h-14 w-14`)다. 유형 해설과 `ProfileHero` 는 `TypeArt` 가 속성으로 낸다. `next/image` 는 쓰지 않는다. 되돌리기 전 커밋(epic root)의 크기 꼴은 Tailwind 간격 눈금 클래스(`h-22`)와 속성 두 가지다. 대괄호 px 클래스는 없다.
3. batch 5. 두 요소 함수는 `withI18nProvider` 로 감싼 서버 페이지 결과라 비동기 서버 컴포넌트가 들 수 있다. 앞 에픽 인수 시험은 RTL 이 아니라 스트리밍 렌더(`support/dom` 의 `renderStreamDocument`)를 쓴다. RTL 로 그릴 수 있는지는 batch 5 probe 가 `render()` 를 한 번 불러 본다. 안 되면 앞 에픽 방식을 권한다. 실측(batch 5 probe, 2026-11-25): 부분 가능. 두 요소 모두 `render()` 가 끝나고 결과 요소는 `img` 1개, 잠긴 궁합 요소는 `img` 2개를 그렸다. 단 파일 머리 `@vitest-environment jsdom` 으로는 못 돈다. `fixtureDb()` 가 `numberedD1` 을 거쳐 `sqliteD1.ts` 를 불러오고 그 파일의 `new URL(…, import.meta.url)` 이 jsdom 환경에서 `TypeError: The URL must be of scheme file` 로 던진다. node 환경에서 데이터와 요소를 먼저 만든 뒤 JSDOM 전역(`window`·`document`·`self`·`HTMLElement` 등)을 깔고 RTL 을 늦게 불러오면 돌았다. 전역을 덜 깔면 `ReferenceError: self is not defined` 가 났다. 그래서 TASK-0d 는 앞 에픽 방식(스트리밍 렌더 뒤 JSDOM 으로 읽기)이 더 단순하다.
4. 확정. 유형 해설 기본 export 는 `TypePage`(`apps/web/app/[locale]/type/[slug]/page.tsx:107`)다. 유형 목록 심볼은 `typeKeyForSlug`(`apps/web/server/type-pages/type-page-content.ts:22`)와 `typePageSlug`(41행)이다. `TYPE_SLUGS` 는 없다. slug 는 `toSlug(name)`(`apps/web/lib/typeSlug.ts`)이고 인코딩 형과 디코딩 형을 모두 받는다.
5. 확정(앞부분)과 batch 5(뒷부분). `fetchOgImageForTest` 는 `{ status, contentType, width, height }` 를 낸다. 바이트는 안 낸다(`screens.ts:296~311`). `ogImageElementForTest` 가 낸 요소를 `renderToStaticMarkup` 으로 바꿀 수 있는지는 probe 가 한 번 불러 본다. 요소가 `<img src="data:…">` 를 담으면 된다. 뒷부분 확정(batch 5 probe, 2026-11-25): 된다. 결과 요소는 `img` 1개, 궁합 요소는 2개를 `src="data:` 로 담는다. 길이는 약 2.7천·4.4천 글자다. `ogImageElementForTest` 는 라우트를 고치지 않고 선다. `vi.doMock("next/og", …)` 로 `ImageResponse` 를 첫 인자만 담는 클래스로 바꾸고 라우트를 `?type-art-og` 접미 지정자로 불러 별도 인스턴스를 만든다. 지정자는 `@/node_modules/next/og.js` 꼴이 아니라 `next/og` 그대로 풀렸다(진입점이 `apps/web` 아래라서다). 호출 동안 `globalThis.fetch` 를 대체해 `localhost` 의 `/types/` 요청을 `fetchPublicAssetForTest` 로 답한다. 이 대체가 없으면 라우트가 문양으로 물러서 `img` 가 0개다. 같은 파일의 `fetchOgImageForTest` 는 결과·궁합 모두 200 `image/png` 1200x630 이라 대역이 새지 않는다.
6. 확정. CIC-0002 에는 브라우저 자동화 실행 환경이 없다. 단계는 checkout·setup-node·corepack·install·vitest·upload 뿐이다. 브라우저 설치 단계가 없다. `type-art-view-check.ts` 의 측정을 integration TC 로 더하면 CI 에서 브라우저를 못 띄운다. `jsdom` 은 루트 `package.json` 에 있어 DOM 단언은 된다.
7. 확정. 골든 커밋 sha 는 `47c24a633b2aa766ae16383d01034495837b2bb2` 다. 그 커밋의 `ART_VERSION` 은 `bd99a8e23e` 다(A4). 같은 커밋의 `apps/web/lib/artVersion.ts` 를 읽어 확인했다.

### 발견 목록 후보 (PR 본문)

- `e7968547^` 는 SVG 와 래스터가 함께 든 시점이다. 스크립트와 `ART_VERSION` 은 SVG 판이고 래스터 판은 `edd23e00^` 다(미결 3행).
- 기준 폴더에 svg 32 와 README 가 있어 `legacyTypeArtSha256` 키가 97개다(미결 1행).
- CIC-0002 얕은 checkout(미결 2행).
- 기존 `typeArt.test.ts` 세 `it` 가 복원과 부딪친다. TASK-1 이 합친다.
- `typeArtDataUri` 는 파일 바이트가 아니라 자기 주소 fetch 가 옛 길이다(미결 4행).

### 진행 중 규칙

- 워커는 batch 마다 이 문서 6절 행을 채운다.
- probe 파일은 batch 4·5 에서 만들고 batch 5 끝에 지운다. 커밋하지 않는다. mock 줄은 `task3-pastel.test.ts` 25~36행을 복사한다. 임시 파일이라 acceptance support 를 import 해도 된다. `vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })` 를 건다.
- batch 중간 확인은 `gate_verify.sh --only <시험 파일>` 을 쓴다. 마지막은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261122` 를 쓴다.
- import 경로에 `.js` 확장자를 붙이지 않는다. `noUncheckedIndexedAccess` 가 켜져 있어 배열·Map 값은 `x !== undefined` 로 좁힌다.
