<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-25
last-reviewed: 2026-11-25
status: active
epic-key: epic-20261122
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261122/brief.md
  - .planning/epics/epic-20261122/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트와 되돌리기 전 골든 (QA)

## 판정 요약

- 만드는 것: 인수 시험 12개(파일 10개)와 골든을 뽑는 코드와 `__golden__/pre-revert.json` 이다. 앞 에픽 시험 둘(`task3-pastel.test.ts`·`regression-after.ts`)도 맞춘다. 앱 코드·화면·`apps/web/test-support/` 는 건드리지 않는다.
- 지금 판정할 것:
  - TC-002 관측 (1) 「`legacy` 의 키 집합이 그 64개와 같다」 는 글자대로 못 선다. `legacyTypeArtSha256` 이 97개(README 하나와 svg 32 포함)를 낸다(TASK-0a 미결 1행). 시험에서 둘로 나눈다. `legacy` 키 집합 = `GIT_NAMES` 전체(97). 그 가운데 `.webp`·`.jpg` 만 고른 집합 = 64개. 원문 위치: `context/TASK-0d.md` 2절 TC-002.
  - TC-005 는 유형 해설 HTML 을 `renderTypeArtScreensForTest(kP1).typePage` 대신 `support/baseline-screens.ts` 의 `typePageHtml(kP1)` 로 얻는다. 같은 페이지·같은 속성 단언이다. 진입점이 jsdom 에서 도는지 미확인이라 이미 jsdom 시험이 쓰는 `web-modules` 렌더 길로 맞췄다. 원문 위치: 같은 절 TC-005 전제.
  - 빨간 TC(001~005·008·009)는 `it` 하나씩만 둔다. 앞부분 견본 단언이 따로 통과하면 V3 의 「그 다섯 밖 green」 에 걸리기 때문이다. V4 「일대일」 도 이 방식이 지킨다.
  - 골든 기준 worktree 는 작업 worktree 안이 아니라 옆 경로(`.worktrees/wt-epic-20261122-TASK-0d-base`)에 만든다. 안에 만들면 vitest 가 그 사본의 시험까지 주워 V2 게이트가 흔들린다.
- 남은 위험: V1 `typecheck` 는 인수 시험을 덮지 않는다(AGENTS.md). 컴파일 증거는 V3 의 「수집·import 오류 0」 이 대신한다. TC-009 는 이 에픽 밖 앞 에픽 시험의 실패에도 red 다. TC-001·002·004 는 CI 얕은 checkout 에서 던진다. 골든 기준 checkout 의 의존성 설치가 허용 목록에 막히면 값을 손으로 적지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| CIC-0002 checkout 깊이 1 이라 CI 에서 `e7968547^` 에 못 닿는다(TC-001·002·004 가 던진다) | ci.yml 을 맡는 task·사람 | `fetch-depth: 0` 을 더하거나 기준 해시를 파일로 박는다. 이 task 는 ci.yml 을 고치지 않는다 |
| 앞 에픽 시험이 이 에픽 밖 이유로 red 면 TC-009 (나) 가 red 다(메모리 기록: open-to-unlock 대조 시험 2건 base 부터 red) | 그 시험의 소유 쪽 | TC-009 를 느슨하게 고치지 않고 소유 쪽이 고친다(test-plan N절) |

## 1. 가정·전제

새 화면이 없어 컨테이너 대안은 해당 없다. 결함 수정 task 가 아니라 근본 원인 표는 뺀다. Gate 1 은 통과했다(영향 모듈이 파일 단위이고 V1~V8 이 명령과 기대값을 적는다).

- A1: 작업 트리는 cut base `50de232a` 다. `git log 47c24a63..HEAD --name-only` 가 보이는 변경은 TASK-0a 의 파일(`apps/web/lib/design/type-art*.ts`·`components/og/`·`test-support/type-art.ts`·`scripts/import-type-art.mjs`)과 `.planning` 뿐이다. 그래서 인수 시험·도우미 파일은 골든 source commit `47c24a633b2aa766ae16383d01034495837b2bb2` 와 같다(`git merge-base origin/epic/epic-20261122 origin/main` 확인값. `git ls-tree` 는 hook 이 막아 이 log 로 갈음했다).
- A2: 시험 진입점의 실제 꼴은 `apps/web/test-support/type-art.ts` 를 읽어 확인했다. `legacyTypeArtSha256`·`workingTypeArtSha256`·`fetchPublicAssetForTest`(mock 없이 돈다)와 `renderTypeArtScreensForTest`·`ogImageElementForTest`(부르는 시험이 `vi.mock` 을 걸어야 한다. 저장소가 파일이면 던진다). 상수 `SVG_ERA_ART_VERSION="bd99a8e23e"`·`TYPE_ART_SCREEN_FILES`(일곱). `ogImageElementForTest`·화면 진입점은 차례로 부른다(겹치면 섞인다).
- A3: TASK-0a 확인 요청 답. 3번: RTL 렌더는 jsdom 에서 `@/lib/__tests__/sqliteD1` 대체(`test/acceptance/epic-20261104/support/jsdom-sqlite.ts`)를 걸면 선다. 앞 에픽 widget 시험이 이미 그렇게 한다. 4번: 유형 목록은 `TYPE_KEYS` 와 `typePageSlug(k)`(`TYPE_SLUGS` 는 없다). 6번: CIC-0002 에 브라우저가 없다(측정 TC 를 더하지 않는다). 2번: 결과·궁합은 클래스(`h-22`·`h-14`)이고 유형 해설은 속성 180 이다.
- A4: mock 머리 원본. node 환경 파일은 `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 25~36행(server-only 둘·i18n·request-cookie·paid-sale-gate·`@/lib/db`·purchase-store·next headers·navigation·cache·`vi.setConfig`)을 복사한다. jsdom 파일은 `test/acceptance/epic-20261104/task5-result-widget.test.tsx` 1~2행(환경·url 옵션 `https://crossfate.app/`)과 55~67행을 복사하고 65행 sqliteD1 대체의 상대 경로를 `../epic-20261104/support/jsdom-sqlite` 로 바꾼다. 유틸은 `integration_test/acceptance/open-to-unlock/support/{web-modules,assert-helpers}.ts`(`ReactDOMServer`·`settle`·`found`)와 `integration_test/acceptance/epic-20261104/support/{fixtures,context,keys}.ts` 와 `test/acceptance/epic-20261104/support/shared.ts`(jsdom 파일만)다. 루트 node_modules 에 react-dom 이 없어 시험은 `react-dom/server` 를 직접 import 하지 않고 `web-modules` 의 `ReactDOMServer` 를 쓴다.
- A5: RTL 진입점 실제 이름. `resultPageElement("ko", id)`(`@/components/result-layout/result-page-element`), `lockedMatchPageElement("ko", matchId)`·`checkoutPageElement({product, subjectId, locale, now})`·`fetchOgImageForTest`·`seedInviteForTest`(모두 `@/test-support/epic-20261104`), `render`·`fireEvent`·`act`(`@testing-library/react`). 요소 반환 함수라 앞 에픽처럼 `render(await …)` 로 그린다. TC-010~012 의 GA4·관찰자·클립보드·결제 대역은 `shared.ts` 의 `installGa4`·`eventCalls`·`customParams`·`installIntersectionObserverStub`·`installClipboardStub`·`press` 를 쓴다. 결제 대행 대역 `installGatewayDouble` 은 `task6-events.test.tsx` 191~221행에 파일 안 함수로만 있어 TC-012 파일에 복사한다.
- A6: TC 한 개 = `it` 하나(TC-006·007 은 TC 마다 하나). 이름은 `TC-epic-20261122-<NNN> ` 로 시작한다. 파일 머리는 001~004·006~009 가 `// @vitest-environment node`, 005·010~012 가 `// @vitest-environment jsdom` 이다.
- A7: red 는 assertion 이어야 한다. 스텁이 빈 글을 돌려주는 호출(`typeArtSrc`·`typeArtDataUri`·`buildTypeArtOutputs`)은 그대로 부르고 기대값과 견준다. 던질 수 있는 호출(git·렌더·복사)은 `settle()` 로 감싼 뒤 `expect(ok).toBe(true)` 로 단언한다.
- A8: 시험 파일은 `/types/` 뒤 SVG 확장자 글을 적지 않는다. `SVG_EXT = ".s" + "vg"` 와 `"typeEmblem" + "Path"` 로 이어 만든다(V6·TC-009).
- A9: 쓰기 범위 밖 파일은 열지 않는다. 구현 본문(화면 컴포넌트·서버 모듈)은 읽지 않았다.

