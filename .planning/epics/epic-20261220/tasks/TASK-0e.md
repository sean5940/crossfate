<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-20
last-reviewed: 2026-12-20
status: todo
epic-key: epic-20261220
task-id: TASK-0e
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0069, UXDR-0064]
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/context/TASK-0e.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0e: 기대값이 바뀌는 앞 증분 인수 시험을 새 동작에 맞춘다

## 1. 목적

ADR-0069 2.9 「앞 증분 시험 기대값이 바뀌는 곳」 목록의 인수 시험(QA 소유)을 구현 전에 고친다. 엔지니어 task 가 QA 소유 시험 경로를 고치지 않고도 끝나게 한다.

- 연결되는 brief 능력: REQ-epic-20261220-002·005·006·007 의 회귀 경계.
- 끝나면: 앞 증분 인수 시험이 옛 동작(`svg_control`, 원통 산통, 일곱 단계 새 뽑기, 유료 자리)을 더 요구하지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/` 와 `integration_test/acceptance/` 아래 앞 에픽 시험(three-js-bucket, omikuji-draw 계열, omikuji-shake-sound-haptics, open-to-unlock, epic-20261104, ad-unlock 계열).
- 고칠 꼴(ADR-0069 2.9, 테스트 계획 5절):
  - 판 배정과 `svg_control` 을 단언하는 시험: 판 배정 단언을 지운다. `svg_control` 0건 판정은 TC-004·006 이 맡는다.
  - 원통 산통 three 장면 시험: 지운다. 상자 장면은 TC-001·004·005 가 맡는다.
  - 새 뽑기의 일곱 단계 `grade` 허용 값 시험: 옛 기록 읽기 시험만 남긴다.
  - 발급 응답을 통째로 견주는 `toEqual`: 새 뽑기 응답 기대값에 `stickNo: expect.any(Number)` 를 더한다. 옛 요청 키 replay 는 그대로 둔다.
  - 유료 자리·결제 화면·구매 버튼 시험: 유료 자리를 보이게 하는 단언을 지운다. 판정은 TC-019·020 이 맡는다.
  - 흉 결과 본편 길 빼기 시험: 옛 일곱 단계 기록으로만 돌게 바꾼다.
- 이 task 는 새 심볼을 import 하지 않는다. 고친 시험은 구현 전에는 red 일 수 있다. 인수 시험은 CIC-0001 에서 빠지므로 진입 웨이브를 막지 않는다.
- 렌더 골든(`__golden__`)은 고치지 않는다. 화면을 바꾸는 엔지니어 task 가 자기 PR 에서 다시 뽑는다(`owns.qa.snapshots`).
- 명시적 제외: 이 에픽 인수 시험(TASK-0d). 제품 코드.
- 건드리면 회귀 나는 것: 동작이 그대로인 앞 에픽 TC(하루 3번, 분석 쿠키 동의, 오락 안내, 센서 비전송, 「기록 칸 여덟」, 옛 결과 주소).

## 3. 의존성

- 선행 task: TASK-0a(확인 항목 1 의 유료 자리·결제 화면 경로 목록).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: PR 본문에 고친 시험 파일과 TC ID 를 ADR-0069 2.9 여섯 항목별 표로 적는다. 항목마다 지움·고침·그대로 가운데 하나다.
- [ ] V2: `git grep -n "svg_control" -- test/acceptance integration_test/acceptance` 결과가 「0건이다」 를 단언하는 줄뿐이다(`toBe(0)`·`not.toContain` 꼴). 결과를 PR 본문에 적는다.
- [ ] V3: `git grep -n "omikuji_draws\|기록 칸 여덟" -- test/acceptance` 로 찾은 앞 증분 「기록 칸 여덟」 시험이 지워지지 않았다. `git diff epic/epic-20261220...HEAD -- test/acceptance` 에 그 시험 이름 줄의 삭제가 없다.
- [ ] V4: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V5: `git diff --stat epic/epic-20261220...HEAD` 에 `test/acceptance/epic-20261220/` 와 제품 코드(`apps/web/components`·`server`·`lib`·`content`·`app`)가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: 옛 동작을 단언하는 시험이 2.9 목록 밖에서 더 나오면 같은 규칙으로 고치고 V1 표에 「목록 밖」 으로 적는다(ADR-0069 2.9).
- 기본 갈래: 앞 시험이 시험 지원 `createSeededRandom` 의 옛 경로를 import 하면 TASK-0a 가 옮긴 경로로 고친다(ADR-0069 2.3).
- 남은 위험: 골든 HTML 이 결과 화면 재배치로 깨지는 것은 TASK-1 몫이다.
