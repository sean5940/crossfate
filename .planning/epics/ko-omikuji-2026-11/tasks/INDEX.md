<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: active
epic-key: ko-omikuji-2026-11
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
related:
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-1.md
supersedes: null
superseded-by: null
---

# ko-omikuji-2026-11 — Task Index

## 1. 개요

한국어 첫 화면 뽑기 입구 증분의 구현 계획이다(lite 경로, ADR-0055·UXDR-0051). 첫 화면 기능 줄 묶음 아래에 입구 안내와 입구 링크 「흔들어 오늘의 운세 뽑기」(`/omikuji`)를 두고, 누름에 `omikuji_entry_click`(`placement`=`home`)을 동의한 방문자에게만 보내며, `release:build` 가 측정 ID 없이 나가지 못하게 한다. 배포는 S6 가 `cloudflare-workers` 로 한다(release.json).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0055 6절 시그니처·스텁 규칙·확인 항목과 S4a 가 먼저 본 것), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1~5절 원문·작성 규칙), [context/TASK-1.md](../context/TASK-1.md)(ADR-0055 2.1~2.5·7절, 화면 명세 입구 꼴, EVT-01)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync ko-omikuji-2026-11     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify ko-omikuji-2026-11   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0055 확인 항목을 답하고 6절 심볼을 스텁으로 둔다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 기준 파일을 B 에서 뽑고 테스트 계획의 자동 TC 여덟과 시험 실행 환경 확인을 인수 테스트로 쓴다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 답·스텁·기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 한국어 첫 화면에 뽑기 입구와 입구 클릭 이벤트를 두고 운영 빌드가 측정 ID 없이 나가지 못하게 한다 | todo | TASK-0m | 8 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (확인 1~7·스텁)
  ↓
TASK-0d (기준 파일·자동 TC 여덟·env 시험)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (입구·이벤트·문구·운영 빌드 측정 ID 검사)
```

- 게이트 밖 task 는 0a·0d·1 셋이다. TASK-0m 뒤 사슬은 하나다.
- 영향 경로:
  - TASK-0a: `apps/web/components/home/` 새 파일 셋(스텁), `apps/web/scripts/release/measurement-id-check.ts`(스텁), `apps/web/test-support/__tests__/adr-0055-exports.test.ts`, `.planning/epics/ko-omikuji-2026-11/impl/`.
  - TASK-0d: `integration_test/acceptance/ko-omikuji-2026-11/`, `.planning/epics/ko-omikuji-2026-11/impl/`.
  - TASK-1: `apps/web/components/home/`, `apps/web/i18n/ko/`, `apps/web/lib/copy/haeyo.ts`, `apps/web/lib/analytics/`(표와 그 표를 견주는 엔지니어 소유 시험), `apps/web/scripts/release/`, CSP 파일(TASK-0a 확인 5 가 찾았을 때).

### TC 와 파일 배치

| task(tested-by) | TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 001 | widget | `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx`(0d) |
| TASK-1 | 002 | widget | `…/tc-002-baseline.test.tsx`(0d), 기준 파일 `home-baseline.json`(0d, B) |
| TASK-1 | 003 | widget | `…/tc-003-overflow.test.tsx`(0d) |
| TASK-1 | 004(baseline green) | widget | `…/tc-004-english.test.tsx`(0d) |
| TASK-1 | 005 | widget | `…/tc-005-consent-granted.test.tsx`(0d) |
| TASK-1 | 006 | widget | `…/tc-006-consent-off.test.tsx`(0d) |
| (S6 뒤 사람) | 007(device_manual, post_deploy) | device_manual | 시험 코드 없음. TASK-1 V8 이 서명 절차를 PR 에 둔다 |
| TASK-1 | 008 | integration | `…/tc-008-measurement-id.test.ts`(0d) |
| TASK-1 | 009(baseline green) | integration | `…/tc-009-prior-omikuji.test.ts`(0d) |
| (env) | 없음 | - | `…/env.test.ts`·`env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-ko-omikuji-2026-11-001, UX-ko-omikuji-2026-11-01 | TASK-1 V2(TC-001~004)·V7·V8 |
| REQ-ko-omikuji-2026-11-002 | TASK-1 V2(TC-005·006)·V3·V4 |
| REQ-ko-omikuji-2026-11-003, UX-ko-omikuji-2026-11-02 | TASK-1 V2(TC-001 (다)·008·009)·V3·V5 |
| AC-ko-omikuji-2026-11-001~006 | TASK-1 V2(TC-001~006) |
| AC-ko-omikuji-2026-11-007 | TASK-1 V2(TC-008·009)·V5, 배포 뒤 TC-007 서명(TASK-1 V8 이 절차를 둔다) |
| EVT-ko-omikuji-2026-11-01·09 | TC-005·006(작성 TASK-0d, `plan-qa-06`) |
| EVT-ko-omikuji-2026-11-02~08 | TC-009(작성 TASK-0d), 배포 뒤 TC-007 |

