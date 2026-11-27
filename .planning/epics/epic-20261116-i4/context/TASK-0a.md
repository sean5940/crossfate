<!-- 워커용 설계 사본. 정본은 아래 원본이고 이 파일은 S4a 가 옮긴 것이다 -->
# TASK-0a 설계 사본 (ADR-0053 2.1·2.3·2.4·2.5·6절, 확인 항목)

TASK-1·2·3 도 이 파일의 2·3절(6절 시그니처)을 읽는다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| `decisions/adr/0053-close-i3-carryover-and-ship.md` | 68394f1fe0940570124877f0c7b5a9e320207e53 |
| `epics/epic-20261116-i4/prd.md` | b084950a83a3308ac7822ebbfcb7dba581e66748 |
| `epics/epic-20261116-i4/test-plan.md` | 2acec075a6769b94fe77149907db7833c1014f62 |

TASK-0a 는 done 이다(PR #888). 이 사본은 TASK-1·2·3 이 6절 시그니처와 2절 원문을 읽는 자리로 남는다. S3 재개 판(위 blob)이 바꾼 것은 2.3 의 `typePageUxKey` 줄(B 에 있어 그대로 쓴다), 2.4 의 이미지 플랫폼(linux/arm64 manifest), 6절의 스텁 파일 자리 둘이다. 아래는 새 판으로 고쳤다. 확인 답은 `impl/TASK-0a.md` 「확인 기록」 이다.
| `decisions/uxdr/0049-type-page-five-section-dedupe.md` | 49151142456f074cbefa581020f577b8a0c55bda |
| `epics/epic-20261116-i4/ux/keys.md` | 86a6de13aa45eb7c167c3913cd064b2f545f7cdb |

용어: B 는 PRD 의 「바꾸기 전 커밋」 이다. 이 증분 변경이 들어가기 직전 Source 기본 가지 커밋이고 실행 시점 `git merge-base HEAD epic/epic-20261116-i4` 로 구한다.

## 2. ADR-0053 2절 사본(이 task 가 따르는 부분)

### 2.1 유형 페이지 다섯 절 겹침 정리(원문)

> - 절: 새 타입 `TypePageSection = 'personality' | 'love' | 'career' | 'wealth' | 'flow'`(성격·애정·직업·재물·흐름, 화면 순서). 세부형 문장의 절 타입 `SubtypeSection`(성격·재물)은 바꾸지 않는다.
> - 원천: 새 함수 `typePageBaseSentences(typeKey, section, locale)` 가 B 의 유형 페이지가 그 절에 그리는 문장 목록을 그대로 낸다. 성격·재물운은 `sharedTypeSentences` 이고 애정·직업·흐름은 유형 페이지 라우트가 지금 읽는 자료다(ADR-0032 가 정한 것, 함수·파일 이름은 TASK-0a 가 N절에 적는다). 원천 데이터는 고치지 않는다.
> - 덮어쓰기: `typePageSentences(typeKey, section, locale)` 가 `typePageBaseSentences` 의 같은 자리를 `TYPE_PAGE_FIXES` 로 덮은 목록을 낸다(길이 같음). 유형 페이지의 다섯 절은 이 함수만 읽는다. 원천을 그대로 두므로 나눌 수 있는 대유형 결과·궁합 결과·`{ subtypeSentences: false }` 읽기·유료 열람 스냅숏·ADR-0019 골든은 바뀌지 않는다.
> - 겹침 정의: 로캘마다 32 유형 × 다섯 절의 문장 위치를 모두 모아 `normalizeSentenceForOverlap`(앞뒤 공백·문장부호를 지움, PRD 2절 「같은 문장」)이 같은 두 위치다. 다른 유형 사이·한 장의 다른 절 사이·한 절 안 모두 든다. 나눌 수 없는 대유형의 유형 페이지 문장과 세부형 문장 묶음(`SUBTYPE_SENTENCES`, 로캘·절 무관)의 같은 문장도 겹침이다.
> - 고칠 위치(결정적): `typePageFixTargets(locale)` 가 (가) 위치끼리 겹치는 묶음마다 유형 순서(`TYPE_KEYS`) → 절 순서(성격·애정·직업·재물·흐름) → 목록 자리 순으로 첫 위치 하나를 남기고 나머지를, (나) 나눌 수 없는 대유형 유형 페이지 문장 가운데 세부형 문장과 같은 위치를 낸다. 겹치지 않던 문장은 위치에 들지 않는다. `TYPE_PAGE_FIXES` 의 칸은 이 목록과 정확히 같아야 한다(게이트 `type page fixes match overlaps`). B 에 i3 이 넣은 칸이 있으면 새 목록과 같은 위치인 것만 남기고 문장은 다시 쓰지 않는다.
> - 위치 수 0: 두 로캘 모두 빈 목록이면 `TYPE_PAGE_FIXES` 칸이 없고 AC-001 은 게이트 시험으로만 선다. 운영에서 네 장 겹침을 확인했으므로 0 이면 원천 함수가 화면과 다른 자료를 읽는 것이라 TASK-0a 가 멈추고 N절 상류 확인 요청 「유형 페이지 원천이 화면과 다를 때」 를 연다.

S4a 덧붙임: B 의 `typePageFixTargets` 는 (가)만 낸다(`type-page-fixes.ts` 51~68행). (나) 를 더할 때 `typePageOverlaps` 의 `subtype` 규칙(나눌 수 없는 대유형 위치와 고친 위치를 세부형 문장과 견줌, 같은 파일 165~184행)과 같은 견줌을 쓴다. B 의 `TYPE_PAGE_FIXES_KO`·`_EN` 은 비어 있다.

### 2.2 결과 대응표(원문, 이 task 는 값만 정한다)

> - 구획 대응: 결과 구획 → 유형 페이지 절 대응표 `RESULT_SECTION_TYPE_PAGE_SECTION`(성격 설명 → personality, 애정 → love, 직업 → career, 재물 → wealth, 시기 쪽 흐름 → flow)를 둔다. 결과의 어느 구획이 대유형 공용 문장(`isTypeSentenceSource` 가 참인 문장)을 보이는지와 구획 이름은 TASK-0a 가 B 에서 확인해 표를 맞춘다. 공용 문장을 보이지 않는 구획은 표에서 뺀다.

S4a 덧붙임: B 의 결과 쪽은 성격·재물 두 절만 이미 따른다(`apps/web/server/result-view/subtype-reading.ts` 26~41행, `isTypeSentenceSource` 는 `apps/web/server/result-view/subtypes.ts` 78행).

### 2.3 기준 파일(원문)

> - 기준 파일 `apps/web/test-support/__fixtures__/subtype-regression-base.json` 을 B 의 worktree 에서 다시 뽑는다(덤프 스크립트 `dump-subtype-regression`, 고정 Node 판 `PINNED_NODE_VERSION` 이 아니면 쓰지 않고 종료 1). ADR-0045·0049 의 칸에 더하거나 바꾸는 것:
>   - `typePageSentences`: 절 둘에서 다섯으로(로캘·유형마다 `{ personality, love, career, wealth, flow }`).
>   - `typePageMeta`: 로캘·유형마다 `{ path, title, description }`(ADR-0049 2.4. B 에 없으면 더한다).
>   - `typePageUxKeys`: 로캘·유형마다 렌더한 유형 페이지의 `data-ux-key` 값 목록(나온 순서).
>   - `analyticsEventParams`: B 의 `ANALYTICS_EVENT_PARAMS` 에서 여섯 이벤트(`type_page_view`·`calc_start`·`result_view`·`trait_feedback`·`checkout_view`·`purchase_button_click`)의 허용 키 목록.
>   - `sourceCommit`: B 의 커밋 해시.
>   - 공유 그림 해시 칸은 이 파일에서 빼고 2.4 의 파일로 옮긴다.
> - 견줌: ADR-0039·0045·0049 의 `diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageMeta` 를 그대로 쓰고, `diffTypePageFixes` 는 다섯 절로 넓히며(글이 B 와 다른 위치가 모두 `TYPE_PAGE_FIXES` 위치이고 B 에서 겹치지 않던 문장이 그대로), `diffUndivided` 는 2.2 의 대응표 구획에서 고친 위치만 새 글로 본다. 새 `diffTypePageUxKeys` 가 Key 목록을 견준다.
> - 화면 Key 한 함수: `typePageUxKey(element)`(ADR-0049 2.4·6절)가 유형 페이지 Key 를 모두 낸다. TASK-0a 가 B 에 이미 있다고 확인했다(`apps/web/server/type-pages/ux-key.ts` 61행). 이 증분은 그 함수를 그대로 쓰고 고치지 않는다. 그래서 TC-epic-20261116-i4-007 은 작성 직후 green 이고 QA 트랙이 `baseline: green` 을 단다(Q-epic-20261116-i4-01 답대로). 이 증분은 유형 페이지에 새 Key 를 달지 않는다.
> - 응답 타입에 필수 칸을 더하지 않는다.

S4a 덧붙임: B 에 `typePageUxKey`(`apps/web/server/type-pages/ux-key.ts` 61행)·`diffTypePageMeta`(`apps/web/test-support/subtype-regression.ts` 378행)·`sourceCommit`·`typePageMeta` 칸이 이미 있다. 공유 그림 해시 칸을 빼면 그 칸을 읽는 단위 시험(`apps/web/test-support/__tests__/`)은 이 task 가 고친다. 인수 시험(i2·i3 의 공유 그림 시험)은 QA 소유라 TASK-0d 가 고친다.

### 2.4 공유 그림 기준 파일과 고정 이미지(원문)

> - 기준 파일: 새 파일 `apps/web/test-support/__fixtures__/share-image-baseline.json`. 칸은 `image`(`{ name, digest }`), `nodeVersion`, `os`(`/etc/os-release` 의 `PRETTY_NAME`), `platform`, `arch`, `hashes`(결과·궁합 공유 그림 견본마다 응답 바이트 sha256). 키는 정렬하고 들여쓰기 2칸에 끝 개행이다.
> - 이미지: Node 고정 판(22.23.4)의 공식 Debian 이미지(`node:22.23.4-bookworm`)를 digest 로 고정한다. digest 값은 TASK-0a 가 받아 적는다. digest 는 다중 플랫폼 목록이 아니라 linux/arm64 플랫폼 manifest 의 digest 다. TASK-0a(PR #888)가 arm64 이미지에서 뽑았고 amd64 에뮬레이션에서는 esbuild 가 죽어 인수 시험을 돌리지 못했다. CI 는 하네스 로컬(Apple Silicon, arm64)에서 돌므로 CIC-0002 컨테이너도 같은 arm64 manifest 에서 돌고 기준 파일 `arch` 가 `arm64` 다. amd64 러너로 옮기면 기준을 그 러너 이미지에서 다시 뽑아야 하고 이 ADR 을 고친다. 공유 그림 렌더러가 저장소 안 글꼴 파일만 읽는지 TASK-0a 가 확인한다. 시스템 글꼴을 읽으면 그 글꼴이 든 이미지를 고르고 N절에 적는다(렌더 코드는 건드리지 않는다).
> - 뽑기: 새 스크립트 `corepack pnpm --filter @crossfate/web share-image:baseline` 이 `docker run --rm` 으로 그 이미지(`name@digest`)에서 저장소를 마운트해 공유 그림 견본을 렌더하고 위 파일을 쓴다. 컨테이너 밖이나 다른 이미지에서는 쓰지 않고 종료 1 이다(이미지 안에서 환경 변수 `SHARE_IMAGE_BASELINE_IMAGE` 를 스크립트가 넘기고 덤프가 그 값을 기록한다).
> - CI 일치: CIC-0002 job 이 `container.image` 에 같은 `name@digest` 를 쓴다(7절). 필수 게이트 `share image baseline image matches ci` 가 ci.yml 의 CIC-0002 `container.image` 와 기준 파일 `image` 가 같음을 본다.
> - 견줌 규칙: 공유 그림 인수 시험은 지금 환경이 기준 파일과 같을 때(`platform`·`arch`·`nodeVersion`·`SHARE_IMAGE_BASELINE_IMAGE` 가 모두 같음)만 해시를 견주고, 다르면 해시 견줌을 「환경이 기준과 다름」 사유로 `skipped` 알리며 나머지 단언은 돈다. 하네스가 인수 시험을 로컬에서 돌리면 AC-003 TC 는 래퍼 `corepack pnpm --filter @crossfate/web test:share-image:linux`(같은 이미지에서 그 인수 시험만 `docker run`)로 돌아야 한다.
> - `share image baseline node pin`(ADR-0045)은 그대로 돈다. 대상 파일이 `share-image-baseline.json` 으로 바뀐다.

S4a 덧붙임: `test:share-image:linux` 가 돌릴 인수 시험 파일은 `test/acceptance/epic-20261116-i4/share-image-baseline.test.ts`(TASK-0d 가 쓴다)다. 스크립트는 이 경로를 상수로 둔다. ci.yml 의 두 줄은 인프라 task(TASK-1)가 바꾸고 게이트 시험 `share image baseline image matches ci` 는 TASK-3 이 쓴다. 이 task 에서 그 게이트를 두면 TASK-1 전까지 CIC-0001 이 red 다.

### 2.5 기존 인수 시험과 목록 파일(원문)

> - B 실패 이름 목록: TASK-0a 가 B 의 worktree 에서 기존 인수 시험 전체를 CIC-0002 와 같은 명령·같은 이미지로 돌려 실패한 시험 이름(파일 경로 + 전체 이름)을 `integration_test/acceptance/epic-20261116-i4/baseline-red.json` 에 쓴다(칸: `sourceCommit`, `image`, `failures`).
> - 새 실패 판정: 순수 함수 `newAcceptanceFailures(baselineRed, report)` 가 인수 리포트(vitest JSON)의 실패 이름 가운데 `baselineRed.failures` 에 없는 것을 낸다.
> - 기대값 변경 목록: `integration_test/acceptance/epic-20261116-i4/acceptance-diff.md`. 표 머리 `시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC`.
> - 목록이 빠짐없는가: 함수 `changedAcceptanceTests(base)` 가 `git diff --name-only <base>..HEAD -- '**/acceptance/**'` 에서 시험 파일(`*.test.ts`)만 낸다. `base` 는 `baseline-red.json` 의 `sourceCommit`(= B)이다. B 가 저장소에 없으면 「B 커밋 없음」 으로 실패한다. 이 증분이 새로 만든 시험 파일(`epic-20261116-i4/` 아래)은 목록 대상에서 뺀다.

S4a 덧붙임: `integration_test/acceptance/` 는 QA 소유라 엔지니어 PR 이 쓰면 `foreign_owned` 다. 그래서 이 task 는 실패 목록을 `.planning/epics/epic-20261116-i4/impl/baseline-red.json` 에 쓰고 TASK-0d 가 같은 바이트로 옮긴다. 실패 이름 꼴은 「파일 경로 › 전체 이름」 이고 정렬·중복 없음이다. `changedAcceptanceTests` 는 `*.test.ts` 와 `*.test.tsx` 를 모두 낸다(TC-004 가 둘 다 본다).

## 3. ADR-0053 6절 시그니처 사본(원문)

```text
packages/narrate/src/type-page-sentences.ts   // ADR-0045 자리. 바뀌는 것만
  export type TypePageSection = 'personality' | 'love' | 'career' | 'wealth' | 'flow'
  export const TYPE_PAGE_SECTIONS: readonly TypePageSection[]   // 화면 순서 그대로. 고칠 위치 고르기의 절 순서
  export function typePageBaseSentences(typeKey: TypeKey, section: TypePageSection, locale: NarrateLocale): readonly string[]
  export type TypePageFixes = Readonly<Record<NarrateLocale, Readonly<Partial<Record<TypeKey, Readonly<Partial<Record<TypePageSection, Readonly<Record<number, string>>>>>>>>>>
  export const TYPE_PAGE_FIXES: TypePageFixes   // 칸은 typePageFixTargets 위치와 정확히 같다
  export interface TypePageFixTarget { typeKey: TypeKey; section: TypePageSection; index: number }
  export function typePageFixTargets(locale: NarrateLocale): readonly TypePageFixTarget[]
  export function typePageSentences(typeKey: TypeKey, section: TypePageSection, locale: NarrateLocale): readonly string[]
  export interface TypePageOverlap {
    locale: NarrateLocale; kind: 'page' | 'subtype'; normalized: string
    a: TypePageFixTarget
    b: TypePageFixTarget | { subtype: SubtypeCode; section: SubtypeSection; index: number }
  }
  export function typePageOverlaps(): readonly TypePageOverlap[]   // 다섯 절 전체. 빈 목록이어야 한다
  export function applyTypePageSentences(shared: readonly string[], locale: NarrateLocale, typeKey: TypeKey, section: TypePageSection, fixes: TypePageFixes): readonly string[]

apps/web/server/result-view/follow-type-page.ts   // 새 파일. narrate 에 두면 의존 방향을 어겨 TASK-0a(PR #888)가 이 자리에 뒀다
  export type ResultSectionId = string
  export const RESULT_SECTION_TYPE_PAGE_SECTION: Readonly<Partial<Record<ResultSectionId, TypePageSection>>>
  export function followTypePageSentences(reading: ResultReading, typeKey: TypeKey): ResultReading

apps/web/components/result-layout/shared-sentences.tsx   // TASK-0a(PR #888)가 결과 구획 본문 컴포넌트 옆에 둔 자리
  export const SHARED_SENTENCES_UX_KEY: 'ux.epic_20261116_i4.02.shared_sentences'
  export interface SentenceRun { start: number; end: number }   // end 는 포함하지 않는다
  export function sharedSentenceRuns(sentences: readonly { source: SentenceSource }[], undivided: boolean): readonly SentenceRun[]

apps/web/test-support/subtype-regression.ts   // 바뀌는 것만
  export interface SubtypeRegressionBase { /* 기존 칸. 공유 그림 해시 칸은 뺀다 */
    sourceCommit: string
    typePageSentences: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, Readonly<Record<TypePageSection, readonly string[]>>>>>>
    typePageMeta: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, { path: string; title: string; description: string }>>>>
    typePageUxKeys: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, readonly string[]>>>>
    analyticsEventParams: Readonly<Record<'type_page_view' | 'calc_start' | 'result_view' | 'trait_feedback' | 'checkout_view' | 'purchase_button_click', readonly string[]>>
  }
  export function diffTypePageFixes(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[]   // 다섯 절로 넓힘
  export function diffTypePageUxKeys(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[]

apps/web/test-support/share-image-baseline.ts   // 새 파일
  export interface ShareImageBaseline {
    image: { name: string; digest: string }; nodeVersion: string; os: string; platform: string; arch: string
    hashes: Readonly<Record<string, string>>
  }
  export function readShareImageBaseline(): ShareImageBaseline
  export function currentShareImageEnv(): { image: string | null; nodeVersion: string; platform: string; arch: string }
  export function shareImageEnvMatches(baseline: ShareImageBaseline, env: ReturnType<typeof currentShareImageEnv>): boolean
  export function dumpShareImageBaseline(): Promise<string>   // 컨테이너 밖이면 throw

apps/web/scripts/dump-share-image-baseline.ts   // package.json scripts
  // "share-image:baseline": docker run --rm 으로 <name>@<digest> 안에서 dumpShareImageBaseline 결과를 파일에 쓴다(첫 뽑기는 인자 --image)
  // "test:share-image:linux": 같은 이미지에서 공유 그림 인수 시험 파일만 돌린다(SHARE_IMAGE_BASELINE_IMAGE 를 넘긴다)

apps/web/test-support/acceptance-baseline.ts   // 새 파일
  export interface AcceptanceBaselineRed { sourceCommit: string; image: string; failures: readonly string[] }
  export function newAcceptanceFailures(baseline: AcceptanceBaselineRed, report: VitestJsonReport): readonly string[]
  export function changedAcceptanceTests(base: string): readonly string[]
  export function readAcceptanceDiffList(): readonly { file: string; name: string; changed: string; ac: string }[]

// 필수 게이트 시험(비인수, CIC-0001 의 pnpm test 안)
//   'type page fixes match overlaps' · 'type page sentences do not overlap' · 'undivided results follow type page sentences'
//   'shared sentence runs wrap only type sentences' · 'share image baseline image matches ci' · 'share image baseline node pin'
//   'acceptance diff list rows are valid'
```

S4a 덧붙임(자리): ADR 은 `packages/narrate/src/type-page-sentences.ts` 를 적었지만 B 의 자리는 `packages/narrate/src/subtypes/type-page-fixes.ts` 다. 그 파일에서 넓혔다. 스텁 둘의 자리는 위 시그니처 머리 줄(S3 재개 판)과 같다. 게이트 시험 가운데 이 task 몫은 `share image baseline node pin` 하나다. 나머지는 TASK-2(한국어)·TASK-3(영어·합침·CI 일치·목록 경로)이 쓴다.

## 4. 확인 항목

1~8 은 ADR-0053 N절 「TASK-0a 확인 항목」 원문이다. 9~12 는 테스트 계획 N절 「ADR 이 적지 않은 것」 을 S4a 가 이 task 에 넘긴 것이다.

1. B 에서 `typePageFixTargets` 를 다섯 절로 넓혔을 때 `ko`·`en` 위치 수, 절·대유형별 분포, i3 이 넣은 `TYPE_PAGE_FIXES` 칸 수.
2. 유형 페이지 애정·직업·흐름 절이 읽는 자료의 함수·파일과, 나눌 수 없는 대유형 결과의 같은 구획 공용 문장이 그 자료의 같은 순번인지(아니면 멈추고 상류 확인 요청). 결과 구획 id 목록과 `RESULT_SECTION_TYPE_PAGE_SECTION` 값.
3. 604명 표본의 갈래별 결과 수와 나눌 수 없는 대유형 결과 가운데 반응 항목이 고친 위치 문장인 수.
4. B 에 `typePageUxKey`·`diffTypePageMeta`·`typePageMeta` 칸이 있는지.
5. 공유 그림 렌더러가 읽는 글꼴 파일(저장소 안인지 시스템인지)과 고른 이미지의 digest. 작업 장비에 docker 가 있는지.
6. B 에서 CIC-0002 와 같은 명령·이미지로 돌린 인수 시험 실패 이름(`baseline-red.json`). i3 의 14건과 견준 차이.
7. wrangler 설정의 `routes` 에 crossfate.app 이 이 Worker 로 묶였는지. ADR-0043 실행기가 운영 반영 끝 시각을 배포 리포트에 쓰는지.
8. 하네스 로컬 CI 가 workflow `container` 를 따르는지(따르지 않으면 2.4 래퍼만 쓴다). `CI_RUNNER` 가 가리키는 실행기(ci.yml 19행 주석은 맥 자체 러너)에서 `container` job 이 도는지와 그 실행기의 CPU 아키텍처.
9. 유형 페이지 다섯 절 제목 문구(ko·en). 테스트 계획 공통 규칙이 이 값을 시험 상수로 쓴다.
10. 결과 구획 본문 컴포넌트 위치(`shared-sentences.tsx` 를 둘 자리)와 결과 화면에서 `section_sentence` 줄을 그리는 파일.
11. `birthPageElement`·`checkoutPageElement` 인자 꼴, 유형 페이지 컴포넌트 소스 위치(TC-007 (다)가 훑을 폴더).
12. TC-005 서명자가 쓸 네 유형(「구름을 딛는 매」·「새벽의 제비」·「밤의 부엉이」·「안개 속 여우」) 다섯 절 문장 목록을 뽑는 명령. Product ADR 에 쓸 수 없으니 확인 기록에 적는다.

확인 6 명령: B worktree(`git worktree add`)에서 고정 이미지 안 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile.json=<임시 파일>`. 앞 증분은 1863건 중 red 14건이었다(`.planning/epics/epic-20261116-i3/impl/TASK-0a.md` 6절 확인 6). 그 뒤 i3 인수 시험(`epic-20261116-i3/`)이 들어와 수가 다를 수 있다. 수가 달라도 멈추지 않고 목록을 적는다.
