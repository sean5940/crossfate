<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: omikuji-draw-i3
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 열여섯의 인수 테스트와 env 시험, 앞 증분 인수 시험 걷기, ad-open-global TC-009 되돌리기

## 판정 요약

- 만드는 것: `test/acceptance/omikuji-draw-i3/` 에 TC 열여섯을 담은 시험 파일 아홉과 env 시험 둘과 도우미 열하나를 새로 쓴다. 앞 증분 `omikuji-draw-i2/` 에서는 시험 파일 일곱과 안 쓰는 도우미 둘을 `git rm` 으로 지운다. 남는 시험 셋(`task1-shared-page.test.ts`·`env.test.ts`·`env.test.tsx`)과 도우미에서는 TC-004 `it` 와 불태우기 줄을 뺀다. ad-open-global TC-009 머리 단언은 PR #679 이전 꼴로 되돌린다. `apps/web/**` 는 읽기만 한다.
- 지금 판정할 것:
  1. `checkoutFlowScreenElement` 확인(task Notes 멈춤 조건): 있다. `apps/web/components/global-launch/__tests__/sale-screens.tsx:157` 에 `export function checkoutFlowScreenElement(input: CheckoutFlowScreenInput): Promise<JSX.Element>` 가 있다. `integration_test/acceptance/epic-20261102/support/checkout-flow.ts:174` 의 `mountFlow` 가 이것을 부른다. 앞 증분 TC-019 도 `mountFlow` 로 썼다. `spec_gap` 이 아니다.
  2. batch 를 권장 6개가 아니라 9개로 나눴다. 권장 꼴은 batch 1 이 도우미 열과 env 시험 둘을 함께 받아 파일 5개 상한을 넘는다. 상세는 3절이다. TC 파일 셋씩 묶은 batch 3~5 는 200줄을 넘는다(리스크 1).
  3. ad-open-global 되돌림 꼴: PR #679 의 두 커밋이 같은 줄을 건드렸다. `1150725e` 가 `HEAD_ALLOWED_KEYS` 를 더했고 `6845518b` 가 그 줄을 정렬 비교로 바꿨다. task 문구(「`REWARD_EVENT_PARAMS` 를 그대로 견줌」)대로 `1150725e` 이전 글자인 `expect(PARAMS[name], …).toEqual(REWARD_EVENT_PARAMS[name])` 로 되돌린다. 정렬 비교와 그 주석도 함께 사라진다. 정렬 비교를 남기려면 `REWARD_EVENT_PARAMS` 를 정렬해 견주는 꼴이 된다. 두 꼴 모두 TASK-1 머지 뒤 green 이다.
  4. 남는 i2 env 시험 줄 빼기 범위: 불태우기 전용 `it` 하나(`confirmBurn`)는 통째로 지운다. 불태우기 줄이 섞인 `it` 넷(홀더·시험 세계 시드·`drawReq`/`burnReq`·`pd`·가짜 서버 주소)은 그 줄만 빼고 이름의 불태우기·광고 모드 말도 뺀다. 공유 페이지 TC-007 의 `03.burned_title` 걸러내기와 `pd(world, token, "pay")` 의 모드 인자도 뺀다. task 는 V4 `rg` 세 낱말만 적었다. 그러나 TASK-1 이 `burn.ts`·`burn-store.ts` 를 지우면 그 import 와 `vi.mock` 이 남은 시험을 import 오류로 깨므로 모듈 import 와 `vi.mock` 도 뺀다.
  5. 첫 증분 `redirect` 단언: `test/acceptance/omikuji-draw/`·`integration_test/acceptance/omikuji-draw/` 에서 `redirect`·`NEXT_REDIRECT`·`isRedirectError`·`renderOmikujiResultPage` 를 Grep 했다. 단언은 0건이고 `support/router.ts:50` 주석 한 줄만 걸린다. 걷을 것이 없다.
  6. 다른 인수 시험 점검: `omikuji_burn`·`OMIKUJI_BURN`·`seedOmikujiBurn`·`burnCopy` 를 `test/` 와 `integration_test/` 에서 Grep 하면 `omikuji-draw-i2/` 여섯 파일뿐이다. `reward_*` 를 쓰는 파일은 i2 둘과 ad-open-global 둘(`task2-events.test.tsx`·`support/constants.ts`)이다. 처리방침 판 목록을 견주는 `epic-20261102`·`global-launch` 등은 판 목록과 시행일이 그대로라(ADR 2.8) 고칠 것이 없다. batch 9 가 전체 실행으로 한 번 더 본다.
  7. TC-016 `MINOR_SENTENCES`: `impl/TASK-0a.md` (나)의 세 줄을 배열 상수로 둔다. 소제목 `만 14세 미만 아동`, 문장 `만 14세 미만의 생년월일로는 결과를 만들지 않고 저장하지도 않습니다.`, 문장 `만 14세 미만 아동의 법정대리인도 같은 권리를 행사할 수 있습니다.` 이다. 현재 `KR.ko.json` 에 `14세` 가 0건이라 TC-016 은 통과한다.
  8. V4 의 `rg` 는 무인 권한에서 막힐 수 있어 Grep 도구로 센다. 커밋된 검사 스크립트가 없어도 `static` 으로 배정한 것은 TASK-0a 선례를 따른다.
- 남은 위험: V3 의 새 실패 둘(ad-open-global TC-009 머리와 i2 TC-020 여덟 칸)은 TASK-1 머지 전까지 red 이다. CIC-0002 는 비필수라 정상이다. 열 TC 가 스텁 위에서 assertion 으로만 red 가 되는지는 시험을 써 봐야 알 수 있다(리스크 2). 가짜 타이머와 `reveal` 을 쓰는 시험이 느려 간헐 시간 초과가 날 수 있다. V4 의 static 검사는 저장소에 남지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 쓰기 범위는 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 문서뿐이다. `apps/web/**` 는 시그니처와 export 이름만 보고 구현 본문은 읽지 않는다. 막히면 시험을 고쳐 맞추지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- A2: i3 도우미는 i2 `support/` 를 import 하지 않고 복사해 i3 꼴로 고친다. i2 `support/` 는 다음 증분이 지울 수 있어야 한다. 첫 증분 `test/acceptance/omikuji-draw/support/browser-doubles.ts` 와 앞 에픽 도우미(`epic-20261102/support/*`·`open-to-unlock/support/*`·`global-launch/support/*`)는 i2 가 하던 대로 import 한다.
- A3: `vi.mock` 키는 i2 꼴을 따른다. 루트 `node_modules` 에 `next`·`server-only` 가 없어 `@/node_modules/server-only/index.js`·`@/node_modules/next/font/local/index.js`·`@/node_modules/next/headers.js`·`@/node_modules/next/navigation.js` 로 건다(`apps/web` 의 `@` 별칭). 기본 export 진입점은 `getDrawStore` 만 홀더 세계로 바꾼다(TASK-0a (바)).
- A4: V4 의 두 집합 때문에 글자를 조심한다. i3 폴더 안 모든 글(주석 포함)에서 `TC-omikuji-draw-i3-NNN` 은 001~016 만 쓴다. device TC 번호는 쓰지 않는다. i2 폴더에는 지운 TC 번호(`i2-001~006·008·009·010~012·014~019`)와 `seedOmikujiBurn`·`OMIKUJI_BURNED_PREVIEW_PATH`·`world.burns` 가 주석에도 남지 않게 한다.
- A5: 이름 규칙은 task 와 같다. 테스트 이름 앞머리는 TC-ID 이고 env 는 `env:` 다. 저장소 둘을 도는 TC(001·005·008·012)는 `describe.each(DB_KINDS)` 로 끝에 `(sqlite)`·`(file)` 을 붙인다. 파일 머리에 node 는 `// @vitest-environment node` 를 둔다. jsdom 은 `// @vitest-environment jsdom` 과 `@vitest-environment-options {"url": "https://crossfate.app/"}`(i2 `env.test.tsx` 와 같다)를 둔다.
- A6: red-first 규약. 스텁이 던지거나 null 을 내는 호출(`resolveOmikujiResultPage`·`buildShareImageSpec`·`renderShareImage` 등)은 `settle`/`expectOk`/`outcomeOf` 로 감싸 값으로 받는다. 요소를 쓰기 전에 `expect(el).not.toBeNull()` 이나 개수 단언을 둔다. 그래야 `TypeError`·import 오류가 아니라 assertion 으로 실패한다. 머리 단언은 그 TC 가 쓰는 0a 값만 견준다(`plan-qa-07`).
- A7: 새 화면을 띄우거나 결함을 고치는 task 가 아니라 컨테이너 대안 비교와 근본 원인 표는 뺐다. graphify MCP 는 이 worktree 에서 막혀 영향 범위를 Read·단일 경로 Grep·qmd 로 확인했다. 출처 칸은 `read` 다.

## 2. 영향 파일

