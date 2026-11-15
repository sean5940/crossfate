<!-- template: context/v1.0 -->
---
doc-type: context
created: 2026-11-13
last-reviewed: 2026-11-13
status: active
epic-key: result-expectation-gap
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-21.md
  - .planning/epics/result-expectation-gap/deploy-checklist.md
supersedes: null
superseded-by: null
---

# TASK-21 설계 사본 (ADR-0020 2026-11-13 판, 엔지니어 트랙)

S4b 워커는 Product 저장소를 읽지 못한다. S4a 계획 세션이 입력 사본의 ADR-0020 에서 2026-11-13 S3 재진입으로 바뀐 줄을 원문 그대로 옮겼다. 인용 줄(`> `)은 원문이다. 원문과 다르면 원문이 이긴다.

## 1. 원본

| Product 경로 | git blob | sha256 |
|---|---|---|
| decisions/adr/0020-deployment.md | c92caba5955b5d41bf2c9915e53b06d487b73034 | 93d9c019bb84a19b086b5b92b381eeb4f791623c98ca30906ac224d97844be87 |

## 2. 2절 배포 순서 2 「배포 빌드 확인」 줄

> - 3에 낼 빌드 커밋에서 필수 CI 체크(7절)가 green 이고, 그 커밋에 골든 파일(ADR-0019)의 `baseCommit` 이 epic root 가 갈라진 main 커밋과 같다. 그 뒤 고르는 규칙을 바꾼 에픽이 골든을 다시 뽑았으면(ADR-0026 2.8, ADR-0029 2.9) `baseCommit` 은 그 에픽이 다시 뽑은 커밋이고, 그 커밋이 그 에픽 머지 기록에 있는 커밋인지 본다.

## 3. 6절 체크리스트 근거 줄

> 배포 빌드 확인 근거: 빌드 커밋 sha, 필수 CI 체크 결과, selection-base.json 의 baseCommit 과 그 출처(epic root 가 갈라진 main 커밋, 또는 골든을 다시 뽑은 에픽과 그 머지 기록의 커밋)

## 4. N절 2026-11-13 줄

> - 2026-11-13 S3 재진입 반복 1, 엔지니어 트랙, 입력 사본에 findings 없음, 새 `[S3]` 답 없음. 바뀐 상류는 시안 색(DESIGN.md 파스텔 판)과 그 사실을 적은 UXDR-0015·0016 N절, UX-result-expectation-gap-01~04 N절뿐이다. UX-result-expectation-gap-04 와 UXDR-0017 의 처리방침 문구·자리·Q-result-expectation-gap-28 대기는 그대로라 배포 순서·대기 규칙·처리방침 항목 결정과 6절 시그니처(`REACTION_PRIVACY_MESSAGES`)는 바꾸지 않았다. 고친 것은 하나다. ADR-0026 2.8·ADR-0029 2.9 가 이 에픽 뒤에 `selection-base.json` 을 자기 커밋에서 다시 뽑기로 해, 배포 순서 2 의 「배포 빌드 확인」 이 늘 「epic root 가 갈라진 main 커밋」 만 받으면 이 에픽 운영 배포가 영어 처리방침 열림을 기다리는 동안 그 확인이 틀린 커밋을 요구하게 된다. 그래서 그 줄과 6절 체크리스트 근거 줄에 다시 뽑은 에픽의 커밋을 받는 갈래를 더했다(ADR-0019 N절과 같은 읽기). 배포 순서·결정 문장은 그대로다.
