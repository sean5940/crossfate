---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-13
created: 2026-11-13
status: done
---

# TASK-13 구현 문서: TASK-4 을 막은 결과 골든 9개를 새 문장으로 다시 뽑는다

## 판정 요약

- 지금 판정할 것: 없음. 골든을 손으로 고치지 않고 TASK-4 가지(`origin/feat/epic-20261104-TASK-4`, `34431304`) 위에서 `vitest -u` 로 다시 뽑았다.
- 미결 사안: 없음.
- 바뀐 것은 화면 글자뿐이다. 태그·속성·유형 그림 주소(`stone-bee.svg?v=bd99a8e23e`)는 epic root 판 그대로다.

## 1. 범위

- `test/acceptance/fortune-calendar/__golden__/{ar,id,ja,th,vi,zh-hans,zh-hant}.result.html`
- `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html`
- `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`
- 시험 코드(`*.test.ts(x)`)·구현 코드·테스트 계획 문서는 바꾸지 않았다.

## 2. 방법

- 세 시험(`golden-non-korean.test.tsx`·`golden-closed-phase.test.tsx`·`golden-private.test.ts`)은 `toMatchFileSnapshot` 으로 골든을 글자 그대로 견준다. 그래서 TASK-4 가지 위에서 `corepack pnpm exec vitest run -u <세 파일>` 로 다시 뽑았다. 결과 `Snapshots 9 updated`, 3 파일 3건 통과.
- 갱신된 파일은 2절 목록 9개와 정확히 같다(`en.result.html` 등 나머지 골든은 바뀌지 않았다).

## 3. 바뀐 글자 (단어 단위 차이)

`git diff --word-diff=plain --word-diff-regex='[^<>]+'` 로 뽑은 바뀐 조각이다. 모두 TASK-4 운영자 검토 표(`context/TASK-4.md` 2절)의 행과 맞는다.

| 검토 행 | 옛 글 | 새 글 | 실린 골든 |
|---|---|---|---|
| E1 `birthTimeNotice` | 출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요. | 태어난 시간을 넣지 않아서 시간이 있어야 나오는 풀이는 뺐어요. | 9개 모두(비한국어 7개는 이 한 줄만) |
| B8 올해 셋째 줄 | 이번 해를 버틴 게 나중에 자신감이 돼요. | 밀린 일을 적어 두고 달마다 하나씩 지워 가세요. | result-r-x, private-result |
| B8 편관 life·decade | 버티면서 단단해지는 때예요. / 이 시기를 버티고 나면 웬만한 일에는 흔들리지 않아요. | 주말에도 일 생각을 해요. / 혼자 해낸 일을 적어 두면 나중에 나를 소개할 때 쓸모가 있어요. | result-r-x, private-result |
| B1 | 마음을 천천히 열지만 … / 돈이 천천히 모이지만 … | 사귀자는 말이 나오기까지 몇 달이 걸려요. / 남들 쓸 때 안 쓰는 사람이에요. | result-r-x, private-result |
| B4 | 일찍부터 기회가 찾아와요. | 스물다섯 즈음엔 이미 명함이 있는 편이에요. | result-r-x, private-result |
| B7 | 화려하진 않아도 이때 다져 둔 게 오래 가요. | 이때 모은 돈이 나중에 목돈이 돼요. | private-result |
| G3 섹션 제목 | 인생의 흐름 / 10년 단위의 흐름 / 이건 조심하세요 | 인생 흐름 / 10년 단위 흐름 / 조심할 때 | result-r-x, private-result |
| A15 | 무료로 이미 보신 것 | 무료로 이미 본 것 | private-result |
| A16 `devNotice` | 아직 결제 수단이 연결되지 않았습니다. 지금은 돈을 받지 않고 열어 드립니다. | 아직 결제 수단을 연결하지 않았어요. 지금은 돈을 받지 않고 열어 드려요. | private-result |
| D9 띠 줄·행운 제목 | 나한테 맞는 색·방향·숫자 / 불기 2533년 | 행운의 색·방향·숫자 / 태국 달력 2533년 | result-r-x, private-result |
| 체계 비교 안내 | … 겹쳐 봤어요. 한 가지로만 볼 때보다 한쪽으로 치우친 풀이가 줄어요. | … 견줘 봤어요. | result-r-x, private-result |
| 궁합 안내 | 상대는 생일만 넣으면 돼요 | 상대는 생년월일만 넣으면 돼요 | result-r-x, private-result |

## 6. 자가검증 기록

### 6.1 V1 계획 원문 대조

- 따른 계획 원문: `context/TASK-4.md:20` 「다른 에픽 시험 맞추기(REQ-epic-20261104-031). … 인수 시험과 smoke 문자열 가운데 이 에픽이 바꾼 문장·순서·결제 진입 Key 를 글자 그대로 단언하는 줄만 새 값으로 고친다. 그 시험이 보는 AC 의 뜻(무엇이 있는가·없는가·같은가)은 바꾸지 않는다. … 결제 진입 골든 … 은 결제 화면에서 다시 뽑는다.」
- 같은 파일 25줄 S4a 메모: 「다른 에픽 시험 맞추기」 가운데 인수 시험 경로는 QA 소유다. 이 task 가 그 QA 몫이다.
- 바꾼 줄마다 따른 계획 줄: 9개 골든 모두 위 20줄(이 에픽이 바꾼 문장을 단언하는 줄만 새 값으로)을 따른다. 바뀐 문장 각각의 출처는 3절 표의 검토 행(`context/TASK-4.md` 2절 B1·B4·B7·B8·E1·G3 행, A15·A16·D9 행)이다.
- 시험이 보는 뜻(TC-fortune-calendar-025·050, TC-seo-geo-aeo-010: 이 에픽 전 렌더와 같다·체계 비교가 접힘 안에 있다)은 바뀌지 않았다. 시험 코드는 그대로이고 기준 렌더만 새 문장 판이다.
- 계획 자체를 바꿀 필요는 없었다.

### 6.2 V2 게이트·골든 시험

- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4` → `GATE_VERIFY_RESULT=green checks=5 sha=34431304`(설치·단위 시험·타입 검사·린트·빌드).
- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4 --only test/acceptance/fortune-calendar/golden-non-korean.test.tsx --only test/acceptance/fortune-calendar/golden-closed-phase.test.tsx --only test/acceptance/seo-geo-aeo/golden-private.test.ts` → `GATE_PARTIAL_RESULT=green checks=1 files=3`.
- 테스트: `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050), `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010). 이 task 는 시험 코드를 쓰지 않았고 세 시험이 읽는 골든만 다시 뽑았다.

### 6.3 V3 변경 범위

- PR 변경 파일은 2절 목록 골든 9개와 이 구현 문서뿐이다(`git diff --stat origin/feat/epic-20261104-TASK-4` 로 확인).
