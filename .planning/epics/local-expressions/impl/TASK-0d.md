<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: local-expressions
task-id: TASK-0d
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 언어 판정·언어 신호·표현 자료 인수 시험

## 판정 요약

- 만드는 것: 테스트 계획의 TC 열넷을 시험 파일 열하나로 옮긴다. 기준 응답은 `fixtures/baseline.json` 에 둔다. 앞 에픽의 TC-global-launch-035 를 새 기대로 고친다.
- 지금 판정할 것: 없다.
- 남은 위험: TC-012 는 같은 비콘 인스턴스를 다시 그려 이동을 흉내 낸다. 실제로는 언어가 바뀔 때 루트 레이아웃과 비콘이 다시 마운트된다(`impl/TASK-0a.md` 확인 표 8번). TASK-1 이 다시 마운트되는 길을 단위 시험으로 따로 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2: 새 시험 45건이 스텁 위에서 실패하고 `env:` 3건만 통과. V3: TC 번호 열넷. V4: 두 검색 모두 0건. V5: 035 말고 여섯 건이 더 실패하며 cut base 에서도 여섯 건이 실패(아래 Notes). V6: 세 요청의 값이 `impl/TASK-0a.md` 확인 표 2·2a·2b 와 같음. V1·V7: 커밋 뒤 게이트와 diff 로 확인 | 시험 파일만 더해 제품 코드의 호출 관계 변화 없음 | 구현이 아직 스텁이라 되돌릴 구현이 없다. 스텁 위의 실패가 red 확인이다 | 테스트: `test/acceptance/local-expressions/`, `integration_test/acceptance/global-launch/entry-routing.test.ts`<br>테스트 이름: TC-local-expressions-001~014, TC-global-launch-035<br>케이스 판단: 「0건」 단언만 있는 시험은 스텁에서도 통과하므로 같은 시험 안에 1건이 나와야 하는 대조를 함께 뒀다. 이벤트가 나가는 길은 `env:` 시험 셋이 따로 본다<br>주석 문체: 이유와 제약만 적었다 |

## N. Notes

### 가정

- 진입 응답 도우미에는 주소를 경로로 넘긴다. 테스트 계획은 `https://crossfate.app/` 를 적었지만 도우미가 앞에 `https://example.test` 를 붙인다.
- 기준 빌드에서 404 인 주소 여섯은 `impl/TASK-0a.md` 「기준 주소 열넷」 의 대체 주소를 쓴다. TC-012 는 화면을 열지 않아 계획의 주소를 그대로 쓴다.
- 비콘 시험은 화면을 열 때마다 모듈을 새로 불러온다. 비콘이 앞 경로를 모듈 상태에 두어도 앞 시험의 값이 넘어오지 않게 하려는 것이다.
- 기준 파일의 값은 TASK-0a 가 `next dev` 에서 잰 값이다. Worker 에서 잰 값은 아니다.

### cut base 부터 실패하는 앞 에픽 시험

cut base `06cbc2c9` 를 받은 별도 worktree 에서 `integration_test/acceptance/global-launch` 를 돌리면 84건 가운데 6건이 실패한다. 이 가지에서는 여기에 035 가 더해져 7건이다.

| 파일 | 시험 | 건수 |
|---|---|---|
| `eximbay-settle.test.ts` | TC-global-launch-014, TC-global-launch-015 | 2 |
| `report-slot-en.test.ts` | TC-global-launch-016 | 2 |
| `unconfirmed-report.test.ts` | TC-global-launch-045 | 2 |
