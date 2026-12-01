<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-01
last-reviewed: 2026-12-02
status: active
epic-key: epic-20261104-i2-redo
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
related:
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0a.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-1.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-2.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-3.md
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
  - [context/TASK-2.md](../context/TASK-2.md): TC-010, 옛 테스트 계획 5절, ADR-0060 2.3(TASK-2 가 dropped 라 낡았다)
  - [context/TASK-3.md](../context/TASK-3.md): 두 번째로 고친 TC-010·5절(테스트 계획 `f051b225`), ADR-0060 2.3, Q-epic-20261104-i2-redo-01·02 답, 고칠 파일·줄 표
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261104-i2-redo     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261104-i2-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0060 가정 항목을 Source 로 확인하고 6절 새 심볼을 스텁으로, 시험 도움을 실제로 둔다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(TASK-0a·TASK-0d) 머지를 기다리는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 카카오톡 보내기를 운영에서 켜고 초대 제출을 서버에서 한 번만 받는다 | done | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 카카오 버튼·초대 제출·초대 화면 골든을 단언하는 앞 에픽 인수 시험을 새 동작에 맞춘다 | dropped | TASK-0m, TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | 앞 에픽 인수 시험(카카오 버튼·초대 제출)과 낡은 결과 골든·TC-010 판정을 두 번째로 고친 테스트 계획 5절대로 맞춘다 | todo | TASK-0m, TASK-1 | 9 |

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
TASK-3   (TASK-2 는 dropped, TASK-3 이 대신한다)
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
| TC-epic-20261104-i2-redo-010 | integration | TASK-0d | TASK-3 |
| TC-epic-20261104-i2-redo-011 | device_manual(`phase: post_deploy`) | 없음(사람 서명) | 없음 |

### 3.2 덮음

- must AC 001~006 은 TASK-1 V2 가 덮는다(TC-001~009). should AC-007 은 TASK-3 V1 이 덮는다(TC-010).
- REQ-001·002·003 과 UX-01·02·03 은 TASK-1 이, REQ-004 는 TASK-3 이 `implements` 한다. dropped TASK-2 의 `implements` 는 세지 않는다.
- 지표 이벤트 EVT-01·02·03 은 TC-002·003·006·009 가 `observes` 로 본다. 이 TC 들은 TASK-0d 가 인수 테스트로 쓴다.
- TC-011 은 운영 키와 콘솔 등록이 있어야 볼 수 있다. 배포 뒤 사람이 서명한다. TASK-1 V8 이 PR 본문에 그 절차를 싣는다.

## N. Notes

