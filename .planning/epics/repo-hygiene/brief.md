<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: draft
project: crossfate
stack: nextjs
epic-key: repo-hygiene
input-docs:
  - AGENTS.md
  - docs/architecture.md
  - docs/conventions.md
related:
  - .planning/epics/payment-launch/brief.md
supersedes: null
superseded-by: null
---

# 하네스로 병렬 구현할 수 있게 저장소 기반을 고정한다

/office-hours 문답 대신 2026-09-27 세션의 남은 일 분석으로 썼다.

## 1. 진짜 문제

- 처음 표현: AGENTS.md·architecture.md 에 TBD 가 남아 있다.
- 재정의된 문제: 하네스(`/implement-worktree`, `/parallel-implement`, ultra)는 task 마다 worktree 와 PR 을 만든다. 그런데 PR 을 자동으로 검사하는 CI 가 없고 Node 버전도 고정되지 않았다. 세션마다 다른 환경에서 다른 결과가 나올 수 있다.
- 이 차이가 왜 중요한가: 병렬 구현은 여러 세션이 동시에 main 을 향해 PR 을 올린다. 사람이 매번 테스트를 돌려 확인하는 지금 방식은 병렬로 가면 빠뜨린다.

## 2. 사용자

- 누구: 하네스로 task 를 구현하는 에이전트 세션과 PR 을 머지하는 운영자.
- 지금 어떻게 해결하고 있는가: main 에 바로 커밋하고 로컬에서 `corepack pnpm test`·`typecheck`·`lint` 를 손으로 돌린다. Node 는 각 기기에 깔린 버전(지금 v22.19.0)을 쓴다.
- 그 방식의 마찰점: 검사를 빼먹어도 막는 곳이 없다. 새 worktree 나 다른 기기에서 Node 버전이 다르면 재현이 어렵다.

## 3. 핵심 능력 (Capabilities)

- C1: 누구든 저장소를 받으면 같은 Node 버전으로 설치·검사한다.
- C2: main 에 푸시하거나 PR 을 올리면 테스트·타입 검사·린트가 자동으로 돌고 결과가 PR 에 뜬다.
- C3: 살아있는 문서에 "돌려서 확인해야 한다" 같은 TBD 가 남지 않는다(Node 버전, 린트 상태, 프리뷰 주소).
- C4: 핵심 결정은 `docs/adr/` 에서 찾는다. 설계 스펙이 시점 박제인지 문서에 적혀 있다.
- C5: 쓰지 않는 잔재(`supabase/.temp/`)가 저장소에 없다.

## 4. 도전된 전제 (Challenged Premises)

| 전제 | 도전 | 결론 |
|---|---|---|
| 1인 개발이라 CI 가 필요 없다 | 하네스 병렬 구현은 세션 여러 개가 동시에 PR 을 올린다. 사람 대신 검사할 곳이 필요하다 | 폐기 |
| 머지 정책은 main 직접 커밋 그대로 | 병렬 구현은 PR 을 전제한다(`/implement-worktree`) | 수정. CI 를 먼저 두고 PR 운영 여부는 사용자가 정한다(Q1) |

## 5. 구현 후보

### Option A: GitHub Actions 로 test·typecheck·lint

- 기존 코드 활용: 루트 `package.json` 의 `test`·`typecheck` 스크립트, `apps/web` 의 `lint`.
- 효용: PR 마다 결과가 뜬다. 비용이 없다(공개·개인 저장소 무료 한도 안).
- 노력: 소.
- 리스크: 연기 테스트(브라우저)는 빠진다.
- 핵심 트레이드오프: 브라우저 흐름은 여전히 로컬에서 본다.

### Option B: A + `next build` + 연기 테스트

- 기존 코드 활용: `scripts/smoke.mjs`.
- 효용: 화면 회귀까지 잡는다.
- 노력: 중. CI 에서 dev 서버를 띄우고 Playwright 브라우저를 받는다.
- 리스크: 느리고 불안정할 수 있다.
- 핵심 트레이드오프: 안전하지만 PR 마다 수 분이 더 든다.

### Option C: Cloudflare Workers Builds 에 검사를 붙인다

- 기존 코드 활용: `cf:deploy`.
- 효용: 배포와 한곳에서 관리한다.
- 노력: 중.
- 리스크: PR 검사 흐름이 GitHub 보다 약하다. 배포 승인 규칙(AGENTS.md)과 섞인다.
- 핵심 트레이드오프: 배포 자동화를 원하지 않는 지금 규칙과 맞지 않는다.

## 6. 권고

- 권고안: Option A 를 먼저 둔다. 연기 테스트는 결제 에픽이 끝난 뒤 B 로 넓힐지 다시 본다.
- 근거: 병렬 구현의 최소 게이트가 A 로 충분하고 금방 붙는다.
- 무엇을 명시적으로 안 할 것인가 (non-goals):
  - 배포 자동화. 운영 배포는 사용자 승인 뒤 사람이 부른다.
  - 커버리지 목표와 파일 크기 상한(conventions.md TBD) — 정할 근거가 아직 없다.
  - D1 이관 방식(`payment-launch` TASK-2 가 맡는다).

## 7. 미해결 질문

- Q1: main 직접 커밋을 계속할지 PR 머지로 바꿀지(conventions.md 「머지 정책」 TBD). CI 는 두 경우 모두 쓸모가 있다.
- Q2: ADR 로 옮길 결정을 어디까지로 할지. 권고: architecture.md 5절의 결정 중 뒤집으면 큰 비용이 드는 것(Cloudflare Workers + D1, 결과 주소에 생년월일을 넣지 않음, 교차 비교는 접힘 안, 약관은 나라 × 언어 판, 영역 순서)만 옮긴다.

## N. Notes

- 린트는 2026-09-26 기준 오류 0, 경고 2(`<img>` 사용 경고)다.
