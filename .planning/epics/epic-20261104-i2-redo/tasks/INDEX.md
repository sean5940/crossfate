<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-01
last-reviewed: 2026-12-14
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
  - [context/TASK-3.md](../context/TASK-3.md): 세 번째로 고친 TC-010·5절 TC-044 줄·N절 14(테스트 계획 `18b1240e`), ADR-0060 2.2 의 2·3·N절 남은 일, 고칠 파일·줄 표
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync epic-20261104-i2-redo     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify epic-20261104-i2-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0060 가정 항목을 Source 로 확인하고 6절 새 심볼을 스텁으로, 시험 도움을 실제로 둔다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(TASK-0a·TASK-0d) 머지를 기다리는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 카카오톡 보내기를 운영에서 켜고 초대 제출을 서버에서 한 번만 받는다 | done | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 카카오 버튼·초대 제출·초대 화면 골든을 단언하는 앞 에픽 인수 시험을 새 동작에 맞춘다 | dropped | TASK-0m, TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | TC-epic-20261104-044 의 다시 도는 흐름 받은 사람 제출 입력을 P1′ 로 바꾸고 TC-010 REQUIRED_TCS 에 TC-044 를 더한다 | dropped | TASK-0m, TASK-1 | 9 |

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
TASK-3   (dropped: 시간 상자가 뺐다. TASK-2 도 dropped)
```

남은 todo task 가 없다. 이번 증분의 구현은 TASK-1 까지다. AC-epic-20261104-i2-redo-007 은 시간 상자 미룸 기록으로 다음 증분에 넘어갔다.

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
| TC-epic-20261104-i2-redo-010 | integration | TASK-0d | TASK-3(dropped, 미룬 AC-007 만 덮는다) |
| TC-epic-20261104-i2-redo-011 | device_manual(`phase: post_deploy`) | 없음(사람 서명) | 없음 |

### 3.2 덮음

- must AC 001~006 은 TASK-1 V2 가 덮는다(TC-001~009). should AC-007 은 TC-010 이 덮는다. 그 TC 를 판정하던 TASK-3 은 시간 상자가 dropped 로 뺐고 AC-007 은 미룸 기록(`defer: timebox`)으로 다음 증분에 넘어갔다. S5 는 AC-007 을 제외로 센다.
- REQ-001·002·003 과 UX-01·02·03 은 TASK-1 이, REQ-004 는 TASK-3(dropped) 이 `implements` 로 가리킨다. dropped TASK-2 도 REQ-004 를 가리킨다.
- 지표 이벤트 EVT-01·02·03 은 TC-002·003·006·009 가 `observes` 로 본다. 이 TC 들은 TASK-0d 가 인수 테스트로 쓴다.
- TC-011 은 운영 키와 콘솔 등록이 있어야 볼 수 있다. 배포 뒤 사람이 서명한다. TASK-1 V8 이 PR 본문에 그 절차를 싣는다.

## N. Notes

- 2026-12-14 S4a 다섯 번째 재계획(S3 재실행 승인 뒤 반복 1). 입력 사본에 `findings/` 가 없다. 새 `[S3]` 질문·답도 없다. elicitation-log 에는 이미 반영한 Q-01·Q-02 선조치 두 줄만 있다.
  - 상류 내용은 바뀌지 않았다. PRD 는 같은 blob(`110fd8e0`)이다. 테스트 계획은 `18b1240e` 에서 `ebfbf607` 로 바뀌었지만 N절 15 와 `last-reviewed` 만 달라졌다. TC·링크 줄·5절 회귀 보존은 그대로다. ADR-0060 은 `c9c8f3e8` 에서 `e8d73940` 으로 바뀌었다. 달라진 곳은 N절의 2026-12-13 재실행 줄과 7절 「로컬 게이트와 차이」 의 출처 설명뿐이다. 결정·6절 시그니처·7절 CIC 명령은 같다. UXDR-0055·`ux/keys.md`·화면 명세·analytics-spec·release.json 도 내용이 같다.
  - 그래서 task 파일과 `context/` 사본은 고치지 않았다. TASK-0a·0d·0m·1 은 done, TASK-2·3 은 dropped 그대로다. TASK-3 을 되살리지 않는다. 시간 상자 미룸 기록(AC-epic-20261104-i2-redo-007)과 어긋나지 않게 하기 위해서다. 새 진입 웨이브 task 가 없어 TASK-0m 도 done 그대로다. 묶음은 늘지 않는다.
  - `context/` 사본 머리의 해시는 옛 blob 이다. `context/TASK-3.md` 는 테스트 계획 `18b1240e`·ADR-0060 `c9c8f3e8` 이다. 위 차이는 그 사본이 옮긴 TC 원문과 절 밖이다. `context/TASK-1.md` 는 더 앞 판(테스트 계획 `7bf8d027`, ADR-0060 `f521ebc2`)이다. 그 task 는 done 이라 다시 쓰지 않는다. 다음 증분이 TASK-3 사본을 출발점으로 쓸 때 새 blob(`ebfbf607`·`e8d73940`)과 대조한다.
  - 고친 곳은 이 INDEX 의 `last-reviewed`, 2절 동기화 명령(템플릿의 `aic-task-index-sync` 로 바꿈), 이 줄뿐이다.
  - 드레인 설정 `ultra.config.json` 은 여전히 작업 디렉터리 루트의 심볼릭 링크다(대상은 Source 루트). 그래서 고치지 않았다. 이 세션은 링크 대상을 읽지 못한다. ADR-0060 N절 「로컬 게이트 맞춤」(2026-12-13)대로 `gates` 는 CIC-0001 다섯 pnpm 명령이어야 한다. Flutter 템플릿 값으로 덮이지 않았는지 사람이 한 번 본다. 남은 구현 task 가 없어 S4b 드레인이 이 파일로 워커를 띄울 일은 없다.
- 2026-12-02 S4a 네 번째 재계획(반복 1). 입력 사본에 `findings/` 가 없다. 새 `[S3]` 질문·답도 없다. 테스트 계획 blob 은 세 번째 재계획과 같다(`18b1240e`).
  - 그 사이 TASK-3 세 번째 판(PR #996)이 `scope_violation` 으로 blocked 였다. 위반 경로는 모두 다른 에픽(ko-omikuji-2026-11-i2-redo)의 Product 파일이었다. 근거는 그 에픽 L1 세션과 하네스 쓰기 기록이다(`cross_epic`). 이 task 의 범위 결함으로 보이지 않는다. 사람이 PR #996 diff 를 확인할 일로 남긴다.
  - 이어서 시간 상자가 증분 기한(2026-12-02T08:03:05+09:00)에 TASK-3 을 dropped 로 뺐다. AC-epic-20261104-i2-redo-007 은 미룸 기록으로 다음 증분에 넘어갔다. 그 소절은 TASK-3 N절 「시간 상자로 뺌」 에 있다.
  - 이 반복은 시간 상자 결정을 따른다. TASK-3 을 todo 로 되돌리지 않고 새 task 도 두지 않는다. 되살리면 미룸 기록과 S5 AC 표가 어긋난다. 다음 증분이 AC-007 과 TC-044 고침을 다시 맡는다. 사본 `context/TASK-3.md` 와 `impl/TASK-3.md` 가 그 증분의 출발점이다.
  - 고친 곳은 이 INDEX 뿐이다. 2절 TASK-3 상태를 dropped 로, 3절 실행 순서와 TC 배정·덮음 줄을 시간 상자 결과에 맞췄다. task 파일과 사본은 고치지 않았다. TASK-3.md 의 시간 상자 덧붙임은 하네스가 쓴 미커밋 변경이고 S4a 승인 커밋에 함께 든다.
  - REQ-epic-20261104-i2-redo-004 를 `implements` 로 가리키는 task 는 dropped TASK-2·TASK-3 뿐이다. S4a 추적 검사가 dropped task 의 링크를 세지 않으면 이 REQ 가 걸린다. 그때는 다음 반복 findings 로 받아 정한다. 시간 상자 규칙은 승인된 spec 을 고치지 않는다.
  - 다음 증분에 넘길 것: TC-epic-20261104-044 세 건 고침(테스트 계획 5절, P1′ 입력)과 TC-010 `REQUIRED_TCS` 한 줄. 그 전까지 epic root 에서 TC-044 세 건과 TC-010 은 red 다. 미룬 AC 만 덮는 TC 라 S5 를 막지 않는다.
- 2026-12-02 S4a 세 번째 재계획(S3 세 번째 재개 뒤 반복 1). 입력 사본에 `findings/` 가 없다. TASK-3 두 번째 판(PR #983)이 머지돼 done 이었다. 그 판이 TC-epic-20261104-044 세 건이 TASK-1 뒤 red 라고 알렸다(같은 입력 거르기로 받은 사람 제출이 기존 궁합으로 가 `invite_submit` 0건). S3 가 테스트 계획 5절에 TC-044 고침(다시 도는 흐름의 받은 사람 제출 입력만 P1′, 노출 검사 문자열 둘 추가)을 적고 TC-010 `REQUIRED_TCS` 에 TC-044 를 더했다(테스트 계획 N절 14, `18b1240e`). ADR-0060 은 2.3 이 5절과 같게 고쳐지고 N절 「남은 일」 이 더해졌다(`c9c8f3e8`).
  - TASK-3 을 done 에서 todo 로 되돌리고 1~4절과 N절 앞부분을 세 번째 판 범위로 다시 썼다. 새 task 를 더하면 증분 상한 게이트가 묶음 여섯으로 막는다(앞 반복이 정한 길). `evidence` 키는 지웠다. 까닭은 TASK-3 N절 「세 번째 판」 소절에 적었다.
  - 세 번째 판 범위는 두 파일이다. `task6-events.test.tsx` 의 `runNewEventFlows` 받은 사람 제출 한 줄과 노출 검사 목록, `tc-010-prior-acceptance.test.ts` 의 `REQUIRED_TCS` 한 줄이다. 두 번째 판 고침은 이미 epic root 에 있다.
  - 사본 `context/TASK-3.md` 를 테스트 계획 `18b1240e`·ADR-0060 `c9c8f3e8` 기준으로 다시 썼다. 줄 번호는 epic root `034c13e3` 에서 봤다.
  - TASK-0a·0d·0m·1 은 done 이라 고치지 않았다. 새 진입 웨이브 task 가 없어 TASK-0m 은 done 그대로다. TASK-3 의 선행이 모두 done 이라 바로 ready 다. TC 배정 표는 바뀌지 않는다.
  - 남은 사람 확인: TC-010 실행에서 vitest `onTaskUpdate` 시간 초과 오류 1건(시험 passed, `support/child-run.ts` 의 `spawnSync`). 테스트 계획 N절 14 가 판정을 가르지 않는다고 정했다. 실행 환경 소유자(QA)가 비동기 실행으로 바꿀지 따로 정한다.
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
  - `corepack pnpm test <경로>`(TASK-0a V2, TASK-0d V1·V4, TASK-1 V2·V3·V4, TASK-3 V1·V2·V3, 세 번째 판 기준)
  - `git diff`(TASK-3 V4~V6, 세 번째 판 기준)
  - `git grep`(TASK-1 V5)
  - `python3 ~/.ai-config/scripts/sdlc/ui_lint.py`(TASK-1 V6)
  - `bash ~/.ai-config/scripts/ultra/gate_verify.sh`(모든 task)
  - 단계 루프 게이트 `ultra_config_check` 가 경고로 알려 준다.
- 외부 도구 등록부(`references/infra/integrations.md`)에 카카오 JavaScript SDK 줄이 없다. 에픽을 닫기 전에 대화 세션이 `/capture-knowledge` 로 더한다(ADR-0060 N절).
- 입력 매니페스트의 UXDR-0055 `git_blob` 은 `e1c9a0a9…` 다. brief 의 승인 blob 표기와 다를 수 있다. 사본은 매니페스트 blob 을 머리에 적었다. 낡았는지는 그 해시로 대조한다.
- 열린 상류 질문: 카카오 링크 utm(ADR-0060 N절, 제안 표지 `[S2]`)은 아직 답이 없다. 이 계획은 ADR 결정 (1)을 따른다. 카카오 갈래만 쿼리 없는 주소다. 답이 (2)면 TC-002·003 과 TASK-3 의 카카오 기대값을 다시 계획한다.
- 선조치로 답한 Q-epic-20261104-i2-redo-01(TC-027 골든 한 항목 다시 뽑기, TC-045 두 번째 입력 바꾸기)은 배포 뒤 사람이 확인한다. TASK-3 V8 이 두 골든 차이의 사람 확인을 PR 에 요청한다.
- ADR-0060 2.2 의 3.3(지운 궁합의 낡은 선점 다시 만들기)과 2.2 의 4(지우기·보관 정리)는 AC 가 요구하지 않는다. 그래서 TC 가 없다(테스트 계획 N절 8). TASK-1 V3 의 단위 시험이 대신 본다.
