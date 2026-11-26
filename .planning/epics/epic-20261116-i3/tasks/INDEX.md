<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-21
last-reviewed: 2026-11-27
status: active
epic-key: epic-20261116-i3
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
related:
  - .planning/epics/epic-20261116-i3/context/TASK-0a.md
  - .planning/epics/epic-20261116-i3/context/TASK-0d.md
  - .planning/epics/epic-20261116-i3/context/TASK-1.md
  - .planning/epics/epic-20261116-i3/context/TASK-2.md
  - .planning/epics/epic-20261116-i3/context/TASK-3.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# epic-20261116-i3 — Task Index

## 1. 개요

교차운세 세부형 증분 3 이다(lite 경로, ADR-0049·UXDR-0041). 앞 증분 i2 가 시간 상자에 닿아 넘긴 수용 기준이 넷이다: 유형 페이지 겹침 0, 화면·키·결정성 유지, 고정 판 CI 공유 그림 해시, 기존 인수 시험 통과. 앞 증분 발견도 닫는다: 반응 항목 키를 언어와 무관한 한 곳에서 내기, 유형 페이지 화면 Key 한 함수, 유형 페이지 메타 기준. 지표 이벤트 `calc_start` 를 더한다. 겹침 정리는 유형 페이지와 나눌 수 없는 대유형 결과가 `typePageSentences` 를 읽게 잇고(TASK-1) 비어 있는 `TYPE_PAGE_FIXES_KO`·`_EN` 을 채우는(TASK-2·3) 일이다. 화면 모양·반응 규칙은 바꾸지 않는다. 배포는 운영자가 ADR-0049 2.7 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0049 2.5·2.6·6절·확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 공통 규칙과 TC 열 원문, REG 값, 기존 시험 고치기 규칙), [context/TASK-1.md](../context/TASK-1.md)(ADR-0049 2.1 연결·2.2~2.4, UXDR-0041, TC-004·007·008), [context/TASK-2.md](../context/TASK-2.md)(ADR-0049 2.1, TC-002·003), [context/TASK-3.md](../context/TASK-3.md)(영어 문장, 목록 행 규칙과 B red 14건, 통합 확인, TC-001·005·006·009·010)
- TASK-0a 확인 기록: [impl/TASK-0a.md](../impl/TASK-0a.md) 6절, 고칠 위치 [impl/type-page-fix-targets.json](../impl/type-page-fix-targets.json)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261116-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261116-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0049 N절 확인 항목을 답하고, 스텁·시험 도움·acceptance-diff.md 를 두며, 회귀 기준 파일을 고정 Node 판(22.23.4)에서 이 증분 B 기준으로 다시 뽑는다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 열을 인수 테스트로 쓰고, 이 증분이 기준 파일을 다시 뽑아 red 가 된 기존 인수 시험을 고친다(목록 행은 TASK-3 이 쓴다) | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 항목 답·스텁·시험 도움·새 기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | `calc_start` 를 입력 화면에서 보내고, 반응 항목 키를 `reactionKeysOfResult` 한 곳에서 내며, 유형 페이지 Key 를 `typePageUxKey` 한 함수로 모으고, 유형 페이지와 나눌 수 없는 대유형 결과가 `typePageSentences` 를 읽게 잇는다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 유형 페이지 32장의 한국어 성격·재물운 겹침 문장을 `TYPE_PAGE_FIXES_KO` 에 새로 쓴다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 영어 유형 페이지 겹침 문장을 쓰고, 기대값 변경 목록 행을 채우며, 겹침 0·기존 인수 시험·고정 판 공유 그림 해시를 마지막으로 확인한다 | todo | TASK-0m, TASK-1, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (done: 확인 항목·스텁·시험 도움·새 기준 파일)
  ↓
