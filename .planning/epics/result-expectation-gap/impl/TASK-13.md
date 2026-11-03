<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-13
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/tasks/TASK-13.md
related:
  - .planning/epics/result-expectation-gap/impl/TASK-9.md
  - .planning/epics/result-expectation-gap/impl/TASK-11.md
supersedes: null
superseded-by: null
---

# Impl: TASK-13 배포 체크리스트의 테스트 결제 기준값을 999 로 고쳐 실판매가 1000원 구매를 실구매로 읽게 한다

## 판정 요약

- 고치는 것: `.planning/epics/result-expectation-gap/deploy-checklist.md` 의 2.4·2.8·2.9 안 다섯 곳. 코드는 바꾸지 않는다. 문서 한 파일이라 batch 하나로 한다.
- 지금 판정할 것:
  1. 2.4 근거 칸 제목은 ADR-0020 6절 근거 줄(`context/TASK-0a.md` 460행) 「luck-deep 결제 확인 구매 가운데 amount 999 이하 건수」 와 낱말이 같다. 체크리스트는 앞 판부터 `luck-deep` 에 백틱을 쳐 왔고 이 task 는 숫자만 바꿨다.
  2. 2.9 의 「`amount > 1000` 으로 거르지 않는다」 는 거르지 말라는 안내라 숫자만 999 로 바꾸고 뜻은 그대로 두었다. 조사도 「로」 로 맞췄다.
- 남은 위험: V2 [device] 는 운영자가 운영 D1 에서 읽는 항목이라 기계 게이트로 세지 않는다. 쿼리 조건과 실판매가 1000 의 대조는 PR 본문에 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 1. 가정·전제

- A1: 고치는 파일은 체크리스트 하나와 이 구현 문서다(V4).
- A2: 기준값과 고치기 조건 문장은 `context/TASK-0a.md` 에 옮겨 둔 ADR-0018 2절 원문(299행)과 ADR-0020 6절 근거 줄(460행)을 따른다.

## 2. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `.planning/epics/result-expectation-gap/deploy-checklist.md` | 2.4 쿼리·기준값 줄·건수 설명·고치기 조건·근거 칸 제목, 2.8 쿼리, 2.9 안내 줄 |
| `.planning/epics/result-expectation-gap/impl/TASK-13.md` | 이 문서 |

## 3. Commit 로드맵

- batch 1: 체크리스트 고치기와 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 단일 파일 `rg` 로 1000 패턴 0줄, 999 줄 위치를 센다 |
| V2 | 2.8·2.9 칸과 표 머리가 diff 에 없는지 보고, `amount > 999` 가 1000 을 고르는 대조를 PR 본문에 둔다 |
| V3 | `git diff -U0` 의 바뀐 줄 번호가 2.4(92~111행)·2.8(194~214행)·2.9(216~245행) 안인지 본다 |
| V4 | `git diff --name-only` 와 게이트 래퍼 |

## 5. 리스크·트레이드오프

- 2.9 표의 「근거 미환불 운영 테스트 결제 수」 칸은 TC-032 근거 자리라 손대지 않았다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | 새로 쓴 테스트 없음(문서만 고침) | V1 grep: 1000 패턴 0줄, 999 가 97·101·102·103·109·202·230행. V3 diff 줄은 97, 101~103, 109, 202, 230. secret·token·password 0줄. 게이트는 래퍼로 돌린다 |

## N. Notes

- TASK-9·11 은 done 이라 다시 열지 않았다. 이 task 는 기준값과 그에 딸린 문장만 바꿨다.
