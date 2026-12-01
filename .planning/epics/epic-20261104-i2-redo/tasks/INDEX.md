<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: active
epic-key: epic-20261104-i2-redo
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
related:
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0a.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-1.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-2.md
supersedes: null
superseded-by: null
---

# epic-20261104-i2-redo — Task Index

## 1. 개요

이 문서는 공유 길 마무리 증분의 구현 계획이다(ADR-0060, UXDR-0055). 궁합·결과 화면 공유 상자에 카카오톡 버튼을 둔다. 버튼은 Worker 비밀 `KAKAO_JS_KEY` 와 SDK 준비 여부로 켜고 끈다. 초대 제출은 D1 `invite_submissions` 선점으로 같은 초대·같은 입력을 한 번만 받는다. 두 일을 단언하는 앞 에픽 인수 시험도 새 동작에 맞춘다. 배포 대상은 `none` 이다. 운영 반영은 프로젝트 릴리스 러너가 맡는다(release.json, ADR-0060 2.4).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용):
  - [context/TASK-0a.md](../context/TASK-0a.md): ADR-0060 6절 시그니처, 스텁 표, 확인 항목, S4a 가 먼저 본 것
  - [context/TASK-0d.md](../context/TASK-0d.md): 테스트 계획 1~5절 원문
  - [context/TASK-1.md](../context/TASK-1.md): ADR-0060 2.1·2.2·2.4, UXDR-0055 2절, 화면 문구와 Key
  - [context/TASK-2.md](../context/TASK-2.md): TC-010, 테스트 계획 5절, ADR-0060 2.3
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261104-i2-redo     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261104-i2-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0060 가정 항목을 Source 로 확인하고 6절 새 심볼을 스텁으로, 시험 도움을 실제로 둔다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(TASK-0a·TASK-0d) 머지를 기다리는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 카카오톡 보내기를 운영에서 켜고 초대 제출을 서버에서 한 번만 받는다 | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 카카오 버튼·초대 제출·초대 화면 골든을 단언하는 앞 에픽 인수 시험을 새 동작에 맞춘다 | todo | TASK-0m, TASK-1 | 6 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m (gate)
  ↓
TASK-1
  ↓
TASK-2
```

### 3.1 TC 배정

| TC | oracle | 작성(authors) | 판정(tested-by) |
|---|---|---|---|
| TC-epic-20261104-i2-redo-001 | widget | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-002 | widget | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-003 | widget | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-004 | widget | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-005 | integration | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-006 | widget | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-007 | integration(`baseline: green`) | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-008 | integration(`baseline: green`) | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-009 | widget | TASK-0d | TASK-1 |
| TC-epic-20261104-i2-redo-010 | integration | TASK-0d | TASK-2 |
| TC-epic-20261104-i2-redo-011 | device_manual(`phase: post_deploy`) | 없음(사람 서명) | 없음 |

### 3.2 덮음

- must AC 001~006 은 TASK-1 V2 가 덮는다(TC-001~009). should AC-007 은 TASK-2 V1 이 덮는다(TC-010).
- REQ-001·002·003 과 UX-01·02·03 은 TASK-1 이, REQ-004 는 TASK-2 가 `implements` 한다.
- 지표 이벤트 EVT-01·02·03 은 TC-002·003·006·009 가 `observes` 로 본다. 이 TC 들은 TASK-0d 가 인수 테스트로 쓴다.
- TC-011 은 운영 키와 콘솔 등록이 있어야 볼 수 있다. 배포 뒤 사람이 서명한다. TASK-1 V8 이 PR 본문에 그 절차를 싣는다.

## N. Notes

- 인수 테스트는 TASK-0a 가 아니라 QA task TASK-0d 가 쓴다. 이 저장소에서 `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유다. 엔지니어 TASK-0a 가 쓰면 `foreign_owned` 다. 앞 에픽 svg-css-8-280ms 선례를 따랐다. TASK-0a 는 스텁과 시험 도움(`apps/web/test-support/`, 엔지니어 소유)을 맡는다. 인수 테스트를 CI 필수 체크에서 빼는 명령은 두 task V 에 모두 적었다(`plan-infra-07`).
- TASK-0c 는 만들지 않았다. `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있다(ADR-0060 7절, ADR-0003 7절). 이 에픽은 workflow 를 바꾸지 않는다.
- TASK-0d 는 integration 층 TC(005·007·008·010)가 있어 시험 실행 환경 확인 시험도 함께 둔다(`plan-qa-05`).
- 구현 task 를 둘로 나눈 까닭은 역할이 달라서다. TASK-1 은 엔지니어이고 TASK-2 는 앞 에픽 인수 시험을 고치는 QA 다. TASK-1 의 `tested-by` 에 앞 에픽 TC 가 없다. 그래서 QA task 를 뒤에 두어도 TASK-1 이 막히지 않는다. TASK-0m 뒤 의존 사슬은 둘이다(TASK-1 → TASK-2).
- 웹 venture 기본 task 셋(SEO 파일·지표와 동의 배너·바닥 법적 링크, `plan-infra-08`)은 두지 않았다. release.json `target` 이 `none` 이다. 이 에픽은 새 이벤트도 새 공개 페이지도 만들지 않는다.
- 드레인 설정 `ultra.config.json` 은 작업 디렉터리 루트에 심볼릭 링크로 있다. 그래서 이 세션은 고치지 않았다. 링크 대상이 작업 디렉터리 밖이라 이 세션은 내용을 읽지 못했다. ADR-0060 7절에 따르면 `gates` 는 CIC-0001 다섯 명령과 글자까지 같다. 마지막 줄 `corepack pnpm build` 는 release.json `build.command` 와 같다. task V 가 쓰는 명령 가운데 allowlist 에 없을 수 있는 접두는 사람이 확인한다.
  - `corepack pnpm test <경로>`(TASK-0a V2, TASK-0d V1·V4, TASK-1 V2·V3·V4, TASK-2 V1·V2)
  - `git grep`(TASK-1 V5)
  - `python3 ~/.ai-config/scripts/sdlc/ui_lint.py`(TASK-1 V6)
  - `bash ~/.ai-config/scripts/ultra/gate_verify.sh`(모든 task)
  - 단계 루프 게이트 `ultra_config_check` 가 경고로 알려 준다.
- 외부 도구 등록부(`references/infra/integrations.md`)에 카카오 JavaScript SDK 줄이 없다. 에픽을 닫기 전에 대화 세션이 `/capture-knowledge` 로 더한다(ADR-0060 N절).
- 입력 매니페스트의 UXDR-0055 `git_blob` 은 `e1c9a0a9…` 다. brief 의 승인 blob 표기와 다를 수 있다. 사본은 매니페스트 blob 을 머리에 적었다. 낡았는지는 그 해시로 대조한다.
- 열린 상류 질문: 카카오 링크 utm(ADR-0060 N절, 제안 표지 `[S2]`)은 아직 답이 없다. 이 계획은 ADR 결정 (1)을 따른다. 카카오 갈래만 쿼리 없는 주소다. 답이 (2)면 TC-002·003 과 TASK-2 의 카카오 기대값을 다시 계획한다.
- ADR-0060 2.2 의 3.3(지운 궁합의 낡은 선점 다시 만들기)과 2.2 의 4(지우기·보관 정리)는 AC 가 요구하지 않는다. 그래서 TC 가 없다(테스트 계획 N절 8). TASK-1 V3 의 단위 시험이 대신 본다.
