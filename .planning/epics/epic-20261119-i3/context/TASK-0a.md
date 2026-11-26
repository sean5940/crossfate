# TASK-0a 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 따르는 ADR 절을 옮겼다. 글은 원문 그대로이고 사이 머리말만 더했다.

- 원본: `product:decisions/adr/0052-close-i2-discoveries.md` (입력 매니페스트 `git_blob` 191d2ec8b103b8f4f550a9562d1985c71d90cbf7)
- 원본: `product:epics/epic-20261119-i3/ux/keys.md` (`git_blob` 6f3dd89bde689e1a5de350664e7b0772f5702dc7)

## 1. 스텁 규칙

- 앱 동작을 바꾸는 심볼은 타입 기본값 스텁이다: `calmControlKind` → `null`, `CALM_REMAINING_ROW`·`CALM_SERVICE_NAME_LINE` → `''`, `shouldFocusLastResult` → `false`, `OmikujiServiceNameLine` → 글 없는 `<p />`. 리터럴 타입 상수(`CALM_CONTROL_PX`·`OMIKUJI_SERVICE_NAME`·`UX_KEY_MAIN_PATH_GUIDE`·`ACCEPTANCE_SELF_EXCLUDE`)는 그 값을 그대로 쓴다.
- 시험 진입점(`acceptance-run.ts`, `renderSiteChrome`, `omikujiNotFoundElement`)과 바닥 컴포넌트 떼어 내기는 실제 동작으로 만든다. 인수 테스트의 red 는 앱 쪽 스텁에서 나와야 하고 진입점 결함에서 나오면 안 된다.
- 새 이름만 더하고 기존 값·함수는 바꾸지 않는다.

## 2. ADR-0052 2.1 앞 증분 인수 시험(REQ-001, AC-001·002) 사본

- 측정: `runAcceptanceDirs(dirs)`(6절)가 저장소 루트에서 `corepack pnpm test <dir/…> --exclude '**/acceptance/epic-20261119-i3/**' --reporter=json --outputFile.json=<임시 파일>` 을 자식 프로세스로 한 번 돌리고 리포트에서 전체·통과·실패·건너뜀(`pending`·`skipped`)·`todo` 수와 로딩에 실패한 파일 수를 디렉터리별로 센다. CIC-0002 가 쓰는 것과 같은 스크립트(`pnpm test`)라 AC 의 「인수 시험 실행 명령」 이다. 자식 환경에서는 `VITEST` 로 시작하는 변수를 걷고 `OMIKUJI_NESTED_RUN=1` 을 넣는다. 그 값이 이미 있는 프로세스에서 부르면 던진다(자식이 다시 자식을 띄우지 않게). 시험 파일이 0개여도 던진다.
- 디렉터리 경계: vitest CLI 의 위치 인자는 파일 경로의 부분 문자열로 고르는 필터라 디렉터리 이름만 넘기면 `test/acceptance/epic-20261119` 가 `epic-20261119-i2/`·`epic-20261119-i3/` 를, `test/acceptance/omikuji-draw` 가 `omikuji-draw-i2/`~`-i5/` 를 함께 고른다. 그래서 경계를 세 겹으로 못박는다. ① 필터 인자는 디렉터리 문자열 끝에 `/` 를 붙여 넘긴다(`test/acceptance/omikuji-draw/` 는 `omikuji-draw-i2/` 와 맞지 않는다). ② 자식 명령에 이 에픽의 인수 시험 디렉터리를 빼는 `--exclude '**/acceptance/epic-20261119-i3/**'` 를 늘 붙여 이 에픽의 TC 가 자식 실행에 끼어들지 않는다. ③ 셈은 필터 결과를 믿지 않고 리포트의 파일 경로로 다시 가른다. 파일 경로(`/` 로 맞춘 꼴)에 `/` + 디렉터리 문자열 + `/` 가 들어 있으면 그 디렉터리의 파일이다. 앞뒤를 `/` 로 묶어 낱말 중간에서 맞지 않는다(`integration_test/acceptance/omikuji-draw/` 의 파일은 `/test/acceptance/omikuji-draw/` 를 품지 않는다). 한 파일이 두 디렉터리에 맞으면 던지고 어느 디렉터리에도 맞지 않는 파일(필터가 더 고른 파일)은 셈에서 빼고 이름만 `ignoredFiles` 에 남긴다. 그래서 여덟 디렉터리의 셈은 서로 겹치지 않고 `OMIKUJI_ACCEPTANCE_BASELINE` 과 디렉터리 단위로 맞는다. 넘긴 디렉터리 가운데 귀속된 파일이 하나도 없는 것이 있으면 던진다(필터가 그 디렉터리를 고르지 못한 것을 숫자 0 으로 통과시키지 않는다).
- 판정: must 는 `test/acceptance/omikuji-draw-i2`·`-i3`·`-i4`·`-i5` 네 디렉터리에서 실패 0·로딩 실패 0·건너뜀 0·`todo` 0(AC-001), should 는 `test/acceptance/omikuji-draw`·`test/acceptance/epic-20261119`·`test/acceptance/epic-20261119-i2`·`integration_test/acceptance/omikuji-draw` 네 디렉터리에서 실패 0·로딩 실패 0(AC-002)이다.
- 지우기 방지: 첫 task 가 에픽 기준 커밋에서 여덟 디렉터리를 한 번 돌려 귀속 규칙(위 「디렉터리 경계」 ③)으로 센 디렉터리별 시험 수를 `OMIKUJI_ACCEPTANCE_BASELINE`(6절)에 적는다. 디렉터리별 전체 수가 이 값보다 줄면 시험을 지운 것이다. 기준 커밋에 건너뜀·`todo` 가 이미 있으면 그 수와 파일을 N절에 적는다.

