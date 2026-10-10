<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-09
last-reviewed: 2026-10-09
status: done
epic-key: payment-launch
task-id: TASK-10
deps: [TASK-5]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - scripts/smoke.mjs
supersedes: null
superseded-by: null
issue: 32
---

# TASK-10: 연기 테스트가 포트원 결제 모드를 알아보고 결제 단계를 건너뛴다 (우선순위 낮음)

## 1. 목적

- 연결되는 brief 능력 (Capability): 해당 없음(개발 도구 정리)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 포트원 테스트 키를 넣은 프리뷰나 개발 서버에서도 `node scripts/smoke.mjs <주소>` 가 「유료 리포트」 단계에서 실패하지 않고 그 단계가 건너뛰어졌다고 보고한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `scripts/smoke.mjs`. 결제 화면이 개발용(즉시 열림)인지 포트원 결제창 방식인지를 화면에서 알아보는 방법은 구현 때 `apps/web/components/Paywall.tsx` 를 읽고 고른다(예: 결제 버튼 뒤 결제창 호출 여부, 화면의 개발용 안내 문구 유무). 앱 코드는 이 판별 하나를 위한 최소 변경 외에는 건드리지 않는다.
- 명시적 제외 (non-goals): 포트원 결제창을 브라우저 자동화로 조작하기(카드 정보 입력 금지), 새 연기 테스트 시나리오 추가, 의존성 추가.
- 건드리면 회귀 나는 것: 개발용 어댑터(`corepack pnpm dev`)에서 연기 테스트가 지금처럼 전부 통과하는 것(AGENTS.md 에 81/81 기록).

## 3. 의존성

- 선행 task: TASK-5(이 task 와 TASK-5 가 모두 `scripts/smoke.mjs` 를 고칠 수 있다. 순서만 강제한다)
- 외부 자원·결정: 실행 확인에 로컬 서버가 필요하다. 무인 환경에서 서버를 띄울 수 없으면 판별 로직을 순수 함수로 빼서 단위 테스트로 확인한다.

## 4. 검증 기준

- [ ] V1: 개발용 어댑터 상태에서 `corepack pnpm dev` 로 서버를 띄우고 `node scripts/smoke.mjs http://localhost:3000` 을 돌리면 이전과 같은 통과 개수가 나오고 「유료 리포트」 단계가 건너뛰어지지 않는다. 통과 개수를 PR 본문에 적는다.
- [ ] V2: 결제 모드 판별 함수(스크립트에서 분리해 `export`)에 개발용 화면 조각과 포트원 결제창 화면 조각을 넣은 단위 테스트가 각각 `dev`, `portone` 을 돌려준다. 판별이 안 되는 입력은 `unknown` 이고 이때 스크립트는 단계를 건너뛰지 않고 실패한다.
- [ ] V3: 판별이 `portone` 이면 스크립트가 「유료 리포트」 단계를 건너뛴 사실을 출력(`SKIP` 한 줄)하고 통과/실패 합계에서 실패로 세지 않는다. 합계 출력에 건너뛴 개수가 따로 나온다.

## N. Notes

- 선택 사항이라 우선순위가 낮다. 다른 task 가 모두 막혔을 때만 집는다.
- 근거: AGENTS.md 「검증」 — 저장소·런타임·정적 자산을 건드렸으면 workerd 프리뷰에서도 연기 테스트를 돌리는데, 포트원 키가 있는 프리뷰에서는 결제 단계가 사람 손을 요구한다.
