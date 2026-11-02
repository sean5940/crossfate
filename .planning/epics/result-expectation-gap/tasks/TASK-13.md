<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-13
deps: [TASK-0m, TASK-11]
kind: impl
owner_function: engineer
risk: low
implements: [NFR-result-expectation-gap-03]
tested-by: [TC-result-expectation-gap-032]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-9.md
  - .planning/epics/result-expectation-gap/tasks/TASK-11.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-13-2af1500b7562
---

# TASK-13: 배포 체크리스트의 테스트 결제 기준값을 999 로 고쳐 실판매가 1000원 구매를 실구매로 읽게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 Q-result-expectation-gap-29 답(「기준 999원으로 내림」) 뒤 판 ADR-0018 2절 테스트 결제와 ADR-0020 배포 순서 2 의 테스트 결제 금액 분포 확인, 6절 체크리스트 근거 줄(`context/TASK-0a.md` 2.3·2.5). NFR-result-expectation-gap-03 측정(P 와 전환 대조).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트의 쿼리를 그대로 돌리면 999원 이하 원화 luck-deep 구매를 테스트 결제로, 실판매가 1000원 구매를 실구매로 센다. 지금 판은 `amount > 1000` 으로 첫 비테스트 결제(P)를 찾아 실판매가 1000원 구매를 하나도 찾지 못한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): Source `.planning/epics/result-expectation-gap/deploy-checklist.md` 하나.
  - 2.4 「테스트 결제 금액 분포」: 쿼리의 `amount <= 1000`·`amount > 1000` 을 `amount <= 999`·`amount > 999` 로, 설명의 「amount 1000 이하 건수」 를 「amount 999 이하 건수」 로(근거 칸 제목 포함, ADR-0020 6절 근거 줄과 같은 글), 고치기 조건 줄을 ADR-0018 2절대로 「실판매가가 999 이하이거나 실판매가 미만이면서 999 를 넘는 테스트 결제가 있으면 `TEST_PAYMENT_MAX_AMOUNT.KRW` 를 먼저 고친다」 로 바꾼다. 기준값이 `TEST_PAYMENT_MAX_AMOUNT.KRW`(999, Q-result-expectation-gap-29)라는 줄을 둔다.
  - 2.8 「실결제를 연 시각(P)」: 첫 비테스트 결제 쿼리의 `amount > 1000` 을 `amount > 999` 로 바꾼다.
  - 2.9 「전환 대조 측정」: 실판매가 운영 테스트 결제 줄의 `amount > 1000` 을 `amount > 999` 로 바꾼다.
- 명시적 제외 (non-goals): 운영 쿼리 실행·배포(사람). 다른 항목의 칸·명령, 절 번호. `TEST_PAYMENT_MAX_AMOUNT` 코드(TASK-6). 가격 바꾸기. 자격 값 적기. CI 정의.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-9·11 이 둔 열 항목과 칸, TC-result-expectation-gap-030·031·032 의 서명 근거 자리, 2.2 「영어 개인정보처리방침 열림」 과 D 시작 조건.

## 3. 의존성

- 선행 task: TASK-0m, TASK-11(같은 파일을 마지막으로 고쳤다)
- 외부 자원·결정: 없음. Q-result-expectation-gap-29 답과 ADR-0018·0020 새 판이 값을 정했다.

## 4. 검증 기준

- [ ] V1 [static]: `rg -n "amount (<=|>) 1000|1000 이하|1000 을 넘" .planning/epics/result-expectation-gap/deploy-checklist.md` 결과가 0줄이고, `rg -n "999" ...` 가 2.4 쿼리·건수 설명·근거 칸·고치기 조건, 2.8 쿼리, 2.9 줄에서 한 줄 이상씩 낸다. 2.4 근거 칸 제목이 ADR-0020 6절 근거 줄 「luck-deep 결제 확인 구매 가운데 amount 999 이하 건수」 와 글자가 같다는 대조를 PR 본문에 적는다.
- [ ] V2 [device]: TC-result-expectation-gap-032 의 근거 자리(2.8 「실결제를 연 시각(P)」·2.9 「전환 대조 측정」 칸)와 표 머리가 그대로이고, 2.8 의 첫 비테스트 결제 쿼리가 실판매가 1000원 행을 고른다는 확인(쿼리 조건 `amount > 999` 와 실판매가 1000 의 대조)을 PR 본문에 적는다.
- [ ] V3 [static]: `git diff origin/epic/result-expectation-gap...HEAD -- .planning/epics/result-expectation-gap/deploy-checklist.md` 의 바뀐 줄이 2.4·2.8·2.9 안에만 있고 항목 제목 줄(`### 2.`)이 바뀌지 않았다. `rg -n -i "secret|token|password" ...` 결과가 설명 문장뿐이다.
- [ ] V4 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `.planning/epics/result-expectation-gap/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-13.md` 밖의 경로를 담지 않는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TASK-9·11 은 done 이라 다시 열지 않는다. 그 체크리스트는 앞 판 ADR-0018 의 기준값 1000 으로 쓰였다.
- `implements` 의 NFR-result-expectation-gap-03 은 P 와 전환 대조 측정이 실구매를 바르게 세는 운영 쪽 조건이다. 계산 코드는 TASK-6 이 맡는다.
