<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-8
deps: [TASK-0m, TASK-4, TASK-5, TASK-7]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-017, REQ-fortune-calendar-019, REQ-fortune-calendar-020, REQ-fortune-calendar-021, REQ-fortune-calendar-040, REQ-fortune-calendar-041, REQ-fortune-calendar-043, UX-fortune-calendar-03]
tested-by: [TC-fortune-calendar-021, TC-fortune-calendar-023, TC-fortune-calendar-024, TC-fortune-calendar-025, TC-fortune-calendar-026, TC-fortune-calendar-049, TC-fortune-calendar-050, TC-fortune-calendar-056]
decided-by: [ADR-0005, ADR-0006, ADR-0008, UXDR-0005]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-8-851b1e68bb06
---

# TASK-8: 한국어 결과 페이지의 기존 올해 문장 자리에 올해 영역·올해 상세 자리·지난해 목록을 조립한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-017(올해 운세는 그해 값), 019(산 해의 판을 해가 바뀐 뒤에도 다시 봄, 새 해는 구매 권유), 020(luck-deep 은 그대로), 021(열기 전 상태와 환불 판정), 040(홈 화면 추가 안내, 결과 쪽), 041(한국어가 아니면 지금 그대로, 결과 쪽), 043(다음 1월 1일 안내). UX-fortune-calendar-03. ADR-0006 2절 페이지 조립, ADR-0008 단계 표지 `year`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 결과 페이지를 연 사람이 그해 연도가 든 올해 운세와 다음 1월 1일 안내를 보고, 올해 상세를 사서 열거나 지난해에 산 판을 지난해 목록에서 골라 같은 문자열로 다시 본다. luck-deep 자리와 한국어가 아닌 결과 페이지는 지금 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 한국어이고 `isPhaseReleased('year')` 이면 기존 올해 문장 자리에 `YearArea` → `PeriodDeepArea`(current) → `PastPeriodList` → (selected) 를 둔다. 아니면 `getResultYearView` 를 부르지 않고 지금 렌더 그대로다. 구매 버튼은 TASK-7 의 올해 상세 결제 화면 주소다. 그룹 자리·남은 판 자리는 TASK-17 이다.
  - `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`: 바꾸지 않는다.
- 명시적 제외 (non-goals): 열람 기록 호출(TASK-9), 그룹 자리(TASK-17), luck-deep 자리와 본문(ADR-0001 대로 그대로), 기존 십신 고정 올해 문장 생성의 변경(한국어가 아니거나 단계가 닫히면 그대로 쓴다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 결과 페이지 테스트, TC-fortune-calendar-025·050 골든, luck-deep 리포트 자리.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(`getResultYearView`), TASK-5(컴포넌트), TASK-7(올해 상세 결제 화면·결제 복귀)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-021·049·056 이 통과한다. 두 해의 `year_title`·`year_fortune` 이 `yearFortune` 값과 같고, 홈 화면 안내가 두 페이지에 하나씩이며, 결과 페이지에 다음 1월 1일 안내만 있고 월요일 안내가 없다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-023·024·026 이 통과한다. 2027년 판이 2028년에 `?year=2027` 로 같은 문자열이고 2028년 본문 조각 0건·구매 버튼 있음, luck-deep 본문이 두 해에 같고 올해 상세를 열지 않음, 열기 전 자리와 환불 판정이 open-to-unlock 과 같다.
- [ ] V3 [golden]: 같은 명령에서 `baseline: green` TC-fortune-calendar-025·050 이 계속 통과한다(단계 닫힘·한국어 아님 렌더가 골든과 글자 그대로 같다).
- [ ] V4 [static]: 새 비인수 단위 테스트가 한국어가 아닌 로캘과 `year` 단계가 닫힌 경우 결과 페이지 렌더 동안 `getResultYearView` 호출이 0회임을 확인하고 통과한다. `rg -n "fortune-calendar" apps/web/app/[locale]/result/[id]/opengraph-image.tsx` 출력이 0줄이다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 결과 페이지 테스트의 통과 수가 착수 전과 같다.

## N. Notes

- 올해 단계 운영 배포는 2027-01-01 00:00 KST 전이어야 한다(NFR-fortune-calendar-03). 배포 체크리스트 목표일 2026-12-28 까지 이 task 가 epic root 에 머지되지 않을 것 같으면 사람에게 출시 순서를 다시 묻는다(ADR-0008 2절 배포 순서 3, PRD N절 A-fortune-calendar-06).

### blocked 사유 (2026-10-28)

멈춘 이유: 커밋 트레일러와 PR 본문 Refs 가 다른 TASK 를 가리킨다 (`refs_conflict`)
재개 조건: 두 Refs 를 같은 TASK 로 맞춘 뒤 todo 로 되돌린다
근거: PR #142 · head dd30efd · ref_lines: {"codes": [{"code": "refs_conflict", "detail": "트레일러 ['TASK-fortune-calendar-7'] 와 PR 본문 ['TASK-fortune-calendar-8'] 의 TASK 가 다르다", "severity": "ERROR"}, {"code": "refs_multi_task", "detail": "TASK 가 2개다: ['TASK-fortune-calendar-7', 'TASK-fortune-calendar-8']", "severity": "WARNING"}], "commits": 23, "pr": ["TASK-fortune-calendar-8"], "trailer": ["TASK-fortune-calendar-7"]} · 검증: sdlc_task_verify (2026-10-28)