## 3. ADR-0052 6절 사본(이 task 가 세우는 것)

2.2 「페이지 전체 관측」: 흉 결과의 바닥까지 보려고 시험 지원 함수 `renderSiteChrome(page)`(6절)를 둔다. `[locale]/layout.tsx` 가 본문 아래에 그리는 사이트 바닥을 같은 컴포넌트로 page 뒤에 붙인 요소를 낸다. 사이트 틀에는 머리가 없다. 머리·바닥은 이번 증분이 바꾸지 않는다.

```text
apps/web/components/omikuji/calm.ts   // 이 task 는 아래를 더한다(값은 TASK-2 가 채운다)
  export const CALM_REMAINING_ROW: string   // 남은 횟수 줄. 낱말에 'min-h-[44px]' 이 있다
  export const CALM_CONTROL_PX: { readonly radius: 8; readonly primaryMinHeight: 52; readonly outlineMinHeight: 44; readonly toggleMinHeight: 44 }
  export type CalmControlKind = 'primary' | 'outline' | 'toggle'
  export function calmControlKind(className: string): CalmControlKind | null   // className 을 공백으로 나눈 낱말이 CALM_PRIMARY·CALM_OUTLINE·CALM_TOGGLE 가운데 하나의 낱말을 모두 가지면 그 종류, 아니면 null. 둘 이상에 맞으면 primary·toggle·outline 순서로 먼저 맞는 것
  export const CALM_SERVICE_NAME_LINE: string   // 서비스 이름 줄(2.9). 낱말에 'font-display'·'text-[17px]'·'font-normal'·'leading-[1.5]'·'py-[10px]'·'border-b'·'mb-4' 가 있다. 글자색 text·구분선 line 은 테마 토큰 클래스. 'rounded-'·'min-h-' 낱말 없음

apps/web/components/omikuji/OmikujiServiceNameLine.tsx   // 새 파일. 서버·클라이언트 어디서나 쓰는 표시 부품(상태·효과 없음)
  export const OMIKUJI_SERVICE_NAME: '교차운세'
  export function OmikujiServiceNameLine(): ReactElement
    // <p className={CALM_SERVICE_NAME_LINE}>{OMIKUJI_SERVICE_NAME}</p> 하나. props 없음. a·button·h1~h6·data-ux-key·tabIndex·role·onClick 없음

apps/web/components/omikuji/ux-key.ts   // 늘어나는 것
  export const UX_KEY_MAIN_PATH_GUIDE: 'ux.epic_20261119_i3.02.main_path_guide'   // 본편 안내 문단. EPIC_20261119_I2_KEYS 에 넣지 않는다
  // uxKeyE20261119I2·EPIC_20261119_I2_KEYS(32개)·MOVED_UX_KEYS 는 그대로

apps/web/components/omikuji/draw-state.ts   // drawPageReducer 가 있는 파일. 순수. 늘어나는 것
  export function shouldFocusLastResult(prev: DrawPhase, next: DrawPhase): boolean   // prev === 'loading' && next === 'exhausted'

apps/web/app/[locale]/layout.tsx   // 바뀌는 것. 지금 직접 쓴 바닥(footer) JSX 를 컴포넌트 하나로 뗀다
  // layout 과 renderSiteChrome 이 그 컴포넌트를 함께 쓴다. 그리는 결과는 그대로다
  // 컴포넌트 이름과 파일 자리는 첫 task 가 N절에 적는다

// 시험 진입점(인수·게이트 시험이 쓴다)
apps/web/test-support/acceptance-run.ts   // 새 파일. Node 전용(jsdom 환경에서 부르지 않는다)
  export interface AcceptanceDirCount { total: number; passed: number; failed: number; skipped: number; todo: number; failedFiles: number }
  export interface AcceptanceRunSummary extends AcceptanceDirCount { dirs: readonly string[]; perDir: Readonly<Record<string, AcceptanceDirCount>>; failedNames: readonly string[]; skippedNames: readonly string[]; ignoredFiles: readonly string[] }
  export const ACCEPTANCE_SELF_EXCLUDE: '**/acceptance/epic-20261119-i3/**'   // 자식 명령에 늘 붙이는 --exclude 값
  export function acceptanceFilterArgs(dirs: readonly string[]): string[]
    // 순수. dirs 마다 끝 '/' 를 붙인 필터 인자(이미 '/' 로 끝나면 그대로) 뒤에 '--exclude', ACCEPTANCE_SELF_EXCLUDE 를 붙인 배열
  export function acceptanceDirOf(filePath: string, dirs: readonly string[]): string | null
    // 순수. filePath 를 '/' 구분자로 맞춘 뒤 '/' + dir + '/' 를 품는 dir 을 낸다(dir 끝 '/' 는 떼고 견준다). 없으면 null, 둘 이상이면 던진다
    // 예: ('/r/apps/web/test/acceptance/omikuji-draw-i2/a.test.tsx', 여덟 키) → 'test/acceptance/omikuji-draw-i2'
    //     ('/r/apps/web/integration_test/acceptance/omikuji-draw/b.test.ts', 여덟 키) → 'integration_test/acceptance/omikuji-draw'
    //     ('/r/apps/web/test/acceptance/epic-20261119-i3/c.test.ts', 여덟 키) → null
  export function runAcceptanceDirs(dirs: readonly string[], opts?: { timeoutMs?: number }): Promise<AcceptanceRunSummary>
    // 저장소 루트에서 `corepack pnpm test <acceptanceFilterArgs(dirs)…> --reporter=json --outputFile.json=<임시 파일>` 을 자식 프로세스로 한 번 돌리고 리포트를 읽는다. 자식의 종료 코드로 던지지 않고 숫자로 돌려준다
    // 귀속: 리포트의 시험 파일마다 acceptanceDirOf(파일 경로, dirs) 로 디렉터리를 정한다. null 인 파일은 셈에서 빼고 경로를 ignoredFiles 에 둔다. 위 total·passed 등과 failedNames·skippedNames 는 귀속된 파일만 센 perDir 의 합이다
    // skipped 는 리포트 상태 pending·skipped 의 합, todo 는 todo, failedFiles 는 시험을 하나도 못 올리고 실패한 파일 수. perDir 의 키는 인자로 받은 디렉터리 문자열(끝 '/' 없이)이고 dirs 의 모든 키가 있다
    // 던지는 경우: dirs 가 비었거나 저장소 루트 밖을 가리킨다, dirs 에 'acceptance/epic-20261119-i3' 를 품은 것이 있다, dirs 둘이 같거나 한쪽이 다른 쪽의 하위 디렉터리다(끝에 '/' 를 붙여 견준 앞머리. 'test/acceptance/omikuji-draw' 와 'test/acceptance/omikuji-draw-i2' 는 하위가 아니다), 환경에 OMIKUJI_NESTED_RUN 이 있다, 리포트 파일이 없다, 귀속된 파일이 0개인 디렉터리가 있다, 한 파일이 두 디렉터리에 맞는다, timeoutMs(기본 600000)를 넘겼다
    // 자식 환경: 부모 환경에서 VITEST 로 시작하는 키를 빼고 OMIKUJI_NESTED_RUN=1 을 더한다
  export const OMIKUJI_ACCEPTANCE_BASELINE: Readonly<Record<string, number>>
    // 키 여덟: 'test/acceptance/omikuji-draw-i2' · '-i3' · '-i4' · '-i5' · 'test/acceptance/omikuji-draw' · 'test/acceptance/epic-20261119' · 'test/acceptance/epic-20261119-i2' · 'integration_test/acceptance/omikuji-draw'
    // 값: 에픽 기준 커밋에서 runAcceptanceDirs 가 낸 그 디렉터리의 total(1 이상의 정수). 첫 task 가 적고 그 뒤 줄이지 않는다

apps/web/test-support/omikuji.ts   // 늘어나는 것. 머지본에 있는 것은 그대로
  export function renderSiteChrome(page: ReactElement, opts?: { locale?: 'ko' }): Promise<ReactElement>
    // [locale]/layout.tsx 가 본문 아래에 그리는 사이트 바닥(footer)을 같은 컴포넌트로 page 뒤에 둔 요소. 사이트 틀에 머리(header)는 없다. html·body·글꼴·동의 띠는 뺀다. 낸 문서에 main 이 정확히 1개이고 page 가 그 안에 있다. 바닥이 비동기 서버 컴포넌트면 여기서 풀어 준다
  export function omikujiNotFoundElement(screen: 'result' | 'shared', opts?: { locale?: 'ko' }): ReactElement   // 결과 화면·공유 페이지의 찾을 수 없음 화면 본문. 머지본에 같은 일을 하는 진입점이 있으면 그것을 감싼다

// 시험(비인수, 필수 게이트) — 이 task 몫 둘
apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts
  it: 'omikuji acceptance baseline lists eight directories' // 2.1. OMIKUJI_ACCEPTANCE_BASELINE 의 키 여덟과 값이 1 이상의 정수. runAcceptanceDirs 를 부르지 않는다
  it: 'omikuji acceptance dirs keep their boundary'        // 2.1. acceptanceFilterArgs 가 여덟 키마다 끝 '/' 를 붙이고 '--exclude' 와 ACCEPTANCE_SELF_EXCLUDE 를 붙인다. acceptanceDirOf 가 여덟 키에 대해 omikuji-draw-i2~i5·omikuji-draw·epic-20261119·epic-20261119-i2·integration_test 파일을 각 자기 디렉터리 하나로, epic-20261119-i3 파일을 null 로 낸다. runAcceptanceDirs 를 부르지 않는다
```