신규 파일 경로는 이 문서가 정한 위치이고 나머지는 모두 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/omikuji-draw-i3/support/constants.ts` | 신규 | 독립 상수(i2 `constants.ts` 에서 복사). Key 머리 셋, `SHARE_QUERY`, `T_OLD`·`DAY_OLD`·`CUTOFF`, `BIRTH_TEXT`·`WISH_TEXT`, 단계와 흉 문구 기준, `AD_HOST_RE`. 불태우기 상수(`URGE_TERMS`·`FATE_TERMS`·`TIME_RE`)는 뺀다 | read |
| `test/acceptance/omikuji-draw-i3/support/helpers.ts` | 신규 | `norm`·`squash`·`pathOf`·`shareIdOf`·`leaks`·`firstSentence`·`cookieOf`·`pd(world, token)`·`drawReq`·`rk`, `settle`·`expectOk`·`outcomeOf`·`dayPlus`·`kstTime`·`findSeed`·`allByKey`·`textOf`·`tabbable` | read |
| `test/acceptance/omikuji-draw-i3/support/world.ts` | 신규 | `makeWorld`(파일 세계 접두 `omikuji-i3-<pid>-`)·`seed`·`sid`·`DB_KINDS`·`disposeWorlds`. `burns` 를 만지지 않는다 | read |
| `test/acceptance/omikuji-draw-i3/support/modules.ts` | 신규 | `nextFontModule`·`sqliteD1NodeOnlyModule`·`holder`·`nextHeadersModule`·`drawStoreModule`. `burnStoreModule` 은 없다 | read |
| `test/acceptance/omikuji-draw-i3/support/html.ts` | 신규 | `renderHtml`(`renderToStaticMarkup` 문자열을 `JSDOM` 으로 읽어 `[data-ux-key]` 로 찾는다). i2 `html.ts` 복사 | read |
| `test/acceptance/omikuji-draw-i3/support/legal.ts` | 신규 | `sectionText`·`leadText`·`linksBeforeFirstH2`(i2 `task1.ts` 에서 복사. TC-015·016 몫) | read |
| `test/acceptance/omikuji-draw-i3/support/ga4.ts` | 신규 | `installGa4`·`userParams`·`resetGa4`와 `renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` 다시 내보내기 | read |
| `test/acceptance/omikuji-draw-i3/support/navigation.ts` | 신규 | `next/navigation` 대체와 이동 기록. i2 와 달리 `pushSpy` 를 export 하고 `pushed()` 를 더한다. TC-003 의 「이동한 경로」 가 `replace`·`push`·`location.assign` 을 모두 받기 때문이다 | read |
| `test/acceptance/omikuji-draw-i3/support/fake-server.ts` | 신규 | 발급 경로만 처리하는 가짜 서버. 모드 `hold`·`offline`·`drop` 과 `requests`·`token()`·`release()`·`pending()`·`restore()`. 불태우기 경로와 `mode` 인자는 없다 | read |
| `test/acceptance/omikuji-draw-i3/support/browser.ts` | 신규 | jsdom 대역. i2 `browser.ts` 에 클립보드·시스템 공유·내려받기 대역(i2 `task2.ts` 에서 복사)과 광고 요청 감시(`script[src]`·`fetch` 주소·`window.googletag`)를 더한다. 새 대역은 `trackRestore` 로 걷어 `resetWidgetWorld()` 한 번에 걷힌다 | read |
| `test/acceptance/omikuji-draw-i3/support/ui.ts` | 신규 | `renderPanel`·`renderResult`(`resolveOmikujiResultPage` 기반)·`press`·`pause`·`until`·`flush`·`advanceMs` | read |
| `test/acceptance/omikuji-draw-i3/env.test.ts` | 신규 | node env 시험(`env:` 앞머리) | read |
| `test/acceptance/omikuji-draw-i3/env.test.tsx` | 신규 | jsdom env 시험(`env:` 앞머리) | read |
| `test/acceptance/omikuji-draw-i3/task1-server.test.ts` | 신규 | TC-004·008·012(node) | read |
| `test/acceptance/omikuji-draw-i3/task1-events.test.tsx` | 신규 | TC-011·013(jsdom) | read |
| `test/acceptance/omikuji-draw-i3/task1-sound.test.tsx` | 신규 | TC-014(jsdom) | read |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` | 신규 | TC-001·005(node) | read |
| `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` | 신규 | TC-003(jsdom) | read |
| `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` | 신규 | TC-002·009(jsdom) | read |
| `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` | 신규 | TC-006·007(jsdom) | read |
| `test/acceptance/omikuji-draw-i3/task3-events.test.tsx` | 신규 | TC-010(jsdom) | read |
| `test/acceptance/omikuji-draw-i3/task3-legal.test.ts` | 신규 | TC-015·016(node) | read |
| `test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx` | 삭제 | i2 TC-002·012 | read |
| `test/acceptance/omikuji-draw-i2/task2-draw-server.test.ts` | 삭제 | i2 TC-001·006·018 | read |
| `test/acceptance/omikuji-draw-i2/task2-events.test.tsx` | 삭제 | i2 TC-014·015 | read |
| `test/acceptance/omikuji-draw-i2/task2-result.test.tsx` | 삭제 | i2 TC-003·005 | read |
| `test/acceptance/omikuji-draw-i2/task3-burn-server.test.ts` | 삭제 | i2 TC-008~011 중 서버 몫(옮기지 않는다) | read |
| `test/acceptance/omikuji-draw-i2/task3-burn-ui.test.tsx` | 삭제 | i2 TC-008~011 중 화면 몫(옮기지 않는다) | read |
| `test/acceptance/omikuji-draw-i2/task1-events.test.tsx` | 삭제 | i2 TC-016·017·019 | read |
| `test/acceptance/omikuji-draw-i2/support/task2.ts` | 삭제 | 지워질 시험만 쓴다(Grep 호출처 `task2-*` 넷) | read |
| `test/acceptance/omikuji-draw-i2/support/task3.ts` | 삭제 | 지워질 시험만 쓴다(Grep 호출처 `task2-events`·`task3-burn-ui`) | read |
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` | 수정 | TC-004 `describe` 와 그것만 쓰던 import 를 걷는다. `burn-store` 모듈 대체·`03.burned_title` 걸러내기·`pd(…, "pay")` 인자를 뺀다. TC-020 `VIEW_KEYS` 에서 `burned` 를 뺀다(여덟 칸). 머리 주석의 지운 TC 번호도 뺀다 | read |
| `test/acceptance/omikuji-draw-i2/env.test.ts` | 수정 | 불태우기 줄과 `it` 정리(판정 요약 4) | read |
| `test/acceptance/omikuji-draw-i2/support/helpers.ts` | 수정 | `burnReq`·`OMIKUJI_BURNS_ENDPOINT` import·`AdMode`·`pd` 의 `mode` 인자 제거 | read |
| `test/acceptance/omikuji-draw-i2/support/fake-server.ts` | 수정 | 불태우기 두 경로·`mode`·`monetizationConfig`/`adModeEnv`/`burn` import·머리 주석 제거 | read |
| `test/acceptance/omikuji-draw-i2/support/modules.ts` | 수정 | `burnStoreModule` 과 머리 주석의 `burn-store` 줄 제거 | read |
| `test/acceptance/omikuji-draw-i2/support/world.ts` | 수정 | `confirmBurn`·`seedOmikujiBurn` import 와 재내보내기 제거 | read |
| `test/acceptance/ad-open-global/task2-events.test.tsx` | 수정 | 84~86행(주석과 `HEAD_ALLOWED_KEYS`)을 지우고 `expectHead` 의 비교를 `1150725e` 이전 꼴로 되돌린다. 94·193·200·245·249행의 다른 `surface` 줄은 둔다 | read |

**손대지 말 것**: `apps/web/**` 전부, `.github/`, `ultra.config.json`. 첫 증분 `test/acceptance/omikuji-draw/`·`integration_test/acceptance/omikuji-draw/` 의 TC-omikuji-draw-001~004·007 시험(`redirect` 단언이 없어 걷을 것도 없다). 남기는 i2 TC-007·013·020 의 불태우기 밖 단언. i2 `env.test.tsx`(불태우기 심볼이 없다. `burn-x` 는 광고 드라이버 customData 글자라 둔다). i2 `support/browser.ts`·`ga4.ts`·`html.ts`·`navigation.ts`·`task1.ts`. ad-open-global 의 상세 풀이 이벤트와 SSV 갈래 기대값. seo-geo-aeo·type-intro-pages-32·llms.txt·등록표·처리방침 판 목록 시험. 골든 파일(없다).

## 3. Commit 로드맵

batch 마다 그 batch 시험을 `corepack pnpm test <그 파일>` 로 돌린다. 인수 경로는 `tsconfig` 와 eslint 밖이라 `typecheck`·`lint` 가 이 task 를 덮지 않는다. 착수 전에 한 번 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile.json=/tmp/omikuji-i3-0d-base.json` 을 돌려 base 실패 목록을 받아 둔다(V3 비교 기준). 지우는 batch 6 이 TC 를 쓰는 batch 3~5 뒤라 i2 원천을 먼저 읽을 수 있다. 이 task 는 결함 종류 다섯의 단위 테스트가 아니라 인수 테스트 작성이라 신규 시험 파일이 곧 batch 의 포함 파일이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | node 공용 도우미와 env 시험 | `support/constants.ts` · `helpers.ts` · `world.ts` · `modules.ts` · `env.test.ts` | `corepack pnpm test test/acceptance/omikuji-draw-i3/env.test.ts` 통과 1 이상 실패 0 건너뜀 0 |
| 2 | jsdom 도우미와 env 시험 | `support/ga4.ts` · `navigation.ts` · `fake-server.ts` · `browser.ts` · `env.test.tsx` | `corepack pnpm test test/acceptance/omikuji-draw-i3/env.test.tsx` 같은 기준 |
| 3 | TASK-1 몫 TC(004·008·011~014) | `task1-server.test.ts` · `task1-events.test.tsx` · `task1-sound.test.tsx` · `support/html.ts` · `support/ui.ts` | 파일별 실행. 004·011·012·013 통과 008·014 assertion 실패 |
| 4 | TASK-2 몫 TC(001·002·003·005·009) | `task2-result-server.test.ts` · `task2-result.test.tsx` · `task2-draw-panel.test.tsx` | 파일별 실행. 다섯 모두 assertion 실패 |
| 5 | TASK-3 몫 TC(006·007·010·015·016) | `task3-share.test.tsx` · `task3-events.test.tsx` · `task3-legal.test.ts` · `support/legal.ts` | 파일별 실행. 006·007·010 assertion 실패 015·016 통과 |
| 6 | 앞 증분 시험 파일 걷기 | i2 시험 일곱과 `support/task2.ts`·`task3.ts` 를 `git rm` | 남은 i2 시험(`task1-shared-page`·`env.test.ts`·`env.test.tsx`)이 import 오류 없이 돈다. 첫 증분 `redirect` Grep 0건 재확인 |
| 7 | 남는 공유 페이지 시험 정리 | `omikuji-draw-i2/task1-shared-page.test.ts` | 파일 실행. TC-007·013 통과. TC-020 은 `burned` 칸 때문에 red(V3 새 실패 1) |
| 8 | 남는 i2 env 시험과 도우미의 불태우기 줄 빼기 | i2 `env.test.ts` · `support/helpers.ts` · `fake-server.ts` · `modules.ts` · `world.ts` | i2 `env.test.ts`·`env.test.tsx` 통과. i2 폴더 Grep 두 검사 0줄 |
| 9 | ad-open-global TC-009 되돌리기와 전체 확인 | `ad-open-global/task2-events.test.tsx` | CIC-0002 명령 전체 실행(base 보고서와 비교)과 `gate_verify.sh` |

batch 메모(워커가 쓸 때 보는 자리).

- **batch 1·2**: `vi.mock` 은 호이스팅 때문에 시험 파일 머리에 직접 건다. `modules.ts` 머리 주석에 줄을 적어 둔다. env 시험이 보는 것은 task 2절 env 항목 그대로다. `env.test.ts` 는 ci.yml 의 CIC-0001 제외 패턴이 i3 파일 경로를 거르는지, `server-only`·`next/font/local` 대체, `sqliteD1()` 의 `omikuji_draw_shares`, 세 `db` 시험 세계 생성과 해제(`WORLD_ROOT_PREFIX` 개수), `next/headers` 대체, 순수 도우미(`pd`·`drawReq`·`shareIdOf`·`leaks`·`squash`)를 본다. `env.test.tsx` 는 `stubMonetizationMode`·`renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` import, `next/navigation` 대체, `IntersectionObserver`·`localStorage`·`sessionStorage`·`play`·`vibrate`·`clipboard`·`share`·캔버스 대역을 놓았다 걷으면 원래 값이 돌아오는지, 가짜 서버 세 모드를 본다. 구현이 채워진 뒤에도 통과해야 하므로 스텁 값에 기대는 단언은 두지 않는다.
- **원천과 TC 별 red-first 계획**(원문은 `context/TASK-N.md` 3절). 첫 실패 칸은 스텁 위 예상이다. 쓴 뒤 실제 값으로 PR 본문에 한 줄씩 적는다.

| TC | 파일 | 옮겨 쓸 i2 원천 | 머리 단언(0a 값) | 스텁 위 첫 실패 단언 |
|---|---|---|---|---|
| 004 | task1-server | i2-004(`task1-shared-page`) | `HYUNG_FORBIDDEN_TERMS` 가 `ANXIETY_TERMS`·`PUSH_TERMS` 열아홉을 담음 | 없음(통과) |
| 008 | task1-server | i2-006(`task2-draw-server`) | `SHARE_ID_PATTERN`·`SHARE_ID_MAX_ATTEMPTS`=3·`OMIKUJI_SHARE_QUERY` | (4) `view` 키에 `burned` 가 있음. (1)(2)(3)(5)는 통과 |
| 011 | task1-events | i2-016(`task1-events`) 재 상태 갈래 뺌 | `ANALYTICS_EVENT_PARAMS.omikuji_shared_view` | 없음(통과) |
| 012 | task1-server | i2-018(`task2-draw-server`) | `OMIKUJI_VISITS`·`RETURN_WINDOW_DAYS` | 없음(통과) |
| 013 | task1-events | i2-019(`task1-events`) | 없음 | 없음(통과) |
| 014 | task1-sound | i2-012(`task2-draw-panel`) | `SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`(`.wav`)·`soundToggle` 문구 | (가) `01.sound_toggle` 이 0개(`SoundToggle` 스텁) |
| 001 | task2-result-server | i2-001(`task2-draw-server`) | `REQUEST_KEY_PATTERN`·`findSeed` | (3) `out.kind` 가 `found` 아님. (1)(2)는 통과 |
| 005 | task2-result-server | 없음(신규) | 문구 셋 | (가) `02.not_found_title` 0개. (바) 기본 export 의 404 는 통과 |
| 003 | task2-result | i2-003 + 광고 모드 | `INK_ALT`·`sajuCta`·`PRICE_RE`·`AD_HOST_RE` 양성 대조·`stubMonetizationMode('ad')` | 첫 렌더의 `out.kind` 가 `found` 아님 |
| 002 | task2-draw-panel | i2-002 | 문구 넷(`waiting`·`failOffline`·`failServer`·`retry`) | (가) `01.waiting_message`(i3 Key) 0개. 패널이 옛 Key 를 단다 |
| 009 | task2-draw-panel | i2-014(`task2-events`) | `ANALYTICS_EVENT_PARAMS.omikuji_draw` | (가) 결과 첫 렌더가 `found` 아님. 패널 단계 0건 단언은 통과 |
| 006 | task3-share | i2-005(`task2-result`) | 문구 다섯 | (1) `renderShareImage` 스텁이라 `fillText` 글에 `중운` 없음(호출은 `expectOk` 로 감쌈) |
| 007 | task3-share | 없음(신규) | 문구 둘 | 결과 렌더가 `found` 아님 또는 `02.copy_link` 0개 |
| 010 | task3-events | i2-015(`task2-events`) + i2-017 값 표 | 이벤트 표와 값 표 | (2) `02.save_image` 0개. (1)(8)은 통과 |
| 015 | task3-legal | i2-013(`task1-shared-page`) | `legalEditionHref` 의 `pathOf` | 없음(통과) |
| 016 | task3-legal | 없음(신규) | `MINOR_SENTENCES` 가 비지 않고 `만 14세` 를 담음 | 없음(통과). red 면 남은 문장과 자리를 PR 본문에 적는다 |

- 공통 규칙: 결과 화면은 `resolveOmikujiResultPage` 를 `outcomeOf` 로 감싸 부른다. `found` 단언을 먼저 하고 그다음에 렌더한다. `not_found` 요소는 스텁이 `<></>` 라 그려도 던지지 않는다. 기본 export(`OmikujiResultPage`·`OmikujiDrawPage`)는 `holder.world` 와 `holder.token` 을 정한 뒤에 부른다. 결과 라우트의 404 는 오류 `digest`(`NEXT_HTTP_ERROR_FALLBACK;404`)로, 리디렉트는 `NEXT_REDIRECT` 시작으로 가린다(`outcomeOf`). 시계를 안 받는 진입점은 `vi.useFakeTimers({ toFake: ["Date"] })` 와 `vi.setSystemTime` 으로 옮기고 끝에서 되돌린다. 파일 머리에서 `vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })`(렌더가 많은 jsdom 시험은 더 길게)와 `NEXT_PUBLIC_SITE_URL` 스텁·`unstubAllEnvs` 를 둔다.
- 머리 단언 한계: task2 파일은 소리 상수를 견주지 않고 task1 파일은 저장 이미지 값을 견주지 않는다. `ANALYTICS_EVENT_PARAMS` 의 뽑기 이벤트 값은 그것을 쓰는 TC 안에서만 본다.
- TC-013 은 i2 `task1-events.test.tsx` 머리의 `vi.mock` 열(`page-env` 의 `next/headers`·`next/navigation`·`next/cache`·`next/og`·`@/lib/db`·`@/app/actions`·`next/server` 와 `globalLaunchOnConfig`)과 019 본문을 그대로 옮긴다. TC-011 과 한 파일이라 둘이 같은 `vi.mock` 아래서 돈다.
- TC-010 (8)의 셋 밖 값 호출은 i2-017 의 값 표 규칙에서 `omikuji_burn_done`·`reward_*` 갈래를 빼고 옮긴다. TC-014 의 「들리는 재생」 은 `muted` 가 거짓이고 `volume > 0` 인 기록(`isAudible`)이다.
- TC-016: 세 줄을 `MINOR_SENTENCES` 로 두고 `.every((s) => s.includes('만 14세'))` 를 머리에서 본다. `impl/TASK-0a.md` (나)를 못 읽으면 `git show 8714abcb -- apps/web/i18n/legal` 의 지워진 줄에서 옮긴다.
- **batch 6**: `git rm` 으로 지운다(`rm` 은 막혀 있다). 지운 뒤 Grep 으로 `omikuji-draw-i2` 아래 `support/task2`·`support/task3` import 가 0줄인지 센다.
- **batch 7**: TC-004 `describe`(133~169행)를 걷는다. 그것만 쓰던 import(`OMIKUJI_MIN_VERSES_PER_GRADE`·`HYUNG_FORBIDDEN_TERMS`·`validateOmikujiVerses`·`ANXIETY_TERMS`·`PUSH_TERMS`·`PRICE_RE`·`HYUNG`, 다른 데서 안 쓰이면 `GRADES` 도)는 Grep 으로 확인해 뺀다. 62행 `burn-store` 모듈 대체, 237행 `|| name === key("03.burned_title")` 와 단언 메시지의 「재 상태 제목」, 102·315·361행 `pd(…, "pay")` 의 인자, 348행 `"burned"` 를 고친다. 머리 주석(3·5행)의 TC 번호 `004` 를 뺀다.
- **batch 8**: i2 `env.test.ts` 의 131·136·138행(`getOmikujiBurnStore`·`burnStoreModule`), 169행(`world.burns`), 181~191행(`confirmBurn` `it` 통째), 317·323~325행(`burnReq`), 331·336·339행(`pd` 의 `ad` 모드와 `config?.mode`), 431~446행(불태우기 주소. `other` 404 줄은 남긴다)과 import 와 51행 `vi.mock` 을 고친다. 도우미 다섯은 판정 요약 4 대로 고친다.
- **batch 9**: Edit 로 84~86행을 지우고 89~92행을 되돌린다. 전체 실행의 JSON 은 `/tmp/omikuji-i3-0d-after.json` 으로 받아 실패 이름을 base 와 견준다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 3, 4, 5 | integration | node 시험 `env.test.ts`·`task1-server`·`task2-result-server`·`task3-legal` 을 파일별로 돌린다. TC-001·005·008 은 assertion 실패 004·012·015·016 은 통과 env 는 통과 1 이상 실패 0 건너뜀 0 | `corepack pnpm test test/acceptance/omikuji-draw-i3` 에서 TC-omikuji-draw-i3-001·002·003·005·006·007·008·009·010·014 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-004·011·012·013·015·016 은 승인된 테스트 계획의 `baseline: green` 이라 통과다(TC-016 이 red 면 지금 판에 지운 문장이 남은 것이고 그것도 받는다. PR 본문에 남은 문장과 자리를 적는다). env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다. |
| V1 | 2, 3, 4, 5 | widget | jsdom 시험 `env.test.tsx`·`task1-events`·`task1-sound`·`task2-result`·`task2-draw-panel`·`task3-share`·`task3-events` 를 파일별로 돌린다. 002·003·006·007·009·010·014 는 assertion 실패 011·013 은 통과 | 같은 문구 |
| V2 | 3, 4, 5 | integration | 서버 TC 의 머리 단언(0a 값)은 통과하고 본문 단언(TC-008 (4) `burned` 키, TC-001 (3) `found`, TC-005 (가) not-found 요소)에서 실패한다. 첫 실패 단언은 TC 별로 다르게 둔다 | 실패한 TC 열이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언 가운데 TASK-0a 가 채운 값(새 문구 다섯·`SHARE_ID_MAX_ATTEMPTS`·`OMIKUJI_SHARE_QUERY`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·기존 문구 상수·`ANALYTICS_EVENT_PARAMS` 의 뽑기 이벤트)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다. |
| V2 | 3, 4, 5 | widget | 화면 TC 의 머리는 통과하고 본문(TC-014 (가) `01.sound_toggle`, TC-002 (가) `01.waiting_message`, TC-003·009 의 `found`, TC-006 (1), TC-007·010 의 요소 개수)에서 실패한다 | 같은 문구 |
| V3 | 6, 7, 8, 9 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 JSON 으로 받아 착수 전 base 보고서와 실패 이름을 견준다. 새 실패는 ad-open-global TC-009 머리와 i2 TC-020 키 집합 둘뿐이다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패가 둘뿐이다. ad-open-global TC-009 의 머리 단언(되돌린 기대값)과 TC-omikuji-draw-i2-020 의 view 키 집합 단언(`burned` 를 뺀 여덟 칸)이다. 둘 다 TASK-1 이 `surface` 키와 `burned` 칸을 걷으면 green 이 된다. TC-omikuji-draw-001~004·007 과 TC-omikuji-draw-i2-007·013, TC-020 의 나머지 단언은 통과한다. PR 본문에 새로 실패한 시험 이름과 첫 실패 단언을 적는다. |
| V4 | 6, 7, 8, 9 | static | Grep 도구로 센다(`rg` 는 무인 권한에서 막힐 수 있다). (a) i3 폴더에서 `TC-omikuji-draw-i3-[0-9]{3}` 의 집합이 001~016 과 같다. (b) i2 폴더에서 `TC-omikuji-draw-i2-0(0[1-6]\|08\|09\|1[0-2]\|1[4-9])` 가 0줄이다. (c) i2 폴더에서 `seedOmikujiBurn\|OMIKUJI_BURNED_PREVIEW_PATH\|world\.burns` 가 0줄이다. (d) `git diff --stat origin/epic/omikuji-draw-i3 -- apps` 출력이 비어 있다. 저장소에 커밋된 검사 스크립트는 없다(리스크 7) | `rg -o --no-filename "TC-omikuji-draw-i3-[0-9]{3}" test/acceptance/omikuji-draw-i3 \| sort -u` 의 집합이 frontmatter `authors` 열과 같다. `rg -n "TC-omikuji-draw-i2-0(0[1-6]\|08\|09\|1[0-2]\|1[4-9])" test/acceptance/omikuji-draw-i2` 가 0줄이고 `rg -n "seedOmikujiBurn\|OMIKUJI_BURNED_PREVIEW_PATH\|world\.burns" test/acceptance/omikuji-draw-i2` 가 0줄이다. `git diff --stat epic/omikuji-draw-i3 -- apps` 출력이 비어 있다. |
| V5 | 9 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i3` 의 install·test(인수 제외)·typecheck·lint·build 가 green 이다. `~` 를 절대 경로로 풀지 않는다 | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |

## 5. 리스크·트레이드오프

- 리스크 1: 줄 수. batch 3~5 는 TC 파일 셋씩이라 200줄을 넘는다. 대부분 i2 시험에서 옮긴 줄이다. 대응은 5개 파일 상한을 지키고 리뷰는 옛 파일과 견주게 하는 것이다. 파일마다 나누면 batch 가 열일곱이 된다.
- 리스크 2: 스텁 위 red 가 `TypeError` 나 시간 초과로 새는 것. 대응은 A6 의 감싸기와 요소 개수 단언을 앞에 두는 것이다. batch 마다 실패 메시지를 읽어 확인한다. 스텁이 예상과 달리 요소를 내면(예: `OmikujiShareBox` 가 null 이 아님) 첫 실패 칸을 실제 값으로 고쳐 적는다.
- 리스크 3: V3 비교 기준. 앞 증분 TC 중 base 에서 이미 red 인 것이 많았다(TASK-0a 기록 74건). 대응은 착수 전 base 보고서를 만들고 새로 깨진 이름만 세는 것이다. 같은 `store.json` 을 쓰는 시험이 병렬로 거짓 실패하면 그 파일만 단독으로 다시 돌려 가른다. open-to-unlock brief 대조 시험 2건은 base 부터 red 라 회귀로 세지 않는다.
- 리스크 4: `vi.mock` 키를 `next/font/local` 처럼 줄여 쓰면 루트 `node_modules` 에 `next` 가 없어 import 오류가 난다. 대응은 A3 이다.
- 리스크 5: TASK-1 이 `burn.ts`·`burn-store.ts`·`world.burns`·`mode` 인자를 걷을 때 i2 와 i3 시험이 깨지지 않아야 한다. 대응은 batch 6~8 이 i2 의 import 와 `vi.mock` 까지 빼고 i3 는 처음부터 참조하지 않는 것이다(batch 9 Grep).
- 리스크 6: 복사한 i2 도우미가 같은 뜻으로 두 곳에 남는다. 대응은 다음 증분이 i2 를 지울 때 i3 가 독립이라는 점이다.
- 리스크 7: V4 의 static 검사는 Grep 으로 세는 일회성이다. 대응은 결과를 PR 본문에 옮기는 것이다.
- fan-in 확인: graphify 는 worktree 에서 막혀 skip 했다. 이 task 는 export 된 심볼을 고치지 않는다. 시험 파일을 새로 쓰거나 지우고 시험 도우미를 고칠 뿐이다. 대신 `omikuji-draw-i2/support`·`support/task[23]` 를 저장소 전체에서 Grep 했다. 지우는 `task2.ts` 의 호출처는 지워질 `task2-*` 넷이고 `task3.ts` 의 호출처는 `task2-events`·`task3-burn-ui` 다. 같은 Grep 이 이 호출처를 실제로 찾았으니 남는 시험의 호출처 0 은 대조군이 있는 결과다. 고치는 i2 도우미 다섯도 i2 폴더 밖 호출처가 없다(`.planning` 문서만 걸렸다).
- 트레이드오프: i3 도우미를 복사하면 줄이 늘지만 i2 삭제와 독립으로 진행된다.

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
| 1 | V1(env 몫) 충족 · integration test/acceptance/omikuji-draw-i3/env.test.ts (통과 33 · 실패 0 · 건너뜀 0, 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green`). 래퍼는 `--only` 로 이 파일을 돌렸고 맨 명령 대체는 쓰지 않았다. 나머지 V(TC 열여섯의 red 판정)는 batch 3~5 몫 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 `test/acceptance` 새 파일만 쓰며 export 된 앱 심볼을 고치지 않는다 | 판별자: env 시험이 도우미를 실제로 부르는지. `DB_KINDS` 기대값을 일부러 틀리게 고쳐 돌리자 1건 실패(32 통과)로 red 가 됐고 되돌린 뒤 33건 green. 임시 변경은 Edit 로 넣고 되돌렸다 | 테스트: test/acceptance/omikuji-draw-i3/env.test.ts ← V1 — 케이스 33개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (제품 판정이 아니라 시험 환경과 도우미가 서는지 보는 확인 시험이라 결함 종류 다섯에 해당하지 않는다. V1 의 env 기준이 근거다)<br>테스트 이름: 제목 33개 대조, `가른다` 가 든 제목 1개 → `나눈다` 로 고침. 앞머리는 모두 `env:` 이고 TC-ID 글자는 쓰지 않았다<br>케이스 판단: 시나리오 33개 = 케이스 33개, `it.each` 셋(sqlite·file·memory)은 저장소 구현마다 한 시나리오로 셌다. 삭제·합침 없음<br>주석 문체: 직역·의인화·자리 0건 (Grep 으로 `덮는`·`가른`·`흘려`·`집는`·`붙잡`·`자리` 0줄 확인) |
| 2 | V1(env 몫) 충족 · widget test/acceptance/omikuji-draw-i3/env.test.tsx (통과 38 · 실패 0 · 건너뜀 0). 래퍼 `--only` 로 돌렸고 끝 줄 `GATE_PARTIAL_RESULT=green`. env 두 파일을 함께 돌린 마지막 회차도 green(files=2). 맨 명령 대체는 쓰지 않았다. 나머지 V(TC 의 red 판정)는 batch 3~5 몫 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 `test/acceptance` 새 파일만 쓰며 export 된 앱 심볼을 고치지 않는다 | 판별자: 새 도우미가 실제 동작을 보는지. 첫 회차에서 광고 요청 감시가 앞 시험이 문서에 남긴 script 를 세고 drop 시험이 content-type 없는 요청으로 발급 0건을 본 두 건이 assertion(`toEqual`·`toHaveLength`)으로 실패했다(36 통과 · 2 실패). 감시 쪽은 감시 중 붙은 script 요소만 모으고 걷을 때 떼도록 고치고 시험 쪽은 헤더를 달아 38건 green. 임시 변경 없이 실제 실패 회차로 갈음한다 | 테스트: test/acceptance/omikuji-draw-i3/env.test.tsx ← V1 — 케이스 38개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (제품 판정이 아니라 시험 환경과 브라우저 대역이 서는지 보는 확인 시험이라 결함 종류 다섯에 해당하지 않는다. V1 의 env 기준이 근거다)<br>테스트 이름: 제목 38개 대조, 걸린 것 없음. 앞머리는 모두 `env:` 이고 TC-ID 글자는 쓰지 않았다<br>케이스 판단: 시나리오 38개 = 케이스 38개, 삭제·합침 없음. 대역마다 놓기와 걷기를 한 시험에 둔 것은 걷은 뒤 원래 값 복귀가 그 대역의 결과 하나이기 때문이다<br>주석 문체: 직역·의인화·자리 0건 (Grep 으로 `덮는`·`가른`·`흘려`·`집는`·`붙잡`·`자리`·연결어미 뒤 쉼표 0줄 확인). `constants.ts` 의 `PUSH_TERMS` 안 `불태우` 는 흉 문구 기준 낱말이라 남긴다 |
| 3 | V1(TASK-1 몫 TC) 충족 · integration `task1-server.test.ts`(TC-004 통과 2 · TC-012 통과 3 · TC-008 실패 4 통과 6)와 widget `task1-events.test.tsx`(TC-011 통과 4 · TC-013 통과 1)·`task1-sound.test.tsx`(TC-014 실패 5). 합계 25건 중 통과 16·실패 9·건너뜀 0·todo 0. 실패 9건 모두 `AssertionError`이고 import 오류·`TypeError`·시간 초과는 0건. 래퍼 `--only` 세 개 끝 줄 `GATE_PARTIAL_RESULT=red`(실패 이름과 사유로 판정, `GATE_REPEAT_STOP` 없음). baseline green TC(004·011·012·013)는 통과.<br>V2 충족 · 머리 단언(TASK-0a 값)은 통과하고 본문 단언에서만 실패하며 TC 별 첫 실패 단언이 다르다. TC-008 결과 보기 `(4) 첫 호출 보기에 든 불태우기·토큰·뽑기 ID 칸: expected [ 'burned' ] to deeply equal []`(sqlite·file 같음) / TC-008 공유 보기 `(6) 공유 보기 키 집합: expected [ Array(9) ] to deeply equal [ Array(8) ]`(같음) / TC-014 (가)(나)(다) `01.sound_toggle 개수: expected [] to have a length of 1 but got +0` / TC-014 (라) `(라) 들리는 재생 수: expected 0 to be greater than or equal to 1` / TC-014 (마) `(마) 남은 횟수 3 의 01.sound_toggle 개수: expected [] to have a length of 1 but got +0`. 3절 예상과 다른 점: 008 은 (4)와 (6) 두 칸에서 실패했고 014 (라)는 토글 없이도 패널이 렌더돼 소리 단언에서 첫 실패 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 `test/acceptance` 새 파일만 쓰며 export 된 앱 심볼을 고치지 않는다 | 판별자: 스텁 위 첫 실패 단언이 3절 예상 칸과 같은지(시험 작성 task 라 제품 판정을 깨는 역변이 대신 스텁 위 실패로 갈음). 임시 변경은 쓰지 않았다. 판별 결과: TC-014 (가)(나)(다)(마)와 TC-008 (4)·(6)은 예상 칸에서 assertion 실패, TC-014 (라)는 예상(토글 0개)과 달리 소리 단언에서 실패, TC-004·011·012·013 은 스텁 위에서도 통과 | 테스트: test/acceptance/omikuji-draw-i3/task1-server.test.ts ← V1·V2 — 케이스 15개 / 경계값 3(TC-012 의 7일 창 앞뒤 `drawVisit` 순수 함수 판과 두 저장소 판)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (나머지 12개는 TC-004 문구 풀 규칙 둘과 TC-008 공유 ID·공유 주소 열 시험이라 결함 종류 다섯에 해당하지 않는다. 승인된 테스트 계획이 TC 로 못박은 인수 시험이고 근거는 V1 의 TC 통과·실패 기준이다)<br>테스트: test/acceptance/omikuji-draw-i3/task1-events.test.tsx ← V1·V2 — 케이스 5개 / 화면 동작 5(공유 페이지 보기 이벤트 4와 결제 화면 이벤트 1. 이벤트를 보낼지 가르는 판정은 「쓰지 않는 것」 대상이지만 이 에픽이 TC 로 못박은 인수 시험이라 남긴다)<br>테스트: test/acceptance/omikuji-draw-i3/task1-sound.test.tsx ← V1·V2 — 케이스 5개 / 화면 동작 5(토글 기본 꺼짐·소리와 진동이 나는 때·저장 값 유지·진동 없는 기기·소진 상태 조건부 렌더)<br>테스트 이름: 제목 25개 대조, 걸린 것 없음(연결어미 뒤 쉼표 2건과 헤더 주석 쉼표 문장 1건을 문장 나눔으로 고침). 앞머리는 모두 `TC-omikuji-draw-i3-NNN` 이고 008·012 저장소 판은 끝에 `(sqlite)`·`(file)`, 저장소를 쓰지 않는 012 순수 함수 판은 `(순수 함수)`<br>케이스 판단: 시나리오 25개 = 케이스 25개, 삭제·합침 없음. TC-008 은 원문 동작 (1)~(6)을 결과가 다른 다섯 시험(ID 부여·결과 보기·공유 주소·공유 페이지·공유 보기 키)으로 나눠 저장소마다 돈다. TC-014 는 원천 i2-012 의 다섯 시험을 그대로 옮겼고 (가)는 토글 모양과 무음을 한 시험에 둔다(토글이 있는 패널에서만 무음 단언이 뜻을 가지는 양성 대조)<br>주석 문체: 직역·의인화·자리 0건 (Grep 으로 `덮는`·`가른`·`흘려`·`집는`·`붙잡`·`자리` 0줄과 TC 번호 017·018 0줄 확인) |
| 4 | V1(TASK-2 몫 TC 다섯) 충족 · integration `task2-result-server.test.ts`(TC-001 실패 2 · TC-005 실패 14)와 widget `task2-result.test.tsx`(TC-003 실패 8)·`task2-draw-panel.test.tsx`(TC-002 실패 3 · TC-009 실패 4). 합계 31건 중 통과 0·실패 31·건너뜀 0·todo 0. 실패 31건 모두 `AssertionError` 이고 import 오류·`TypeError`·시간 초과는 0건. 래퍼 `--only` 세 개를 한 번에 돌려 끝 줄 `GATE_PARTIAL_RESULT=red`(`GATE_REPEAT_STOP` 없음). 다섯 TC 모두 실패하는 시험이 하나 이상이다.<br>V2 충족 · 머리 단언(TASK-0a 값)은 통과하고 본문 단언에서만 실패하며 TC 별 첫 실패 단언이 다르다. TC-001(sqlite·file 같음) `(3) 첫 렌더 out.kind: expected 'not_found' to be 'found'`(발급 (1)(2)와 뽑기 화면 남은 횟수 (4) 앞쪽은 통과) / TC-005 (가)(나)(다)(라)(마) `02.not_found_title 개수: expected [] to have a length of 1 but got +0`(라벨만 다름. (마)는 `2026-13-40 1` 인자부터) / TC-005 (바) `(바) not-found.tsx 02.not_found_title 개수: expected [] to have a length of 1 but got +0`(기본 export 두 호출의 404 판정은 통과) / TC-005 마지막 시험 `대조 호출 out.kind: expected 'not_found' to be 'found'`(행 수 `before - 1`·공유 행 불변은 통과) / TC-003 여덟 시험 모두 `결과 화면(2026-12-01 1) 판정 종류: expected 'not_found' to be 'found'` / TC-002 (가) `(가) 응답 전 01.waiting_message 개수: expected [] to have a length of 1 but got +0` / TC-002 (나) `(나) 끊긴 뒤 01.fail_message 개수: expected [] to have a length of 1 but got +0` / TC-002 (다) `(다) 서버가 실패한 뒤 01.fail_message 개수: expected [] to have a length of 1 but got +0` / TC-009 (가)(나)(라) `결과 화면(2026-12-01 N) 판정 종류: expected 'not_found' to be 'found'`(패널 단계 0건 단언은 통과) / TC-009 (다) `(다) 끊긴 뒤 01.fail_message 개수: expected [] to have a length of 1 but got +0`. 3절 예상과 다른 점: TC-005 는 여섯 경우를 시험 여섯과 마지막 합산 시험으로 나눠 저장소마다 7개씩 돌고 TC-009 (다)는 패널의 새 실패 Key 를 기다리므로 결과 렌더 앞에서 멈춘다 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 `test/acceptance` 새 파일과 시험 도우미(`support/browser.ts` 에 `watchGa4Fetch` 더함)만 쓰며 export 된 앱 심볼을 고치지 않는다 | 판별자: 스텁 위 첫 실패 단언이 3절 예상 칸과 같은지(시험 작성 task 라 제품 판정을 깨는 역변이 대신 스텁 위 실패로 갈음). 임시 변경은 쓰지 않았다. 판별 결과: TC-001 (3)·TC-005 (가)·TC-003·TC-002 (가)·TC-009 (가) 는 예상 칸에서 assertion 실패. TC-009 (다)와 TC-002 (나)(다)는 3절 예상에 없던 새 실패 Key 칸에서 실패. 원문대로 썼는데 스텁 위에서 TC 전체가 통과한 경우는 없다 | 테스트: test/acceptance/omikuji-draw-i3/task2-result-server.test.ts ← V1·V2 — 케이스 16개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(TC-005 토큰 없음·기록 없는 회차 판정은 두 저장소 판)·화면 동작 0 (나머지 14개 중 TC-001 둘은 재시도 멱등 발급과 새로고침 고정, TC-005 열둘은 찾을 수 없음 판정 여섯 경우와 합산이라 결함 종류 다섯에 바로 들지 않는다. 승인된 테스트 계획이 TC 로 못박은 인수 시험이고 근거는 V1·V2 의 TC 통과·실패 기준이다)<br>테스트: test/acceptance/omikuji-draw-i3/task2-result.test.tsx ← V1·V2 — 케이스 8개 / 화면 동작 8(단계 일곱의 결과 화면 구성과 흉 화면의 금지 표현·광고 요청 없음 판정, 본편 길 누른 뒤 이동 목적지)<br>테스트: test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx ← V1·V2 — 케이스 7개 / 화면 동작 7(기다림·연결 끊김·서버 실패 화면 셋과 다시 시도 요청 키 같음, 새 발급 결과가 처음 그려질 때만 `omikuji_draw` 가 나가는 판정 넷. 이벤트를 보낼지 가르는 판정은 「쓰지 않는 것」 대상이지만 이 에픽이 TC 로 못박은 인수 시험이라 남긴다)<br>테스트 이름: 제목 31개 대조, 걸린 것 없음. 앞머리는 모두 `TC-omikuji-draw-i3-NNN` 이고 001·005 는 끝에 `(sqlite)`·`(file)`. 저장 경로가 같은 시험은 TC-ID 뒤에 `—` 와 경우를 붙여 시험끼리 겹쳐 읽히지 않게 했다<br>케이스 판단: 시나리오 31개 = 케이스 31개, 삭제·합침 없음. TC-005 는 원문 (가)~(바)와 끝 확인을 결과가 다른 일곱 시험으로 나눠 저장소마다 돈다(전제·동작이 같고 결과가 다르다). TC-003 은 단계 일곱 시험과 본편 길 누름 시험 하나, 흉 셋은 글마다·광고 모드 셋마다 한 시험 안에서 돈다. TC-009 는 원문 (가)~(라)를 시험 넷으로 나눴다<br>주석 문체: 직역·의인화·자리 0건 (Grep 으로 `덮는`·`가른`·`흘려`·`집는`·`붙잡`·`자리`·연결어미 뒤 쉼표 0줄과 i3 폴더 TC 번호 001~016 밖·i2 번호·`seedOmikujiBurn`·`world.burns` 0줄 확인) |
| 5 | V1(TASK-3 몫 TC 다섯) 충족 · integration `task3-legal.test.ts`(TC-015 통과 6 · TC-016 통과 3)와 widget `task3-share.test.tsx`(TC-006 실패 6 · TC-007 실패 3)·`task3-events.test.tsx`(TC-010 실패 8 · 통과 1). 합계 27건 중 통과 10·실패 17·건너뜀 0·todo 0. 실패 17건 모두 `AssertionError` 이고 import 오류·`TypeError`·시간 초과는 0건. 래퍼 `--only` 세 개를 한 번에 돌려 끝 줄 `GATE_PARTIAL_RESULT=red`(`GATE_REPEAT_STOP` 없음). 세 TC(006·007·010) 모두 실패하는 시험이 하나 이상이고 baseline green TC(015·016)는 통과. TC-016 은 지금 판과 이전 판에 지운 문장이 남아 있지 않다(남은 문장 0).<br>V2 충족 · 머리 단언(TASK-0a 값)은 통과하고 본문 단언에서만 실패한다. TC-006 (1) `(1) 그린 글에 중운: expected false to be true`(`renderShareImage` 스텁이 글을 그리지 않음. 명세에 식별자가 새지 않는 단언은 통과) / TC-006 (2)~(6) `결과 화면(2026-12-01 2) 판정 종류: expected 'not_found' to be 'found'` / TC-007 (가)(나)(다)·TC-010 (1)~(7)·(9) `결과 화면(2026-12-01 1) 판정 종류: expected 'not_found' to be 'found'`(TC-010 (9) 은 동의한 문맥의 양성 대조 렌더에서 멈춤) / TC-010 (8) 통과(값 표와 `trackEvent` 걸러내기는 이미 채워져 있어 직접 호출 갈래라 스텁과 상관없다). 3절 예상과 다른 점: TC-007·010 은 `02.copy_link`·`02.save_image` 개수가 아니라 결과 렌더의 `found` 단언에서 먼저 멈추고 TC-010 (1) 도 같다. 렌더 없이 볼 수 있는 갈래가 TC-006 (1)·TC-010 (8) 뿐이라 그 둘 앞쪽에 뒀다 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 `test/acceptance` 새 파일과 시험 도우미(`support/ui.ts` 에 `placeResultDoubles`·`ResultDoubleOptions`·`ResultDoubles` 를 더함)만 쓰며 export 된 앱 심볼을 고치지 않는다 | 판별자: TC-016 이 거짓 통과가 아닌지. 지운 문장 상수 첫 줄을 지금 판에 있는 「처리하는 개인정보 항목」 으로, 머리의 만 14세 단언을 비게 임시로 바꿔 돌리자 TC-016 세 시험이 모두 red(`지금 판 화면의 「처리하는 개인정보 항목」: expected 7 to be +0` 등)였다. 되돌린 뒤 래퍼 회차에서 legal 9건 통과. 나머지 TC 는 시험 작성 task 라 제품 판정을 깨는 역변이 대신 스텁 위 첫 실패 단언이 예상 칸인지로 갈음했고 임시 변경은 쓰지 않았다. 원문대로 썼는데 스텁 위에서 TC 전체가 통과한 경우는 없다 | 테스트: test/acceptance/omikuji-draw-i3/task3-share.test.tsx ← V1·V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 9(저장 이미지 명세·그리기 1, 저장 내려받기 1, 링크 복사 두 번·새로고침·시스템 공유 없음·있음 넷, 직접 복사 칸 셋. 모두 누른 뒤 나오는 복사 주소·내려받기·시스템 공유 호출·직접 복사 칸 상태 판정)<br>테스트: test/acceptance/omikuji-draw-i3/task3-events.test.tsx ← V1·V2 — 케이스 9개 / 화면 동작 8(보기 이벤트·저장·복사·시스템 공유·본편 길 누름 뒤 이벤트와 실패·거부·동의 전 0건. 이벤트를 보낼지 가르는 판정은 「쓰지 않는 것」 대상이지만 이 에픽이 TC 로 못박은 인수 시험이라 남긴다)·결함 종류 해당 없음 1(셋 밖 값과 키 밖 키 걸러내기. 값 표 판정이고 같은 이유로 남긴다)<br>테스트: test/acceptance/omikuji-draw-i3/task3-legal.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(처리방침 지금 판·이전 판 글의 있음·없음 확인이라 결함 종류 다섯에 해당하지 않는다. 승인된 테스트 계획이 `baseline: green` TC 로 못박았고 근거는 V1 의 TC 통과 기준이다)<br>모킹: 클립보드·시스템 공유·내려받기·캔버스·GA4 호출 대역은 TC 원문이 문맥으로 정한 브라우저 API 대역이고 제품 판정 협력자 대체가 아니다. 모듈 대체는 `server-only`·`next/font`·`next/headers`·`next/navigation` 환경 채움이다<br>테스트 이름: 제목 27개 대조, 걸린 것 없음. 앞머리는 모두 `TC-omikuji-draw-i3-NNN` 이다<br>케이스 판단: 시나리오 27개 = 케이스 27개, 삭제·합침 없음. TC-006 은 원문 (1)~(6)을 결과가 다른 시험 여섯으로, TC-007 은 (가)(나)(다)를 셋으로, TC-010 은 (1)~(9)를 아홉으로 나눴다(앞 증분이 한 시험에 묶었던 저장·복사·공유를 한 시험 한 결과로 갈랐다). TC-015 는 관측 결과를 시행일·요약 / 이전 판 링크 / 수집 항목 절 / 보유 기간 절 / 이전 판 화면 / 지난 판 데이터 여섯으로, TC-016 은 지금 판 화면·이전 판 화면·직렬 글 셋으로 나눴다. 지금 판은 시행일(2026-11-25) 이후 시각이라야 고르는 판이라 화면과 판 데이터를 읽는 동안 `Date` 만 가짜 시계로 옮긴다<br>주석 문체: 직역·의인화·자리 0건 (Grep 으로 `덮는`·`가른`·`흘려`·`집는`·`붙잡`·`자리`·연결어미 뒤 쉼표 0줄과 i3 폴더 TC 번호 001~016 밖 0줄·한자 0건 확인) |
| 6 | V3·V4 일부 충족(메인이 직접 함) · `git rm` 으로 i2 시험 일곱과 `support/task2.ts`·`task3.ts` 를 지웠다(커밋 3446eb17). 지운 뒤 i2 폴더에서 `support/task[23]` import 를 Grep 해 0줄이다. 남은 i2 시험 셋이 import 오류 없이 도는 것은 batch 7·8 실행과 아래 전체 실행이 보였다 | skip: 시험 파일과 시험 도우미만 지웠고 앱의 export 심볼은 그대로다. graphify MCP 가 이 worktree 에서 막혀 있다 | 해당 없음(지우기만 했다). 지운 TC 의 대응은 테스트 계획 5절 표를 따랐다 | 테스트: 새로 쓴 시험 없음(삭제 9파일)<br>테스트 이름: 해당 없음<br>케이스 판단: 불태우기 TC(i2-008~011)는 옮기지 않고 나머지는 i3 TC 가 이어받았다<br>주석 문체: 해당 없음 |
| 7 | V3(i2 TC-007·013·020 몫) 충족 · integration `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 맨 명령(`--reporter=json`)으로 24건 중 통과 22·실패 2·건너뜀 0. TC-007(sqlite·file 열둘 포함 13)·TC-013(9) 통과. 실패 2건은 TC-020 (sqlite)·(file) 이고 둘 다 `AssertionError: 보기 키 집합: expected [ Array(9) ] to deeply equal [ Array(8) ]` 라 구현의 `burned` 칸 때문에 나는 예상된 새 실패다(TASK-1 이 걷으면 green). import 오류·`TypeError`·시간 초과 0건.<br>V4(b) 이 파일 몫 충족 · TC-004 `describe`·`it` 와 머리 주석의 004 번호를 걷었다(Grep `TC-omikuji-draw-i2-004` 0줄). `burn`·`"pay"`·`burned` 0줄 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 시험 파일 하나에서 줄을 빼기만 하며 export 된 앱 심볼을 고치지 않는다 | 판별자: 해당 없음. 시험을 걷고 단언 한 칸(`burned`)을 빼는 batch 라 판정을 깨 볼 대상이 없다. 대신 `VIEW_KEYS` 여덟 칸 단언이 구현의 아홉 칸에서 실제로 assertion 으로 실패하는 것을 확인했다 | 테스트: 미작성 — 새 시험이 아니라 앞 증분 시험에서 TC-004 와 불태우기 줄을 걷는 batch 다. 남기는 TC-007·013·020 의 단언은 `VIEW_KEYS` 에서 `burned` 를 뺀 한 칸 말고 고치지 않았다<br>테스트 이름: 제목 24개 대조, 걸린 것 없음(남은 제목은 한 글자도 바꾸지 않았다)<br>케이스 판단: 시나리오 24개 = 케이스 24개, TC-004 둘은 i3 TC-004 로 옮겨 이 파일에서 삭제<br>주석 문체: 직역·의인화·자리 0건 (바꾼 주석은 머리 주석 세 줄과 단언 메시지 「결과 화면 Key」 뿐이다. 머리 주석에서 지운 TC-004 몫 상수 이름 두 개(`OMIKUJI_MIN_VERSES_PER_GRADE`·`HYUNG_FORBIDDEN_TERMS`)도 함께 뺐다) |
| 8 | V3(i2 env 시험 몫) 충족 · integration `test/acceptance/omikuji-draw-i2/env.test.ts`와 widget `env.test.tsx`. 래퍼 `--only` 두 개로 끝 줄 `GATE_PARTIAL_RESULT=green`(files=2). 맨 명령(`--reporter=json`)으로 센 합계는 65건 중 통과 65·실패 0·건너뜀 0·todo 0. 남은 시험이 `burn`·`burn-store`·`confirmBurn`·`world.burns`·`mode` 인자를 하나도 부르지 않아 import 오류가 없다.<br>V4(b)(c) 충족 · Grep 도구로 `test/acceptance/omikuji-draw-i2` 에서 `TC-omikuji-draw-i2-0(0[1-6]\|08\|09\|1[0-2]\|1[4-9])` 0줄, `seedOmikujiBurn\|OMIKUJI_BURNED_PREVIEW_PATH\|world\.burns` 0줄. 주석에도 남지 않았다 | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 `test/acceptance` 도우미에서 줄을 빼기만 하며 export 된 앱 심볼을 고치지 않는다. i2 도우미 다섯의 폴더 밖 호출처는 3절 fan-in 확인에서 Grep 으로 0건을 확인했다(`pd`·`AdMode` 호출처는 이 폴더 안 두 시험뿐) | 판별자: 해당 없음. 줄 빼기 batch 라 판정을 깨 볼 대상이 없다. 대신 도우미에서 뺀 심볼(`burnReq`·`confirmBurn`·`burnStoreModule`·`AdMode`)을 이 폴더 전체에서 Grep 해 호출처가 0줄인 것을 확인했고 시험이 import 오류 없이 65건 통과했다 | 테스트: 미작성 — 새 시험이 아니라 앞 증분 env 시험과 도우미에서 불태우기 줄을 빼는 batch 다. 불태우기 전용 `it`(`confirmBurn`) 하나를 지웠고 섞인 `it` 다섯(홀더 대역·시험 세계 시드·`drawReq`·`pd`·가짜 서버 주소)은 불태우기 줄과 이름의 불태우기·광고 모드 말만 뺐다<br>테스트 이름: 제목 4개 고침 → 「getDrawStore 와 getOmikujiBurnStore」 에서 「getDrawStore」 만 남김, 「drawReq 와 burnReq」 에서 「drawReq」 만 남김, 「운영 주소와 쿠키 토큰과 광고 모드를」 에서 「광고 모드」 뺌. 가짜 서버 주소 시험은 「불태우기 주소와 상태 주소는 요청이 기록되고 알 수 없는 주소는 404 다」 를 「알 수 없는 주소는 요청이 기록되고 404 다」 로 고침. 나머지 제목은 그대로이고 걸린 것 없음<br>케이스 판단: 시나리오 = 케이스. 불태우기 전용 `it` 하나만 삭제. `drawReq` 시험은 제목의 「안 주면 머리가 없다」 를 지키려고 burnReq 쪽에 있던 쿠키 없는 단언을 `drawReq({ requestKey: rk(2) })` 로 옮겨 한 줄(`noCookie`) 더했다(빼면 그 단언이 사라진다)<br>주석 문체: 직역·의인화·자리 0건 (바꾼 주석은 `fake-server.ts`·`modules.ts` 머리 설명에서 불태우기와 광고 모드 줄을 뺀 것과 `helpers.ts` 의 `pd` 주석뿐이다) |
| 9 | V3(ad-open-global TC-009 몫) 충족 · integration `test/acceptance/ad-open-global/task2-events.test.tsx` 맨 명령(`--reporter=json`)으로 4건 중 통과 0·실패 4·건너뜀 0. 실패 4건 모두 머리 `expectHead` 의 `AssertionError: TC-009 … 머리: ANALYTICS_EVENT_PARAMS.reward_ad_granted: expected [ 'product', 'locale', 'surface' ] to deeply equal [ 'product', 'locale' ]` 로 구현의 `reward_ad_granted` 에 `surface` 키가 남아 있어서 나는 예상된 새 실패다(TASK-1 이 걷으면 green). 이 파일의 시험 넷은 모두 TC-009 이고 `expectHead` 가 각 시험 맨 앞에서 부르므로 머리 밖 단언은 아직 돌지 않는다. import 오류·`TypeError`·시간 초과 0건.<br>V4(b)(c) 충족 · batch 8 Grep 결과가 그대로다(i2 폴더 두 검사 0줄). batch 7·8·9 파일 밖 변경이 없다. 전체 인수 시험 실행과 base 보고서 비교·`gate_verify.sh` 전체 게이트(V3 합계·V5)는 메인이 돌리는 몫이라 이 회차에서 돌리지 않았다(미실행 — 위임 지시) | skip: graphify MCP 가 이 worktree 에서 막혀 있고 이 batch 는 시험 파일 한 곳에서 단언 한 줄을 되돌릴 뿐 export 된 앱 심볼을 고치지 않는다 | 판별자: 되돌린 단언이 `surface` 키가 있는 지금 구현에서 실제로 red 가 되는지. 4건 모두 `expected [ 'product', 'locale', 'surface' ] to deeply equal [ 'product', 'locale' ]` 로 assertion 실패했다 | 테스트: 미작성 — 새 시험이 아니라 PR #679 가 느슨하게 만든 머리 단언을 `1150725e` 이전 글자(`expect(PARAMS[name], …).toEqual(REWARD_EVENT_PARAMS[name])`)로 되돌리는 batch 다. `HEAD_ALLOWED_KEYS` 두 줄과 정렬 비교 줄·주석을 지웠고 상세 풀이 갈래의 `surface` 줄과 다른 단언은 고치지 않았다<br>테스트 이름: 제목 4개 대조, 걸린 것 없음(제목은 한 글자도 바꾸지 않았다)<br>케이스 판단: 시나리오 4개 = 케이스 4개, 삭제·합침 없음<br>주석 문체: 직역·의인화·자리 0건 (이 batch 는 주석을 새로 쓰지 않고 지우기만 했다) |

인수 시험 전체 대조(batch 9 뒤, 메인이 직접 돌림). `corepack pnpm test test/acceptance integration_test/acceptance` 를 착수 지점(5bf467d8)과 batch 9 커밋(589a8017)에서 JSON 리포트로 받아 실패 testcase 이름으로 견줬다.

- 착수 지점: 1601건 중 통과 1518, 실패 83, 건너뜀 0. batch 9 뒤: 1667건 중 통과 1598, 실패 69, 건너뜀 0, todo 0. 실패 69건의 첫 줄은 모두 `AssertionError` 이고 파일 단위 오류(import·수집 실패)는 0건이다.
- 이 에픽 시험(`omikuji-draw-i3`) 실패 57건은 TC-001(2)·002(3)·003(8)·005(14)·006(6)·007(3)·008(4)·009(4)·010(8)·014(5)다. TC-004·011·012·013·015·016 과 `env:` 시험은 실패 0건이다(V1).
- 이 에픽 밖 새 실패는 두 갈래 여섯 건이다(V3). `TC-ad-open-global-009` 네 건은 머리 단언 `ANALYTICS_EVENT_PARAMS.reward_ad_granted: expected [ 'product', 'locale', 'surface' ] to deeply equal [ 'product', 'locale' ]` 에서, `TC-omikuji-draw-i2-020` (sqlite)·(file) 두 건은 `보기 키 집합: expected [ Array(9) ] to deeply equal [ Array(8) ]` 에서 멈춘다. 둘 다 TASK-1 이 `surface` 키와 `burned` 칸을 걷으면 통과한다.
- 착수 지점부터 실패이고 지금도 실패인 것은 여섯 건이다: `TC-epic-20261104-034`·`TC-epic-20261115-i2-002`·`003`·`004`·`007`·`TC-result-expectation-gap-035`. 이 task 가 바꾼 파일을 import 하지 않는다.
- 착수 지점에서만 실패였던 다섯 건(`TC-epic-20261104-001`·`015`·`043`·`TC-seo-geo-aeo-011`·`env: 유형 페이지를 ko 로 렌더하면`)은 이번 회차에 통과했다. 이 task 와 무관한 시험이고 병렬 부하에 따라 오르내리는 것으로 보이나 원인은 확인하지 않았다.
- 착수 지점의 `omikuji-draw-i2` 실패 72건(TC-001·002·003·005·008~012·014·015)은 시험 파일을 지워 사라졌다. TC-omikuji-draw-001~004·007 과 TC-omikuji-draw-i2-007·013 은 통과다.
- V4: Grep 으로 i3 폴더의 `TC-omikuji-draw-i3-[0-9]{3}` 집합이 001~016 과 같고 i2 폴더의 두 검사가 0줄이다(batch 5·8 기록). `git diff --stat origin/epic/omikuji-draw-i3 -- apps` 출력은 비어 있다.

리뷰 뒤 보강(리뷰 지적 다섯을 원문과 코드로 확인해 고쳤다). 쓴 범위는 `test/acceptance/omikuji-draw-i3/` 의 `support/browser.ts`·`task2-draw-panel.test.tsx`·`task3-share.test.tsx`·`task3-events.test.tsx`·`task3-legal.test.ts` 뿐이다. `it` 수는 그대로 154개이고 `apps/web/**`·i2 폴더·ad-open-global 은 건드리지 않았다. 리뷰 제안 7·8·9 는 지시대로 두었다. graphify 는 export 된 앱 심볼을 고치지 않아 skip 이다(이 worktree 에서 MCP 가 막혀 있다).

- 지적 1(TC-009 (가) 누출 대조 needle) 맞아서 고쳤다. 가짜 서버를 `token` 없이 만들어 발급 토큰을 서버가 정하는데 needle 이 `TOKEN_A` 였다. `expectNoIdentifiers` 가 `server.token()` 을 받아 needle 로 쓰고 맨 앞에서 토큰이 비면 실패하게 했다(`task2-draw-panel.test.tsx`). 이 단언은 (가)(나)(다) 의 맨 끝(결과 `found` 단언 뒤)에 있어 원문 차례를 지키고 스텁 위에서는 `found` 에서 먼저 멈추므로 `TypeError` 가 나지 않는다.
- 지적 2(`BIRTH_TEXT`·`WISH_TEXT` 를 저장소에 미리 넣지 않음) 맞아서 고쳤다. `support/browser.ts` 에 `seedPrivateTexts()`(시험 전용 키 `test:private-birth`·`test:private-wish`, `SOUND_PREF_KEY` 와 안 겹침)를 두고 `leaks()` 로 누출을 보는 jsdom 파일 셋(`task2-draw-panel`·`task3-events`·`task3-share`)의 `beforeEach` 에서 부른다. 걷기는 기존 `resetWidgetWorld()` 가 `localStorage`·`sessionStorage` 를 모두 비우므로 따로 더하지 않았다. TC-014 파일(`task1-sound`)은 `leaks()` 를 안 써서 시드하지 않아 소리 선택 저장 값 단언은 영향이 없다. `task2-draw-panel` 의 `expectNoIdentifiers` 는 `leaks()` 가 아니라 자기 needle 목록이라 `BIRTH_TEXT`·`WISH_TEXT` 를 needle 에 더했다. 못 한 것: node 시험(`task1-server`·`task2-result-server`)은 `leaks()` 를 쓰지만 node 환경에 `localStorage`·`sessionStorage` 가 없어 저장소에 미리 넣을 수 없다. 거기서는 `BIRTH_TEXT`·`WISH_TEXT` 가 글 필터로만 남는다. 판별 확인: 스텁 위에서도 통과하는 누출 단언인 TC-006 (1) 의 `JSON.stringify(spec)` 대조 줄에 두 저장소 내용을 임시로 섞자 `(1) 이미지 명세에 1990년 1월 1일 이 새지 않는다: expected true to be false` 로 red 가 됐다(시드가 실제로 저장소에 있고 `leaks()` 가 그 글을 본다). 임시 변경은 Edit 로 되돌렸다.
- 지적 3(TC-015·016 이 `legalDocs` 로 판 데이터를 읽음)은 일부만 맞다. `pickLegalEdition({ locale, country })` 의 export 줄(`apps/web/i18n/legal/editions.ts:9`)은 반환형이 `string` 이라 판 이름(`KR.ko`)만 낸다. 본문과 시행일을 내는 길은 화면 진입점이 쓰는 `legalDocs` 뿐이라 본문 읽기는 그대로 두었다. 대신 원문이 이름을 든 `pickLegalEdition` 을 `currentDoc()` 안에서 부르고 `KR.ko` 인지 단언하게 했다. 시계 쪽은 맞아서 고쳤다. `renderCurrentWithDate` 가 `currentDoc()` 를 시계 밖에서 불렀던 줄을 `afterEffectiveDate(() => currentDoc())` 로 감싸 머리 주석(「화면과 판 데이터를 읽는 동안 시계를 옮긴다」)과 맞췄다. 고친 뒤에도 TC-015(통과 6)·TC-016(통과 3)은 그대로 통과했고 `pickLegalEdition({ locale: "ko", country: null })` 은 `KR.ko` 였다.
- 지적 4(TC-016 직렬 글의 양성 대조 없음) 맞아서 고쳤다. 같은 직렬 글 둘(지금 판·이전 판)에 수집 항목 절 제목 「처리하는 개인정보 항목」 이 1번 이상 든다는 단언을 0번 검사 앞에 두었다(`COLLECT_HEADING` 상수로 뽑아 `COLLECT_RE` 와 한 글자열을 쓴다). 지금 판과 이전 판 모두 통과했다.
- 지적 5(TC-009 (나)(다) 누적 건수 관측) 맞아서 고쳤다. 원문 (나)는 「같은 문맥에서 … 1건 더 늘고」, (다)는 「1건 더 늘며」 라 앞 뽑기의 이벤트가 쌓인 채로 늘어나는 것을 본다. 그런데 시험은 (나)(다) 마다 앞 뽑기를 `seed` 로 행만 넣어 누적이 없었다. `it` 안에서 앞 뽑기를 실제로 다시 한다. (나)는 흔들기 첫 뽑기의 결과를 그려 누적 1건을 본 뒤 누르고 있기 둘째 뽑기로 누적 2건과 둘째 건의 매개변수를, (다)는 앞 두 뽑기로 누적 1·2건을 본 뒤 `drop` 으로 셋째를 끊고 다시 시도해 누적 3건과 셋째 건의 매개변수를 본다. 패널 단계 0건 단언은 「앞 두 건 그대로 2건」 으로 바꿨다. 가짜 서버를 토큰 없이 시작하므로 `seed`·`TOKEN_A` import 는 걷었다.
- 고친 뒤 실행: `corepack pnpm test test/acceptance/omikuji-draw-i3 --reporter=json --outputFile.json=/tmp/omikuji-i3-0d-fix.json` 로 154건 중 통과 97·실패 57·건너뜀 0·todo 0. TC 별 실패는 이전과 같다(001 2·002 3·003 8·005 14·006 6·007 3·008 4·009 4·010 8·014 5). 실패 57건 모두 `AssertionError` 이고 `TypeError`·시간 초과·import 오류는 0건이다. TC-004·011·012·013·015·016 과 `env:` 는 실패 0이다. 바뀐 것은 실패 이름이 아니라 첫 실패 칸이다. TC-009 (다)는 앞 뽑기 결과 렌더가 먼저라 `결과 화면(2026-12-01 1) 판정 종류: expected 'not_found' to be 'found'` 에서 멈춘다(이전에는 `01.fail_message` 개수). 이 때문에 (나)(다)의 이어 쓴 뒷부분(누적 2·3건, `drop` 다시 시도)은 스텁 위에서 실행되지 않는다. 앞 두 뽑기를 패널로 끝까지 하는 길과 `drop` 으로 `01.fail_message` 를 기다리는 곳까지는 렌더 단언을 임시로 뺀 시험 한 번으로 확인했고(실패는 기대대로 `(다) 끊긴 뒤 01.fail_message 개수` 에서 났다) 임시 변경은 되돌렸다. 다시 시도와 누적 3건 단언은 TASK-2 머지 뒤에야 처음 돈다.
- 테스트: 새 시험 없음(기존 시험과 도우미 보강 다섯 파일 변경, `it` 154개 그대로)<br>테스트 이름: 고치지 않았다(TC-009 (나)(다) 제목은 그대로이고 본문만 바꿨다)<br>케이스 판단: 시나리오 = 케이스 그대로, 삭제·합침 없음<br>주석 문체: 직역·의인화·자리 0건 (바꾼 주석은 `seedPrivateTexts`·`expectNoIdentifiers`·`currentDoc`·TC-009 (나)(다) 이어 쓰기·양성 대조 줄 설명 여섯 곳이고 연결어미 뒤 쉼표 없음)

## N. Notes

착수 지점: 5bf467d8

- 이 task 는 시험을 쓰는 task 라 batch 의 revert-to-red 는 「시험이 지키는 판정을 임시로 깨 red 가 되는지」 가 아니라 「스텁 위에서 red 였던 TC 의 첫 실패 단언이 예상 칸과 같은지」 로 갈음한다. 워커는 되돌리기에 `git checkout`·`git stash` 를 쓰지 않고 Edit 로 임시 복구한다.
- 무인 권한 메모: 파일 지우기는 `git rm`, 재귀 grep 과 `rg` 는 Grep 도구, 쓰기는 Edit·Write 만 쓴다. Bash 에 `cd`·`git -C`·파이프·리다이렉트·서브셸을 쓰지 않는다. JSON 리포트는 vitest 의 `--outputFile.json=` 인자로 `/tmp` 에 받아 Read·Grep 으로 읽는다.
- 글쓰기: 시험 이름과 주석은 한국어이고 코드 식별자는 영어다. 문체 게이트가 시험 이름과 주석을 본다. 연결어미 뒤 쉼표(`~하고,` `~지만,` `~해서,`)를 쓰지 않는다. 이모지와 한자도 쓰지 않는다.
