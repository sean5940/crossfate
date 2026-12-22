<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: epic-20261220-i2
task-id: TASK-0e
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
implements: []
tested-by: []
authors: [TC-epic-20261220-001, TC-epic-20261220-010, TC-epic-20261220-012]
decided-by: [ADR-0075]
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/context/TASK-0e.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0e: 앞 증분(epic-20261220) 인수 시험의 바뀌는 기대값과 궁합 공유 상자 앞 에픽 골든 고치기

## 1. 목적

ADR-0075 2.8 「앞 증분 시험 기대값이 바뀌는 곳」 과 테스트 계획 5절 목록대로 앞 증분 인수 시험의 기대값을 이 증분 결정에 맞춘다. 엔지니어 task(TASK-1)가 QA 소유 시험 경로를 고칠 수 없으므로 이 QA task 가 TASK-0m 앞에 선다.

- 연결되는 brief 능력: REQ-epic-20261220-i2-001·003 의 회귀 보존.
- 끝나면: TASK-1 이 이 증분 결정대로 구현하면 앞 증분 인수 시험도 green 이 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/epic-20261220/` 의 `result.test.ts`·`draw-flow.test.ts`·`draw-distribution.test.ts`·`support/kit.ts`.
  - TC-epic-20261220-001: 「第 NN 番」 번호 단언을 `산가지 ${n}번` 으로, 새 뽑기 등급 이름 기대를 2판 표로 바꾼다. 흔들기·뒤집힘·이벤트 매개변수 단언은 그대로 둔다.
  - TC-epic-20261220-012: 시험 D1 에 넣는 기록이 1판이면 1판 기대(등급 이름·여덟 항목 차례·옛 이름)를 그대로 두고 번호 줄 단언만 `산가지 ${n}번` 으로 바꾼다.
  - TC-epic-20261220-010: 발급 경로 함수를 직접 부르면 `drawSlipOutcome` 을 `drawSlipOutcomeV2` 로 바꾼다. 등급 분포와 같은 요청 키 replay 기대는 그대로다.
  - `support/kit.ts`: 2판 등급 표를 더한다. 1판 표(반길·말길·말소길, 「기다리는 사람」)는 1판 기록 기대로 남긴다.
  - 뽑기 화면 제목·설명·입구 글에 「오미쿠지」 를 기대하는 단언이 있으면 UX-epic-20261220-i2-01 3절 문구로 바꾼다.
  - 궁합 결제 안내가 든 앞 에픽 골든 둘(`test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`, `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html`)의 결제 안내 `<p>` 줄 하나를 `context/TASK-0e.md` 1a절의 무료 안내 줄로 손으로 바꾼다(ADR-0075 2.5). `vitest -u` 를 쓰지 않는다.
- 명시적 제외: 위 둘 밖의 골든 파일(`ja.result.html` 등), 이 증분 인수 시험(TASK-0d), 단위 시험, 제품 코드.
- 건드리면 회귀 나는 것: 보존 TC(테스트 계획 5절: epic-20261220 의 002~009·011·013~020)의 단언. 동작이 그대로이므로 바꾸지 않는다.

## 3. 의존성

- 선행 task: TASK-0a(`drawSlipOutcomeV2` 스텁).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `grep -rnE "第|番" test/acceptance/epic-20261220 --include=*.ts` 가 1판 기록 기대 표가 아닌 번호 줄 단언에서 0줄이다. 남는 줄이 있으면 PR 본문에 줄마다 1판 기록용인 까닭을 적는다.
- [ ] V2: `grep -rn "drawSlipOutcome(" test/acceptance/epic-20261220` 가 0줄이다.
- [ ] V3: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 에서 epic-20261220 의 보존 TC(002~009·011·013~020)가 이 task 앞과 같은 결과다. 고친 TC-001·012 는 assertion 실패로 red 다. TC-010 은 컴파일 오류가 0건이다.
- [ ] V4: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다.
- [ ] V5: `git diff --stat epic/epic-20261220-i2...HEAD` 에 `test/acceptance/epic-20261220/` 와 골든 두 파일 밖 경로가 0개다.
- [ ] V6: 골든 두 파일. `grep -c "다시 결제" test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html` 가 두 파일 모두 0 이다. `grep -c 'data-ux-key="ux.epic_20261220_i2.03.free_notice"'` 를 같은 두 파일에 돌리면 모두 1 이다. `git diff --numstat epic/epic-20261220-i2...HEAD -- '**/__golden__/**'` 가 두 파일만 내고 파일마다 더한 줄·뺀 줄이 각 1 이하다(골든이 한 줄 파일이면 1·1).

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- ADR 2.8 목록과 테스트 계획 5절 원문은 `context/TASK-0e.md` 다.
- 기본 갈래: 고칠 단언이 위 목록 밖 TC 에 있으면(예: 앞 증분 시험이 새로 발급한 결과의 여덟 항목을 본다) 같은 규칙으로 고친다. 새로 발급해 여는 시험은 2판 기대, 기록을 1판으로 고정한 시험은 그대로 둔다. 그 TC 를 PR 본문에 적는다(ADR-0075 2.8).
- 기본 갈래(골든): 두 골든에서 바꿀 줄이 1a절 옛 줄과 글자가 다르면(에픽 루트가 움직인 경우) 결제 안내 `<p>` 요소 하나만 1a절 새 줄로 바꾸고 PR 본문에 옛 줄을 적는다. `다시 결제` 가 든 `__golden__` 파일이 둘 말고 더 있으면 같은 규칙으로 고치고 PR 본문에 적는다(ADR-0075 2.5).
- 남은 위험: 골든 두 파일은 TASK-1 머지 전까지 red 다. 이 task 의 base 에서 TC-001·012 가 red 가 되므로 TASK-1 이 머지될 때까지 앞 증분 인수 시험 일부가 red 다. 인수 시험은 필수 체크가 아니다(CIC-0002 비필수).
