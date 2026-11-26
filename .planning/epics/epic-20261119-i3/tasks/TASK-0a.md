<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: done
epic-key: epic-20261119-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261119-i3-TASK-0a-d1fae4f7edec
---

# TASK-0a: 인터페이스 스텁과 시험 진입점

## 1. 목적

ADR-0052 6절 시그니처 가운데 인수 테스트(TASK-0p)가 import 하는 새 심볼을 앱 코드에 먼저 세운다. 시험 진입점(`apps/web/test-support/`)은 QA 소유 경로 밖이라 이 task 가 실제 동작까지 만든다. 앱 동작을 바꾸는 심볼은 타입 기본값 스텁으로 둔다.

- 연결되는 brief 능력: REQ-epic-20261119-i3-001~005 의 시험이 import 할 새 심볼과 시험 진입점
- 끝나면: 새 심볼이 컴파일되고 화면 동작·기존 시험이 그대로다. 앞 증분 여덟 디렉터리의 기준 시험 수(`OMIKUJI_ACCEPTANCE_BASELINE`)가 에픽 기준 커밋에서 잰 값으로 적혀 있다. TASK-0p 의 인수 테스트가 이것을 import 해 컴파일된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/test-support/acceptance-run.ts`(새 파일, 실제 동작): `AcceptanceDirCount`·`AcceptanceRunSummary`·`ACCEPTANCE_SELF_EXCLUDE`·`acceptanceFilterArgs`·`acceptanceDirOf`·`runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE`. 규칙은 `context/TASK-0a.md` 2절(ADR-0052 2.1 「디렉터리 경계」·6절). 기준 수는 에픽 기준 커밋(`epic/epic-20261119-i3` 의 이 task 시작 시점)에서 `runAcceptanceDirs` 로 여덟 디렉터리를 돌려 귀속 규칙으로 센 `total` 이다.
  - `apps/web/test-support/omikuji.ts`(실제 동작): `renderSiteChrome(page, opts?)`·`omikujiNotFoundElement(screen, opts?)` 를 더한다. 머지본의 기존 내보내기는 바꾸지 않는다.
  - `apps/web/app/[locale]/layout.tsx` 와 새 바닥 컴포넌트 파일 하나: 지금 layout 이 직접 쓴 `footer` JSX 를 컴포넌트 하나로 떼어 layout 과 `renderSiteChrome` 이 함께 쓴다. 그리는 결과(요소·클래스·글)는 그대로다. 컴포넌트 이름과 자리는 이 task N절에 적는다.
  - `apps/web/components/omikuji/calm.ts`: `CALM_CONTROL_PX`(값 `{ radius: 8, primaryMinHeight: 52, outlineMinHeight: 44, toggleMinHeight: 44 }`)·`CalmControlKind`·`calmControlKind`(스텁: 늘 `null`)·`CALM_REMAINING_ROW`(스텁: `''`)·`CALM_SERVICE_NAME_LINE`(스텁: `''`)를 더한다. 기존 `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE`·`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 값은 바꾸지 않는다(TASK-2 몫).
  - `apps/web/components/omikuji/OmikujiServiceNameLine.tsx`(새 파일, 스텁): `OMIKUJI_SERVICE_NAME = '교차운세'` 와 `OmikujiServiceNameLine()`(스텁: 글 없는 빈 `p` 하나). 어느 화면에서도 쓰지 않는다.
  - `apps/web/components/omikuji/ux-key.ts`: `UX_KEY_MAIN_PATH_GUIDE = 'ux.epic_20261119_i3.02.main_path_guide'` 를 더한다. `EPIC_20261119_I2_KEYS`(32개)에는 넣지 않고 어느 요소에도 달지 않는다.
  - `apps/web/components/omikuji/draw-state.ts`: `shouldFocusLastResult(prev, next)` 스텁(늘 `false`).
  - 게이트 시험 새 파일 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에 ADR-0052 6절의 둘 `omikuji acceptance baseline lists eight directories`·`omikuji acceptance dirs keep their boundary` 를 쓴다. 나머지 여섯은 TASK-2 가 같은 파일에 더한다.