테스트 계획의 TC 아홉이 모두 어느 task V 에 있다. 자동 TC 여덟은 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-004·009 다. device_manual 은 TC-007 하나이고 `phase: post_deploy` 라 S5 에서 서명을 요구하지 않는다. PRD REQ 셋은 모두 scope in 이고 TASK-1 의 `implements` 에 있다. must AC 일곱이 모두 task V 에 있다. 화면 명세 둘은 TASK-1 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-11-29 S4a 반복 1 생산. 입력 사본에 `findings/` 가 없다. 입력은 다시 연 S3 의 승인 판이다: ADR-0055 e78a672, 테스트 계획 5f48779, PRD 237e51e, keys.md 5fe97f9, 화면 명세 ab5c4b3·8077f3f, analytics-spec eeb905d, release.json f0cae60. 작업 디렉토리에 앞 판(ADR 30f205f·테스트 계획 883e181·release.json 180df27)으로 쓴 미커밋 계획이 남아 있었다. 바뀐 상류는 ADR N절의 임시 ID 정정, 테스트 계획 N절 재실행 메모, release.json `adr` 칸(`ADR-0055`)뿐이다. 결정·시그니처·TC 본문이 같아 task 분해는 그대로 두고 사본 해시만 새 판으로 고쳤다.
- 구현 task 는 TASK-1 하나다(ADR-0067). ADR-0055 N절은 (가) 입구·이벤트와 (나) 측정 ID 검사 둘로 나눌 수 있다고 적었다. 둘 다 제품 코드가 수백 줄 안이고 맡는 앱·역할이 같아(웹 앱, 엔지니어) 나누는 두 조건에 들지 않는다. 고정비를 한 번만 쓰려고 묶었다.
- TASK-0b 는 두지 않는다. 인수 시험 경로 `integration_test/acceptance/` 가 QA 소유라 엔지니어 TASK-0a 가 쓰면 `foreign_owned` 다. 앞 에픽 result-expectation-gap-2 와 같은 갈래로 QA task TASK-0d 가 `authors` 로 자동 TC 여덟을 가진다(`plan-qa-03`). 테스트 계획이 integration 층(TC-008·009)을 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. 이 갈래가 lite 게이트의 「TASK-0a 가 `authors`」 기대와 어긋나면 사람이 `sdlc model-config-set owns.qa.source` 로 `integration_test/acceptance/ko-omikuji-2026-11/**` 를 뺄지 고른다.
- `plan-infra-07`: 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. 모든 task V 의 게이트가 그 다섯 명령이다.
- TASK-0c 없음: `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0055 7절이 workflow 를 바꾸지 않는다. 이 workflow 의 `on:` 이 `push`·`pull_request` 다. ADR-0049 이후 규칙(`workflow_dispatch` 만)과 다르지만 이 증분 범위 밖이라 고치지 않았다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽들(ADR-0009·ADR-0024)이 이미 두었고 이 증분은 바꾸지 않는다(PRD 5절, ADR-0055 2.5). lite 묶음이라 따로 task 를 두지 않고 TASK-1 V7(`seo_static.py`·`ui_lint.py`)과 TC-005·006(이벤트·동의)으로 확인한다. 앞 에픽 i4·result-expectation-gap-2 와 같은 처리다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새 외부 도구가 없다. 웹은 Cloudflare Workers + OpenNext 줄, 지표는 GA4 줄 그대로다. TASK-1 N절 `stack_references:` 에 두 절차 문서를 적었다.
- `ultra.config.json`: 작업 디렉토리 루트에 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크로 이미 있다. 이 세션은 `--restricted` 로 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). ADR-0055 7절은 `gates` 다섯 명령이 CIC-0001 과 같다고 적었다.
- 사람 대기:
  1. 드레인 설정 확인. 사람이 정본에서 아래를 본다.
     - `allowlist`: `Bash(git merge-base:*)`·`Bash(git worktree:*)`(TASK-0d 기준 파일 B), `Bash(git grep:*)`(TASK-0a V3·TASK-1 V3·V6), `corepack pnpm --filter @crossfate/web release:build` 꼴과 `cf:build` 꼴(TASK-1 V5·V7), `Bash(python3 ~/.ai-config/scripts/sdlc/seo_static.py:*)`·`Bash(python3 ~/.ai-config/scripts/sdlc/ui_lint.py:*)`·`Bash(python3 ~/.ai-config/scripts/ultra/web_shot.py:*)`(TASK-1 V7·V8). `web_preview` 가 없으면 V8 의 화면 찍기는 「판정 요약」 에 적고 S5 가 본다.
     - `gates` 마지막 줄에 `release.json` 의 `build.command`(`release:build`)를 두는 규칙(sdlc-plan 처리 절차 4)은 이번 증분부터 `release:build` 가 측정 ID 없이 늘 멈춘다. 게이트로 두면 늘 red 다. 두지 않는다. TASK-1 V5·V7 이 대신 본다.
  2. 운영자 몫(ADR-0055 N절 「하네스·운영자 몫」): S6 빌드 환경에 `GA4_MEASUREMENT_ID` 값을 넣는다. 없으면 TASK-1 이 둔 검사로 S6 가 「빌드」 에서 멈춘다. 이 에픽 측정 상태에 기존 GA4 속성을 잇는다. 배포 뒤 TC-007 을 서명한다.
- 상류 확인 요청: 없음. 테스트 계획 TC-001~009 와 release.json `smoke` 의 TC 번호(`TC-ko-omikuji-2026-11-001`)가 맞는다.
- 남은 위험:
  - TC-009 는 앞 증분 시험 디렉터리를 자식 vitest 로 돌린다. epic root 에서 이미 red 면 `baseline: green` 이 서지 않아 TASK-1 검증이 막힌다. TASK-0d 가 시작 때 그 결과를 기록한다.
  - 화면의 시각 품질(여백·포커스 고리·시안 대조)은 인수 시험이 보지 않는다. S5 화면 검토가 시안 PNG 와 나란히 본다.
