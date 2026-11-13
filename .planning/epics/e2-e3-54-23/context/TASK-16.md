# context TASK-16 — 앞말·갈림 수 구현이 따르는 배포 설계 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-16 이 따르는 설계 원문 가운데 `context/TASK-14.md`(ADR-0026 2.11·2.4·6절과 S4a 가 본 Source)와 `context/TASK-15.md`(TC 원문) 밖의 것이다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | f2c326d518d77e9ed613e6e786a653363521d5d1 | 2절(3절 Risks 두 줄) |
| decisions/adr/0028-deployment.md | 2dc9cd75486832d629512ea0195f3645c9ab60a6 | 3절(7절 「정의 변경 PR 묶음」 의 ⑤ 부분과 CIC-0001 「이 에픽에서 덮는 것」 의 앞말 줄) |

2026-11-07 S4a 재계획에서 새로 썼다.

## 2. ADR-0026 3절 Risks (이 판에 더해진 두 줄, 원문)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 앞말을 정하는 갈림 수가 올해 값이 든 판정을 셈 | 같은 출생 입력의 화면 유형 이름이 해마다 앞말이 붙었다 떨어져 REQ-e2-e3-54-23-001 실패 | `splitCountOf` 에 기준 시각 인자가 없다(2.11). TASK-0a 가 지금 갈림 수의 입력을 N절에 적는다. AC-e2-e3-54-23-001·027 TC 가 `shownTypeName` 을 세 기준 시각으로 견준다 |
| 올해 값 판정을 갈림 수에서 빼 같은 기준 시각에서도 앞말이 붙는 결과가 달라짐 | 바꾸기 전과 앞말이 다른 결과가 생긴다 | 기존 이용자가 없어 막지 않는다(PRD 5절). 정의 변경 PR 이 바꾸기 전 결과 덤프로 앞말이 바뀐 행 수를 N절에 적는다 |

(이 계획의 적용: S4b 는 Product 를 쓰지 못하므로 「N절에 적는다」 는 PR 본문과 구현 문서에 적고 ADR N절로 옮기는 일은 PO·사람 몫이다. INDEX N절 상류 확인 요청 1.)

## 3. ADR-0028 7절 (원문 발췌)

CIC-0001 「이 에픽에서 덮는 것」 의 첫 문장:

- 이 에픽에서 덮는 것: ADR-0026 6절의 `packages/axes`(`time/kst.ts`·`timing/indicators.ts`·`timing/judge.ts`·`timing/spec.ts`·갈림 수 `splits.ts`)·`packages/narrate`(`timing.ts`·`typeNames.ts` 의 앞말·`shownTypeName`·`year.ts`) 변경과 ADR-0027 6절의 `apps/web/` 모듈(…), 시험 도움 모듈(`apps/web/test-support/*`)과 `apps/web/scripts/calibrate-timing.ts` 다.

「이 에픽이 지킬 전제」 의 「정의 변경 PR 묶음」 가운데 이 task 에 닿는 부분:

- 정의 변경 PR 묶음. E2·E3 판정 규칙을 바꾸는 PR 은 그 PR 안에서 ① ADR-0019 `selection-base.json` 을 `dump-selection` 으로 다시 뽑고(ADR-0026 2.8) ② 고른 E2·E3 문장의 다시 쓰기를 담아 문체 시험이 green 이며 ③ 2026-09-06 고정에 기대던 비인수 단위 시험을 `REFERENCE_TIME_2026_09_06` 인자로 고쳐야 한다. 셋 가운데 하나라도 뒤 PR 로 미루면 CIC-0001 2 가 red 가 되어 그 뒤 모든 task PR 이 막힌다. (…) 앞말을 정하는 갈림 수를 `splitCountOf`(기준 시각 인자 없음, 올해 값 판정을 세지 않음. ADR-0026 2.11)로 바꾸는 PR 은 같은 PR 안에서 ⑤ 결과 화면 유형 이름(앞말 포함)이나 갈림 수를 단언하던 기존 비인수 시험(결과 읽기·결과 화면 렌더·스냅숏)을 새 갈림 수의 값으로 고친다. 갈림 수가 바뀌면 같은 기준 시각에서도 앞말이 붙거나 떨어지는 결과가 생겨(ADR-0026 3절 Risks) 그 시험이 red 가 되기 때문이다. ⑤ 를 뒤 PR 로 미루면 CIC-0001 2 가 red 다. (…) 골든 시험은 git 을 부르지 않고 커밋된 골든만 읽는다(ADR-0020 7절). `dump-selection.ts` 와 `calibrate-timing.ts` 는 CI 에서 돌리지 않는다.

CIC-0002 「이 에픽에서 덮는 것」 끝 문장:

- 같은 job 이 앞 에픽들의 인수 테스트도 함께 돌린다. 이 에픽의 결과 화면 변경(반응 묶음 끝 시기 항목, 유형 다음 `timing_block`, `RESULT_BODY_CHUNK_ELEMENTS` 하나 더함)과 E2·E3 정의 변경으로 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 반응 항목 개수·덩어리 수·유형 단언(앞말 포함 유형 이름 포함)이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다. 고친 시험의 TC-ID 앞머리는 바꾸지 않고 단언이 보는 AC 의 뜻도 바꾸지 않는다(ADR-0026 2.8).

(이 계획의 적용: 엔지니어 PR 은 QA 소유 인수 시험 경로를 고칠 수 없다. 앞 에픽 인수 시험이 앞말 포함 유형 이름 때문에 깨지면 워커는 `BLOCK_REASON=needs_test_fix` 로 끝내고 하네스의 시험 수정 task 가 그 PR 가지에서 고친다. TASK-12·13 이 같은 경로였다.)
