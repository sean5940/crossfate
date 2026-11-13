---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-16
created: 2026-11-13
status: done
test-fix-for: TASK-4
---

# TASK-16 구현 문서: epic root 재병합 뒤 낡은 골든 셋을 TASK-4 가지 위에서 다시 뽑는다

## 판정 요약

- 지금 판정할 것: 없음. 시험 코드는 바꾸지 않았고 골든 세 파일만 TASK-4 가지 위에서 다시 뽑았다.
- 미결 사안: 없음.
- UI task 아님(화면 코드를 바꾸지 않는다).

## 1. 범위

- 바꾼 파일
  - `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html`
  - `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`
  - `test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`
  - 이 문서
- task 2절의 `integration_test/acceptance/result-expectation-gap`(TC-006)은 시험 코드를 고치지 않았다. TC-006 은 `page-paid-slot.test.ts:196` 에서 화면의 유료 안내 글을 위 사지 않음 골든의 글과 견준다. 골든을 다시 뽑자 그대로 통과했다.
- cut base 와 PR base: `origin/feat/epic-20261104-TASK-4`(`7973764c`). task frontmatter `test-fix-base` 를 따랐다.
- 구현 코드는 읽지 않았다. 원 task 가지를 돌려 골든만 다시 뽑았다.

## 2. 왜 낡았나

- 하네스가 epic root 를 TASK-4 가지에 다시 합치며(`9a2fc1de`) 골든 충돌을 epic root 판으로 풀었다. 그 판은 TASK-10·TASK-1 배치 위에 옛 합니다체·83건 이전 문장이 얹힌 것이다. TASK-12·TASK-13 이 앞서 고친 문장이 이 병합으로 되돌아갔다.
- 다시 뽑은 골든의 마크업·속성·`data-ux-key` 는 그대로다. 바뀐 것은 글뿐이다(아래 6.1 표).

## 6. 자가검증 기록

### 6.1 결정 기록: 고친 글과 따른 계획 원문

`git diff --word-diff=porcelain --word-diff-regex='[^<>]+'` 로 뽑은 바뀐 조각이다. 계획 원문은 `context/TASK-4.md` 의 운영자 검토 표 행이다.

| 골든 | 옛 글 → 새 글 | 따른 계획 원문 |
|---|---|---|
| paid-slot.unpurchased, private-result | 「무료로 이미 보신 것」 → 「무료로 이미 본 것」 | 76줄 A15 |
| paid-slot.unpurchased, private-result | 「아직 결제 수단이 연결되지 않았습니다. 지금은 돈을 받지 않고 열어 드립니다.」 → 「아직 결제 수단을 연결하지 않았어요. 지금은 돈을 받지 않고 열어 드려요.」 | 77줄 A16 |
| private-match | 머리글 「교차 궁합」 → 「궁합」 | 125줄 D7 |
| private-match | 「링크를 보내면 상대는 생일만 넣으면 돼요」 → 「생년월일만」 | 75줄 A14(생일 → 생년월일) |
| private-result | 「출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.」 → 「태어난 시간을 넣지 않아서 시간이 있어야 나오는 풀이는 뺐어요.」 | 135줄 E1 |
| private-result | 「마음을 천천히 열지만…」·「돈이 천천히 모이지만…」 → 「사귀자는 말이 나오기까지 몇 달이 걸려요.」·「남들 쓸 때 안 쓰는 사람이에요.」 | 89줄 B1 |
| private-result | 「일찍부터 기회가 찾아와요.」 → 「스물다섯 즈음엔 이미 명함이 있는 편이에요.」 | 92줄 B4(기회를 주어로 세운 문장을 장면으로) |
| private-result | 편관 「버티면서 단단해지는 때예요」 외 둘 → 「주말에도 일 생각을 해요」 등 | 96줄 B8 |
| private-result | 「인생의 흐름」·「10년 단위의 흐름」 → 「인생 흐름」·「10년 단위 흐름」 | 163줄 G3 |
| private-result | 「이건 조심하세요」·「나한테 맞는 색·방향·숫자」 → 「조심할 때」·「행운의 색·방향·숫자」 | 164줄 G4(접힘 이름을 명사로) |
| private-result | 「불기 2533년」 → 「태국 달력 2533년」 | 127줄 D9 |
| private-result | 「…겹쳐 봤어요. 한 가지로만 볼 때보다 한쪽으로 치우친 풀이가 줄어요.」 → 「…견줘 봤어요.」 | 111줄 C6 |

- 공통 근거: `context/TASK-4.md:20` 「다른 에픽 시험 맞추기(REQ-epic-20261104-031)」 는 이 에픽이 바꾼 문장을 글자 그대로 단언하는 줄만 새 값으로 고치고 AC 의 뜻은 바꾸지 않으며 골든은 다시 뽑는다고 적는다.
- B4·G3 처럼 계획 표의 제안 글과 렌더 글이 글자로 다른 행이 있다. 표의 83건 규칙은 「지금」 글이 화면에 남지 않게 하는 것이고 새 글의 판정은 원 task(TASK-4) 검증 몫이다. 골든은 원 task 렌더를 그대로 받는다.
- 시험 뜻은 바꾸지 않았다. TC-008(유료 안내 자리 HTML 이 바꾸기 전 렌더와 같다)·TC-006(유료 안내 글과 진입이 골든과 같다)·TC-seo-geo-aeo-010(비공개 페이지 HTML 이 원 판과 같고 체계 비교는 접힘 안)의 단언 코드는 그대로다.
- 원 task 명세(`tasks/TASK-4.md` 26·31줄)도 결과·궁합 화면 문장을 해요체·83건 판으로 고친다고 적어 계획과 서로 맞는다.

### 6.2 확인 명령과 결과

| 명령 | 결과 |
|---|---|
| `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts -u` | `Snapshots 2 updated`, `Tests 1 passed`. 바뀐 파일은 `private-result.ko.html`·`private-match.ko.html` 둘(초대 골든은 그대로) |
| 임시 탐침 `test/acceptance/result-expectation-gap/zz-probe-regen.test.ts`(`paid-slot-golden.test.ts` 와 같은 모듈 대체·`renderResultHtml`·`normalizeSlotHtml`, 사지 않음 ko 한 파일만 쓰고 머리 주석에 한 줄 더함) | `Tests 1 passed`. 탐침은 `git add` 뒤 `git rm -f` 로 지웠고 커밋하지 않았다 |
| `corepack pnpm exec vitest run test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo` | `Test Files 45 passed (45)`, `Tests 179 passed (179)`. 다시 뽑기 전 red 이던 TC-result-expectation-gap-006·008, TC-seo-geo-aeo-010 이 통과 |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4` | 아래 6.4 |

- 테스트: `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` (TC-result-expectation-gap-008, 골든만 다시 뽑음), `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` (TC-result-expectation-gap-006, 고치지 않음), `test/acceptance/seo-geo-aeo/golden-private.test.ts` (TC-seo-geo-aeo-010, 골든만 다시 뽑음). 새로 쓴 시험 없음.

### 6.3 범위 확인(V3)

- `git diff --stat origin/feat/epic-20261104-TASK-4` 의 파일은 골든 셋과 이 문서다.

### 6.4 게이트

- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4` → 설치·단위 테스트·타입 검사·린트·빌드 다섯이 모두 `gate ok`, 끝 줄 `GATE_VERIFY_RESULT=green checks=5 sha=7973764c`.
