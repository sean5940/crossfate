<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-11
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/tasks/TASK-11.md
related:
  - .planning/epics/result-expectation-gap/impl/TASK-9.md
supersedes: null
superseded-by: null
---

# Impl: TASK-11 배포 체크리스트에 「영어 개인정보처리방침 열림」 항목을 더하고 epic root 의 main 머지와 D 를 그 항목에 묶는다

## 판정 요약

- 고치는 것: TASK-9 가 만든 `.planning/epics/result-expectation-gap/deploy-checklist.md` 하나. 코드는 바꾸지 않는다. 문서 한 파일이라 batch 하나로 한다.
- 지금 판정할 것(task V·brief·ADR 과 다르게 가는 결정과 상류에 올릴 사실):
  1. 확인 명령의 주소는 자리표시자 `<PRIVACY_SLUG>` 대신 값 `privacy` 를 넣어 `https://crossfate.app/en/legal/privacy` 로 적었다. 운영 도메인은 기존 2.7(옛 2.6) 의 `curl` 줄과 같은 `crossfate.app` 이다. `PRIVACY_SLUG` 는 코드에 상수로 없고 `apps/web/lib/legal.ts` 의 `LEGAL_SLUGS` 두 번째 값이라는 TASK-0a 대응표 사실을 함께 적었다.
  2. global-launch 체크리스트에서 「영어판을 연 시각」 은 따로 된 항목이 아니라 「영어판 켜기 배포」 행 근거 안의 값(`english_launched_at`)이다. 새 항목에 그 행 이름과 파일 경로를 적었다. 그 행이 `확인됨` 이 아니면 새 항목도 `미확인` 으로 둔다는 줄도 더했다.
  3. 「처리방침 반응 기록 항목 운영자 확인」(2.3)은 2.5 에서 정하는 빌드 B 를 보아야 하는데 순서는 B 앞이다. TASK-9 판에서도 같았던(2.2 가 2.4 의 B 를 봄) 모양이다. 이 task 는 절 번호 참조 밖은 손대지 않으므로 그대로 두었다.
- 남은 위험: V2 [device] 는 운영자가 D 뒤에 읽는 항목이라 기계 게이트로 세지 않는다. 대응표는 PR 본문에 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 1. 가정·전제

- A1: 고치는 파일은 체크리스트 하나와 이 구현 문서다(V4).
- A2: 항목 제목과 근거 낱말은 `context/TASK-0a.md` 에 옮겨 둔 ADR-0020 6절 원문(453~464행)과 2절 「영어 판을 기다리는 일」 원문(403~406행)을 따른다.

## 2. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `.planning/epics/result-expectation-gap/deploy-checklist.md` | 1절 머지 줄, 2절 머리, 새 2.2, 절 번호 밀기와 참조, 2.6 시작 조건, 2.7 en 줄과 근거 두 칸, 3.1 참조 |
| `.planning/epics/result-expectation-gap/impl/TASK-11.md` | 이 문서 |

## 3. Commit 로드맵

- batch 1: 체크리스트 고치기와 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 항목 제목 열 개를 ADR-0020 6절 목록과 대조한 표를 PR 본문에 둔다 |
| V2 | TC-032 근거 자리(2.8·2.9)와 TC-030·031 근거(2.10) 칸이 글자 그대로 남았는지 diff 로 보고 대응표를 PR 본문에 둔다 |
| V3 | 단일 파일 grep 으로 낱말별 줄 수를 센다 |
| V4 | `git diff --name-only` 와 게이트 래퍼 |

## 5. 리스크·트레이드오프

- 절 번호를 밀면서 참조가 하나라도 남으면 운영자가 엉뚱한 항목을 본다. 고친 뒤 `2\.\d+` 로 모든 참조를 다시 훑었다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | 새로 쓴 테스트 없음(문서만 고침) | V3 grep 결과는 PR 본문 확인 기록에 옮긴다. 게이트는 래퍼로 돌린다 |

## N. Notes

- TASK-9 는 done 이라 다시 열지 않았다. 이 task 는 열째 항목과 대기 규칙만 더했다.
