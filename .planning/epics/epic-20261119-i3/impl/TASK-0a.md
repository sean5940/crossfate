<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: epic-20261119-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
  - .planning/epics/epic-20261119-i3/tasks/TASK-0a.md
  - .planning/epics/epic-20261119-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 인터페이스 스텁과 시험 진입점

## 판정 요약

- 만드는 것: TASK-0p 인수 테스트가 import 할 새 심볼. 실제 동작 셋(`acceptance-run.ts`, `renderSiteChrome`·`omikujiNotFoundElement`, 바닥 컴포넌트 떼기), 스텁 넷(`calm.ts`·`OmikujiServiceNameLine.tsx`·`ux-key.ts`·`draw-state.ts`), 게이트 시험 둘, 여덟 디렉터리 기준 시험 수.
- 지금 판정할 것:
  1. `renderSiteChrome` 은 page 를 `main` 으로 감싸지 않는다. 세 화면(결과·찾을 수 없음 둘)이 모두 `main` 을 직접 그린다. 근거는 1절 A5. ADR 6절 시그니처 주석의 「page 가 그 안에 있다」보다 같은 절의 「이미 `main` 을 그리면 감싸지 않고」를 따른다.
  2. 6절 시그니처에 없는 것을 더한다. `acceptance-run.ts` 에 순수 함수 둘(`validateAcceptanceDirs`·`summarizeAcceptanceReport`)과 `runAcceptanceDirs` 의 선택 칸 `keepReportAt`, 시험 파일 둘(`acceptance-run.test.ts`, `omikuji-site-chrome.test.tsx`). 기존 시그니처는 바꾸지 않는다.
  3. `omikujiNotFoundElement` 는 라우트 `not-found.tsx` 의 기본 export 를 부른다. TASK-2 가 서비스 이름 줄을 어느 쪽에 넣어도 진입점이 따라간다.
  4. `failedNames`·`skippedNames` 는 vitest `fullName`(describe 이름이 앞에 붙고 TC-ID 는 뒤)을 쓴다. TASK-0p 는 앞머리 견줌 대신 `includes` 로 견준다.
  5. V5 는 `.planning/` 아래 하네스 산출물(impl 문서·자가검증 기록)을 뺀 코드 diff 로 읽는다. 글자 그대로 읽으면 그 문서 때문에 늘 실패한다.
  6. 리포트 상태가 `passed`·`failed`·`skipped`·`pending`·`todo` 밖이면 `summarizeAcceptanceReport` 가 던진다. 총합이 조용히 어긋나지 않게 한다.
- 남은 위험:
  - 자식 `corepack pnpm test` 가 vitest 워커 안에서 서지 않을 수 있다(task N절). 서지 않으면 고치지 않고 PR 에 적고 `needs_human` 으로 멈춘다.
  - 기준 실행에서 `omikuji-draw-i2`~`-i5`(AC-001 must)에 실패·건너뜀이 나올 수 있다. 앞 증분 시험은 고치지 않으므로 숫자와 이름만 적고 오케스트레이터에 알린다. `epic-20261119/tc-001-calm-source.test.ts` 는 소스에 `rounded-full` 세 곳이 있어 기준에서 red 일 가능성이 높다(추정, 실측으로 닫는다).
  - 워크트리 루트에 `node_modules` 가 보이지 않는다. 없으면 batch 1 전에 `corepack pnpm install --frozen-lockfile` 을 돈다.
  - V6 의 PR 본문 항목은 기계 게이트가 없다. 6절 기록 표와 PR 본문을 오케스트레이터가 대조한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| ADR-0052 N절 3번(코드의 Key 문자열이 `ux/keys.md` N절 값과 같은가)을 대조할 원문이 입력에 없다 | 오케스트레이터 또는 TASK-0p | `ux/keys.md` N절의 `redraw_past`·`permission_note`·`alt_hint` 값을 넘겨 주거나, 이 task 는 코드 값만 PR 에 적고 대조를 TASK-0p 에 넘긴다고 확정한다 |

## 1. 가정·전제

