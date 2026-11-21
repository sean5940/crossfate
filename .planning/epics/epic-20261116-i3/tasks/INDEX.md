<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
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
supersedes: null
superseded-by: null
---

# epic-20261116-i3 — Task Index

## 1. 개요

교차운세 세부형 증분 3 이다(lite 경로, ADR-0049·UXDR-0041). 앞 증분 i2 가 시간 상자에 닿아 넘긴 수용 기준(유형 페이지 겹침 0, 화면·키·결정성 유지, 고정 판 CI 공유 그림 해시, 기존 인수 시험 통과)과 앞 증분 발견(반응 저장의 항목 키를 언어와 무관한 한 곳에서 내기, 유형 페이지 화면 Key 한 함수, 유형 페이지 메타 기준)을 닫고 지표 이벤트 `calc_start` 를 더한다. 겹침 정리는 앞 증분이 둔 데이터 경로(`TYPE_PAGE_FIXES_KO`·`_EN`)를 채우는 일이고 화면 모양·반응 규칙은 바꾸지 않는다. 배포는 운영자가 ADR-0049 2.7 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0049 2.5·2.6·6절·확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 공통 규칙과 TC 열 원문, 기존 시험 고치기 규칙), [context/TASK-1.md](../context/TASK-1.md)(ADR-0049 2.2~2.4, UXDR-0041, TC-004·007·008), [context/TASK-2.md](../context/TASK-2.md)(ADR-0049 2.1, TC-002·003), [context/TASK-3.md](../context/TASK-3.md)(영어 문장, 통합 확인, TC-001·005·006·009·010)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261116-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261116-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0049 N절 확인 항목을 답하고, 스텁·시험 도움·acceptance-diff.md 를 두며, 회귀 기준 파일을 고정 Node 판(22.23.4)에서 이 증분 B 기준으로 다시 뽑는다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 열을 인수 테스트로 쓰고, 기존 인수 시험 가운데 기준 파일 칸·고칠 문장 위치를 단언하는 곳을 미리 고쳐 acceptance-diff.md 에 올린다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 항목 답·스텁·시험 도움·새 기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | `calc_start` 를 입력 화면에서 보내고, 반응 저장의 항목 키를 `reactionKeysOfResult` 한 곳에서 내며, 유형 페이지 화면 Key 를 `typePageUxKey` 한 함수가 내게 한다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 유형 페이지 32장의 한국어 성격·재물운 겹침 문장을 `TYPE_PAGE_FIXES_KO` 에 새로 쓴다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 영어 유형 페이지 겹침 문장을 쓰고 겹침 0·바뀌지 않음·기존 인수 시험 통과·고정 판 공유 그림 해시를 마지막으로 확인한다 | todo | TASK-0m, TASK-1, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (확인 항목·스텁·시험 도움·새 기준 파일)
  ↓