## 2. 영향 파일

경로는 Glob·Read 로 실재를 확인했다. `test/acceptance/epic-20261122/` 는 아직 없다(Glob 0건). 신규 파일의 부모 `test/acceptance/` 는 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/epic-20261122/support/screen-reading.ts` | 신규 | Key 일곱 상수·`SVG_EXT`·`typeArtUrls`·`readBoxes`. 추출 코드와 TC 가 함께 쓴다 | read |
| `test/acceptance/epic-20261122/support/baseline-screens.ts` | 신규 | 기준 화면 렌더·`typePageHtml`·`typeKeyOfResult`. 골든 커밋에 이미 있는 심볼만 쓴다 | read |
| `test/acceptance/epic-20261122/support/extract-pre-revert.golden.ts` | 신규 | HEAD 가 source commit 일 때만 골든을 쓰는 추출 코드(`*.test.*` 가 아니라 루트 include 밖) | read |
| `test/acceptance/epic-20261122/golden.vitest.config.ts` | 신규 | 추출 전용 설정(루트 설정 이어받고 include 한 파일). 선례 `test/acceptance/epic-20261115-2/golden.vitest.config.ts` | read |
| `test/acceptance/epic-20261122/__golden__/pre-revert.json` | 신규 | 골든. 추출 결과를 옮긴다(손으로 쓰지 않는다) | read |
| `test/acceptance/epic-20261122/support/golden.ts` | 신규 | 골든 읽기. 파일이 없으면 던지지 않고 빈 값으로 두어 단언에서 실패한다 | read |
| `test/acceptance/epic-20261122/slot-and-tokens.test.ts` | 신규 | TC-006·007 | read |
| `test/acceptance/epic-20261122/type-art-urls.test.ts` | 신규 | TC-001 | read |
| `test/acceptance/epic-20261122/type-art-files.test.ts` | 신규 | TC-002 | read |
| `test/acceptance/epic-20261122/import-script.test.ts` | 신규 | TC-003 | read |
| `test/acceptance/epic-20261122/share-image.test.ts` | 신규 | TC-004 | read |
| `test/acceptance/epic-20261122/ui-lint-files.test.ts` | 신규 | TC-008. `uiLintColorViolations`(`integration_test/acceptance/epic-20261104/home-card-lint.test.ts` 29~82행)와 `colorLiterals`(`task3-pastel.test.ts` 164~183행)를 복사한다 | read |
| `test/acceptance/epic-20261122/type-art-slot.test.tsx` | 신규 | TC-005(jsdom) | read |
| `test/acceptance/epic-20261122/events-result.test.tsx` | 신규 | TC-010(jsdom) | read |
| `test/acceptance/epic-20261122/events-match-checkout.test.tsx` | 신규 | TC-011·012(jsdom) | read |
| `test/acceptance/epic-20261122/support/suite-child.ts` | 신규 | TC-009 (나) 자식 실행. `integration_test/acceptance/epic-20261104/support/child-run.ts` 의 `assertReportSane`·`REPO_ROOT` 를 가져다 쓴다 | read |
| `test/acceptance/epic-20261122/suite-clean.test.ts` | 신규 | TC-009 | read |
| `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` | 수정 | TC-036 의 SVG·매니페스트 단언과 `type-emblems` import 를 걷는다. TC-037 의 옛 함수 import 단언을 `typeArtDataUri` 로 바꾼다 | read |
| `integration_test/acceptance/epic-20261116/support/regression-after.ts` | 수정 | 76행 주석의 그림 주소 글을 고친다. 85행 응답 `content-type` 을 확장자에서 정한다 | read |
| `.planning/epics/epic-20261122/impl/TASK-0d.md` | 신규 | 이 문서(6절은 워커가 채운다) | read |

**읽기만 하는 것**(실재 확인): `apps/web/test-support/type-art.ts`·`epic-20261104.ts`·`epic-20261104/*.ts`, `apps/web/lib/design/{type-art,type-art-server,type-art-path,pastel-tokens}.ts`, `apps/web/lib/artVersion.ts`, `scripts/import-type-art.mjs`, `apps/web/app/globals.css`, 두 `opengraph-image.tsx`, `apps/web/components/og/og-type-art.tsx`, `apps/web/components/open-step/refund-policy-page.tsx`(`withI18nProvider`), `apps/web/server/result-view/section-groups.ts`, `integration_test/acceptance/epic-20261104/support/*.ts`, `test/acceptance/epic-20261104/support/*.ts`.

**손대지 말 것**: `task3-pastel.test.ts` 의 1200×630 단언·색 리터럴 0 검사·`PASTEL_TOKENS` import 단언·`findColorLiterals` 견본. `regression-after.ts` 의 `/types/` 밖 요청을 원래 `fetch` 로 보내는 동작. 그림 주소가 든 앞 에픽 골든 HTML(TASK-3 이 다시 뽑는다). `task5-result.test.ts`·`ad-open-global/task2-panel.test.tsx` 의 `/types/a.jpg` 픽스처. 앞 에픽 시험이 다른 이유로 red 면 고치지 않고 발견 목록에 적는다.

## 3. Commit 로드맵

한 batch 는 파일 5개·diff 200줄 안이다. `corepack pnpm test <경로>` 로 batch 마다 그 파일만 돈다(`--exclude` 없이). 전체 묶음 재실행(TC-009 (나))은 batch 13 과 16 에서만 돈다.

| Batch | 제목(커밋 제목) | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `test: 인수 시험이 함께 쓰는 화면 읽기 도우미와 기준 화면 렌더를 더한다` | `test/acceptance/epic-20261122/support/screen-reading.ts` `test/acceptance/epic-20261122/support/baseline-screens.ts` | batch 2·3 의 추출이 이 코드를 돌린다. 이 batch 단독 실행 없음. `Grep` 으로 V6 패턴 0건 |
| 2 | `test: 되돌리기 전 커밋에서 골든을 뽑는 코드와 설정을 더한다` | `test/acceptance/epic-20261122/support/extract-pre-revert.golden.ts` `test/acceptance/epic-20261122/golden.vitest.config.ts` | batch 3 의 추출 두 번이 돈다 |
| 3 | `test: 되돌리기 전 골든 pre-revert.json 과 읽는 도우미를 더한다` | `test/acceptance/epic-20261122/__golden__/pre-revert.json` `test/acceptance/epic-20261122/support/golden.ts` | V5 앞부분(source_commit·art_version·boxes 4개·재현성). 아래 「골든 뽑기 절차」 |
| 4 | `test: 그림 자리 크기와 파스텔 토큰이 그대로인지 보는 시험을 더한다` | `test/acceptance/epic-20261122/slot-and-tokens.test.ts` | TC-006·007 green(`baseline: green`) |
| 5 | `test: 세 화면의 그림 주소가 예전 일러스트 webp 인지 보는 시험을 더한다` | `test/acceptance/epic-20261122/type-art-urls.test.ts` | TC-001 red(assertion) |
| 6 | `test: 그림 폴더 64장이 옛 커밋과 같은지 보는 시험을 더한다` | `test/acceptance/epic-20261122/type-art-files.test.ts` | TC-002 red |
| 7 | `test: 반입 스크립트 출력과 그림 판 값을 보는 시험을 더한다` | `test/acceptance/epic-20261122/import-script.test.ts` | TC-003 red |
| 8 | `test: 공유 이미지 안 그림이 예전 일러스트 jpg 인지 보는 시험을 더한다` | `test/acceptance/epic-20261122/share-image.test.ts` | TC-004 red |
| 9 | `test: 공유 이미지와 고친 화면 코드의 색 리터럴 시험을 더한다` | `test/acceptance/epic-20261122/ui-lint-files.test.ts` | TC-008 red |
| 10 | `test: 그림 자리가 고정이라 유형 이름 자리가 안 움직이는지 보는 시험을 더한다` | `test/acceptance/epic-20261122/type-art-slot.test.tsx` | TC-005 red |
| 11 | `test: 결과 화면 이벤트가 그대로 나가는지 보는 시험을 더한다` | `test/acceptance/epic-20261122/events-result.test.tsx` | TC-010 green |
| 12 | `test: 궁합 보내기와 결제 화면 이벤트가 그대로 나가는지 보는 시험을 더한다` | `test/acceptance/epic-20261122/events-match-checkout.test.tsx` | TC-011·012 green |
| 13 | `test: 인수 시험 묶음 실패 0건과 SVG 주소 부재를 보는 시험을 더한다` | `test/acceptance/epic-20261122/support/suite-child.ts` `test/acceptance/epic-20261122/suite-clean.test.ts` | TC-009 red((가) 에서) |
| 14 | `test: 파스텔 시험의 평면 그림 단언을 걷고 공유 이미지 단언을 바꾼다` | `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` | V7 grep 0. TC-036 의 남은 1건 green. TC-037 둘째 단언은 TASK-1 전까지 red(예상) |
| 15 | `test: 공유 그림 fetch 대역이 응답 형식을 확장자에서 정한다` | `integration_test/acceptance/epic-20261116/support/regression-after.ts` | V6 grep 0. 그 파일을 쓰는 `epic-20261116` 시험이 base 와 같은 결과 |
| 16 | `docs: 구현 문서 6절 자가검증 기록을 마무리한다` | `.planning/epics/epic-20261122/impl/TASK-0d.md` | 최종 확인(아래 「batch 16」). 커밋 대상은 이 문서뿐 |

**골든 뽑기 절차(batch 1~3)**

1. 작업 worktree 에 batch 1·2 파일을 Write 한다. 추출 코드는 `GOLDEN_SOURCE_COMMIT = "47c24a633b2aa766ae16383d01034495837b2bb2"` 와 `EXTRACTED_BY = "corepack pnpm exec vitest run --config test/acceptance/epic-20261122/golden.vitest.config.ts"` 상수를 둔다. 본문 첫 단언은 `git rev-parse HEAD` 가 상수와 같은지다. 같을 때만 `mkdirSync(recursive)` 뒤 파일을 쓴다. 쓰는 JSON 은 `source_commit`·`extracted_by`·`art_version`(`@/lib/artVersion` 의 `ART_VERSION`)·`boxes`(`{result, typePage, match}`)를 이 순서로 담고 끝에 줄바꿈 하나를 둔다. 시각·아이디를 싣지 않는다.
2. `git worktree add --detach /Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-epic-20261122-TASK-0d-base 47c24a633b2aa766ae16383d01034495837b2bb2` 로 기준 checkout 을 만든다(이름이 teardown 규칙이다). 허용 목록이 이 절대 경로를 막으면 지시문의 상대 경로 `.worktrees/wt-epic-20261122-TASK-0d-base` 로 만들되 그때는 작업 worktree 의 vitest 실행마다 `--exclude '.worktrees/**'` 를 붙이고 정착 전 V2 게이트가 이 사본을 줍는지 먼저 본다. 둘 다 안 되면 `BLOCK_REASON=needs_human`.
3. `git -C <기준> rev-parse HEAD` 가 위 sha 와 같은지 본다. `corepack pnpm --dir <기준> install --frozen-lockfile --prefer-offline` 로 의존성을 받는다(막히면 `needs_human`).
4. batch 1·2 의 네 파일 내용을 Read 한 뒤 기준 checkout 의 같은 경로에 Write 한다. 그 커밋에는 TASK-0a 스텁이 없어 추출 코드는 `@/test-support/type-art` 를 import 하지 않는다. 쓰는 심볼은 `@/lib/artVersion`·`@/components/result-layout/result-page-element`·`@/app/[locale]/type/[slug]/page`·`@/server/type-pages/type-page-content`·`@/components/open-step/refund-policy-page`·`@/test-support/epic-20261104`(`lockedMatchPageElement`)·앞 에픽 `support/{fixtures,context}.ts` 뿐이다.
5. `corepack pnpm --dir <기준> exec vitest run --config test/acceptance/epic-20261122/golden.vitest.config.ts` 를 돌린다. `--dir` 이 막히면 단독 `cd <기준>` 뒤 같은 명령(`--dir` 없이)을 돌린다. 이어서 `git -C <기준> hash-object test/acceptance/epic-20261122/__golden__/pre-revert.json` 을 적는다. 같은 두 줄을 한 번 더 돌려 해시가 같은지 본다(재현성). `git -C` 가 막히면 두 출력을 Read 해 글자 그대로 같은지 본다.
6. 기준 쪽 JSON 을 Read 해 작업 worktree 의 `test/acceptance/epic-20261122/__golden__/pre-revert.json` 에 Write 한다. 값 대조: `art_version` 은 `bd99a8e23e`. `boxes` 는 `result` 1개(88·88) `typePage` 1개(180·180) `match` 2개(56·56)일 것으로 본다. 다르면 손으로 고치지 않고 원인(그 `img` 의 꼴)을 먼저 보고 발견 목록에 적는다. 어느 `img` 도 너비·높이를 못 얻으면 추출이 실패한다. 그 꼴을 발견 목록에 적고 멈춘다.
7. `extracted_by` 와 `source_commit` 을 PR 본문 발견 목록에도 적도록 6절에 옮겨 둔다. 기준 worktree 는 지우지 않는다(정착 뒤 teardown 이 걷는다).

**batch 별 편집 내용(윤곽)**

- 1 `screen-reading.ts`: 상수 `ART_02`·`ART_03`·`NAME_03`·`IMG_01`·`NAME_01`·`TITLE_02`·`CARDS_03`(context 1절 값 글자째)와 `SVG_EXT`. `typeArtUrls(html)` 은 공통 규칙 「그림 주소 뽑기」 그대로(`src`·`href`·`srcset`·`imagesrcset`, `/_next/image` 의 `url` 풀기, 퍼센트 디코딩 한 번, 경로에 `/types/` 인 것만 `{path, v}`). 견본 HTML 상수 하나를 내보낸다(`img src`·`link href`·`/_next/image?url=` 꼴 `srcset` 셋과 `/other/x.png`). `readBoxes(html)` 은 `typeArtUrls` 와 같은 풀기로 `/types/` 를 가리키는 `img` 만 문서 순서로 모은다. 크기는 속성 우선이고 없으면 `class` 의 `w-n`·`h-n`·`size-n`(n×4)·`w-[npx]` 꼴이다. `md:` 같은 접두 클래스는 읽지 않는다. 둘 다 못 얻으면 그 `img` 의 `outerHTML` 앞 150자를 실어 던진다. 값은 양의 정수 글이다. `baseline-screens.ts`: `renderHtml(element)`(`ReactDOMServer.renderToReadableStream` 뒤 `allReady`)·`typePageHtml(k)`(`TypePage({params:{locale:"ko", slug:typePageSlug(k)}})` 을 `withI18nProvider` 로 감싼다)·`typeKeyOfResult(id)`(그 결과 화면의 `NAME_01` 글과 `TYPE_KEYS` 32개의 `typePageHtml` `TITLE_02` 글을 공백을 접어 견주고 정확히 하나가 아니면 던진다. 32개 제목표는 프로세스 안에서 한 번만 만든다)·`renderBaselineScreens()`(`createLockedMatch()` 뒤 `useOtherBrowser(resultId, "none")` 으로 P1 결과 화면, `kP1` 의 유형 해설, `lockedMatchPageElement("ko", matchId)` 를 차례로 그려 `{resultId, matchId, kP1, result, typePage, match}` 를 낸다).
- 2 `extract-pre-revert.golden.ts`: 머리 `// @vitest-environment node`. mock 열 줄을 task3-pastel 머리에서 복사한다(A4). `beforeEach` 에서 `resetFixtureWorld()`. `describe("되돌리기 전 골든")` 안 `it("pre-revert")` 하나. `golden.vitest.config.ts`: `mergeConfig(rootConfig, { test: { include: [추출 파일], fileParallelism: false } })`, 루트 설정 import 경로 `../../../vitest.config`.
- 3 `golden.ts`: `readGolden()` 이 `readFileSync`+`JSON.parse` 로 `{source_commit, extracted_by, art_version, boxes}` 를 낸다. 파일이 없거나 깨지면 빈 값(`boxes` 세 칸 빈 배열)을 낸다.
- 4 TC-006: `renderBaselineScreens()` 의 세 HTML 에 `readBoxes` 를 걸어 `readGolden().boxes` 와 `toEqual`. 앞에 골든 `result` 1·`typePage` 1·`match` 2 개와 모든 값이 `^[1-9]\d*$` 인 머리 단언. TC-007: `EXPECT_TOKENS` 상수(원문 열 개)와 `PASTEL_TOKENS` 열 이름 집합·소문자 hex 견줌, `cssThemeTokens(readFileSync("apps/web/app/globals.css"))` 의 같은 이름 변수(`task3-pastel` 의 `normalizeTokenName` 꼴) 견줌과 비지 않음. 두 TC 모두 baseline green.
- 5 TC-001: 앞부분에서 `fetchPublicAssetForTest('/types/' + 'no-such-file.webp')` 가 404 인지와 견본 HTML 셋 추출 확인. 유형 32개마다 `renderTypeArtScreensForTest(k)` 를 부르고(`settle`) 세 화면에서 관측 (1)~(7)을 `problems[]` 에 모은 뒤 마지막에 `expect(problems).toEqual([])`. 한 키가 던지면 그 키 문자열을 `problems` 에 넣고 계속한다. `legacy` 는 `settle(legacyTypeArtSha256)` 를 먼저 단언하고 크기 64 이상(97)인지 본다. `vi.setConfig({testTimeout: 120_000, hookTimeout: 60_000})`. 첫 호출은 입력 찾기로 수 초가 걸린다.
- 6 TC-002: `execFileSync("git", ["ls-tree","--name-only",LEGACY_REV,"apps/web/public/types/"], {cwd: REPO_ROOT})` 로 `GIT_NAMES`(이름만 자른다). 판정 요약 첫 항목의 둘 나눔을 적용한다. `git cat-file blob` 직접 해시는 첫 `.webp` 와 마지막 `.jpg`. 작업 트리 해시도 직접 구한다.
- 7 TC-003: `import("../../../scripts/import-type-art.mjs")` 로 `buildTypeArtOutputs` 를 얻는다. 자식은 `execFileSync(process.execPath, ["scripts/import-type-art.mjs", "apps/web/public/types", "--check"])` 이고 종료 코드는 `spawnSync` 로 읽는다. 임시 폴더는 `mkdtempSync(os.tmpdir())`. 복사 전 원본 64장이 있는지 `expect(existsSync)` 로 먼저 본다(없으면 assertion 으로 끝난다). 끝에서 `finally` 로 지운다. 환경은 `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 지운 사본을 넘긴다.
- 8 TC-004: P1 결과는 `createLockedMatch()` 의 `resultId`. P2 는 `createResult(P2)` 의 결과 아이디(같은 입력이라 같은 유형이다)로 `kP2`. `fetchOgImageForTest` 값은 `{status, contentType, width, height}`. 요소는 `ogImageElementForTest` 뒤 `ReactDOMServer.renderToStaticMarkup`. `data:` 풀기 도우미는 파일 안에 두고 풀지 못하면 `null` 을 낸다.
- 9 TC-008: 견본 다섯(원문)을 먼저 본다. 파일 모으기는 `readdirSync(dir, {recursive: true})` 로 `apps/web/app`·`apps/web/components` 의 `.tsx` 를 모은다(`__tests__`·`node_modules` 제외). 위반 메시지는 `path:line rule text`.
- 10 TC-005: A4 의 jsdom 머리. `useOtherBrowser(resultId,"none")`·`installIntersectionObserverStub()` 뒤 `render(await resultPageElement("ko", id))` 와 `render(await lockedMatchPageElement("ko", matchId))`. `fireEvent.load(img)` 뒤 `await act(async () => {})`. 유형 해설은 `typePageHtml(kP1)` 을 `new JSDOM(html)` 으로 읽는다. 단언은 원문 (1)~(3).
- 11 TC-010: `assertGa4HeadAlive()`·`installGa4()` 뒤 결과 화면(`useOtherBrowser` 아닌 「결과를 만든 브라우저」 = `useCreatorBrowser(resultId)` 와 `assertCreatorBrowserHead`)을 그린다. `allByKey(container, SECTION_TOGGLE_KEY)` 가운데 `aria-expanded="false"` 인 첫째를 `press`·`press`·`press`. `RESULT_SECTION_KEYS` 는 `@/server/result-view/section-groups`. `ANALYTICS_EVENT_PARAMS` 는 `@/lib/analytics/events`.
- 12 TC-011·012: TC-011 은 `mountMatch`(`lockedMatchPageElement`)·`07.share_box` 관찰자 `fire` `intersectionRatio: 0.6`·`07.share_copy` 한 번 `press` 뒤 `flush`. TC-012 는 `task6-events.test.tsx` 의 TC-043 흐름(결과 화면 안내 카드 `03.guide_button` href 에서 결과 아이디를 읽어 `checkoutPageElement`)에 `installGatewayDouble` 을 복사한다. 이벤트 글 합침에 `FORBIDDEN` 검사.
- 13 `suite-child.ts`: `runSuiteChild()` 가 `spawnSync("corepack", ["pnpm","test","test/acceptance","integration_test/acceptance","--exclude","**/epic-20261122/**","--reporter=json",`--outputFile.json=${tmp}`])` 를 돌린다. 환경은 `child-run.ts` 의 규칙(세 변수 삭제·`VITEST*` 삭제·일꾼 상한 유지)에 `TYPE_ART_SUITE_CHILD=1` 을 더한다. 제한 19분. `ChildRun` 모양으로 낸다. `suite-clean.test.ts`: `vi.setConfig({testTimeout: 20 * 60_000})`. 정규식은 `new RegExp("/types/" + "[^ \"'<>)]*" + escape(SVG_EXT))` 조각으로 만들고 견본 셋(잡음 하나·안 잡음 둘)을 `it` 앞부분에서 본다. (가) 는 `readdirSync(root, {recursive: true})` 로 모은 글 파일을 줄마다 훑는다. (가) 가 hard `expect` 로 먼저 끝나므로 이 task 시점에는 (나) 가 돌지 않는다. `process.env.TYPE_ART_SUITE_CHILD` 가 있으면 (나) 를 건너뛴다.
- 14: import 줄·`SAMPLE_SVG`·TC-036 의 시험 넷(견본 SVG·매니페스트 키·경로 서로 다름·칠 색·sha256)·`loadTypeKeys`·`readManifest`·`emblemFile`·`bytesOrNull`·`createHash`·`PUBLIC_DIR`·`pastelTokenValues` import 를 걷는다. TC-036 은 「열마다 전역 CSS 테마 변수 값이 같다」 하나만 남는다. 머리 주석 3~9행의 SVG·`type-emblems` 글을 고친다(V7 은 파일 안 `type-emblems` 글자 전부를 센다). TC-037 둘째 `it` 이름을 「…`PASTEL_TOKENS` 를 import 하고 `typeArtDataUri` 를 쓴다」 로 바꾸고 `importsFrom(source, "typeArtDataUri", "type-art-server")` 로 견준다. 첫 `it` 은 그대로다.
- 15: 76행 주석을 「공유 그림 안 유형 그림 파일을 …」 처럼 고쳐 주소 글을 뺀다. 85행은 확장자 표(`webp`→`image/webp`·`jpg`→`image/jpeg`·svg 키는 `"s" + "vg"` 로 이어 만든다→`image/svg+xml`)에서 정하고 모르는 확장자는 던진다. svg 항목을 남기는 까닭은 TASK-1 전까지 두 공유 이미지가 평면 그림을 읽기 때문이다(현재 동작 보존).
- 16: 아래 「batch 16」.

**batch 16**: `corepack pnpm test test/acceptance/epic-20261122 --reporter=json --outputFile.json=/tmp/epic-20261122-TASK-0d-v3.json` 로 V3 를 확인하고 `gate_verify.sh --base origin/epic/epic-20261122` 를 돈다. V6·V7·V8 명령을 돌린다. TC-009 의 자식 전체 실행은 batch 13 에서 (가) red 로 끝나 한 번도 안 돌므로 여기서 한 번 확인한다: `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261122/**' --reporter=json --outputFile.json=/tmp/epic-20261122-TASK-0d-child.json` 이 이 task 파일(task3-pastel 의 TC-037 둘째 단언)과 앞 에픽 기존 red 만 실패하는지 본다. 이 명령은 길다(20분 안). 막히면 `suite-child.ts` 코드 대조로 갈음하고 6절에 적는다.

## 4. 검증 매핑

task 4절의 V1~V8 전부다. 게이트 값은 다섯만 쓴다. `golden` 층의 TC-006·007 은 node 시험이라 `integration` 으로 적는다. V1 의 `typecheck` 는 인수 시험을 덮지 않아(AGENTS.md) 「컴파일된다」 의 증거는 V3 의 import·수집 오류 0 건 확인이 대신한다.

V3 판정은 결과 파일로 센다. `--reporter=json --outputFile.json=/tmp/epic-20261122-TASK-0d-v3.json` 로 받은 뒤 Grep(`-o`)으로 넷을 본다. (1) 실패가 모두 AssertionError: `"failureMessages":\["` 개수와 `"failureMessages":\["AssertionError` 개수가 같고 둘 다 7. (2) 수집·import 오류 0·skip 0: `"assertionResults":\[\]` 0건. `"numPendingTests":0`·`"numTodoTests":0`·`"numTotalTests":12`. (3) TC-ID 열둘: `"title":"TC-epic-20261122-0[0-9][0-9]` 이 12개이고 001~012 가 하나씩. (4) 통과는 baseline 다섯뿐: `"status":"passed","title":"TC-epic-20261122-` 뒤 번호가 006·007·010·011·012. 키 순서가 달라 이 패턴이 안 맞으면(미확인) 리포트를 `offset`·`limit` 으로 Read 해 같은 넷을 눈으로 센다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 16 | static | `corepack pnpm typecheck` 오류 0. 앱 코드를 안 바꿔 5개 프로젝트가 그대로 선다. 인수 시험 컴파일은 V3 의 수집 오류 0 이 보인다 | `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(게이트 층: static). |
| V2 | 16 | unit | `gate_verify.sh --base origin/epic/epic-20261122` 가 `corepack pnpm test --exclude '**/acceptance/**'` 를 돈다. 새 파일이 모두 acceptance 경로라 게이트 집합이 안 변한다 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 인수 테스트를 뺀 CI 필수 체크(CIC-0001 2번)와 같은 명령이다(게이트 층: unit). |
| V3 | 4·11·12 | integration | `corepack pnpm test test/acceptance/epic-20261122` 의 JSON 리포트. TC-006·007 green(baseline). TC-001~004·008·009 의 첫 실패가 AssertionError(001 은 `ART_02` 개수, 002 는 `working.get(이름)`, 003 은 `out.files` 길이, 004 는 `src` 접두, 008 은 `OgTypeArt` 사용, 009 는 (가) 일치 0건) | `corepack pnpm test test/acceptance/epic-20261122` 를 돌리면 TC-001·002·003·004·005·008·009 가 assertion 으로 실패한다(red-first. 컴파일 오류·import 오류·git 오류가 아니다). TC-006·007·010·011·012 는 승인된 테스트 계획(`context/TASK-0d.md` 머리 해시 15f95e98 판)이 `baseline: green` 을 단 TC 라 green 이다(게이트 층: integration·widget·golden). 그 다섯 밖에서 green 이 나오면 task 글로 풀지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다. |
| V3 | 10·11·12 | widget | TC-005 red(`ART_03` 개수 assertion). TC-010·011·012 green. jsdom 머리·sqliteD1 대체로 렌더가 던지지 않는다 | `corepack pnpm test test/acceptance/epic-20261122` 를 돌리면 TC-001·002·003·004·005·008·009 가 assertion 으로 실패한다(red-first. 컴파일 오류·import 오류·git 오류가 아니다). TC-006·007·010·011·012 는 승인된 테스트 계획(`context/TASK-0d.md` 머리 해시 15f95e98 판)이 `baseline: green` 을 단 TC 라 green 이다(게이트 층: integration·widget·golden). 그 다섯 밖에서 green 이 나오면 task 글로 풀지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다. |
| V4 | 16 | static | 12 TC 의 `it` 이름이 `TC-epic-20261122-` 로 시작하고 `authors` 줄과 일대일. Grep: `it\(\"TC-epic-20261122-` 을 `test/acceptance/epic-20261122` 에 건 결과의 TC 번호 집합 = 001~012. 머리 주석: node 파일 8개(001~004·006~009)·jsdom 파일 3개(005·010~012) | TC 열둘의 `it` 이름이 모두 `TC-epic-20261122-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration·golden TC(001~004·006~009)가 `node`, widget TC(005·010~012)가 `jsdom` 이다. |
| V5 | 3 | integration | 골든 JSON: `source_commit` 이 40자 16진이고 `git merge-base origin/epic/epic-20261122 origin/main` 출력과 같다. `art_version` 은 TC-003 (4) 가 `SVG_ERA_ART_VERSION` 과 견준다. `boxes` 4칸(1·1·2)과 양의 정수 글은 TC-006 머리 단언이 본다 | 골든 `pre-revert.json` 의 `source_commit` 이 40자 16진이고 epic root 가 갈라진 main 커밋과 같다. `art_version` 이 `apps/web/test-support/type-art.ts` 의 `SVG_ERA_ART_VERSION` 과 같다. `boxes` 는 `result` 1개·`typePage` 1개·`match` 2개이고 값이 모두 양의 정수 글이다. 뽑는 코드를 그 커밋에서 두 번 돌린 출력이 글자 그대로 같다(재현성). 뽑은 명령을 `extracted_by` 와 PR 본문에 적는다. |
| V5 | 3 | integration | 재현성: 기준 checkout 에서 추출 vitest 를 두 번 돌려 `git hash-object` 값이 같다. `extracted_by` 가 추출 코드의 상수와 JSON 에 같은 글자로 있다 | 골든 `pre-revert.json` 의 `source_commit` 이 40자 16진이고 epic root 가 갈라진 main 커밋과 같다. `art_version` 이 `apps/web/test-support/type-art.ts` 의 `SVG_ERA_ART_VERSION` 과 같다. `boxes` 는 `result` 1개·`typePage` 1개·`match` 2개이고 값이 모두 양의 정수 글이다. 뽑는 코드를 그 커밋에서 두 번 돌린 출력이 글자 그대로 같다(재현성). 뽑은 명령을 `extracted_by` 와 PR 본문에 적는다. |
| V6 | 16 | static | `Grep -rnE "/types/[^ \"'<>)]*\.svg"` 를 세 경로(이 디렉터리·`task3-pastel.test.ts`·`regression-after.ts`)에 건다. 0건. batch 1·15 에서도 중간에 본다 | `grep -rnE "/types/[^ \"'<>)]*\.svg" test/acceptance/epic-20261122 integration_test/acceptance/epic-20261104/task3-pastel.test.ts integration_test/acceptance/epic-20261116/support/regression-after.ts` 가 0건이다(이 task 가 쓰거나 고친 파일에 평면 그림 주소 글이 없다. TC-009 의 훑기에 스스로 걸리지 않는다). |
| V7 | 14 | static | `Grep -c "type-emblems" integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 가 0 | `grep -c "type-emblems" integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 가 0 이다(옛 모듈 import 가 남지 않아 TASK-1 이 그 모듈을 걷어도 이 파일이 컴파일된다). |
| V8 | 16 | static | 마지막 batch 커밋 뒤 `git diff --name-only origin/epic/epic-20261122` 출력이 허용 네 갈래(`test/acceptance/epic-20261122/`·`task3-pastel.test.ts`·`regression-after.ts`·`.planning/epics/epic-20261122/impl/`) 아래에만 있다 | `git diff --name-only epic/epic-20261122` 의 경로가 `test/acceptance/epic-20261122/`, `integration_test/acceptance/epic-20261104/task3-pastel.test.ts`, `integration_test/acceptance/epic-20261116/support/regression-after.ts`, `.planning/epics/epic-20261122/impl/` 아래에만 있다(앱 코드 변경 없음). |

## 5. 리스크·트레이드오프

- 리스크: 골든 기준 checkout 에서 `vitest` 가 안 뜬다(의존성 설치 거부·`--dir` 거부). 대응: 단독 `cd` 대안을 쓰고 안 되면 `needs_human`. 값은 손으로 적지 않는다(task Notes).
- 리스크: `typePageHtml` 은 node 환경(batch 3 추출·batch 4)에서 먼저 검증되고 TC-005 는 같은 도우미를 jsdom 에서 부른다. 대응: `web-modules` 의 `ReactDOMServer` 는 앞 에픽 jsdom 시험이 이미 쓴다. batch 10 에서 TC-005 파일을 쓰자마자 돌려 jsdom 에서 `typePageHtml` 이 던지는지 먼저 본다. 던지면 렌더 길만 고친다(단언은 그대로).
- 리스크: `typeKeyOfResult` 가 결과 화면 `NAME_01` 글과 유형 해설 `TITLE_02` 글이 글자째 같다고 본다(화면 명세 3절). 구현 본문을 안 읽어 미확인이다. 대응: 0건·2건이면 assertion 으로 실패한다. 첫 실행에서 두 글을 실어 보고 공백·꾸밈 차이면 접는 규칙을 도우미 안에서만 넓힌다(TC 단언은 그대로).
- 리스크: TC-003 이 `node scripts/import-type-art.mjs <폴더> --check` 를 자식으로 돌린다. TASK-0a 는 이 분기를 실행으로 못 확인했다(코드 대조뿐). 스텁이 `runImport` 를 불러 `artVersion.ts` 를 덮어쓰면 작업 트리가 상한다. 대응: batch 7 첫 실행 전에 `scripts/import-type-art.mjs` 의 진입 분기를 Read 해 `--check` 가 `runImport` 앞에서 종료하는지 보고 실행 뒤 `git status --short` 에 추적 파일 변경이 없는지 본다.
- 리스크: TC-001 은 유형 32개를 렌더해 느리다(첫 호출 수 초). 대응: 파일 머리 `vi.setConfig` 로 한도를 올린다. TC-009 는 20분이다.
- 리스크: 앞 에픽 시험을 고치는 batch 14·15 가 다른 에픽 결과를 바꾼다. 대응: batch 15 는 svg 항목을 남겨 현재 동작을 보존한다. TASK-1 이 두 공유 이미지를 jpg 로 바꾸면 `epic-20261116` 의 기준 해시 시험이 바뀔 수 있다(추정. 그 기준 파일이 실제 `ImageResponse` 바이트에서 뽑혔다고 `regression-after.ts` 머리가 적는다). 발견 목록에 적고 TASK-1·3 이 맞춘다.
- 리스크: TC-037 둘째 단언은 TASK-1 머지 전까지 red 다(task Notes). 인수 job 은 필수 체크가 아니다.
- 트레이드오프: 빨간 TC 의 `it` 하나 규칙이 진단을 거칠게 한다. 그래서 TC-001·002·004 는 `problems[]` 로 여러 위반을 한 메시지에 모은다.
- 공용 심볼 fan-in: graphify skip 사유: 영향 파일이 신규 시험 파일과 앞 에픽 시험 둘이고 export 하는 앱 심볼이 없다. 수정하는 두 파일은 시험 지원 코드라 caller 가 시험 파일뿐이다(`regression-after.ts` 의 `regressionRenderer` 를 부르는 `epic-20261116` 시험, 반환 모양은 그대로). graphify MCP 는 이 worktree 에서 hook 이 막는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. `테스트` 칸: `test-conventions.md` 「보고」 줄과 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V6 충족 · static Grep `/types/[^ "'<>)]*\.svg` 를 `test/acceptance/epic-20261122` 에 걸어 0건. 이 batch 에 배정된 기계 게이트는 없다(batch 2·3 의 추출이 이 코드를 돈다). 임시 탐침 `probe-baseline.test.ts` 로 도우미가 선다는 것을 확인했다: `typeArtUrls` 견본 셋은 나오고 `/other/x.png` 는 안 나온다. `readBoxes` 는 속성 꼴 40·41, `h-22 w-22` 꼴 88·88, `size-[56px]` 꼴 56·56 을 읽고 `md:w-40` 뿐인 그림 `img` 는 던진다. 기준 화면 `boxes` 는 result 1개(88·88)·typePage 1개(180·180)·match 2개(56·56) 로 예상과 같다 | skip: 신규 시험 지원 파일뿐이라 export 를 쓰는 앱 caller 가 없다(영향 문서 5절과 같다) | 해당 없음: 되돌릴 앱 변경이 없는 시험 지원 코드다 | 테스트: 미작성 — 시험 지원 도우미 둘이고 판정할 앱 동작이 아니다. 도우미가 서는지는 커밋하지 않는 임시 탐침으로만 확인했다(견본 `typeArtUrls`·`readBoxes` 네 꼴과 기준 화면 세 개 렌더)<br>테스트 이름: 제목 0개 대조(커밋하는 시험 없음. 탐침 제목은 지웠다)<br>케이스 판단: 시나리오 0개 = 케이스 0개, 탐침은 커밋하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V5 앞부분은 batch 3 에서 확인한다(추출 코드는 기준 커밋에서 오케스트레이터가 돈다). 이 worktree(HEAD 50de232a)에서 `corepack pnpm exec vitest run --config test/acceptance/epic-20261122/golden.vitest.config.ts` 를 돌려 AssertionError 로 실패하는 것을 확인했다(`골든은 epic root 가 갈라진 main 커밋에서만 뽑는다`: 기대 47c24a63 받은 값 50de232a). 그때 `__golden__/` 디렉터리가 생기지 않았다 | skip: 신규 시험 지원 파일뿐이라 caller 가 없다 | 해당 없음: HEAD 가 기준 커밋이 아니면 쓰지 않는 것을 위 실행이 보였다 | 테스트: 미작성 — 골든을 뽑는 추출 코드라 시험이 아니다. 파일 쓰기 전 HEAD 단언이 첫 줄에서 막는 것만 실행으로 확인했다<br>테스트 이름: 제목 0개 대조(`it("pre-revert")` 하나뿐이고 TC 이름이 아니다)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 읽기 도우미만 `support/golden.ts` 를 썼다. JSON `__golden__/pre-revert.json` 은 오케스트레이터가 기준 커밋 checkout 에서 추출 코드를 돌려 뽑는다. V5 는 아직 미충족(뽑기 전) · gate integration · satisfied not-yet | skip: 신규 시험 지원 파일뿐이라 caller 가 없다 | 해당 없음 | 테스트: 미작성 — 읽기 도우미이고 파일이 없거나 깨졌으면 빈 값을 내 TC-006 의 단언으로 실패하게 하는 것이 쓰임이다. TC-006 은 batch 4 에서 쓴다<br>테스트 이름: 제목 0개 대조<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3(뽑기) | V5 충족 · integration 기준 커밋 checkout(`.worktrees/wt-epic-20261122-TASK-0d-base`, `git log -1 --format=%H` 가 `47c24a633b2aa766ae16383d01034495837b2bb2`)에서 `corepack pnpm exec vitest run --config test/acceptance/epic-20261122/golden.vitest.config.ts` 를 두 번 돌렸다(1 passed 두 번). 1회차 출력을 이 worktree 로 옮긴 뒤 2회차 출력과 `git diff --no-index --stat` 으로 견줘 빈 출력(글자 그대로 같다). 값은 `art_version` `bd99a8e23e`(= `SVG_ERA_ART_VERSION`), `result` 1개 88·88, `typePage` 1개 180·180, `match` 2개 56·56 으로 대조용 예상과 같다. 추출에 쓴 네 파일은 이 worktree 의 사본과 `git diff --no-index` 가 빈 출력이다 | skip: 골든 파일이라 caller 가 없다 | 해당 없음: 값은 손으로 적지 않고 추출 출력을 옮겼다 | 테스트: 미작성 — 골든 JSON 이다. TC-006 이 읽는다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족(TC-006·007 green) · integration `test/acceptance/epic-20261122/slot-and-tokens.test.ts` | skip: 신규 시험 파일뿐이다 | 판별자 셋(시험 안 기대값을 잠깐 틀리게 바꿨다가 되돌렸다). TC-007 `EXPECT_TOKENS.gold` 를 `#b4475e` 로 바꾸면 red. TC-006 match 기대 높이를 57 로 바꾸면 red. 변수 이름 정규화를 틀리게 바꾸면 열 10개 모두 red. 되돌린 뒤 2건 green | 테스트: `test/acceptance/epic-20261122/slot-and-tokens.test.ts` ← V3 — 케이스 2개(TC-epic-20261122-006·007) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족(TC-001 red) · integration `test/acceptance/epic-20261122/type-art-urls.test.ts`. `AssertionError: 관측 결과 위반 608건`. 전제 단언은 모두 통과했다. 첫 위반은 `typeArtFileName` 이 빈 글인 것과 새 Key 요소 0개와 평면 그림 주소다 | skip: 신규 시험 파일뿐이다 | 해당 없음: 그 자체가 red-first 다 | 테스트: `test/acceptance/epic-20261122/type-art-urls.test.ts` ← V3 — 케이스 1개(TC-epic-20261122-001) / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족(TC-002 red) · integration `test/acceptance/epic-20261122/type-art-files.test.ts`. `AssertionError: 관측 결과 위반 133건`. git 쪽 단언(webp 32·jpg 32, 키 집합 97과 64, 직접 해시)은 통과했다 | skip: 신규 시험 파일뿐이다 | 해당 없음: red-first. 작업 트리에 webp·jpg 가 없는 것이 까닭이다 | 테스트: `test/acceptance/epic-20261122/type-art-files.test.ts` ← V3 — 케이스 1개(TC-epic-20261122-002) / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 충족(TC-003 red) · integration `test/acceptance/epic-20261122/import-script.test.ts`. `AssertionError: 반입 스크립트 위반` 12건(`out.files` 0개, `--check` 종료 1, 복사 0장, `ART_VERSION` 이 골든과 같음 등). 실행 뒤 `git status --short` 에 `artVersion.ts` 변경이 없다 | skip: 신규 시험 파일뿐이다 | 해당 없음: red-first. 임시 탐침으로 `--check` 앞뒤 출력 파일 sha256 이 같은 것을 봤다 | 테스트: `test/acceptance/epic-20261122/import-script.test.ts` ← V3 — 케이스 1개(TC-epic-20261122-003) / null 빈값 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V3 충족(TC-004 red) · integration `test/acceptance/epic-20261122/share-image.test.ts`. `AssertionError: 공유 이미지 위반` 45건. (1) 응답 200·`image/png`·1200×630 은 지금도 선다. 첫 위반은 (2) `img src` 가 jpg data 주소가 아닌 것이다 | skip: 신규 시험 파일뿐이다 | 해당 없음: red-first. 임시 탐침으로 옛 커밋 jpg 한 장을 `img` 로 그려 풀면 sha256 이 기준표 값과 같은 것을 봤다 | 테스트: `test/acceptance/epic-20261122/share-image.test.ts` ← V3 — 케이스 1개(TC-epic-20261122-004) / 단위 변환 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V3 충족(TC-008 red) · integration `test/acceptance/epic-20261122/ui-lint-files.test.ts`. `AssertionError: 색 리터럴·공유 이미지 코드 위반` 3건(`og-type-art.tsx` 가 `PASTEL_TOKENS` 를 안 씀, 두 `opengraph-image.tsx` 가 `OgTypeArt` 를 안 씀). 견본 판정과 (2)(3) 은 지금 선다 | skip: 신규 시험 파일뿐이다 | 해당 없음: red-first | 테스트: `test/acceptance/epic-20261122/ui-lint-files.test.ts` ← V3 — 케이스 1개(TC-epic-20261122-008) / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V3 충족(TC-005 red) · widget `test/acceptance/epic-20261122/type-art-slot.test.tsx`. `AssertionError: 궁합 화면 ART_03 요소 수: expected [] to have a length of 2 but got +0`. 결과 화면 `IMG_01`·`NAME_01` 개수 단언은 통과했다 | skip: 신규 시험 파일뿐이다 | 해당 없음: red-first. 임시 탐침으로 지금 결과 화면에서 `load` 앞뒤 `innerHTML` 이 같은 것을 봐 관찰 코드가 도는 것을 확인했다 | 테스트: `test/acceptance/epic-20261122/type-art-slot.test.tsx` ← V3 — 케이스 1개(TC-epic-20261122-005) / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V3 충족(TC-010 green) · widget `test/acceptance/epic-20261122/events-result.test.tsx` | skip: 신규 시험 파일뿐이다 | 판별자 둘. `result_section_open` 기대 건수를 2 로 바꾸면 red. `FORBIDDEN` 에 `"e"` 를 넣으면 red. 되돌린 뒤 green | 테스트: `test/acceptance/epic-20261122/events-result.test.tsx` ← V3 — 케이스 1개(TC-epic-20261122-010) / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V3 충족(TC-011·012 green) · widget `test/acceptance/epic-20261122/events-match-checkout.test.tsx` | skip: 신규 시험 파일뿐이다 | 판별자 둘. 기대 건수를 2 로 바꾸면 red. `FORBIDDEN` 에 `"locked"`·`"luck-deep"` 을 넣으면 red. 되돌린 뒤 green | 테스트: `test/acceptance/epic-20261122/events-match-checkout.test.tsx` ← V3 — 케이스 2개(TC-epic-20261122-011·012) / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V3 충족(TC-009 red) · integration `test/acceptance/epic-20261122/suite-clean.test.ts`. (가) 일치 0건 단언에서 `AssertionError`(일치 19줄, 모두 앞 에픽 골든 HTML: `fortune-calendar/__golden__` 17개와 `seo-geo-aeo/__golden__` 2개). V6 충족 · static Grep 0건 | skip: 신규 시험 파일뿐이다 | 해당 없음: red-first. (나) 자식 실행은 (가) 가 먼저 끝나 이 시험 안에서는 돌지 않았다. 임시 탐침에서 좁은 경로 하나로 `runSuiteChild` 를 돌려 종료 코드 0·리포트 읽기·`assertReportSane`·표지 환경 변수를 확인했다 | 테스트: `test/acceptance/epic-20261122/suite-clean.test.ts` ← V3·V6 — 케이스 1개(TC-epic-20261122-009)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 14 | V7 충족 · static Grep `type-emblems` 0건. V6 충족 · Grep 0건. `task3-pastel.test.ts` 앞뒤 대조: 고치기 전 8건 passed. 고친 뒤 3건(TC-036 견줌 passed, TC-037 응답 모양 passed, TC-037 import 단언 failed). 걷은 `it` 은 TC-036 의 다섯이다 | skip: 시험 파일이다 | 해당 없음: 단언을 `typeArtDataUri` 로 바꾸자 red 가 된 것이 판별이다 | 테스트: 새 케이스 없음. `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 에서 `it` 다섯을 걷고 `it` 하나(TC-epic-20261104-037)의 이름과 단언을 바꿨다 ← V7<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 남은 `it` 3개. 걷은 5개는 평면 그림 색·해시·매니페스트 단언이다(테스트 계획 5절 회귀 보존)<br>주석 문체: 직역·의인화·자리 0건 |
| 15 | V6 충족 · static Grep 0건. `integration_test/acceptance/epic-20261116` 앞뒤 대조: 21건의 이름과 상태가 같다(통과 19, 실패 2) | skip: 시험 지원 코드이고 시그니처가 그대로다 | 해당 없음: 지금 동작을 지키는 변경이라 앞뒤 결과가 같은 것이 판별이다 | 테스트: 미작성 — `fetch` 대역의 응답 형식을 확장자에서 정하는 지원 코드다<br>주석 문체: 직역·의인화·자리 0건 |
| 16 | V1 충족 · static 게이트 래퍼의 `corepack pnpm typecheck` ok. V2 충족 · unit 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=4 sha=c1663a95 tree=46f5524a542c9372454f7cdc9de57449ff4cf8f2`(task 묶음 모드라 전체 단위 시험 대신 `vitest run --changed <base> --exclude '**/acceptance/**'` 가 돌았고 build 는 빠졌다). V3 충족 · 아래 「V3 리포트」. V4 충족 · static Grep: `it("TC-epic-20261122-` 12개가 001~012 하나씩. 환경 주석은 node 7파일(001~004·006~009)과 jsdom 3파일(005·010~012). V6·V7 충족 · Grep 0건. V8 충족 · `git diff --name-only origin/epic/epic-20261122` 19개 경로가 허용 갈래 안(이 문서는 마지막 커밋에 든다) | skip | 해당 없음 | 테스트: 미작성 — 문서 커밋이다 |

**V3 리포트**(마지막 코드 커밋 `c1663a95` 뒤 `corepack pnpm test test/acceptance/epic-20261122 --reporter=json --outputFile.json=/tmp/epic-20261122-TASK-0d-v3.json`):

- `numTotalTests` 12, `numFailedTests` 7, `numPassedTests` 5, `numPendingTests` 0, `numTodoTests` 0. 빈 `assertionResults` 0건.
- 실패 7건은 TC-001·002·003·004·005·008·009 이고 `failureMessages` 가 모두 `AssertionError` 로 시작한다.
- 통과 5건은 TC-006·007·010·011·012 다(`baseline: green`).
- 실패 메시지에 전제 쪽 글(`던지지 않아야`·`대응을 못 했다`·`못 읽었다`·`못 만들었다`)은 0건이다.

**결정 기록**(테스트 계획과 다르게 쓴 곳):

- `legacyTypeArtSha256` 이 97개를 낸다. TC-002 (1) 을 「키 집합 = git 이 낸 이름 전체」 와 「그 가운데 webp·jpg = 64개」 로 나눴다. TC-001·004 의 「기준표 크기 64」 는 webp·jpg 키 64개로 본다. 계획 원문: `context/TASK-0d.md` 1절 「예전 일러스트 기준표」, 2절 TC-002.
- 결과 화면 유형 이름에 세부형 수식어가 앞에 붙는다(P1: 이름 「그때그때 다른 구름을 딛는 매」, 해설 제목 「구름을 딛는 매」). `typeKeyOfResult` 는 제목이 이름과 같거나 낱말 단위로 끝에 오는 유형이 정확히 하나일 때만 키를 낸다. 계획 원문: 1절 「유형 대응」. P1·P2 두 결과에서 선다(TC 가 쓰는 것은 이 둘뿐이다).
- TC-005 의 유형 해설 HTML 은 `typePageHtml(kP1)` 로 얻는다. 계획이 적은 `renderTypeArtScreensForTest` 는 그 모듈(`apps/web/test-support/type-art.ts`)을 jsdom 에서 불러오는 단계에 `TypeError: The URL must be of scheme file` 로 던진다. 같은 페이지의 서버 렌더 HTML 이고 단언은 원문 그대로다.
- `regression-after.ts` 의 모르는 확장자는 던지지 않고 전처럼 평면 그림 형식으로 답한다(3절 윤곽 15번은 「던진다」 였다). 앞 에픽 시험 결과를 조용히 바꾸지 않으려는 것이다.
- TC-003 (3) 「두 장을 바꾼 뒤의 값이 다르다」 에 「비지 않다」 를 더했다. 스텁이 빈 글을 내면 저절로 참이 되기 때문이다.

**인수 시험 묶음 회귀 대조**(이 에픽 디렉터리를 뺀 두 루트 전체):

- head(`930cf0e8`): `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261122/**' --reporter=json` 이 1900건 가운데 실패 15건이다.
- base(기준 커밋 checkout 에서 그 실패 파일들만): 119건 가운데 실패 14건이고 head 실패와 testcase 이름이 같다(TC-epic-20261104-034, TC-epic-20261115-i2-002·003·004·007, TC-epic-20261116-i2-005·008, TC-result-expectation-gap-035, TC-epic-20261119-001·002·014·015·016·017).
- head 에만 있는 실패는 TC-epic-20261104-037 의 `typeArtDataUri` 단언 하나다. task Notes 가 적은 의도한 red 다.
- 이 실행이 TC-009 (나) 와 같은 명령이다(자식 프로세스가 아니라 손으로 한 번 돌렸다). 묶음에는 이 에픽 밖 실패 14건이 base 부터 있어 TC-009 (나) 는 그것들이 풀리기 전에는 green 이 되지 못한다.

**리뷰(1회차, 차단 0)**:

- 확인필요 「TC-003 이 기본 5초 한도로 돈다」: `vi.setConfig({ testTimeout: 120_000 })` 을 더했다(`c1663a95`).
- 확인필요 「빨간 TC 의 첫 실패가 의도한 관측인지」: 위 V3 리포트 넷째 줄로 확인했다.
- 확인필요 「`typeKeyOfResult` 의 P2 경로」: 임시 탐침에서 P1·P2 모두 유형 키 하나로 풀렸다. 32개 제목끼리 낱말 끝이 겹치는지는 보지 않았다(겹치면 던져서 보인다).
- 확인필요 「TC-009 (나) 가 한 번도 안 돌았다」: 위 회귀 대조의 손 실행과 좁은 경로 탐침으로 갈음했다. 시험 안의 자식 전체 실행은 여전히 돌지 않았다.
- 제안 「TC-004 (4) 가 주석만으로 통과한다」: 주석을 걷은 글에서 호출 꼴을 찾게 고쳤다(`c1663a95`).
- 제안 가운데 고치지 않은 것: TC-010 의 `section` 값을 누른 구획과 묶기(토글에서 구획 키를 읽는 길이 구현에 기댄다), TC-012 가 제품을 글자로 넘기는 것(앞 에픽 TC 의 길 그대로다), `task3-pastel.test.ts` 머리 주석의 옛 문장(이 task 가 바꾼 줄이 아니다).

## N. Notes

- 착수 지점: 50de232a
- stack_references: `~/.ai-config/references/ui-quality.md`. 이 task 는 화면을 바꾸지 않아 UI 명세 표를 두지 않았다.
- 골든 값: 대조용 예상은 `result` 88·88, `typePage` 180·180, `match` 56·56 두 개, `art_version` `bd99a8e23e` 다. 뽑은 값이 다르면 원인을 먼저 본다.
- 공통 머리(`beforeAll`·`beforeEach`)에서 다른 task 가 채울 값(새 Key·새 진입점)을 단언하지 않는다. `beforeEach` 는 `resetFixtureWorld()` 만 부른다. 각 TC 가 자기 전제를 자기 안에서 본다.
- 앞 에픽 골든 HTML 19개와 seo-geo-aeo 둘은 이 task 가 손대지 않는다. TC-009 (가) 의 red 가 그 목록이다.
- PR 발견 목록에 옮길 것: 골든 `source_commit`·`extracted_by`, `legacyTypeArtSha256` 97개 때문에 TC-002 (1) 을 둘로 나눈 일, TC-005 의 유형 해설 HTML 출처, CIC-0002 얕은 checkout, V1 이 인수 시험을 덮지 않는 일, regression-after 기준 해시 연쇄 가능성.