`renderSiteChrome` 이 낸 문서에 `main` 이 정확히 하나여야 한다. 결과 화면 페이지가 이미 `main` 을 그리면 감싸지 않고, 그리지 않으면 page 를 `main` 으로 감싼다. 어느 쪽인지 PR 본문에 적는다.

## 4. 첫 task 확인 항목(ADR-0052 N절 사본)

PR 본문에 적는다.

1. 에픽 기준 커밋에서 여덟 디렉터리를 `runAcceptanceDirs` 로 돌린 디렉터리별 전체·실패·건너뜀·`todo` 수와 실패한 시험 이름. 건너뜀이 있으면 파일과 까닭.
2. vitest 워커 안에서 띄운 자식 `corepack pnpm test` 가 서는지와 걸린 시간. 리포트의 상태 낱말(`pending`·`skipped`·`todo`)과 로딩 실패 파일이 리포트에 어떻게 적히는지. 루트 `test` 스크립트가 vitest 를 어느 디렉터리를 루트로 돌리는지(여덟 디렉터리 문자열의 기준), 끝 '/' 를 붙인 필터와 CLI `--exclude` 가 그 vitest 판에서 2.1 대로 고르고 빼는지(`ignoredFiles` 와 디렉터리별 파일 수로 확인).
3. 코드에 지금 달린 Key 문자열이 keys.md N절의 값과 같은지(특히 `ux.omikuji_draw_i4.02.redraw_past` 와 레지스트리 밖 요소 `permission_note`·`alt_hint`).
4. `calm.ts` 의 지금 상수 이름·낱말과 세 화면에서 알약 상수(`buttonPrimary` 류)나 `rounded-full` 을 쓰는 곳 전부. 장식 요소가 `rounded-full` 을 쓰고 있으면 그 자리와 대신 쓸 꼴.
5. `OmikujiDrawPanel` 의 409 처리(보내는 이벤트, `exhausted` 화면에 남는 요소), `done` 효과에서 남은 횟수 갱신과 `router.replace` 가 같은 틱인지, 포커스를 줄 `last_result_link` 요소의 ref.
6. 여덟 디렉터리의 시험이 알약 클래스 이름(`rounded-full`·`buttonPrimary`)을 단언하는 곳이 있는지.
7. 사이트 머리·바닥·동의 띠를 그리는 컴포넌트 이름과 `main` 요소를 누가 그리는지(레이아웃인지 페이지인지), 동의 띠가 `main` 밖인지. 머리·바닥에 가격 표시나 구매로 가는 링크가 있는지.
8. 결과 화면·공유 페이지의 찾을 수 없음 화면을 그리는 파일과 시험 진입점.
9. 세 화면(찾을 수 없음 포함)이 지금 맨 위에 서비스 이름을 따로 보이는지, 사이트 이름 문구 상수나 번역 키가 있는지, 각 화면 본문의 첫 요소가 무엇인지. 서비스 이름 줄을 그리는 파일 목록(6절 소스 훑기 시험의 대상).
10. 여덟 디렉터리의 시험이 `main` 의 첫 요소·첫 글자나 요소 순서를 단언해 서비스 이름 줄 때문에 red 가 될 곳이 있는지.

