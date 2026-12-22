<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-fix
task-id: TASK-1
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/tasks/TASK-1.md
  - .planning/epics/reading-accuracy-fix/context/TASK-1.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 시기 부호 맞춤·문장 맞춤·세 계산 고치기와 재생성 스크립트

## 판정 요약

- 만드는 것: ADR-0073 2.1~2.9. 엔진 계산 셋, 시기 부호 맞춤, 시기 문장 맞춤, 재생성 명령, 새 판정에 맞춘 자료와 문장.
- 지금 판정할 것: 없음.
- 남은 위험: 합성 표본 1,200건 가운데 57.5% 의 유형 키가 바뀐다. 이미 공유된 링크도 새 유형으로 열린다. 달 황경 최대 오차는 0.4893도라 한도 0.5도에 가깝다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 인수 시험의 기대값과 렌더 스냅숏이 옛 판정을 담고 있다 | TASK-2 | PR 본문 목록의 시험을 새 값으로 고친다 |

고른 갈래:

- 세부형 표는 손 상수였다. `packages/axes/src/subtypes.generated.ts` 로 옮기고 `subtypes.ts` 가 다시 내보낸다.
- `READING_REGEN_OUTPUTS` 는 여섯 개다.
  - `packages/axes/src/timing/calibration.generated.ts`
  - 설계 스펙의 `timing-axis-spec` 표지 블록
  - `packages/axes/src/subtypes.generated.ts`
  - `apps/web/content/type-pages/type-system-profiles.generated.json`
  - `apps/web/server/results/__fixtures__/selection-base.json`
  - `apps/web/test-support/__fixtures__/judgment-regression-base.json`
- 세부형 표가 바뀌어 표에 매인 세부형 문장과 유형 페이지 문구를 함께 새로 썼다(ADR-0039).
- 선택 골든 입력에 13개(`t33`~`t45`)를 더했다. 옛 입력 32개는 새 규칙에서 19개 유형만 덮는다. 입력 id 를 바꾸지 않는다는 규칙이 있어 바꾸지 않고 뒤에 더했다.
- 앞 에픽 렌더 스냅숏은 다시 뽑지 않았다. Product `pipeline.yaml` 의 `owns.qa.snapshots` 를 이 세션에서 읽지 못했다. INDEX N절 5항대로 TASK-2 가 다시 뽑는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 엔진 | V2 충족 · TC-004~010 통과. 달 황경 최대 오차 0.4893도(1996-01-16T13:00Z) | 부르는 곳은 확인 기록(TASK-0a) 그대로 | 구현 전 red 는 인수 시험이 고정 | 테스트: `packages/engines/src/__tests__/engines.test.ts` |
| 2 축·문장 | V5 충족 · 두 파일에서 각 2줄<br>V2 충족 · TC-001~003 통과 | 제목 방향 자리는 확인 항목 3 을 모두 따랐다 | 구현 전 red 는 인수 시험이 고정 | 테스트: `packages/axes/src/__tests__/keys.test.ts`, `packages/axes/src/__tests__/subtypes.test.ts`, `packages/narrate/src/__tests__/narrate.test.ts`, `apps/web/server/result-view/__tests__/subtypes.test.ts` |
| 3 재생성 | V3 충족 · 종료 코드 0<br>V4 충족 · 종료 코드 0, 영향 줄은 PR 본문 | 새 스크립트라 부르는 곳 없음 | 구현 전 red 는 인수 시험이 고정 | 테스트: `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts`, `apps/web/scripts/ops/__tests__/calibrate-timing.test.ts`, `apps/web/test-support/__tests__/reading-accuracy-exports.test.ts` |
| 4 골든·회귀 기준 | V6 충족 · diff 없음 | 해당 없음 | 해당 없음 | 테스트: `apps/web/server/results/__tests__/selection-golden.test.ts`, `apps/web/test-support/__tests__/judgment-base.test.ts`, `apps/web/test-support/__tests__/judgment-fixtures.test.ts`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts` |

V1(전체 게이트) 결과는 PR 확인 기록에 적는다.

## N. Notes

- 선택 골든은 키를 이름순으로 쓴다. `dumpSelection` 도 같은 순서로 낸다. 앞 에픽 시험이 `JSON.stringify` 글로 견주기 때문이다.
- 광고로 여는 결과 화면에는 「결제」가 없어야 한다(TC-ad-open-global-002). 새 판정에서 그 시험의 결과가 「결제」가 든 세부형 문장을 골랐다. 세부형 문장에서 이 낱말을 모두 뺐다.
- 재생성의 `--out-dir` 이 `apps/web/test-results/` 에 `.ts` 사본을 남긴다. 타입 검사에서 이 폴더를 뺐다.
- 결과 공유 이미지는 요청마다 다시 계산한다. 메신저가 저장해 둔 옛 그림은 배포 뒤에도 한동안 남을 수 있다.