- A1. 기준 커밋은 `origin/epic/epic-20261119-i3` 의 이 task 시작 시점이다(계획 시 `bbfa4ea6`). 기준 실행은 batch 1·2 만 쌓인 트리에서 돈다. 앱 코드는 아직 안 바뀐 상태다.
- A2. 인수 시험 디렉터리는 저장소 루트의 `test/acceptance/<이름>`·`integration_test/acceptance/<이름>` 이다(`apps/web` 아래가 아니다). 여덟 곳 모두 실재한다. `test/acceptance/omikuji-draw-i6`·`epic-20261122` 도 있지만 기준 여덟에 들지 않는다.
- A3. 루트 `package.json:14` 의 `test` 는 `vitest run`, 루트 `vitest.config.ts` 는 `@` 별칭만 둔다. `pnpm test` 의 작업 디렉터리가 저장소 루트라 vitest root 도 저장소 루트다. CI 가 `--reporter=json --outputFile.json=...`(`ci.yml:86`)와 `--exclude`(`ci.yml:49`)를 이미 쓴다. 끝 `/` 필터와 `--exclude` 의 의미는 batch 2 실측으로 닫는다.
- A4. 사이트 바닥은 `apps/web/app/[locale]/layout.tsx:94-148` 의 `footer` 다. 머리(`header`)는 없다. 레이아웃은 `html`·`head`·`body`·`ConsentProvider`·`I18nProvider`·`footer`·비컨 `script` 가 전부다. 바닥은 `await` 하는 값이 없어 동기로 그릴 수 있다. 바닥이 쓰는 것: `next/link`, `CookieSettingsButton`(클라이언트), `getConsentMessages`, `localePath`, `ui.footer.*`·`ui.legalPage.*`, `@/lib/legal` 의 사업자 값과 함수 일곱. 사업자 값은 상수라 `ko`·`en` 두 언어로 분기가 모두 덮인다.
- A5. `main` 은 레이아웃이 아니라 화면이 그린다. 뽑기 화면 `apps/web/app/[locale]/omikuji/page.tsx:63`, 공유 페이지 `s/[shareId]/page.tsx:58`, 결과 화면은 라우트가 아니라 컴포넌트 `OmikujiResult.tsx:53`, 찾을 수 없음 둘은 `OmikujiResultNotFound.tsx:20`·`OmikujiShareNotFound.tsx:19` 가 그린다. 그래서 결과 `page` 요소(`resolveOmikujiResultPage` 의 `found` 요소)와 찾을 수 없음 요소는 이미 `main` 이 하나다. 감싸면 `main` 이 둘이 된다.
- A6. 동의 띠는 `ConsentProvider.tsx:159-170` 이 `children` 뒤에 그리는 `section`(`ConsentBanner.tsx:56`)이다. `main` 밖이다. `CookieSettingsButton` 은 제공자 없이도 기본 컨텍스트(`ConsentProvider.tsx:49-56`)로 렌더된다. 그래서 `renderSiteChrome` 은 제공자를 두르지 않는다.
- A7. `test-support/omikuji.ts` 의 지금 내보내기: `OmikujiTestWorld`·`createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`·`HOLD_ADVANCE_MS`·`StubAudioOptions`·`stubAudio`·`hyungPoolWithClosings`·`stubMonetizationMode`. `stubVibrate` 는 여기 없고 `test/acceptance/epic-20261119-i2/support/vibrate.ts:7` 에 있다. `exports-i2.test.ts:77` 은 이름이 있는지만 보므로 이름을 더해도 안전하다.
- A8. 찾을 수 없음 화면의 진입점은 라우트 파일이다. 결과는 `app/[locale]/omikuji/result/[day]/[n]/not-found.tsx:9`(`<OmikujiResultNotFound />`), 공유는 `app/[locale]/omikuji/s/[shareId]/not-found.tsx:11`(`<OmikujiShareNotFound copy={OMIKUJI_SHARED_COPY_KO} drawHref={omikujiPath()} />`). 둘 다 동기 함수이고 훅이 없다. `OmikujiResultNotFound` 의 props 는 `copy?`·`drawHref?`, `OmikujiShareNotFound` 는 `copy`·`drawHref` 필수다.
- A9. 현재 값: `calm.ts` 는 `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE`·`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 여섯이다(1~23줄). `ux-key.ts` 의 `EPIC_20261119_I2_KEYS` 는 32개(55~88줄). `draw-state.ts:9` 의 타입 이름은 `DrawPhase`(`"idle" | "shaking" | "loading" | "error" | "offline" | "exhausted"`)다.
- A10. 새 코드가 걸리는 소스 훑기 시험이 있다. 새 파일이 지켜야 batch 가 green 이다.
  - `omikuji-epic-20261119-i2.test.ts:204-259`: `components/omikuji` 소스(`__tests__`·`ux-key.ts` 제외)에 고정 px 너비·음수 margin·인라인 너비가 없어야 하고 `whitespace-nowrap` 은 `calm.ts` 에 한 번뿐이어야 한다.
  - 같은 파일 163-197줄: 옛 접두 `ux.epic_20261119.`(끝 점 포함)·`ux.omikuji_draw` 만 훑는다. 새 Key `ux.epic_20261119_i3.…` 는 걸리지 않는다.
  - `epic-20261119/tc-001-calm-source.test.ts:41-43,98-135`: 컴포넌트 소스에 고정 폭·색 리터럴·`rounded-full` 이 없어야 한다.
- A11. 새 화면·뷰가 없고 결함 수정 task 도 아니라 컨테이너 대안과 근본 원인 표는 뺀다.

## 2. 영향 파일

경로는 모두 Read·Glob 으로 실재를 확인했다. 새 파일은 부모 디렉터리가 실재한다. qmd MCP 는 이 세션에서 연결 실패라 출처는 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/acceptance-run.ts` | 신규 | 여덟 디렉터리 실행·귀속·기준 수. 인수 테스트와 게이트 시험이 import 한다 | read |
| `apps/web/test-support/__tests__/acceptance-run.test.ts` | 신규 | 리포트 귀속·셈·던지는 경우를 자식 실행 없이 시험한다(batch 1 판정 코드의 테스트) | read |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` | 신규 | 게이트 시험 파일. 이 task 몫 it 둘. 나머지 여섯은 TASK-2 가 같은 파일에 더한다 | read |
| `apps/web/components/SiteFooter.tsx` | 신규 | `[locale]/layout.tsx` 의 `footer` JSX 를 그대로 떼어 낸 서버 컴포넌트 | read |
| `apps/web/app/[locale]/layout.tsx` | 수정 | 94~148줄 `footer` 를 `<SiteFooter locale={locale} />` 로 바꾸고 안 쓰게 된 import 를 지운다 | read |
| `apps/web/test-support/omikuji.ts` | 수정 | `renderSiteChrome`·`omikujiNotFoundElement` 를 더한다. 기존 내보내기는 그대로 | read |
| `apps/web/test-support/__tests__/omikuji-site-chrome.test.tsx` | 신규 | 두 진입점이 `main` 하나·`footer` 하나·`header` 없음을 내는지 시험한다(batch 5 판정 코드의 테스트) | read |
| `apps/web/components/omikuji/calm.ts` | 수정 | `CALM_CONTROL_PX`·`CalmControlKind`·`calmControlKind`·`CALM_REMAINING_ROW`·`CALM_SERVICE_NAME_LINE` 스텁. 더하기만 한다 | read |
| `apps/web/components/omikuji/OmikujiServiceNameLine.tsx` | 신규 | `OMIKUJI_SERVICE_NAME`·`OmikujiServiceNameLine` 스텁. 어느 화면도 안 쓴다 | read |
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `UX_KEY_MAIN_PATH_GUIDE` 를 더한다. `EPIC_20261119_I2_KEYS` 에는 넣지 않는다 | read |
| `apps/web/components/omikuji/draw-state.ts` | 수정 | `shouldFocusLastResult(prev, next)` 스텁(늘 `false`) | read |

**손대지 말 것**:

- `calm.ts` 기존 상수 여섯의 값 줄(V4). `EPIC_20261119_I2_KEYS` 길이 32, `MOVED_UX_KEYS` 55쌍.
- 화면 컴포넌트와 라우트(`OmikujiDrawPanel`·`OmikujiResult`·`OmikujiShared`·두 `NotFound` 컴포넌트·`apps/web/app/[locale]/omikuji/**`). V5 가 막는다.
- `test/`·`integration_test/` 아래 모든 파일. 앞 증분 시험은 고치지 않는다.
- 사이트 바닥의 마크업과 `ConsentProvider` 안 순서(`I18nProvider` 다음 `footer`). 떼어 낸 뒤에도 HTML 이 글자째 같아야 한다.
- `apps/web/components/ui.ts` 의 `buttonPrimary`(알약). TASK-2 몫이다.

## 3. Commit 로드맵

권장 순서(진입점 + 게이트 시험 + 기준 실행 → 스텁 + 바닥 떼기)를 책임 단위로 더 잘게 나눴다. 첫 batch 가 200줄을 넘고, 바닥 떼기(마크업 이동)와 스텁(값 추가)은 되돌리는 단위가 다르다. 기준 실행은 앱 코드가 바뀌기 전에 돌아야 해서 batch 2 에 둔다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 인수 실행 진입점 순수부 | `apps/web/test-support/acceptance-run.ts`(신규), `apps/web/test-support/__tests__/acceptance-run.test.ts`(신규) | `gate_verify.sh --base origin/epic/epic-20261119-i3 --only apps/web/test-support/__tests__/acceptance-run.test.ts` green. `corepack pnpm typecheck` 오류 0 |
| 2 | 자식 실행·기준 수·게이트 시험 | `apps/web/test-support/acceptance-run.ts`(수정), `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts`(신규) | 임시 탐침으로 `runAcceptanceDirs` 를 여덟 디렉터리에 한 번 돌려 숫자를 받는다. `--only` 로 게이트 시험 green. 탐침은 커밋하지 않는다 |
| 3 | 사이트 바닥 컴포넌트 떼어 내기 | `apps/web/components/SiteFooter.tsx`(신규), `apps/web/app/[locale]/layout.tsx`(수정) | 임시 탐침으로 떼기 전후 `ko`·`en` HTML 이 글자째 같음. 바닥을 담는 기존 시험 `--only`. `lint`·`typecheck` |
| 4 | 앱 스텁 | `apps/web/components/omikuji/calm.ts`, `apps/web/components/omikuji/OmikujiServiceNameLine.tsx`(신규), `apps/web/components/omikuji/ux-key.ts`, `apps/web/components/omikuji/draw-state.ts` | `typecheck` 오류 0. 기존 소스 훑기 시험 `--only`. V4 diff 명령 |
| 5 | 사이트 틀 시험 진입점 | `apps/web/test-support/omikuji.ts`(수정), `apps/web/test-support/__tests__/omikuji-site-chrome.test.tsx`(신규) | `--only` 로 새 시험 green. 마지막 한 번은 `--only` 없이 `gate_verify.sh --base origin/epic/epic-20261119-i3` 전체 green |

### batch 상세

**batch 1 `acceptance-run.ts` 순수부.** 파일 머리 주석에 「Node 전용. jsdom 환경에서 부르지 않는다」를 적는다. 만드는 것:

- `AcceptanceDirCount`·`AcceptanceRunSummary`(context 3절 그대로), `ACCEPTANCE_SELF_EXCLUDE = "**/acceptance/epic-20261119-i3/**"`(리터럴 타입).
- `acceptanceFilterArgs(dirs)`: 디렉터리마다 끝 `/` 를 붙이고(이미 있으면 그대로) 마지막에 `"--exclude", ACCEPTANCE_SELF_EXCLUDE`.
- `acceptanceDirOf(filePath, dirs)`: `\` 를 `/` 로 맞춘 경로가 `"/" + dir(끝 / 뗌) + "/"` 를 품는 dir 을 낸다(끝 `/` 없는 키). 없으면 `null`, 둘 이상이면 던진다.
- `validateAcceptanceDirs(dirs)`(추가 내보내기): 빈 목록, 절대 경로·`..` 를 품어 저장소 루트 밖을 가리키는 것, `acceptance/epic-20261119-i3` 를 품은 것, 같거나 한쪽이 다른 쪽의 하위인 쌍(끝 `/` 를 붙여 앞머리로 견준다)에서 던진다. `omikuji-draw` 와 `omikuji-draw-i2` 는 하위가 아니다.
- `summarizeAcceptanceReport(report, dirs, repoRoot)`(추가 내보내기): vitest JSON 리포트 `testResults[]`(`name` 절대 경로, `status`, `assertionResults[]{status, fullName}`)로 `AcceptanceRunSummary` 를 만든다. 파일 경로는 저장소 루트 기준 상대 경로 앞에 `/` 를 붙여 `acceptanceDirOf` 에 넘긴다(워크트리 절대 경로가 키와 우연히 맞는 일을 막는다). `null` 이면 상대 경로를 `ignoredFiles` 에 두고 셈에서 뺀다. 귀속 파일이 0개인 디렉터리가 있으면 던진다. 셈: `total` 은 귀속된 `assertionResults` 수, `skipped`=`pending`+`skipped`, 나머지는 같은 이름의 상태. 이 밖의 상태는 던진다. `failedFiles` 는 `status === "failed"` 이면서 `assertionResults` 가 빈 파일 수. `failedNames`·`skippedNames` 는 `fullName`. 상위 값은 `perDir` 합이고 `perDir` 키는 인자 디렉터리(끝 `/` 없이) 전부다.

`acceptance-run.test.ts`(`// @vitest-environment node`): 손으로 지은 작은 리포트로 (1) 파일이 자기 디렉터리 하나로만 귀속(`epic-20261119` 와 `epic-20261119-i2`, `test/…/omikuji-draw` 와 `integration_test/…/omikuji-draw`), (2) 셈 다섯 칸과 `failedFiles`(시험 없이 실패한 파일만), (3) `ignoredFiles` 에 필터가 더 고른 파일, (4) 던지는 경우(귀속 0개 디렉터리, 알 수 없는 상태, 겹치는 디렉터리 쌍, `epic-20261119-i3` 포함, 빈 목록)를 단언한다. `runAcceptanceDirs` 는 부르지 않는다. 결함 종류 중 판정 순서·null 빈값·경계값을 새로 쓰는 batch 라 이 시험 파일이 포함 파일이다.

**batch 2 `runAcceptanceDirs`·기준 수·게이트 시험.**

- `runAcceptanceDirs(dirs, opts?)`: `OMIKUJI_NESTED_RUN` 이 환경에 있으면 던진다. `validateAcceptanceDirs` 를 부른다. `mkdtemp` 임시 폴더에 리포트를 쓴다. `child_process.spawn("corepack", ["pnpm","test", ...acceptanceFilterArgs(dirs), "--reporter=json", "--outputFile.json=<임시>/report.json"], { cwd: 저장소 루트, env })`. `env` 는 부모 환경에서 `VITEST` 로 시작하는 키를 빼고 `OMIKUJI_NESTED_RUN=1` 을 더한다. 종료 코드로 던지지 않는다. `timeoutMs`(기본 600000)를 넘기면 자식을 죽이고 던진다. 리포트가 없으면 던진다(메시지에 자식 stderr 끝 일부). 임시 폴더는 `finally` 에서 지운다. 저장소 루트는 `fileURLToPath(new URL("../../../", import.meta.url))`(`apps/web/test-support/` 기준 세 단계 위).
- `opts.keepReportAt`(추가 선택 칸): 있으면 지우기 전에 원본 리포트를 그 경로에 복사한다. 탐침이 로딩 실패 파일 이름과 상태 낱말을 보려는 용도다.
- `OMIKUJI_ACCEPTANCE_BASELINE`: 키 여덟(context 3절 순서), 값은 기준 실행의 `perDir[키].total`.
- 기준 실행: 임시 탐침 `apps/web/server/omikuji/__tests__/zz-baseline-probe.test.ts`(`// @vitest-environment node`, 시험 한도 2_000_000ms)가 `runAcceptanceDirs(여덟 키, { timeoutMs: 1_800_000, keepReportAt: "/tmp/omikuji-baseline-report.json" })` 를 한 번 돌려 시간(ms)과 요약을 `/tmp/omikuji-baseline-probe.json` 에 쓴다. `corepack pnpm test apps/web/server/omikuji/__tests__/zz-baseline-probe.test.ts` 로 돈다. 탐침은 `git add` 하지 않고 batch 끝에 지운다. 숫자는 상수와 6절 기록에 옮긴다.
- 게이트 시험(`// @vitest-environment node`, 최상위 `describe("epic-20261119-i3 앞 증분 인수 시험 기준 (ADR-0052 2.1)")`). TASK-2 가 나머지 여섯 it 을 이어 붙이도록 import 는 두 it 에 필요한 것만 둔다. 여덟 키는 구현 상수를 읽지 않고 시험 안에 따로 적는다.
  - `omikuji acceptance baseline lists eight directories`: 키가 여덟과 같고 값이 모두 1 이상의 정수. `runAcceptanceDirs` 를 부르지 않는다.
  - `omikuji acceptance dirs keep their boundary`: `acceptanceFilterArgs(여덟)` 이 끝 `/` 인자 여덟 뒤 `["--exclude", ACCEPTANCE_SELF_EXCLUDE]`. 상수 값 `**/acceptance/epic-20261119-i3/**`. `acceptanceDirOf` 가 `omikuji-draw-i2`~`-i5`·`omikuji-draw`·`epic-20261119`·`epic-20261119-i2`·`integration_test` 파일을 각 자기 디렉터리 하나로, `epic-20261119-i3` 파일을 `null` 로 낸다. 낱말 중간 일치(`epic-20261119-i2` 가 `epic-20261119` 로, `integration_test/…/omikuji-draw` 가 `test/…/omikuji-draw` 로)가 없음과, 한 파일이 두 키에 맞으면 던짐도 본다.

**batch 3 `SiteFooter`.** 이름과 자리는 `apps/web/components/SiteFooter.tsx`, `export function SiteFooter({ locale }: { locale: Locale }): JSX.Element`(`Locale` 은 `@crossfate/narrate` 에서 가져온다. `i18n/server.ts:3` 과 같다). 서버 컴포넌트이고 동기다. 안에서 `getMessages(locale).ui`, `consentLocale`(`locale === "en" ? "en" : "ko"`), `href`, `footerBusiness` 를 layout 과 같은 식으로 다시 만든다. `footer` JSX(94~148줄)는 한 글자도 바꾸지 않고 옮긴다. layout 은 같은 자리(`I18nProvider` 다음, `ConsentProvider` 안)에 `<SiteFooter locale={locale} />` 를 둔다. layout 에서 안 쓰게 되는 import(`Link`, `CookieSettingsButton`, `getConsentMessages`, `localePath`, `BUSINESS`·`BUSINESS_EN`·`CONTACT_EMAIL`·`businessFooterFields`·`businessReady`·`ftcBusinessLookupUrl`·`ftcLookupReady`)와 변수 `href`·`footerBusiness` 를 지운다. `ui`·`consentLocale`·`LOCALE_SETTINGS` 는 남는다. `lint` 의 안 쓰는 변수 경고가 남지 않게 한다.

HTML 동일성 확인(임시 탐침, 커밋 안 함, layout 을 고치기 전에 만든다): `@/lib/analytics/consent-server` 의 `readConsentFromRequest` 를 `async () => null` 로 대체해 요청 쿠키를 막고 `RootLayout({ children: <main />, params: Promise.resolve({ locale }) })` 를 `ko`·`en`(`vi.stubEnv("ENABLED_LOCALES", "ko,en")`) 각각 렌더해 `/tmp/footer-<전|후>-<ko|en>.html` 에 쓴다. 고치기 전과 후에 한 번씩 돌려 쌍으로 `diff` 한다. `usePathname` 에서 막히면 `next/navigation` 을 `usePathname: () => "/"` 로 대체한다.

바닥을 담는 기존 시험 넷도 `--only` 로 돈다: `apps/web/app/__tests__/locale-layout-static-params.test.ts`, `integration_test/acceptance/global-launch/english-pages.test.ts`·`legal-en.test.ts`, `test/acceptance/global-launch/open-report-en.test.tsx`(뒤 셋은 `locale-screens.tsx:116` 으로 `RootLayout` 을 부른다).

**batch 4 스텁.** 값은 context 1절 그대로다.

- `calm.ts` 끝에 더한다: `CALM_CONTROL_PX = { radius: 8, primaryMinHeight: 52, outlineMinHeight: 44, toggleMinHeight: 44 } as const`, `type CalmControlKind = "primary" | "outline" | "toggle"`, `calmControlKind(className: string): CalmControlKind | null`(늘 `null`, 안 쓰는 인자는 `void className`), `CALM_REMAINING_ROW: string = ""`, `CALM_SERVICE_NAME_LINE: string = ""`. 스텁이고 값은 TASK-2 몫이라고 주석에 쓴다. 기존 줄은 건드리지 않는다.
- `OmikujiServiceNameLine.tsx`: `OMIKUJI_SERVICE_NAME: "교차운세" = "교차운세"`, `OmikujiServiceNameLine(): ReactElement` 는 `<p />` 를 낸다. 상태·효과·`use client` 없음. 어느 화면도 import 하지 않는다.
- `ux-key.ts`: `UX_KEY_MAIN_PATH_GUIDE: "ux.epic_20261119_i3.02.main_path_guide" = "ux.epic_20261119_i3.02.main_path_guide"`. `EPIC_20261119_I2_KEYS`·`MOVED_UX_KEYS` 는 그대로다.
- `draw-state.ts`: `shouldFocusLastResult(prev: DrawPhase, next: DrawPhase): boolean`(늘 `false`, 안 쓰는 인자는 `void`).
- 새 코드에는 `rounded-full`·`w-[Npx]`·`whitespace-nowrap`·`#` 색 글자·음수 margin 을 쓰지 않는다(A10).

**batch 5 `renderSiteChrome`·`omikujiNotFoundElement`.** `omikuji.ts` 에 더한다.

- `renderSiteChrome(page, opts?)`: `async`. `opts.locale` 은 `"ko"` 뿐이다. `SiteFooter` 는 함수 안에서 동적 `import("@/components/SiteFooter")` 로 가져온다(`omikuji.ts` 를 쓰는 다른 시험이 `@/lib/legal` 을 끌고 오지 않게). `createElement(Fragment, null, page, createElement(SiteFooter, { locale }))` 를 낸다. `main` 으로 감싸지 않는다(1절 A5). `html`·`body`·글꼴·동의 띠·`ConsentProvider` 는 뺀다. 바닥은 동기라 풀 것이 없다.
- `omikujiNotFoundElement(screen, opts?)`: `opts.locale` 이 `"ko"` 가 아니면 던진다(받은 값을 쓰게 해 안 쓰는 인자 경고를 피한다). `"result"` 는 결과 라우트 `not-found.tsx` 의 기본 export 를, `"shared"` 는 공유 라우트의 것을 부른다. 가져오기 경로는 `@/app/[locale]/omikuji/result/[day]/[n]/not-found`·`@/app/[locale]/omikuji/s/[shareId]/not-found`.
- `omikuji-site-chrome.test.tsx`(`// @vitest-environment jsdom`, `afterEach(cleanup)`): (a) `renderSiteChrome(omikujiNotFoundElement("result"))` 와 `"shared"` 를 `render` 해 `main` 1개·`footer` 1개·`header` 0개, `footer` 가 `main` 뒤(`compareDocumentPosition`), `footer` 안에 쿠키 설정 `button`. (b) 시드한 결과 한 건의 found 요소(`resolveOmikujiResultPage` + `createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`)로 같은 단언. `omikuji-result-route.test.ts:21-34` 의 `vi.mock` 셋을 따른다. found 요소가 jsdom 에서 렌더되지 않으면 6절에 적고 (b) 만 node 환경 파일로 나눠 `renderToStaticMarkup` 을 쓴다. 이 시험이 「감싸지 않는다」(판정 요약 1번)의 근거다.

## 4. 검증 매핑

모든 게이트 실행은 래퍼 하나로 한다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119-i3`. batch 중간은 `--only <시험 파일>`.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | static | 래퍼가 도는 `corepack pnpm typecheck` 오류 0. 새 심볼 전부가 6절 시그니처대로 컴파일된다 | `corepack pnpm typecheck` 가 오류 0건이다. 범위 절의 새 심볼이 ADR-0052 6절 시그니처 대로 import 된다 |
| V2 | 2 | unit | `omikuji-epic-20261119-i3.test.ts` 의 `omikuji acceptance baseline lists eight directories`(키 여덟·값 1 이상 정수)와 `omikuji acceptance dirs keep their boundary`(끝 `/`·`--exclude`·귀속·낱말 중간 불일치). `--only` 로 돈다 | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에서 `omikuji acceptance baseline lists eight directories`·`omikuji acceptance dirs keep their boundary` 가 green 이다 |
| V2 | 1 | unit | `acceptance-run.test.ts`: 귀속·셈·`ignoredFiles`·던지는 경우. V2 의 경계 판정이 기대는 순수부 | (위와 같음) |
| V3 | 5 | unit | 래퍼의 `corepack pnpm test --exclude '**/acceptance/**'` 전체 green. 새 시험 셋과 바닥을 담는 기존 시험 포함 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` ·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다 |
| V3 | 5 | static | 래퍼의 `lint`(오류 0, 기존 경고 둘 유지)와 `build`. layout 의 안 쓰는 import 가 경고를 새로 내지 않는지 본다 | (위와 같음) |
| V4 | 4 | static | `git diff origin/epic/epic-20261119-i3 -U0 -- apps/web/components/omikuji/calm.ts \| grep -c '^-[^-]'` 가 `0`. 줄 삭제·변경이 없고 더한 줄뿐이다 | `git diff epic/epic-20261119-i3 -- apps/web/components/omikuji/calm.ts` 에서 기존 상수 여섯의 값 줄이 바뀌지 않았다(더한 줄만 있다) |
| V5 | 5 | static | `git diff --name-only origin/epic/epic-20261119-i3 \| grep -v '^\.planning/'` 의 모든 줄이 `apps/web/test-support/`·`apps/web/components/`·`apps/web/app/[locale]/layout.tsx`·`apps/web/server/omikuji/__tests__/` 로 시작한다. `test/`·`integration_test/`·`apps/web/app/[locale]/omikuji/` 는 0줄(판정 요약 5번) | `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `apps/web/test-support/`·`apps/web/components/`·`apps/web/app/[locale]/layout.tsx`·`apps/web/server/omikuji/__tests__/` 아래다(`test/`·`integration_test/` 변경 없음, `apps/web/app/[locale]/omikuji/` 변경 없음) |
| V6 | 2 | integration | 임시 탐침이 자식 `corepack pnpm test` 를 실제로 띄워 여덟 디렉터리를 한 번 돌린다. `perDir[키].total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 과 같고 6절 기록 표에 디렉터리별 `total`·`failed`·`skipped`·`todo`·`failedFiles`, `failedNames`, `ignoredFiles` 개수, 자식 실행 시간이 있다. 탐침은 커밋하지 않는다. PR 본문은 이 표를 옮긴다 | PR 본문에 여덟 디렉터리 기준 실행의 디렉터리별 `total`·`failed`·`skipped`·`todo`·`failedFiles`, `failedNames`, `ignoredFiles` 개수와 자식 실행 시간을 적었고 `OMIKUJI_ACCEPTANCE_BASELINE` 값이 그 `total` 과 같다 |
| V6 | 2 | unit | `acceptance-run.test.ts`(batch 1)가 `total` 셈 규칙을 고정한다. 기준 수가 귀속 규칙으로 센 값이라는 약속의 코드 쪽 근거 | (위와 같음) |

## 5. 리스크·트레이드오프

- 리스크: 바닥 떼기가 HTML 을 바꾼다. 대응: 떼기 전후 `ko`·`en` 전체 HTML 을 임시 탐침으로 `diff` 하고 바닥을 담는 기존 시험 넷을 `--only` 로 돈다. 불일치가 나오면 batch 3 을 되돌린다.
- 리스크: 공용 심볼 fan-in. `RootLayout` 은 `locale-screens.tsx:116` 이 부르고 그 파일을 17개 시험 파일이 쓴다(`test/acceptance/global-launch/*`·`epic-20261102/ga4-privacy.test.tsx`·`integration_test/acceptance/global-launch/*`). `footer` 를 같은 자리의 자식 컴포넌트로 바꾸는 것이라 렌더 결과가 같다. 요소 트리를 컴포넌트 확장 없이 훑는 시험은 `props.children`·`element.props` Grep 으로 못 찾았다. `omikuji.ts`·`calm.ts` 는 더하기만 한다. graphify skip 사유: worktree 에서 MCP 가 막힌다(위 숫자는 Grep 으로 센 값).
- 리스크: 자식 `corepack pnpm test` 가 워커 안에서 서지 않는다. 대응: `VITEST*` 를 걷고 `OMIKUJI_NESTED_RUN=1` 로 재귀를 막는다. 서지 않으면 고치지 않고 PR 에 적고 `needs_human` 으로 멈춘다.
- 리스크: 필터·`--exclude` 가 ADR 대로 동작하지 않는다. 끝 `/` 필터는 `integration_test/acceptance/omikuji-draw/` 도 부분 문자열로 고른다(`…_test/acceptance/omikuji-draw/` 가 `test/acceptance/omikuji-draw/` 를 품는다). 대응: 귀속을 필터가 아니라 리포트 경로의 `/` 경계로 다시 가른다. `ignoredFiles` 가 0이 아니면 이름과 까닭을 PR 에 적는다.
- 리스크: 기준 실행이 길다. 대응: `timeoutMs` 1_800_000, 탐침 시험 한도 2_000_000. 한 번만 돈다.
- 트레이드오프: 6절 밖의 내보내기·시험 파일을 더했다(판정 요약 2번). 자식 실행 없이 셈·귀속을 시험할 수 있어 진입점 결함이 인수 테스트의 red 로 번지지 않는다. `renderSiteChrome` 은 `ConsentProvider` 를 두르지 않는다. 동의 띠는 시험 대상이 아니다.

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

batch 2 행에는 기준 실행 기록(V6)도 적는다: SHA, 디렉터리별 다섯 수, `failedNames`, `ignoredFiles` 개수, 자식 실행 시간, 리포트 상태 낱말.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit `apps/web/test-support/__tests__/acceptance-run.test.ts`(래퍼 `--only` green, 9건)<br>V6(셈 규칙) 충족 · unit 같은 파일 | skip: `graphify-out/graph.json` 이 워크트리 루트·`.planning` 둘 다 없다. 새 파일의 새 내보내기만 있다 | `acceptanceDirOf` 의 앞 `/` 경계를 지움 → 2건 red(두 디렉터리에 맞아 던짐, total 3≠1) → 되돌려 green | 테스트: `apps/web/test-support/__tests__/acceptance-run.test.ts` ← V2·V6 — 케이스 9개 / 경계값 4·판정 순서 2·null 빈값 3<br>테스트 이름: 제목 9개 대조, 「자기 디렉터리에만 세인다」 → 「각자 자기 디렉터리에서만 센다」<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: `acceptance-run.ts:6` 「셈은 필터 결과를 믿지 않는다」「다시 갈라」 → 「필터가 고른 결과를 그대로 세지 않고」「다시 나눠」 |
| 2 | V2 충족 · unit `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts`(래퍼 `--only` green, it 둘)<br>V6 충족 · integration 임시 탐침 `zz-baseline-probe.test.ts`(래퍼 `--only`, 자식 `corepack pnpm test` 실제 기동, 탐침은 `git rm -f` 로 지움). `OMIKUJI_ACCEPTANCE_BASELINE` = 아래 `total`. PR 본문 옮기기는 오케스트레이터 몫 | skip: graph.json 없음(위와 같음) | `acceptanceFilterArgs` 의 끝 `/` 붙이기를 지움 → `omikuji acceptance dirs keep their boundary` red → 되돌려 green<br>기준 실행 기록: SHA `bbfa4ea6`(batch 1·2 만 쌓인 트리, 앱 코드 변경 전). 디렉터리별 total/failed/skipped/todo/failedFiles(파일 수): `omikuji-draw-i2` 89/0/0/0/0(3), `-i3` 147/0/0/0/0(11), `-i4` 57/0/0/0/0(8), `-i5` 39/0/0/0/0(7), `test/…/omikuji-draw` 43/0/0/0/0(2), `epic-20261119` 16/1/0/0/0(14), `epic-20261119-i2` 17/0/0/0/0(17), `integration_test/…/omikuji-draw` 34/0/0/0/0(2). 합 442·통과 441. `failedNames` 1건: 「epic-20261119 차분한 뽑기 소스 TC-epic-20261119-001 세 화면 소스에 고정 폭과 색 리터럴이 없고 세 라우트 틀에 data-calm 표시와 calm 반경 토큰이 있다」(까닭: 세 라우트에 `data-calm` 없음, `rounded-full` 세 곳, 테마 calm 8px 토큰 없음). `ignoredFiles` 0. 자식 실행 49,926ms. 리포트 상태 낱말은 `passed`·`failed` 만 나왔고 `pending`·`skipped`·`todo` 는 0건. 리포트 머리 `numTotalTests` 442 와 귀속 합이 같다. 앱 변경(batch 3~5) 뒤 같은 탐침을 다시 돌려 442/실패 1(같은 이름)/`ignoredFiles` 0, 29,694ms 를 확인했다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` ← V2 — 케이스 2개 / 경계값 2<br>테스트 이름: 제목 2개 대조, ADR-0052 6절이 정한 영문 이름이라 고치지 않음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | (매핑 V 없음. V3·V5 는 batch 5 에서 확인) HTML 동일성: 임시 탐침 `apps/web/app/__tests__/zz-footer-probe.test.tsx` 가 `RootLayout` 을 `ko`·`en` 으로 떼기 전후 렌더해 `/tmp/footer-<before\|after>-<ko\|en>.html` 에 쓰고 뒤 회차에서 앞 파일과 `toBe` 로 견줌 → 두 언어 모두 글자째 같음(탐침은 `git rm -f` 로 지움). 기존 시험 넷 `--only` green: `apps/web/app/__tests__/locale-layout-static-params.test.ts`, `integration_test/acceptance/global-launch/english-pages.test.ts`·`legal-en.test.ts`, `test/acceptance/global-launch/open-report-en.test.tsx` | skip: graph.json 없음. `RootLayout` 시그니처는 그대로이고 Grep 으로 본 직접 caller 는 2곳(`locale-screens.tsx:116`, `sale-screens.tsx:47`) | 해당 없음: 판정이 없는 마크업 이동이다. 전후 HTML 비교가 확인 수단이다 | 테스트: 미작성 — 결함 종류 다섯을 새로 쓰지 않는 마크업 이동이다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 충족 · static `git diff origin/epic/epic-20261119-i3 -U0 -- apps/web/components/omikuji/calm.ts` 에 `-` 줄 0개(더한 줄 19개)<br>기존 소스 훑기 시험 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` `--only` green | skip: graph.json 없음. 기존 심볼은 바꾸지 않고 새 이름만 더했다 | 해당 없음: 늘 같은 값을 내는 스텁이라 판정이 없다 | 테스트: 미작성 — 스텁이라 판정이 없다. 값과 판정은 TASK-2 몫이다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static 래퍼 `corepack pnpm typecheck` green<br>V3 충족 · unit 래퍼 `vitest run --changed bbfa4ea6 --exclude '**/acceptance/**'` green, static 래퍼 lint green. 래퍼가 묶음 모드라 `build` 와 전체 `test` 는 묶음 CI 몫으로 뺐다<br>V5 충족 · static `git status`: 바뀐 코드 경로 11개가 모두 `apps/web/test-support/`·`apps/web/components/`·`apps/web/app/[locale]/layout.tsx`·`apps/web/server/omikuji/__tests__/` 아래. `test/`·`integration_test/`·`apps/web/app/[locale]/omikuji/` 0개<br>새 시험 `omikuji-site-chrome.test.tsx` `--only` green(jsdom 에서 found 요소도 렌더됨) | skip: graph.json 없음. `omikuji.ts` 는 더하기만 했다 | `renderSiteChrome` 이 page 를 `main` 으로 감싸게 바꿈 → 3건 red(`main` 2개) → 되돌려 green | 테스트: `apps/web/test-support/__tests__/omikuji-site-chrome.test.tsx` ← V3(판정 요약 1번 「감싸지 않는다」의 근거) — 케이스 3개 / 화면 동작 3<br>테스트 이름: 제목 2개 대조(`it.each` 하나 포함), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 찾을 수 없음 두 화면은 진입 라우트가 달라 나눴다<br>모킹: 판정 협력자 대체 0개. `server-only`·`next/font/local`·`@/lib/__tests__/sqliteD1` 대체 셋은 jsdom 에서 모듈을 불러오기 위한 것이다(`server-only` 대체를 빼면 파일 로딩이 실패함을 확인)<br>주석 문체: `omikuji.ts` 「바닥은 `@/lib/legal` 을 끌고 오므로」 → 「바닥 모듈이 `@/lib/legal` 을 import 하므로」 |

### 리뷰 기록 (2026-11-27, base origin/epic/epic-20261119-i3)

- 변경필요 0건, 확인필요 3건, 제안 3건이 나왔다.
- 제안 1 반영: `omikujiNotFoundElement` 가 not-found 기본 export 를 함수로 부르던 것을 `createElement` 로 바꿨다. 나중에 그 컴포넌트에 훅이 들어와도 깨지지 않는다. `omikuji-site-chrome.test.tsx` 를 래퍼 `--only` 로 다시 돌려 green 이다.
- 확인필요 3(시험 진입점의 정적 import 가 인수 시험 로딩을 깨는가): batch 5 뒤 기준 탐침 재실행이 여덟 디렉터리 442건을 node·jsdom 양쪽에서 불러왔다. 로딩 실패 파일 0개라 닫는다.
- 확인필요 2(셀 수 없는 상태 낱말에서 던짐): 기준 실행 442건의 상태 낱말은 `passed`·`failed` 뿐이라 던지는 길을 타지 않았다. 판정 요약 6번대로 둔다.
- 확인필요 1(타임아웃 때 `corepack` 아래 손자 프로세스가 남을 수 있음): 명세는 던지기만 요구한다. 실제 타임아웃이 나오는 task 에서 다룬다. 이번에는 고치지 않는다.
- 제안 2(`keepReportAt` 빼기)·3(도달이 드문 던지기 시험)은 반영하지 않았다. 앞의 것은 기준 실행 리포트 보관에 썼고 뒤의 것은 무해한 방어 시험이다.

## N. Notes

### 첫 task 확인 항목

ADR-0052 N절 열 가지와 테스트 계획 「엔지니어 확인 요청」 다섯 가지다. 코드로 답하는 것은 아래에 적었다. 기준 실행 숫자가 필요한 것은 「batch 2 에서 채움」이고 답은 PR 본문에 적는다. 값이 ADR 짐작과 다르면 TASK-0p·1·2 가 머지본 값을 따른다.

**ADR N절**

1. 기준 실행 디렉터리별 전체·실패·건너뜀·`todo` 수와 실패 이름, 건너뜀 파일과 까닭: SHA `bbfa4ea6` 에서 total/failed/skipped/todo 는 `omikuji-draw-i2` 89/0/0/0, `-i3` 147/0/0/0, `-i4` 57/0/0/0, `-i5` 39/0/0/0, `test/acceptance/omikuji-draw` 43/0/0/0, `epic-20261119` 16/1/0/0, `epic-20261119-i2` 17/0/0/0, `integration_test/acceptance/omikuji-draw` 34/0/0/0 이다. 로딩 실패 파일은 0개다. must 네 디렉터리는 실패·건너뜀·`todo` 가 모두 0이다. 실패 1건은 should 디렉터리 `epic-20261119` 의 `tc-001-calm-source.test.ts` 다. 이름은 「epic-20261119 차분한 뽑기 소스 TC-epic-20261119-001 세 화면 소스에 고정 폭과 색 리터럴이 없고 세 라우트 틀에 data-calm 표시와 calm 반경 토큰이 있다」다. 실패 단언은 세 라우트의 `data-calm` 없음, `rounded-full` 세 곳, 테마의 calm 8px 반경 토큰 없음이다. 건너뜀은 없다.
2. 자식 실행이 서는지와 걸린 시간, 상태 낱말과 로딩 실패 파일 모양, 필터 동작: vitest 워커 안에서 띄운 자식 `corepack pnpm test` 가 섰다(49,926ms, 앱 변경 뒤 재실행 29,694ms). 이 실행의 시험 상태 낱말은 `passed`·`failed` 둘뿐이었고 `pending`·`skipped`·`todo` 는 나오지 않았다. 로딩 실패 파일도 없어 그 모양은 실측하지 못했다. 코드는 파일 `status` 가 `failed` 이고 `assertionResults` 가 빈 파일을 로딩 실패로 센다. 리포트 머리 `numTotalTests` 442 와 귀속 합 442 가 같고 `ignoredFiles` 는 0개다. 디렉터리별 파일 수는 3·11·8·7·2·14·17·2(위 순서)이고 Glob 으로 센 파일 수와 같다. 끝 `/` 필터 `test/acceptance/omikuji-draw/` 는 `integration_test/acceptance/omikuji-draw/` 파일도 고르지만 그 디렉터리도 인자에 있어 `ignoredFiles` 로 빠지지 않았다. `--exclude '**/acceptance/epic-20261119-i3/**'` 는 그 디렉터리가 아직 없어 빼는 동작을 실측하지 못했다. 루트 `test` 는 `vitest run` 이고 vitest root 는 저장소 루트다(실행 로그 `RUN v3.2.7 <워크트리 루트>`). `failedNames` 는 vitest `fullName` 이고 describe 이름이 앞에, TC-ID 가 뒤에 온다.
3. Key 문자열: `redraw_past` 는 `ux.omikuji_draw_i4.02.redraw_past`(`OmikujiResult.tsx:31,95`, `ux-key.ts` 의 `uxKeyI4`). `permission_note`·`alt_hint` 는 `ux.omikuji_draw.01.permission_note`·`ux.omikuji_draw.01.alt_hint`(`OmikujiDrawPanel.tsx:56,293,331`)이고 `EPIC_20261119_I2_KEYS` 밖이다. `keys.md` N절 원문이 입력에 없어 같은지 대조하지 못했다(판정 요약 미결 사안).
4. `calm.ts` 상수는 1절 A9 의 여섯이고 세 화면은 `CALM_WRAP` 만 쓴다. 알약(`buttonPrimary` → `ui.ts:23-27` 의 `rounded-full`)을 쓰는 곳: `OmikujiDrawPanel.tsx:258,290,325,339`, `OmikujiResultNotFound.tsx:29`, `OmikujiShareNotFound.tsx:26`, `OmikujiShared.tsx:67`. `rounded-full` 을 직접 적은 곳: `OmikujiResult.tsx:35`, `OmikujiSaveButton.tsx:83`, `OmikujiShareBox.tsx:37`. 장식 요소의 `rounded-full` 은 찾지 못했다.
5. 409: `postDraw` 가 `exhausted` 로 읽고(`draw-client.ts:59`) 패널이 `exhausted` 이벤트를 보낸다(`OmikujiDrawPanel.tsx:164`). 분석 이벤트는 없다. `exhausted` 화면에 남는 요소: 남은 횟수 줄(0), 통 그림, `sold_out_message`, `lastResultPath` 가 있으면 `last_result_link`(258줄). 소리 토글(`phase !== "exhausted"`)·게이지·두 버튼은 없다. `done` 효과는 남은 횟수 갱신(190줄)과 `router.replace`(194줄)를 한 효과 안에서 불러 같은 틱이다. `last_result_link` 에 `ref` 는 없다.
6. `rounded-full`·`buttonPrimary` 를 단언하는 시험은 `test/acceptance/epic-20261119/tc-001-calm-source.test.ts:43,130-133` 하나다. 컴포넌트 소스와 calm 상수 셋에 `rounded-full` 0건을 요구한다. 지금 소스에 세 곳이 있어 기준에서 red 일 가능성이 높다(추정). 다른 일곱 디렉터리에서는 못 찾았다.
7. 바닥은 `[locale]/layout.tsx` 의 인라인 `footer`(떼기 뒤 `SiteFooter`). 머리 컴포넌트는 없다. `main` 은 화면이 그리고(A5) 동의 띠는 `main` 밖이다(A6). 바닥에 가격 표시·구매 링크는 없다. 링크는 처음으로·`/birth`(「무료로 내 운세 보기」)·약관·개인정보·환불 정책뿐이다(`ko/ui.json` 9~18줄).
8. 찾을 수 없음 화면: `OmikujiResultNotFound.tsx`·`OmikujiShareNotFound.tsx`. 시험 진입점은 라우트 `not-found.tsx` 두 곳이다(1절 A8). 결과 라우트의 `resolveOmikujiResultPage` 도 `OmikujiResultNotFound` 요소를 낸다(`page.tsx:40`).
9. 서비스 이름: 뽑기 화면(`page.tsx:65-67`)과 공유 페이지(`page.tsx:59-61`)가 `ui.meta.brand`(「교차운세」, `ko/ui.json:3`) 링크를 맨 위에 보인다. 결과 화면·찾을 수 없음 둘은 보이지 않는다. 문구 상수는 없다(`copy.ts` 의 「교차운세 crossfate.app」은 저장 이미지·미리보기 표기). 본문 첫 요소: 뽑기·공유는 브랜드 `Link`, 결과는 `OmikujiDrawTracker` 뒤 회차 줄 `p`, 찾을 수 없음 둘은 `h1`(결과 쪽은 그 앞에 `meta`). 서비스 이름 줄을 그리는 파일은 `app/[locale]/omikuji/page.tsx`·`app/[locale]/omikuji/s/[shareId]/page.tsx` 둘이다.
10. `main` 첫 요소·순서 단언은 오미쿠지 세 화면에서 못 찾았다. `main.textContent` 는 `epic-20261119-i2/tc-009-hyung-result.test.tsx:139-154` 가 글 전체로 본다. `main.firstChild` 는 `omikuji-draw-i2/support/task1.ts:62`·`omikuji-draw-i3/support/legal.ts:43` 이 쓰는데 해설·약관 페이지용으로 보인다. Grep 패턴이 좁아 TASK-2 가 기준 red/green 으로 다시 확인한다.

**테스트 계획 N절**

1. `failedNames`·`skippedNames`: vitest `fullName`(describe 이름이 앞에 붙고 TC-ID 는 그 뒤)을 쓰기로 했다(판정 요약 4번). 실제 리포트의 `fullName` 모양은 batch 2 에서 확인해 PR 에 적는다.
2. 지난 날짜 「오늘의 운세 뽑으러 가기」: `ux.omikuji_draw_i4.02.redraw_past`(`OmikujiResult.tsx:95`). `e.01.gauge` 는 `ux.epic_20261119_i2.01.gauge`(`OmikujiDrawPanel.tsx:270`, `ux-key.ts:60`), `e.01.pulled_stick` 은 `ux.epic_20261119_i2.01.pulled_stick`(`PullBucket.tsx:69`, `ux-key.ts:59`). 이름 대응은 `i2` 접두의 코드 값이다.
3. `stubAudio()`(`test-support/omikuji.ts:118`)는 `{ created: string[]; plays: string[]; restore() }` 를 준다. 재생 수는 `plays.length`, 만든 수는 `created.length`. `stubVibrate()`(`test/acceptance/epic-20261119-i2/support/vibrate.ts:7`)는 `{ calls: number[][]; restore() }` 이고 숫자 하나는 `[숫자]` 로 접힌다.
4. 바닥은 `footer` 요소다(`layout.tsx:94`). 사이트 틀에 `header` 가 없다.
5. 발급 요청 본문은 `{ requestKey }` 하나다(`draw-client.ts:50`, `handle-draw.ts:52-56` 이 그 밖 칸을 버린다). 409 본문의 `lastResultPath` 는 `omikujiResultPath(kstDay, 3)`(`handle-draw.ts:100`) 이고 `publicPath("ko", …)`(`paths.ts:16-17`)라 한국어는 접두가 없다(`/omikuji/result/<날짜>/3`, `public-path.ts:5`).

### 기타

- PR 본문에 적는다: 바닥 컴포넌트 `SiteFooter`(`apps/web/components/SiteFooter.tsx`, props `{ locale: Locale }`), `renderSiteChrome` 은 `main` 으로 감싸지 않는다(`OmikujiResult` 가 이미 `main` 을 그린다, A5).
- 착수 지점: _N/A_
