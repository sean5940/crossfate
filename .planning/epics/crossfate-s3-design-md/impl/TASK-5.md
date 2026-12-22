<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-5
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 첫 화면을 보는 앞 에픽 시험 셋을 새 배치에 맞춘다

## 판정 요약

- **만드는 것**: 앞 에픽 인수 시험 셋의 첫 화면 기대값을 새 배치로 바꾼다.
- **지금 판정할 것**
  - TC-type-intro-pages-32-006 은 아직 red 다. V2 를 다 채우지 못했다. 이 시험은 앞 에픽 홈 시험 여섯을 자식 vitest 로 다시 돌린다. 그중 `consent-banner`·`consent-withdraw` 의 4건이 무료 열기 때문에 실패한다.
  - 이 실패는 TASK-1 구현 전부터 있었다. main 은 PR #1057 에서 두 파일에 무료 열기를 끄는 대역을 넣어 고쳤다. 에픽 가지에는 그 수정이 없다.
  - 에픽 가지가 main 을 받을지 두 파일을 이 가지에서 따로 고칠지 정해야 한다. 두 파일은 이 task 의 2절 목록 밖이라 고치지 않았다.
- **남은 위험**
  - 에픽 가지가 main 을 받으면 `constants.ts` 의 해시 표가 충돌한다. `consent-banner` 해시는 합친 판으로 새로 구한다. `consent-withdraw` 는 main 의 값(`adff1e9c…`)을 받는다.
  - `constants.ts` 는 2절의 경로 칸에 없고 셋째 항목의 설명에만 있다. 설명이 파일 이름을 적었으므로 범위로 봤다.
- **미결 사안**: 에픽 가지의 동의 시험 두 파일을 어떻게 고칠지(위 「지금 판정할 것」)

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 앞 시험 셋 | V1 은 아래 표. V2 는 셋 중 둘만 통과. V3 은 시험 네 파일과 이 문서뿐 | 해당 없음 | 새 TC 가 없어 돌리지 않음 | `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx`, `integration_test/acceptance/seo-geo-aeo/guide-links.test.ts`, `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` |

### 바꾼 줄과 계획 원문

`brief.md` 와 `context/` 는 이 에픽 폴더의 파일이다.

| 바꾼 줄 | 계획 원문 |
|---|---|
| `tc-001-entry.test.tsx` 의 `/omikuji` 링크 수. 공통 틀 밖에서 1개이고 그것이 입구다 | `brief.md:678` 「내비게이션 다섯 곳: 처음으로(/), 내 운세(/birth), 오늘의 뽑기(/omikuji), 해설 글(/guides), 유형(/type).」 공통 틀 표지는 `context/TASK-0d.md:122` 의 `data-frame-chrome` |
| `guide-links.test.ts` 의 첫 화면 해설 링크 Key 두 곳 | `brief.md:220` 과 `context/TASK-1.md:63` 의 해설 버튼 Key |
| `task2-hub.test.ts` 의 첫 화면 유형 링크 Key | `brief.md:221` 과 `context/TASK-1.md:63` 의 유형 버튼 Key |
| `support/constants.ts` 의 해시 넷 | `context/TASK-0d.md:98` 「첫 화면의 주 CTA·까치·누적 수·가격 절 Key 단언(home-first-screen-ac·epic-20261102 계열): 걷힌 요소이므로 그 단언을 지운다」. `consent-banner` 는 `layout` 값이 바뀐 것이라 `context/TASK-0d.md:99` 「첫 화면 `layout` 단언(`dashboard`·`design_v3`): TC-004 가 `jogakbo` 와 허용 값을 본다.」 를 따른다. 네 파일은 커밋 `008629b0` 이 고쳤고 해시는 그 판이다 |

- `expectKeys` 에서 `homeHubLink` 를 뺐다. 구현 상수 `TYPE_INTRO_UX_KEYS.homeHubLink` 는 옛 값으로 남아 있고 화면은 쓰지 않는다. 첫 화면 요소는 새 Key 로 직접 찾는다.

### 실행 결과

| 명령 | 결과 |
|---|---|
| `~/.ai-config/rust-bin/aic-gate-verify run --base origin/feat/crossfate-s3-design-md-TASK-1` | `GATE_VERIFY_RESULT=green checks=5 sha=95973158 tree=9ae9f8407a4aa2ffac1a1530006be2fc4d44589c tests=unset`. 인수 시험은 이 명령에 들지 않는다 |
| 같은 명령에 `--only` 로 위 시험 셋 | `GATE_PARTIAL_RESULT=red checks=1 sha=95973158 files=3`. 6건 중 5건 통과, TC-006 실패 |
| 같은 명령에 `--only` 로 홈 시험 여섯 | `GATE_PARTIAL_RESULT=red checks=1 sha=95973158 files=6`. 24건 중 20건 통과, 4건 실패 |
| `~/.ai-config/rust-bin/aic-tc-preview --epic crossfate-s3-design-md --task TASK-5` | 판정 없음. task 파일이 이 worktree 에 없어 끝났다 |

- TC-006 은 링크·허브·해시 단언을 지나 182행의 자식 vitest 종료 코드에서 멈춘다.
- 골든은 이 시험 셋에 없어 다시 뽑지 않았다.

### base 부터 실패하던 시험

근거는 TASK-1 구현 전 커밋 `1fd8a6a9` 의 CI run 51107900327 이다. TC-006 도 그 실행에서 실패했다.

| 파일 | TC |
|---|---|
| `test/acceptance/epic-20261102/consent-banner.test.tsx` | TC-epic-20261102-032 결제 화면 |
| `test/acceptance/epic-20261102/consent-withdraw.test.tsx` | TC-epic-20261102-035 결제 화면과 처리방침, 036 화면 배치, 038 결제 버튼 |

## N. Notes

- `integration_test/acceptance/seo-geo-aeo/private-release.test.ts:155` 는 첫 화면에 옛 Key `03.guide_index_link` 가 없는지 본다. 화면이 그 Key 를 더는 쓰지 않아 늘 통과한다. 새 Key 로 바꿔야 뜻이 산다. 2절 목록 밖이라 고치지 않았다.
- `test/acceptance/seo-geo-aeo/guide-components.test.tsx:274` 는 화면이 쓰지 않는 `GuideIndexLink` 를 직접 그려 옛 Key 를 본다. 통과해도 첫 화면 링크를 보장하지 않는다. 이것도 목록 밖이다.
