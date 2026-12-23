<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-7
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-7.md
related:
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-4.md
supersedes: null
superseded-by: null
---

# Impl: TASK-7 공통 틀과 새 부품을 모르는 앞 에픽 시험을 맞춘다

## 판정 요약

- **만드는 것**: 앞 에픽 인수 시험의 낡은 기대값을 공통 틀과 새 부품에 맞춘다. 지운 부품의 시험 파일 하나는 지운다.
- **지금 판정할 것**
  - task 의 `test-fix-base: 2` 는 원격에 없는 가지다. PR #1093 의 실제 가지 `feat/crossfate-s3-design-md-TASK-4` 에서 자르고 PR base 도 그 가지로 둔다.
  - 2절 목록의 설명 글이 지원 파일 둘과 `template-selectors.json` 을 고칠 자리로 적었다. 이 셋을 목록 안으로 본다. 그래서 `epic-20261116` 계열 회귀 시험 셋과 `body-overlap.test.ts` 는 본문이 그대로다.
- **남은 위험**
  - 유료 안내 자리 골든 둘은 이제 class 와 감싸는 요소의 변화를 잡지 못한다. 글·문구 키 차례·링크 주소·누르는 요소(태그·`type`·`disabled`)만 견준다.
- **미결 사안**: 없음

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 앞 시험 열여섯 | V1 은 아래 표. V2 는 남은 열다섯 파일이 모두 통과. V3 은 2절 목록(지원 파일 셋 포함)과 이 문서뿐 | 해당 없음 | 새 TC 가 없어 돌리지 않음 | 아래 「실행 결과」 |

### 바꾼 줄과 계획 원문

`brief.md`·`context/`·`tasks/` 는 이 에픽 폴더의 파일이다. 앞 에픽 시험을 새 배치에 맞추는 근거는 모든 줄에 공통으로 `context/TASK-4.md:129` 다.

| 바꾼 줄 | 계획 원문 |
|---|---|
| `epic-20261104/task1-checkout.test.ts` 의 `nestedPatches`. 조각 안에 조각이 없는지 본다. 겹친 견본이 잡히는지도 본다 | `brief.md:851` 「안에서 다시 상자를 그리지 않고 구분은 1px kr-seam 선이다」, `brief.md:850` 조각 사이 솔기, `context/TASK-4.md:70` 조각 표지 `[data-ui=patch]` |
| `epic-20261104/task2-forms.test.ts` 의 `countBoxesBefore`. 공통 틀 안의 요소는 세지 않는다 | `context/TASK-0d.md:31` 공통 틀 표지 `data-frame-chrome` |
| `epic-20261104/task5-entry.test.ts`. 결제 진입을 안내 카드에서만 본다 | `context/TASK-4.md:117` 「고정 구매 줄 부품을 지운다」 |
| `epic-20261116-i4/type-page-ux-key.test.ts` 의 `FRAME_KEY_PREFIX`. 공통 틀의 Key 를 뺀다 | `context/TASK-0d.md:31`, `context/TASK-4.md:123` |
| `epic-20261102/golden-changed.test.tsx` 의 `mainWithoutFrame`, `golden-unchanged.test.tsx` 의 `mainText`. 틀을 빼고 서비스 이름은 틀 머리에 있을 때만 옛 자리에 붙인다 | `context/TASK-4.md:123` 「비교에서 뺀다. 머리·바닥 안의 원래 글(서비스 이름 등)이 있던 화면은 …」, `brief.md:740`·`:825` 머리줄 서비스 이름 |
| `epic-20261116/support/regression-after.ts` 와 `epic-20261116-i3/support/regression-after.ts` 의 `mainTextOf`·`typePageTextOf`. 위와 같다 | `context/TASK-4.md:53`·`:123` |
| `global-reach-10k/fixtures/template-selectors.json` 의 T07. 해설 링크 목록을 본문 영역 바로 아래의 마지막 `section` 으로 찾는다 | `context/TASK-4.md:122` 「바뀌는 것은 부품의 class 와 감싸는 요소다」 |
| `omikuji-draw-i2/task1-shared-page.test.ts` 의 이전 판 약관 단언. 틀을 뺀 글에서 뽑기 낱말을 센다 | `brief.md:678` 내비게이션의 「오늘의 뽑기(/omikuji)」, `context/TASK-4.md:123` |
| `open-to-unlock/checkout-block.test.tsx`, `seo-geo-aeo/guide-components.test.tsx`. `data-ui` 를 허용한다 | `context/TASK-0d.md:31` 「공통 부품 비교는 시험 표지 `data-ui` … 로 찾는다(ADR-0078 2.2)」 |
| `result-expectation-gap/paid-slot-golden.test.ts`, `result-expectation-gap-2/paid-slot-golden.test.ts` 의 `slotContent`. 글·문구 키 차례·링크 주소·누르는 요소를 골든과 견준다 | `context/TASK-4.md:118` 「배치(요소 차례·자리)는 그대로 둔다. 본문 글자는 손대지 않는다」, `tasks/TASK-4.md:70` 「같은 링크·같은 글을 남긴다」 |
| `epic-20261104/task1-sticky-buy-bar.test.tsx` 삭제 | `context/TASK-4.md:117` 「고정 구매 줄 부품을 지운다」 |

### 실행 결과

명령은 모두 `~/.ai-config/rust-bin/aic-gate-verify run --base origin/feat/crossfate-s3-design-md-TASK-4` 다. 커밋 전 작업 트리에서 돌렸다.

| 인자 | 결과 |
|---|---|
| 고치기 전 `--only` 로 2절의 열여섯 파일 | `GATE_PARTIAL_RESULT=red checks=1 sha=673c8d14 files=16`. 91건 중 22건 실패, 한 파일은 불러오지 못함 |
| 고친 뒤 `--only` 로 남은 열다섯 파일 | `GATE_PARTIAL_RESULT=green checks=1 sha=673c8d14 files=15` |
| 고친 지원 파일 등을 함께 쓰는 다른 시험 열세 파일 | `GATE_PARTIAL_RESULT=green checks=1 sha=673c8d14 files=13` |
| `--only` 없이 전체 | `GATE_VERIFY_RESULT=green checks=5 sha=673c8d14`. 인수 시험 경로는 이 명령에 들지 않는다 |
| 리뷰 지적을 고친 뒤 열다섯 파일 | `GATE_PARTIAL_RESULT=green checks=1 sha=e44cca9c files=15` |
| 리뷰 지적을 고친 뒤 전체 | `GATE_VERIFY_RESULT=green checks=5 sha=e44cca9c` |

- 골든 파일은 다시 뽑지 않았다. 목록이 「골든을 다시 뽑거나 글로 견준다」 가운데 하나를 고르게 했고 글로 견주는 쪽을 골랐다. 골든을 뽑은 커밋을 고정한 단언도 그대로 지킨다.

## N. Notes

- T07 선택자는 2절이 적은 `main section[data-cf-template]` 을 쓰지 않았다. 그 선택자는 「이어서 읽기」 묶음도 잡고 표지가 있는 요소만 고른다. 그래서 목록이 사라지거나 표지가 빠져도 시험이 통과한다.
- 앞 골든은 `main` 맨 앞에 서비스 이름을 담는다. 지금은 그 이름이 `main` 밖 공통 틀 머리에 있다. 머리에서 이름이 사라지면 비교가 실패한다.