- 명시적 제외 (non-goals): 화면 컴포넌트(`OmikujiDrawPanel`·`OmikujiResult`·공유 페이지 등)의 동작·클래스 변경, 서비스 이름 줄 배치, `test/`·`integration_test/` 아래 모든 파일, 앞 증분 시험 고치기.
- 건드리면 회귀 나는 것: 사이트 바닥의 마크업(다른 화면 렌더 골든이 바닥을 담을 수 있다. 떼어 낸 뒤에도 HTML 이 글자째 같아야 한다), 기존 calm 상수 값, `EPIC_20261119_I2_KEYS` 길이 32.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: `context/TASK-0a.md`(ADR-0052 2.1·2.2·6절·N절 사본). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 범위 절의 새 심볼이 ADR-0052 6절 시그니처대로 import 된다(게이트 층: static).
- [ ] V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에서 `omikuji acceptance baseline lists eight directories`·`omikuji acceptance dirs keep their boundary` 가 green 이다(게이트 층: unit).
- [ ] V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static·unit).
- [ ] V4: `git diff epic/epic-20261119-i3 -- apps/web/components/omikuji/calm.ts` 에서 기존 상수 여섯의 값 줄이 바뀌지 않았다(더한 줄만 있다).
- [ ] V5: `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `apps/web/test-support/`·`apps/web/components/`·`apps/web/app/[locale]/layout.tsx`·`apps/web/server/omikuji/__tests__/` 아래다(`test/`·`integration_test/` 변경 없음, `apps/web/app/[locale]/omikuji/` 변경 없음).
- [ ] V6: PR 본문에 여덟 디렉터리 기준 실행의 디렉터리별 `total`·`failed`·`skipped`·`todo`·`failedFiles`, `failedNames`, `ignoredFiles` 개수와 자식 실행 시간을 적었고 `OMIKUJI_ACCEPTANCE_BASELINE` 값이 그 `total` 과 같다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 이 task 가 ADR-0052 N절 「첫 task 확인 항목」 열 가지를 읽어 PR 본문에 적는다(`context/TASK-0a.md` 4절). 값이 ADR 의 짐작과 다르면 TASK-0p·1·2 가 머지본 값을 따른다. 기준 실행에 건너뜀·`todo` 가 있으면 파일과 까닭을 적는다.
- 2026-11-27 계획 세션이 Source 에서 본 것: 사이트 바닥은 `[locale]/layout.tsx` 가 `footer` 로 직접 그리고 머리는 없다. `stubVibrate` 는 `test/acceptance/epic-20261119-i2/support/vibrate.ts` 에 있다(test-support 에 없다). `renderOmikujiSharedPage`·`resolveOmikujiResultPage` 는 각 라우트 `page.tsx` 에 있다. 찾을 수 없음 화면은 `OmikujiResultNotFound.tsx`·`OmikujiShareNotFound.tsx` 다.
- 남은 위험: vitest 워커 안에서 띄운 자식 `corepack pnpm test` 가 서지 않을 수 있다(ADR-0052 위험 표). 서지 않으면 고치지 않고 PR 에 적고 `needs_human` 으로 멈춘다.

### blocked 사유 (2026-11-27)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #867 · head d1fae4f · scope: {"foreign": [{"evidence": "harness_write:hw-20261127010730-59800-587533c1", "kind": "cross_epic", "path": "decisions/adr/0016-result-page-assembly.md", "repo": "product"}, {"evidence": "harness_write:hw-20261127010730-59800-587533c1", "kind": "cross_epic", "path": "decisions/adr/0020-deployment.md", "repo": "product"}, {"evidence": "harness_write:hw-20261127010730-59800-587533c1", "kind": "cross_e… · 검증: sdlc_task_verify (2026-11-27)