- 2026-12-02 S4a 두 번째 재계획(S3 두 번째 재개 뒤). TASK-3(PR #976)이 `needs_human` 으로 멈췄다. TC-seo-geo-aeo-010 이 결과 골든 `private-result.ko.html` 때문에 red 인데 TASK-3 본문이 그 파일을 커밋하지 못하게 했다. Q-epic-20261104-i2-redo-02(`[S3:qa]`)가 선조치로 추천안을 골랐다. S3 가 테스트 계획 5절·TC-010 설명을 고쳤다(테스트 계획 `f051b225`). ADR-0060 은 그대로다(`7e0d5303`).
  - 반복 1 은 TASK-3 을 dropped 로 두고 새 TASK-4 로 대신했다. 단계 루프 게이트 increment_check 가 dropped task 까지 세어 묶음이 여섯(0a·0d·1·2·3·4)이라 막았다(findings iter-01 `increment_tasks_over`).
  - 반복 2 에서 고친 것: 커밋된 dropped TASK-2 는 지울 수 없다. 그래서 새 task 를 두지 않고 TASK-3 을 todo 로 되돌렸다. TASK-3 의 blocked 사유 재개 조건(질문의 답)이 찼다. 1~4절과 N절 앞부분을 반복 1 의 TASK-4 내용으로 다시 썼다. 박제 예외의 까닭은 TASK-3 N절 「재계획으로 todo 로 되돌림」 소절에 적었다. 추적하지 않는 `tasks/TASK-4.md`·`context/TASK-4.md` 는 지웠다. 묶음은 0a·0d·1·2·3 다섯이다.
  - 사본 `context/TASK-3.md` 를 테스트 계획 `f051b225` 기준으로 다시 썼다. 다시 뽑는 HTML 골든은 `private-result.ko.html` 이고 받아들이는 조건(cut base `f1de4ec1` 판과 바이트 같음)은 TASK-3 V7 이다. 초대·궁합 골든이 바뀌지 않았는지는 V3 이 본다.
  - ADR-0060 2.3 의 초대 골든 문장은 낡았다(테스트 계획 N절 13). 이 세션은 Product 에 쓰지 못한다. 사본에 「어긋나면 테스트 계획 5절을 따른다」 고 적었다. ADR 문장은 다음 S3 엔지니어 반복이나 사람이 고친다.
  - TASK-0a·0d·0m·1 은 done 이라 고치지 않았다. 새 진입 웨이브 task 가 없어 TASK-0m 은 done 그대로다. TASK-3 의 선행이 모두 done 이라 바로 ready 다.
  - 다음에 또 시험 고침 task 를 다시 세워야 하면 같은 길(TASK-3 을 되돌려 고침)을 쓴다. 새 task 를 더하면 묶음 상한 다섯을 넘는다.
  - TASK-3 V 가 쓰는 명령 가운데 allowlist 에 없을 수 있는 접두: `git worktree add`(cut base 판, 템플릿 allowlist 에 `git worktree` 가 있다), `shasum -a 256`(V7). 단계 루프 게이트 `ultra_config_check` 가 경고로 알려 준다.
- 2026-12-02 S4a 재계획(S3 재개 뒤 반복 1). 입력 사본에 `findings/` 가 없다. TASK-2 가 `needs_human` 으로 멈췄다. TC-epic-20261104-027·045 가 이 에픽 의도대로 red 인데 옛 5절이 두 기대값을 못 바꾸게 했다. Q-epic-20261104-i2-redo-01(`[S3:qa]`)이 선조치로 추천안을 골랐다. S3 가 테스트 계획 5절·TC-010 과 ADR-0060 2.3 을 고쳤다(테스트 계획 `c9644f38`, ADR-0060 `7e0d5303`). 고친 것:
  - TASK-2 를 `dropped` 로 두었다. 본문(비목표의 TC-027·045 기대값 고정, V4 의 `task2-*` diff 비어 있음, TC-027 에서 `needs_human` 으로 끝내라는 N절)이 새 5절과 맞지 않는다. task 본문은 박제라 고치지 않았다.
  - TASK-3(QA)을 새로 두어 TASK-2 를 대신한다(`supersedes: TASK-2`). TC-027 골든 한 항목과 TC-045 두 번째 입력을 고친다. TC-010 시험 파일의 본 단언 둘(`failed` 빈 목록, `numFailedTests` 0)을 걷는다. 테스트 계획 N절 11 이 TC-010 을 `REQUIRED_TCS` 만 판정하게 바꿨기 때문이다. 기준선에서 TC-epic-20261104-034 가 red 라 그 단언이 남으면 TC-010 이 끝내 green 이 못 된다(`impl/TASK-0d.md` 「앞 에픽 기준선」).
  - TASK-2 가 TC-042 를 `task6-events.test.tsx` 로 잘못 적었다. 실제는 `task5-match-share.test.tsx` 230줄이다. TASK-3 에서 바로잡았다.
  - TASK-0a·0d·0m·1 은 done 이라 고치지 않았다. 새 진입 웨이브 task 가 없어 TASK-0m 은 done 그대로다. TASK-3 의 선행이 모두 done 이라 바로 ready 다.
  - 2절 표의 상태 열을 task 파일에 맞췄다. TC 배정 표와 덮음 줄의 TASK-2 를 TASK-3 으로 바꿨다.
  - 구현 task 수(게이트 뺀 묶음): 0a·0d·1·3 넷이다. dropped 는 세지 않는다.
- 인수 테스트는 TASK-0a 가 아니라 QA task TASK-0d 가 쓴다. 이 저장소에서 `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유다. 엔지니어 TASK-0a 가 쓰면 `foreign_owned` 다. 앞 에픽 svg-css-8-280ms 선례를 따랐다. TASK-0a 는 스텁과 시험 도움(`apps/web/test-support/`, 엔지니어 소유)을 맡는다. 인수 테스트를 CI 필수 체크에서 빼는 명령은 두 task V 에 모두 적었다(`plan-infra-07`).
- TASK-0c 는 만들지 않았다. `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있다(ADR-0060 7절, ADR-0003 7절). 이 에픽은 workflow 를 바꾸지 않는다.
- TASK-0d 는 integration 층 TC(005·007·008·010)가 있어 시험 실행 환경 확인 시험도 함께 둔다(`plan-qa-05`).
- 구현 task 를 둘로 나눈 까닭은 역할이 달라서다. TASK-1 은 엔지니어이고 TASK-3(옛 TASK-2)은 앞 에픽 인수 시험을 고치는 QA 다. TASK-1 의 `tested-by` 에 앞 에픽 TC 가 없다. 그래서 QA task 를 뒤에 두어도 TASK-1 이 막히지 않는다. TASK-0m 뒤 의존 사슬은 둘이다(TASK-1 → TASK-3).
- 웹 venture 기본 task 셋(SEO 파일·지표와 동의 배너·바닥 법적 링크, `plan-infra-08`)은 두지 않았다. release.json `target` 이 `none` 이다. 이 에픽은 새 이벤트도 새 공개 페이지도 만들지 않는다.
- 드레인 설정 `ultra.config.json` 은 작업 디렉터리 루트에 심볼릭 링크로 있다. 그래서 이 세션은 고치지 않았다. 링크 대상이 작업 디렉터리 밖이라 이 세션은 내용을 읽지 못했다. ADR-0060 7절에 따르면 `gates` 는 CIC-0001 다섯 명령과 글자까지 같다. 마지막 줄 `corepack pnpm build` 는 release.json `build.command` 와 같다. task V 가 쓰는 명령 가운데 allowlist 에 없을 수 있는 접두는 사람이 확인한다.
  - `corepack pnpm test <경로>`(TASK-0a V2, TASK-0d V1·V4, TASK-1 V2·V3·V4, TASK-3 V1·V2)
  - `git diff`(TASK-3 V3~V6)
  - `git grep`(TASK-1 V5)
  - `python3 ~/.ai-config/scripts/sdlc/ui_lint.py`(TASK-1 V6)
  - `bash ~/.ai-config/scripts/ultra/gate_verify.sh`(모든 task)
  - 단계 루프 게이트 `ultra_config_check` 가 경고로 알려 준다.
- 외부 도구 등록부(`references/infra/integrations.md`)에 카카오 JavaScript SDK 줄이 없다. 에픽을 닫기 전에 대화 세션이 `/capture-knowledge` 로 더한다(ADR-0060 N절).
- 입력 매니페스트의 UXDR-0055 `git_blob` 은 `e1c9a0a9…` 다. brief 의 승인 blob 표기와 다를 수 있다. 사본은 매니페스트 blob 을 머리에 적었다. 낡았는지는 그 해시로 대조한다.
- 열린 상류 질문: 카카오 링크 utm(ADR-0060 N절, 제안 표지 `[S2]`)은 아직 답이 없다. 이 계획은 ADR 결정 (1)을 따른다. 카카오 갈래만 쿼리 없는 주소다. 답이 (2)면 TC-002·003 과 TASK-3 의 카카오 기대값을 다시 계획한다.
- 선조치로 답한 Q-epic-20261104-i2-redo-01(TC-027 골든 한 항목 다시 뽑기, TC-045 두 번째 입력 바꾸기)은 배포 뒤 사람이 확인한다. TASK-3 V8 이 두 골든 차이의 사람 확인을 PR 에 요청한다.
- ADR-0060 2.2 의 3.3(지운 궁합의 낡은 선점 다시 만들기)과 2.2 의 4(지우기·보관 정리)는 AC 가 요구하지 않는다. 그래서 TC 가 없다(테스트 계획 N절 8). TASK-1 V3 의 단위 시험이 대신 본다.
