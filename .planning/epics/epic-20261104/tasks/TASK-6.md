<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: todo
epic-key: epic-20261104
task-id: TASK-6
deps: [TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-5]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261104-027, REQ-epic-20261104-028, REQ-epic-20261104-040, REQ-epic-20261104-041, REQ-epic-20261104-042, NFR-epic-20261104-01, NFR-epic-20261104-02]
tested-by: [TC-epic-20261104-030, TC-epic-20261104-031, TC-epic-20261104-043, TC-epic-20261104-044, TC-epic-20261104-045, TC-epic-20261104-046]
decided-by: [ADR-0029, ADR-0030]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-6.md
  - .planning/epics/epic-20261104/context/TASK-4.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 모든 화면을 잇는 통합 흐름으로 남은 합니다체·83건 문장을 닫고 이벤트 묶음·GA4 차단 동작을 확인하며 불러오는 중 표시, 대비·첫 화면 검사 스크립트, 배포 체크리스트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.9(해요체·83건 전체), 2.10(대비·첫 화면 도구), 2.11, 2.12(공통), 2.13, ADR-0030 2·6절(원문 사본 `context/TASK-6.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 아홉 화면 어디에도 합니다체 종결과 83건 지적 문장이 남지 않는다. 이벤트 다섯이 허용한 매개변수만 싣고 동의가 없으면 나가지 않으며 GA4 가 막혀도 화면 동작이 같다. 결과·결제·초대·궁합 화면이 데이터를 기다리는 동안 1초 안에 불러오는 중 표시가 보인다. 사람이 배포할 커밋에서 대비·첫 화면 검사를 돌릴 도구와, 배포 전 확인부터 롤백까지 적을 체크리스트가 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 불러오는 중: `apps/web/components/common/PageLoadingIndicator.tsx`, `apps/web/app/[locale]/result/[id]/checkout/loading.tsx`·`apps/web/app/[locale]/match/[id]/checkout/loading.tsx`(새 파일), `apps/web/app/[locale]/invite/[id]/loading.tsx`·`apps/web/app/[locale]/match/[id]/loading.tsx`(Key·문구를 이 표시로), 시험 도움 `apps/web/test-support/epic-20261104/screens.ts` 의 `streamRouteForTest`.
  - 남은 문장: TC-030·031 이 짚는 남은 위반을 그 출처에서 고친다(이 에픽 새 키·컴포넌트에 글자로 박힌 글 포함). 결과 문장 사전(`packages/narrate/**`)을 고치면 같은 PR 에서 `selection-base.json` 을 다시 뽑는다(ADR-0030 7절 PR 묶음).
  - 검사 도구: `apps/web/scripts/qa/{contrast-audit,first-view-check}.ts` 몸체(`AUDIT_SCREENS`·`SITE_THEMES`·`auditContrast`·`FIRST_VIEW_SIZES`·`checkFirstView`)와 픽스처 시드 스크립트(개발 서버 저장소에 P1·P2 결과·초대·잠긴 궁합·열기 전 구매를 넣는다). `playwright` 는 루트 개발 의존성에 있다. `@axe-core/playwright` 는 없다(아래 3절).
  - 배포 체크리스트: `.planning/epics/epic-20261104/deploy-checklist.md` 를 ADR-0030 6절 꼴(항목 열셋, 칸 셋, 항목별 근거 칸)로 만든다. 모든 상태는 「미확인」 이다. 이 task 가 아는 값(`HAEYO_EDITION_LIVE_AT` 자리값, 골든 넷·`selection-base.before.json` 의 `source_commit`, 각 검사 스크립트 실행 명령)을 근거 칸 안내에 적는다.
- 명시적 제외 (non-goals): 화면 배치·이벤트 보내는 자리 바꾸기(TASK-1·2·5 가 끝냈다. 이 task 의 TC 가 그 결함을 짚으면 고치되 그 범위만), 새 CI job(ADR-0030 4절 B), `HAEYO_EDITION_LIVE_AT` 의 실제 값(배포 PR), 운영 배포, GA4 속성 설정(운영자), 인수 시험 경로.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 `loading.tsx` 의 지금 Key(`ux.result_expectation_gap.01.loading_indicator`)와 문구, 앞 task 들이 green 으로 만든 TC 전부, `corepack pnpm build` 산출물에 개발용 스크립트·시험 도움이 들지 않는 것.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-5(이 task 는 모든 구현 task 에 기대는 통합 흐름 task 다)
- 외부 자원·결정: `@axe-core/playwright` 개발 의존성 추가. 무인 워커는 패키지를 더할 수 없으므로(하네스 훅이 막는다) `contrast-audit.ts` 가 그 패키지를 import 해야 하면 그 파일 몸체를 쓰고 PR 을 draft 로 둔 채 needs_human 으로 끝내며 사유에 「`corepack pnpm add -D -w @axe-core/playwright` 를 사람이 돌린다」 를 적는다(INDEX N절 사람 대기). typecheck·lint 가 그 import 때문에 red 가 되지 않게 의존성이 들어오기 전에는 동적 import 로 둔다.

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-030·031·046 이 통과한다(해요체 위반 0, 83건 그대로 보이는 행 0, 불러오는 중 1초 안).
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-043·044·045 가 통과한다(`checkout_view` 는 결제 화면에서만, 새 이벤트 매개변수·식별자 없음·거부 0건, GA4 차단 때 동작 그대로).
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 이 에픽 자동 TC 42개가 모두 통과한다(통합 흐름 확인. 실패가 있으면 그 TC 와 까닭을 PR 본문에 적는다).
- [ ] V5 [static·device 준비]: `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 가 종료 코드 0 이다. `.planning/epics/epic-20261104/deploy-checklist.md` 에 ADR-0030 6절 항목 열셋이 모두 있고 각 항목에 상태·확인 시각·근거 칸이 있다. device_manual TC-epic-20261104-003·034·047·048 의 서명 준비로 PR 본문에 두 검사 스크립트와 시드 스크립트의 실행 명령, 이 PR 커밋에서 한 번 돌린 결과(돌릴 수 없으면 그 까닭)를 적는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시험 파일 머리 문구 단언은 선행 task 들이 채운 상수만 견준다. 이 task 는 모든 구현 task 뒤라 다섯 함수를 모두 불러도 된다(INDEX 3절).
- TC-048 은 `phase: post_deploy` 라 S5 에서 서명을 요구하지 않는다. 체크리스트 「판정 기간 감시(H)」 칸이 그 근거 자리다.
- 남은 위험: `@axe-core/playwright` 가 들어오기 전에는 대비 검사를 돌릴 수 없다. 배포 전 확인 6 이 막히므로 사람 대기로 올린다.