TASK-0d (TC 001~010 인수 테스트, i2 reaction-slot 시험 고치기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (calc_start·반응 키·유형 페이지 Key·typePageSentences 연결)  ‖  TASK-2 (한국어 문장)
  ↓
TASK-3 (영어 문장·목록 행·통합 확인)
```

- TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1·2 → TASK-3). TASK-3 은 통합 흐름 task 라 TASK-1·2 에 기댄다.
- TASK-0m 다음 줄에 TASK-1·TASK-2 가 나란히 선다.
- 영향 경로를 나눴다.
  - TASK-1: `apps/web/components/analytics/`, 출생 정보 입력 화면(`apps/web/app/[locale]/birth/`·`apps/web/components/BirthForm.tsx`), `apps/web/server/result-view/`, `apps/web/server/reactions/`, `apps/web/server/type-pages/`, 유형 페이지(`apps/web/app/[locale]/type/`·`apps/web/components/type-pages/`), `packages/narrate/src/subtypes/type-page-fixes.ts`.
  - TASK-2: `packages/narrate/src/subtypes/type-page-fixes-ko.ts`, `apps/web/server/results/korean-sentences.ts`.
  - TASK-3: `packages/narrate/src/subtypes/type-page-fixes-en.ts`, `.planning/epics/epic-20261116-i3/acceptance-diff.md`, 공유 그림 해시가 CI 와 갈릴 때만 기준 파일의 해시·`platform`·`arch` 칸.
  - 셋이 함께 읽는 값(`typePageSentences`·`typePageFixTargets`·`TYPE_PAGE_FIXES`, `reaction-keys.ts`·`ux-key.ts`·`calc_start` 칸의 스텁, 시험 도움, 새 기준 파일)은 TASK-0a 가 이미 두었다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 열 개를 모두 쓴다. 머리 단언과 공통 규칙은 `context/TASK-0d.md` 2·3절이다.

| task | tested-by TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 004 | integration | `integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`(0d) |
| TASK-1 | 007 | integration | `integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`(0d) |
| TASK-1 | 008 | widget | `test/acceptance/epic-20261116-i3/calc-start.test.tsx`(0d) |
| TASK-2 | 002(baseline green) | golden | `test/acceptance/epic-20261116-i3/regression.test.ts`(0d) |
| TASK-2 | 003(baseline green) | golden | `test/acceptance/epic-20261116-i3/regression.test.ts`(0d) |
| TASK-3 | 001 | integration | `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`(0d) |
| TASK-3 | 005(baseline green) | golden | `test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`(0d) |
| TASK-3 | 006(baseline green) | integration | `integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts`(0d) |
| TASK-3 | 009(baseline green) | widget | `test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx`(0d) |
| TASK-3 | 010(baseline green) | widget | `test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx`(0d) |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261116-i3/env.test.ts`·`test/acceptance/epic-20261116-i3/env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261116-i3-001, UX-epic-20261116-i3-01 | TASK-2 V2·V3(한국어, TC-002·003), TASK-3 V2(TC-001). 데이터 경로 연결은 TASK-1 V5 |
| REQ-epic-20261116-i3-002 | TASK-1 V4(TC-004 Key 한 함수), TASK-2 V3(TC-003 화면·결정성·메타) |
| REQ-epic-20261116-i3-003 | TASK-0a V3(기준 파일을 고정 판에서 뽑음, done), TASK-3 V3(TC-005, CI 해시 갈래) |
| REQ-epic-20261116-i3-004 | TASK-3 V4·V5(TC-006·009·010, 목록 행, 인수 시험 전체). 이 증분이 만든 red 고치기는 TASK-0d V4 |
| REQ-epic-20261116-i3-005, UX-epic-20261116-i3-02 | TASK-1 V3(TC-007) |
| REQ-epic-20261116-i3-006, UX-epic-20261116-i3-03 | TASK-1 V2(TC-008) |
| AC-epic-20261116-i3-001~006 | TC-001~010 이 `verifies` 로 잇는 위 task V |
| EVT-epic-20261116-i3-02(`observes`) | TC-008. 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |
| EVT-epic-20261116-i3-01·04·05·06(`observes`) | TC-009. 작성은 TASK-0d |
| EVT-epic-20261116-i3-03(`observes`) | TC-010. 작성은 TASK-0d |

테스트 계획의 TC 열 개(001~010)가 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 열 개 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-002·003·005·006·009·010 이다. PRD REQ 여섯은 모두 scope in 이고 각각 TASK-0a·1·2·3 의 `implements` 에 있다. must AC 다섯(001·002·003·004·006)과 should AC 하나(005)가 모두 task V 에 있다. 화면 명세 셋은 TASK-1·2 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-11-27 S4a 재계획(반복 1). 입력은 S3 재승인 판이다: ADR-0049 3fac932, 테스트 계획 0a4aa2f, PRD 1a26481, UXDR-0041 204a779, keys.md aa17c51, 화면 명세 5b3b035·b89a773·ab98993, analytics-spec dc7b368, release.json 405297e. 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 2026-11-21 계획에서 바꾼 것은 아래 다섯이다. TASK-0a(done, PR #821)·TASK-0m 은 고치지 않았다.
  1. TASK-0d: 막힘 둘(2026-11-23 `scope_violation`·`needs_human`)에 답했다. 목록 파일 `acceptance-diff.md` 는 엔지니어 소유라 행 쓰기를 TASK-3 으로 옮겼다. TASK-0d 는 고친 시험 목록을 PR 본문에만 적는다. Product 파일을 쓰지 않는다고 명시했다(TC-004 의 레지스트리 값은 `context/TASK-0d.md` 3절 상수). 고칠 기존 시험은 TASK-0a 가 센 `epic-20261116-i2/reaction-slot.test.ts` TC-epic-20261116-i2-001 하나다(`i3-002`). 상태를 todo 로 되돌렸다.
  2. TASK-1: TASK-0a 확인 1·4 가 밝힌 두 빈칸을 더했다. `applyTypePageSentences` 와 라우트·개인 결과의 `typePageSentences` 읽기가 B 에 없다. `personality_section`·`wealth_section` Key 요소도 B 에 없다. 라우트·결과 조립 파일을 이미 고치는 TASK-1 에 넣어 영향 경로가 겹치지 않게 했고 risk 를 high 로 올렸다. TASK-2 에 넣으면 사슬이 셋이 된다.
  3. TASK-2: 문장 자료와 문체 검사 입력만 남겼다. 위치 수는 확인 1 의 ko 420 이다.
  4. TASK-3: 목록 행 쓰기(`i3-001`·`i3-002` 와 B red 14건의 `pre-red`)를 맡고 REQ-003 을 `implements` 에 더했다(CI 해시 갈래로 기준 파일을 고칠 수 있다).
  5. context 사본의 원본 해시를 새 판으로 바꿨다. TC-005 의 CIC-0001 Node 판 단언을 뺐다(테스트 계획 0a4aa2f). 「앞 증분이 `applyTypePageSentences` 를 넣었다」 는 틀린 줄을 확인 1 의 사실로 바꿨다.
- 게이트 밖 task 는 다섯(0a·0d·1·2·3)으로 lite 상한에 찼다. TASK-0b 는 두지 않는다(lite). 인수 테스트 경로가 QA 소유라 TASK-0d(QA)가 `authors` 로 자동 TC 열 개를 가진다(`plan-qa-03`). integration 층 TC 가 넷이라 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002(리포트 업로드 단계 포함)가 이미 있다. 두 job 이 `actions/setup-node` 의 `node-version-file: .nvmrc` 를 쓰고 `.nvmrc` 는 22.23.4 다(TASK-0a 확인 5). ADR-0049 7절이 새 job·새 CIC 를 두지 않는다고 정했다.
- `plan-infra-07`: CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. 모든 task V1 이 그 다섯 명령이다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크다. 이 세션은 `--restricted` 라 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). 입력 사본에 `settings/local-gates.json` 이 없어 ADR-0049 7절이 「로컬 게이트 다섯 명령과 글자까지 같다」 고 적은 것을 기준으로 삼았다. 이 계획의 task V 명령 접두는 `corepack pnpm test`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`git diff`·`git grep`·`gh pr list` 다. 정본 allowlist 가 `git grep` 을 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 `Bash(git grep:*)` 를 더한다.
- 테스트 계획과 다르게 정하거나 보충한 것(사람이 S4a 승인 때 볼 것):
  1. 테스트 계획은 「기존 시험을 고치는 task(QA)가 목록에 행을 더한다」 고 했다. 목록 경로(ADR-0049 2.6, Source `.planning/epics/<key>/acceptance-diff.md`)가 QA 소유가 아니라 행은 엔지니어 TASK-3 이 쓴다. 그래서 TC-006(baseline green)은 TASK-0d 가 기존 시험을 고친 뒤부터 TASK-3 이 행을 쓰기 전까지 「목록 밖에서 바뀐 경로」 단언으로 red 다. TC-006 은 TASK-3 의 `tested-by` 라 TASK-3 에서 green 이 된다. 다른 길은 Product `pipeline.yaml` `owns.qa.source` 에 이 파일 glob 을 더하는 것이다. 사람이 그렇게 정하면 TASK-0d 가 행을 쓰도록 이 계획을 다시 고친다.
  2. 기준 파일은 TASK-0a 가 이미 B(`9b92f77671d0083e414ef3817edd89b7f912c988`)에서 darwin·arm64·Node 22.23.4 로 뽑았다(테스트 계획 4절은 「첫 작성 task」 라 했다. 덤프 스크립트·기준 파일이 엔지니어 소유다).
  3. B red 14건은 고치지 않고 `pre-red` 로 올린다(ADR-0049 2.6 (3)). 앞 증분이 알린 여섯 밖 여덟이 있다(i2 TC-005·008, epic-20261119 TC-001·002·014·015·016·017). i2 TC-005 는 TASK-1·2·3 뒤 green 이 될 수 있다. 나머지가 red 로 남으면 AC-004 의 「기존 인수 시험 실패 0건」 이 서지 않는다. 테스트 계획 N절은 이를 S4a 판단으로 넘겼다. 이 계획은 고치지 않기로 했다. epic-20261119 뽑기 화면 시험은 이 증분 범위(PRD 6절) 밖 동작을 단언하기 때문이다. TASK-3 V5 가 남은 red 를 `impl/TASK-3.md` 에 적고 S5 가 본다.
  4. ADR 6절의 `CalcStartTracker` 자리(`apps/web/components/forms/`)는 ADR 이 가정이라고 적었다. 이 계획은 `TrackOnMount` 옆 `apps/web/components/analytics/` 로 두었다. `typePageUxKey` 는 B 의 `apps/web/server/type-pages/ux-key.ts` 에 있다(ADR 은 `components/type-pages/` 로 가정).
  5. TC-005 는 ADR 6절의 「플랫폼이 다르면 해시 견줌만 skipped」 보다 엄격하다(테스트 계획 N절). Linux 실행기에서는 늘 견준다.
- 상류 불일치(이 계획이 덮었고 상류 문서는 고치지 않는다): 화면 명세 UX-epic-20261116-i3-01 이 「앞 증분 Key `personality_section`·`wealth_section` 이 이미 있다」 고 적었으나 B 에 없다(TASK-0a 확인 4). ADR-0049 2.1 은 `applyTypePageSentences` 가 「이미 넣었을 수 있다」 고 적었으나 B 에 없다(확인 1). 둘 다 TASK-1 이 둔다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새로 붙이는 외부 도구가 없다. 웹은 기존 Cloudflare Workers + OpenNext 와 D1, 지표는 기존 GA4 장치 그대로다. 그래서 `stack_references:` 에 등록부 절차 문서를 넣지 않았다. GA4 속성에서 `calc_start` 가 보이는지 확인하는 일은 운영자 몫이다(ADR-0049 2.7 의 4).
- 사람 대기:
  - 운영 배포: ADR-0049 2.7 체크리스트(`deploy-checklist.md`)로 운영자가 한다(S6 는 열리지 않는다). TASK-3 이 요약 값을 `impl/TASK-3.md` 에 남긴다.
  - 상류 확인 요청(ADR-0049 N절 셋): 「calc_start 와 나중에 한 동의」(`[S3]`)는 이 계획이 (a) 로 가정했다. 「나눌 수 없는 대유형 반응 항목의 글」 은 TASK-0a 확인 7 이 0 이라 열리지 않는다. 「유형 페이지 문장이 공용 목록과 다를 때」 는 확인 1 이 같은 목록·같은 순번이라 열리지 않는다.
  - 시험 수정: TASK-1·2·3 에서 앞 에픽 시험이 옛 문장·옛 HTML 을 글자로 단언해 깨지면 그 task 가 `needs_test_fix` 로 멈춘다. Product `pipeline.yaml` 의 `test_fix` 가 `auto` 면 QA 시험 수정 task 가 자동으로 열린다. `off` 면 사람이 켜거나 고친다.
- 남은 위험:
  - TASK-2·3 은 겹침 문장을 로캘마다 420개 새로 쓴다(겹침 묶음 28). 앞 증분이 이 양 때문에 시간 상자에 닿았다. 한 세션(3600초)에 끝나지 않을 수 있어 task 에 대유형 묶음 단위 batch·커밋과 이어받기를 적었다.
  - TASK-1 은 네 가지 코드 변경을 한 task 에 묶었다. batch 를 나누고 이어받기를 적었다.
  - 공유 그림 sha256(TC-005)은 기준을 뽑은 환경(darwin·arm64)과 Linux CI 의 글꼴·렌더러가 같아야 같다. 갈리면 TASK-3 이 기준을 CI 값으로 바꾼다. 그림 바이트를 바꿔야 같아지면 CR 이다.
  - 문장의 뜻과 말맛, 비슷한 틀의 되풀이는 시험이 보지 못한다. 배포 전 사람 읽기가 본다(ADR-0049 2.7 의 5).
  - `calc_start` 는 고르기 전에 입력 화면을 연 방문자를 세지 못한다(ADR-0049 2.2). MET-epic-20261116-i3-02 가 낮게 나올 수 있어 판정 기록에 적는다.