TASK-0d (TC 001~010 인수 테스트, 기존 시험 미리 고치기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (calc_start·반응 키·유형 페이지 Key)  ‖  TASK-2 (한국어 문장)
  ↓
TASK-3 (영어 문장·통합 확인)
```

- TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-2 → TASK-3). TASK-3 은 통합 흐름 task 라 TASK-1·2 에 기댄다.
- TASK-0m 다음 줄에 TASK-1·TASK-2 가 나란히 선다.
- 영향 경로를 나눴다. TASK-1 은 `apps/web/lib/analytics/`·`apps/web/components/analytics/`·출생 정보 입력 화면(`apps/web/app/[locale]/birth/`·`apps/web/components/BirthForm.tsx`)·`apps/web/server/result-view/`·`apps/web/server/reactions/`·`apps/web/server/type-pages/`·유형 페이지(`apps/web/app/[locale]/type/`·`apps/web/components/type-pages/`), TASK-2 는 `packages/narrate/src/subtypes/type-page-fixes-ko.ts`(와 한국어 문체 검사 입력), TASK-3 은 `packages/narrate/src/subtypes/type-page-fixes-en.ts` 만 고친다. 세 task 가 함께 읽는 값(`typePageSentences`·`typePageFixTargets`·`TYPE_PAGE_FIXES`, `reaction-keys.ts`·`ux-key.ts`·`calc_start` 이벤트 칸의 스텁, 시험 도움)은 TASK-0a 가 미리 둔다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 열을 모두 쓴다. 머리 단언과 공통 규칙은 `context/TASK-0d.md` 2·3절이다.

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
| REQ-epic-20261116-i3-001, UX-epic-20261116-i3-01 | TASK-2 V2·V3(한국어. TC-002·003)와 TASK-3 V2(TC-001) |
| REQ-epic-20261116-i3-002 | TASK-1 V4(TC-004 Key 한 함수)·TASK-2 V3(TC-003 화면·결정성·메타) |
| REQ-epic-20261116-i3-003 | TASK-0a V3(기준 파일을 고정 판에서 뽑음)와 TASK-3 V3(TC-005) |
| REQ-epic-20261116-i3-004 | TASK-3 V4·V5(TC-006·009·010, 인수 시험 전체). 시험 미리 고치기는 TASK-0d V4 |
| REQ-epic-20261116-i3-005, UX-epic-20261116-i3-02 | TASK-1 V3(TC-007) |
| REQ-epic-20261116-i3-006, UX-epic-20261116-i3-03 | TASK-1 V2(TC-008) |
| AC-epic-20261116-i3-001~006 | TC-001~010 이 `verifies` 로 잇는 위 task V |
| EVT-epic-20261116-i3-02(`observes`) | TC-008. 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |
| EVT-epic-20261116-i3-01·04·05·06(`observes`) | TC-009. 작성은 TASK-0d |
| EVT-epic-20261116-i3-03(`observes`) | TC-010. 작성은 TASK-0d |

테스트 계획의 TC 열(001~010)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 열 개 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-002·003·005·006·009·010 이다. PRD REQ 여섯은 모두 scope in 이고 각각 TASK-0a·1·2·3 의 `implements` 에 있다. must AC 다섯(001·002·003·004·006)과 should AC 하나(005)가 모두 task V 에 있다. 화면 명세 셋은 TASK-1·2 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 새로 쓴 계획이다(S4a 반복 1, 2026-11-21). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 입력 매니페스트의 승인 blob(PRD 1a26481, ADR-0049 28b6cbe, UXDR-0041 204a779, 테스트 계획 6fd46a6, keys.md aa17c51, 화면 명세 5b3b035·b89a773·ab98993, analytics-spec dc7b368, release.json 405297e)에 맞췄다. 이 세션은 Source 를 읽었고 코드는 돌리지 못했다. 입력 사본에 `settings/local-gates.json` 이 없어 CI 체크 목록(ADR-0049 7절)의 다섯 명령을 로컬 게이트 기준으로 삼았다.
- 게이트 밖 task 는 다섯(0a·0d·1·2·3)으로 lite 상한에 찼다. TASK-0b 는 두지 않는다(lite). 인수 테스트 경로가 QA 소유라 TASK-0d(QA)가 `authors` 로 자동 TC 열을 가진다(`plan-qa-03`). 테스트 계획이 integration 층을 TC 넷에 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002(리포트 업로드 단계 포함)가 이미 있고 두 job 이 `actions/setup-node` 의 `node-version-file: .nvmrc` 를 쓴다. ADR-0049 7절이 새 job·새 CIC 를 두지 않는다고 정했다. TASK-0a 확인 5 가 `.nvmrc` 값이 22.23.4 인지 다시 본다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」(`plan-infra-07`): CIC-0001 이 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다. 모든 task V1 이 그 다섯 명령이다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). 이 계획의 task V 명령 접두는 `corepack pnpm test`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`git diff --stat`·`git grep`·`gh pr list`·`node apps/web/scripts/dump-subtype-regression.ts`·`node --version` 이다. 정본 allowlist 가 `node apps/web/scripts`·`node --version`·`git grep`·`git merge-base` 접두를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 `Bash(node apps/web/scripts:*)`·`Bash(node --version:*)`·`Bash(git grep:*)`·`Bash(git merge-base:*)` 를 더한다. 앞 증분 i2 가 같은 접두를 썼다.
- 테스트 계획과 다르게 정하거나 보충한 것(사람, S4a 승인 때 볼 것):
  1. 테스트 계획 4절은 기준 파일을 「첫 작성 task 가 뽑는다」 고 했다. 덤프 스크립트·기준 파일 경로(`apps/web/`)가 엔지니어 소유라 TASK-0a 가 뽑는다. 앞 증분 i2 와 같은 순서(새 파일·시험 도움만 고친 상태에서 뽑고 그 뒤에 운영 파일 스텁)를 쓴다.
  2. `acceptance-diff.md` 는 ADR-0049 2.6 이 Source `.planning/epics/<key>/` 를 정했다. 앞 증분은 같은 목록을 QA 가 쓸 수 있는 `test/acceptance/.../support/` 로 옮겼다. 이 계획은 ADR 경로를 지키고 TASK-0a 가 머리 줄만 있는 표를 만들고 TASK-0d 가 행을 더하게 했다. QA 쓰기 범위 밖이라 `foreign_owned` 가 나면 TASK-0d 가 멈추고 사람이 경로를 정한다(TASK-0d N절). 사람이 승인 때 경로를 확정한다.
  3. 구현 task 순서는 ADR-0049 N절 (가)~(바) 를 묶었다. (가) calc_start·(나) 반응 키·(다) 유형 페이지 Key 는 서로 기대지 않는 작은 일이라 TASK-1 하나로 묶었다. (라) 읽기 교체는 앞 증분이 이미 했다(`typePageSentences` 가 B 에 있다. 확인 1 이 다시 본다). (마) 문장 쓰기를 한국어 TASK-2·영어 TASK-3 으로 나눠 영향 경로(`type-page-fixes-ko.ts`·`-en.ts`)가 겹치지 않게 했다. (바) 기존 시험 고치기는 TASK-0d 에 합쳤고 시험 수정 요청 task 를 따로 두지 않았다(게이트 밖 task 상한). 문장 글을 글자로 단언한 앞 에픽 시험이 TASK-2·3 에서 새로 깨지면 그 task 가 `needs_test_fix` 로 멈추고 사람이 QA 시험 수정 task 를 더하는 재계획을 정한다.
  4. ADR 6절의 `CalcStartTracker`·`typePageUxKey` 위치(`apps/web/components/forms/`·`apps/web/components/type-pages/ux-key.ts`)는 ADR 이 가정이라고 적었다. Source 에서 확인한 실제 자리(`apps/web/server/type-pages/ux-key.ts`, 입력 화면은 `apps/web/app/[locale]/birth/` 와 `BirthForm.tsx`)를 task 에 적었고 TASK-0a 확인 3·4 가 다시 적는다.
  5. TC-005 는 ADR 6절의 「플랫폼이 다르면 해시 견줌만 skipped」 보다 엄격하다(테스트 계획 N절). Linux 실행기에서는 늘 견준다. 이 차이는 중간 상태에서만 드러난다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새로 붙이는 외부 도구가 없다. 웹은 기존 Cloudflare Workers + OpenNext 와 D1, 지표는 기존 GA4 장치 그대로다. 그래서 `stack_references:` 에 등록부 절차 문서를 넣지 않았다. GA4 속성에서 `calc_start` 가 보이는지 확인하는 일은 운영자 몫이다(ADR-0049 2.7 의 4).
- 사람 대기:
  - 운영 배포: ADR-0049 2.7 체크리스트(`deploy-checklist.md`)로 운영자가 한다(S6 는 열리지 않는다). 파일을 만드는 배포 task 는 두지 않았다. TASK-3 이 요약 값을 `impl/TASK-3.md` 에 남긴다.
  - 상류 확인 요청(ADR-0049 N절 셋): 「calc_start 와 나중에 한 동의」(`[S3]`)는 이 계획이 (a) 로 가정했다. 「나눌 수 없는 대유형 반응 항목의 글」·「유형 페이지 문장이 공용 목록과 다를 때」는 조건부이고 TASK-0a V5 의 (3)·(1)에서 사실이 드러날 때 연다(워커는 `BLOCK_REASON=spec_gap` 으로 멈춘다).
- 남은 위험:
  - TASK-2·3 은 겹침 문장을 새로 쓴다. 앞 증분이 센 고칠 위치는 한국어·영어 각각 수백 개다(`.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json`). 앞 증분이 이 양 때문에 시간 상자에 닿았다. 한 세션(3600초)에 끝나지 않을 수 있어 task 에 대유형 묶음 단위 batch·커밋과 이어받기를 적었다. 위치 수는 TASK-0a 가 B 에서 다시 센다. 0 이면 TASK-0a 가 멈춘다(ADR-0049 2.1 「위치 수 0」).
  - 공유 그림 sha256(TC-005)은 기준을 뽑은 환경과 시험 환경의 글꼴·렌더러가 같아야 한다. macOS 기준과 Linux CI 해시가 갈리면 TASK-3 이 기준을 CI 값으로 바꾼다. 그림 바이트를 바꿔야 같아지면 CR 이다.
  - 문장의 뜻이 맞는지·말맛과 비슷한 틀의 되풀이는 시험이 보지 못한다. 배포 전 사람 읽기가 본다(ADR-0049 2.7 의 5).
  - `calc_start` 는 고르기 전에 입력 화면을 연 방문자를 세지 못한다(ADR-0049 2.2). MET-epic-20261116-i3-02 가 낮게 나올 수 있어 판정 기록에 적는다.
