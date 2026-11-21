<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261116-i3
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i3-001, REQ-epic-20261116-i3-004]
tested-by: [TC-epic-20261116-i3-001, TC-epic-20261116-i3-005, TC-epic-20261116-i3-006, TC-epic-20261116-i3-009, TC-epic-20261116-i3-010]
decided-by: [ADR-0049]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 영어 유형 페이지 겹침 문장을 쓰고 겹침 0·바뀌지 않음·기존 인수 시험 통과·고정 판 공유 그림 해시를 마지막으로 확인한다

## 1. 목적

`TYPE_PAGE_FIXES_EN` 을 `typePageFixTargets('en')` 의 위치마다 새 영어 문장으로 채워 영어 겹침을 0 으로 만든다. 한국어 문장이 들어온 뒤 마지막 통합 흐름 task 로서 겹침 0(두 로캘)·나눌 수 없는 대유형 결과의 따름·세부형 문장과 무관·기존 인수 시험 실패 0·공유 그림 해시(Linux CI)를 확인하고 배포 전 요약 값을 남긴다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i3-001(AC-001 영어 반쪽과 전체), REQ-epic-20261116-i3-004(AC-004).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 유형 페이지 32장(한국어·영어)의 성격·재물운 문장에 겹침이 0 이다. 운영자가 `impl/TASK-3.md` 의 요약 값으로 ADR-0049 2.7 배포 체크리스트를 채울 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `packages/narrate/src/subtypes/type-page-fixes-en.ts` 만. 영어 문장 규칙은 `context/TASK-3.md` 3절(해요체 검사 대상이 아니고 단정 낱말 `certain`·`definitely`·`guaranteed` 금지). 위치 수는 `impl/type-page-fix-targets.json` 의 `en`.
  - 작업 단위: 대유형 묶음마다 쓰고 커밋한다(TASK-2 와 같다).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `TYPE_PAGE_FIXES_EN` 의 칸이 `typePageFixTargets('en')` 의 위치와 정확히 같고 새 영어 문장에 단정 낱말이 0개인 시험(`type page fixes en`).
  - 통합 확인(코드를 바꾸지 않는 V): 아래 4절 V2~V5.
  - 기록: `.planning/epics/epic-20261116-i3/impl/TASK-3.md` 에 배포 전 요약 값(`context/TASK-3.md` 2절)을 적는다.
- 명시적 제외 (non-goals): 한국어 문장(TASK-2), 겹치지 않던 문장 고치기, 유형 페이지 컴포넌트·Key·메타·반응 코드·`calc_start`(TASK-1), 인수 테스트와 앞 에픽 인수 시험(QA 소유), `.github/workflows/ci.yml` 의 단계 구성(Node 판이 `.nvmrc` 를 가리키지 않으면 TASK-0a 확인 5 에서 `node-version-file` 한 줄만).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 겹치지 않던 영어 문장, 한국어 문장, 나눌 수 있는 대유형 개인 결과 문장, 궁합, 공유 그림 응답 바이트, 반응 항목, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1, TASK-2(통합 흐름 task 라 앞 task 결과가 있어야 마지막 확인이 선다).
- 외부 자원·결정: ADR-0049 2.1·2.5·2.6·7절, 테스트 계획 TC-001·005·006·009·010(사본 `context/TASK-3.md`). 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 빼는 명령이다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: TC-epic-20261116-i3-001 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`). 두 로캘 모두 겹침 위치쌍이 0 이고 `typePageOverlaps()` 가 빈 목록이며 나눌 수 없는 대유형 결과가 유형 페이지 문장을 따르고 한국어 새 문장이 문체·해요체 검사를 통과하며 영어 새 문장에 단정 낱말이 0개다.
- [ ] V3: TC-epic-20261116-i3-005 가 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`). `node --version` 이 `v22.23.4` 이고 기준 파일 `nodeVersion` 이 같다. 이 시험은 `process.platform` 이 `linux` 일 때 해시를 늘 견준다. Linux 해시가 기준과 갈리면 CIC-0002 리포트(`ultra-acceptance-report`)에서 이 TC 가 red 이고 그때는 기준 해시를 CI 의 실제 해시로 바꾸고 `platform`·`arch` 를 CI 값으로 적으며(ADR-0049 2.5 의 3) `impl/TASK-3.md` 에 적는다. 그림 바이트 자체를 바꿔야 같아지면 멈추고 `BLOCK_REASON=spec_gap` 으로 CR 을 요청한다.
- [ ] V4: TC-epic-20261116-i3-006·009·010 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx`). `acceptance-diff.md` 가 바뀐 시험 경로를 모두 덮는다.
- [ ] V5: 기존 인수 시험 전체의 실패가 0건이다. `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패 목록이 TASK-0a 확인 6 이 `acceptance-diff.md` 에 `pre-red` 로 올린 것과 같고 그 밖의 실패가 0개다. 고친 시험은 `git diff --name-only epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance` 목록과 `acceptance-diff.md` 의 `시험 파일` 집합(`pre-red` 행 제외)이 같다. 이 증분이 만들지 않은 red 가 남으면 `impl/TASK-3.md` 에 목록을 적고 요구가 실패 0건인 AC-004 가 서지 않음을 알린다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- TASK-2 와 같은 위험: 영어 위치도 수백 개라 대유형 묶음 batch·커밋으로 나눈다. 세션 안에 못 끝내면 남은 위치 수를 `discoveries` 에 적어 이어받게 한다.
- 이 task 의 TC-005(공유 그림 해시)는 Linux 에서만 결론이 난다. 로컬에서 green 이어도 CIC-0002 리포트를 최종 증거로 읽는다. 로컬 실행기가 darwin 이면 `skipped` 로 알리는 갈래가 있어 리포트 확인이 필요하다.
- 배포는 운영자 몫이다(release.json `target: none`, S6 가 열리지 않는다). 파일을 만드는 배포 task 는 두지 않았다(`deploy-checklist.md` 는 운영자가 ADR-0049 2.7 로 쓴다).