테스트 계획 N절 「엔지니어 확인 요청」 도 함께 적는다(원본 `product:epics/epic-20261119-i3/test-plan.md`, `git_blob` 656312941d8b71fa47b7ace356190896ad3da634):

1. `runAcceptanceDirs` 가 돌려주는 `failedNames`·`skippedNames` 의 이름이 테스트 이름 전체(TC-ID 앞머리 포함)인지, `describe` 이름이 앞에 붙는지(TC-002 (나) 의 앞머리 견줌).
2. 지난 날짜의 「오늘의 운세 뽑으러 가기」 에 지금 달린 Key(TC-008 은 글로 찾는다)와 `e.01.gauge`·`e.01.pulled_stick` 이 코드 값과 같은지(ADR-0052 확인 항목 3).
3. `stubAudio()` 의 재생 수 칸 이름과 `stubVibrate()` 의 `calls` 모양(TC-006·007).
4. `renderSiteChrome` 이 낸 문서의 바닥이 `footer` 요소인지(TC-003 (0)). 다른 요소면 그 선택자를 적는다. 사이트 틀에는 머리(`header`)가 없다(2026-11-26 `origin/main` 확인).
5. 발급 요청 본문의 칸(요청 키 말고 `input` 등 필수 칸)과 409 본문의 `lastResultPath` 에 로케일 접두가 붙는지(TC-005·006 은 끝 글자만 견준다).
