<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: copy-followups
task-id: TASK-3
input-docs:
  - .planning/epics/copy-followups/brief.md
  - .planning/epics/copy-followups/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 개인 결과에 남은 어색한 문구 다섯 곳을 고친다

## 판정 요약

- 만드는 것: 풀이 사전 네 곳(B3 도박 속어, A2 흐린 말, D3 카드 제목, E3 카드 본문)을 새 문장으로 바꾼다. 태국 띠 한 줄은 틀을 "<b>{zodiac}</b>에 태어났어요. {copy}"로 바꾸고 풀이 12개를 "~예요"로 끝나는 문장으로 바꾼다. 옛 문장이 돌아오지 못하게 막는 새 테스트 파일을 둘 둔다(narrate 쪽 1개와 apps/web 쪽 1개).
- 지금 판정할 것: 3번 절에 적은 새 한국어 문장 17개(사전 4곳, 띠 풀이 12개, 틀 1개)를 그대로 써도 되는지. 무인 경로라 사람이 못 보므로 가장 관습적인 기준을 골랐다. 옛 문장의 뜻은 두고 속어와 흐린 말과 겹침만 걷어낸다. task V·brief 와 다르게 가는 결정은 없다.
- 남은 위험: 문체가 자연스러운지는 테스트가 못 가른다. 띠 풀이 12개는 기존 AI 투 검사의 대상 밖이라 워커가 직접 읽어 점검한다. 다른 8개 언어의 띠 한 줄은 옛 틀 그대로 남아 한국어와 모양이 달라진다(brief Q2가 정한 일이다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

무인(ultra) 경로라 사람 승인 게이트가 없다. 모호한 곳은 가장 관습적인 쪽을 골랐다.

- A1: Gate 1(planning 모호성)은 통과한다. task 범위가 파일(`axes.json`·`ui.json`·`names.json`)과 키(`B3`·`A2`·`D3`·`E3`·`fortune.thaiZodiacLine`·`thaiZodiac`)를 모두 지목한다. V1~V4 도 구체적인 단언이다.
- A2: 다섯 곳은 문장의 뜻을 바꾸지 않고 문제만 걷어낸다. B3 는 "확률이 낮아도 위험한 쪽에 끌린다"는 뜻을 속어 없이 쓴다. A2 는 "다 보고 나서 움직인다"는 뜻을 무엇을 하는지 드러나게 쓴다. D3 는 제목이 본문과 겹치지 않게 쓴다. E3 는 "넓히는 일과 지키는 돈이 따로 논다"는 뜻을 조언이 아니라 장면으로 다시 쓴다.
- A3: D3 는 제목만 바꾸고 E3 는 본문만 바꾼다. V1 이 "D3 카드의 옛 제목"과 "E3 카드의 옛 본문"을 지목하기 때문이다. D3 본문("나서서 알리는 건 어색해하는데 한번 알려지면 평가가 확 뛰어요.")과 E3 제목("넓힐 곳과 지킬 곳")은 그대로 둔다. 새 D3 제목은 "알려지"를 쓰지 않으므로 V2 를 지킨다.
- A4: 태국 띠 풀이는 "그 해가 어떻다"에서 "그 해에 태어난 사람이 어떻다"로 주어를 옮긴다. 옛 풀이는 "모으는 힘이 좋은 해"처럼 해를 사람처럼 말했고 틀이 "…한 해에 태어났어요"로 조립됐다. 풀이가 가리키던 성격 낱말(모으는 힘, 끈기, 기세 같은 12가지)은 그대로 살린다.
- A5: 풀이 끝말은 task 범위 문구대로 전부 "예요/이에요"로 끝낸다. V3 의 "요."도 지킨다. 12개가 모두 "사람이에요"로 끝나면 찍어낸 티가 나서 "편이에요"·"성격이에요"·"의리파예요"를 섞었다.
- A6: 엔진의 `THAI_ZODIAC.copy`(`packages/engines/src/thai/data.ts`)는 고치지 않는다. 화면 문구는 `names.json` 의 `thaiZodiac` 에서 오고 엔진 `copy` 를 읽는 곳은 없다(소비처 조사에서 `engines.test.ts` 가 `raw.zodiac.ko` 만 읽는 것을 확인했다). 이미 `names.json` 과 어긋난 문구가 있어(양해·개해) 화면과 무관한 값이다.
- A7: 다른 8개 언어의 `thaiZodiacLine`·`thaiZodiac` 는 바꾸지 않는다(brief Q2와 task 명시적 제외). 번역 파일 검사(`scripts/i18n/check-locale.mjs`)는 자리 표시 이름과 `<b>` 개수만 맞춘다. 한국어 틀의 자리 표시를 `{zodiac}`·`{copy}` 그대로 두면 통과한다.
- A8: 새 테스트 세 가지(V1·V2·V3)는 `test-conventions.md` 「언제 테스트를 쓰는가」의 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)에 들지 않는 문구 회귀 검사다. 그래도 쓰는 근거는 둘이다. task V1~V3 가 이 검사를 요구한다. 프로젝트 `AGENTS.md` 도 「문구 버그를 고치면 모든 조합을 도는 테스트를 더한다」고 정했다. 모킹은 0개다.
- A9: 새 화면·뷰를 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없다. `FortunePanels.tsx` 의 `LuckyPanel` 은 틀 문자열을 받아 그대로 그리므로 컴포넌트는 고치지 않는다.
- A10: 게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 래퍼로만 돌린다. 래퍼가 install·test·typecheck·lint·build 를 돌리고 마지막 줄에 `GATE_VERIFY_RESULT=green|red` 를 낸다. vitest·tsc·eslint·next build 를 직접 부르지 않는다.

기존 동작의 결함을 고치는 task 라 근본 원인 표를 채운다. 조립 규칙이 만든 결함은 태국 띠 한 줄 하나뿐이다. 나머지 네 곳은 문장 자체의 문제다.

| 근본 원인 | 내용 |
|---|---|
| 증상(재현 조건) | 결과 화면 행운 요소 패널 하단 띠 칸이 "쥐해 — 모으는 힘이 좋은 해에 태어났어요."로 나온다. 어떤 생일이든 같은 모양이다. 풀이가 "…한 해"로 끝나서 해가 사람처럼 주어 자리에 선다 |
| 원인 | 틀 `fortune.thaiZodiacLine` 이 풀이 뒤에 "에 태어났어요"를 붙이는데 `names.json` 의 풀이 12개가 모두 "…한 해"라는 명사구다. 틀과 풀이가 서로를 가정한 채 조립돼 뜻이 어긋난다 |
| 원인 확신도 | 확정. `FortunePanels.tsx` 275행이 `fmt(t.thaiZodiacLine, { zodiac, copy })` 로 두 문자열을 그대로 잇는 것을 읽어 확인했다 |
| 수정이 증상 경로에 닿는 근거 | 증상 문장은 틀(`apps/web/i18n/ko/ui.json` 171행)과 풀이(`packages/narrate/src/locales/ko/names.json` 218~267행)의 조립 결과다. 이 문장을 만드는 코드는 두 곳 말고 없다(`zodiacCopy` 소비처는 `FortunePanels.tsx` 한 곳) |
| 검증 | 12개 띠를 같은 경로(`luckyItems` → `fmt` → 태그 제거)로 조립해 `{띠 이름}에 태어났어요. ` 로 시작하고 풀이가 "요."로 끝나는지 단언한다(V3) |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/locales/ko/axes.json` | 수정 | A2 신중 쪽 점 1개(37행)와 B3 적극 쪽 점 1개(133행)와 D3 `splitTitle`(314행)와 E3 `split`(396행)을 교체한다 | read |
| `apps/web/i18n/ko/ui.json` | 수정 | `fortune.thaiZodiacLine`(171행) 틀을 "<b>{zodiac}</b>에 태어났어요. {copy}"로 교체한다 | qmd, read |
| `packages/narrate/src/locales/ko/names.json` | 수정 | `thaiZodiac` 12개의 `copy`(218~267행)를 "~예요"로 끝나는 문장으로 교체한다. `name` 은 그대로 둔다 | qmd, read |
| `packages/narrate/src/__tests__/retiredPhrases.test.ts` | 신규 | V1(옛 문장 네 개가 사전에 다시 안 들어옴)과 V2(D3 제목과 본문의 "알려지" 동시 사용 금지). 같은 디렉토리의 기존 테스트 이름 관례(`artTable.test.ts`·`leak.test.ts`)를 읽고 정했다 | read |
| `apps/web/lib/__tests__/thaiZodiacLine.test.ts` | 신규 | V3(태국 띠 12개 조립 결과). 틀이 `apps/web/i18n/ko/ui.json` 에 있어 패키지 의존 방향(narrate → apps/web)을 지키려고 apps/web 쪽에 둔다 | read |

**손대지 말 것**:

- `packages/engines/src/thai/data.ts` 의 `THAI_ZODIAC.copy` — 엔진은 문구를 모른다(패키지 경계). 화면에 안 쓰이는 값이다.
- 다른 8개 언어의 `ui.json`·`names.json` — brief Q2 와 task 명시적 제외. 건드리면 `scripts/i18n/check-locale.test.mjs` 의 구조 비교와 어긋날 수 있다.
- `packages/narrate/src/__tests__/narrate.test.ts` — 기존 AI 투·연결어미 쉼표·카드 제목 검사를 고치지 않는다. brief N 이 새 검사를 주제별 새 파일에 두라고 정했다(병렬 구현 충돌 방지).
- `apps/web/components/FortunePanels.tsx`·`apps/web/i18n/rich.tsx`·`packages/narrate/src/format.ts` — 틀을 채우는 코드는 그대로 둔다. 틀 문자열만 바뀐다.
- `scripts/i18n/check-locale.mjs`·`check-locale.test.mjs` — 번역 파일 검사는 그대로 둔다.
- D3 `split`(본문)과 E3 `splitTitle`(제목) — V1 이 지목한 쪽만 바꾼다.
- 이 다섯 곳 밖의 문장과 유형 이름과 다른 언어 문구 — task 명시적 제외.

## 3. Commit 로드맵

두 batch 는 파일이 겹치지 않아 순서가 상관없다. 각각 독립 리뷰와 롤백이 된다. 틀(`ui.json`)과 풀이(`names.json`)는 한쪽만 바뀌면 "쥐해에 태어났어요. 모으는 힘이 좋은 해" 같은 어긋난 문장이 나가므로 같은 batch(2)에 묶는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | fix: 개인 결과 사전의 속어·흐린 말·겹친 카드 제목·조언형 본문을 장면으로 고침 | `packages/narrate/src/locales/ko/axes.json`, `packages/narrate/src/__tests__/retiredPhrases.test.ts` | 새 `retiredPhrases.test.ts`(V1·V2)와 기존 `narrate.test.ts` 회귀. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 마지막 줄이 `GATE_VERIFY_RESULT=green`. 워커는 옛 문장 하나를 되돌려 새 테스트가 빨개지는지(revert-to-red) 확인한다 |
| 2 | fix: 태국 띠 한 줄이 해를 사람처럼 말하지 않게 틀과 풀이를 고침 | `apps/web/i18n/ko/ui.json`, `packages/narrate/src/locales/ko/names.json`, `apps/web/lib/__tests__/thaiZodiacLine.test.ts` | 새 `thaiZodiacLine.test.ts`(V3)와 `scripts/i18n/check-locale.test.mjs`(번역 파일 자리 표시 검사). 같은 래퍼가 `GATE_VERIFY_RESULT=green`. 풀이 하나를 옛 "…한 해"로 되돌려 V3 테스트가 빨개지는지 확인한다 |

**Batch 1 교체 내용.** `Edit` 의 `old_string` 은 아래 옛 문장 그대로다. 모두 `axes.json` 안에서 한 곳뿐이다. 행 번호는 base `790c43e` 기준이다.

| 위치 | 옛 문장 | 새 문장 |
|---|---|---|
| A2 `negative.points[1]` (37행) | 어떻게 돌아가는지 보이고 나면 정확하게 들어가요. | 새 팀이 꾸려지면 남들이 하는 걸 한동안 살펴본 다음 빠진 부분부터 채워요. |
| B3 `positive.points[0]` (133행) | 확률이 낮아도 크게 먹는 판에 눈이 가요. | 될 가능성이 낮아도 잘되기만 하면 크게 남는 쪽을 골라요. |
| D3 `splitTitle` (314행) | 알려지면 뛰는 평가 | 입소문이 나야 오르는 평가 |
| E3 `split` (396행) | 일은 넓히고 돈은 지키는 식으로 따로 정해야 해요. 둘 다 벌이거나 둘 다 접으면 한쪽에서 꼭 탈이 나요. | 새 일을 같이 하자는 말에는 바로 하겠다고 답해 놓고 돈 나갈 일이 붙으면 계산기부터 다시 두드려요. |

새 문장이 프로젝트 문구 규칙을 지키는지 문서 작성 때 대조했다.

- 금지어 목록(`docs/conventions.md` 7번 절)에 걸리는 말이 없다. 체계·갈림·일치·수비학 같은 내부어도 십신 이름도 AI 투 15개(`뜻입니다`·`다만`·`관건` 등)도 없다.
- 연결어미 뒤 쉼표가 없다. 네 문장 모두 쉼표를 쓰지 않는다.
- E3 는 `splitNote` 가 요구하는 장면이다. 말을 듣고 답하고 계산기를 두드리는 행동으로 쓰며 "~해야 해요" 같은 조언이 없다. 한 문장으로 홀로 선다(`AxisCopy.split` 주석).
- 한 화면 안 되풀이를 피하려고 새 낱말을 `locales/ko/*.json` 에서 찾아 대조했다. `크게 남`·`새 팀`·`꾸려지면`·`입소문`·`계산기`는 다른 곳에 없다(`크게 남` 은 메인이 `axes.json`·`fortune.json` 에서 다시 확인했다). `밤새`·`손을 들`·`한 발 물러`·`큰돈`·`통장`·`모임`은 다른 축 문장에 이미 있어 쓰지 않았다.

**Batch 2 교체 내용.**

`ui.json` 171행(`fortune.thaiZodiacLine`):

- 옛: `<b>{zodiac}</b> — {copy}에 태어났어요.`
- 새: `<b>{zodiac}</b>에 태어났어요. {copy}`
- 자리 표시 이름 `{zodiac}`·`{copy}` 와 `<b>` 1쌍은 그대로다. 번역 파일 검사가 한국어와 8개 언어를 비교할 때 자리 표시와 태그 수가 맞는다.

`names.json` `thaiZodiac[i].copy` 12개 (각 `copy` 값은 파일 안에서 한 곳뿐이라 `Edit` 가 된다. 새 값은 끝에 마침표를 포함한다):

| 순번 | name (그대로) | 옛 copy | 새 copy |
|---|---|---|---|
| 0 | 쥐해 | 모으는 힘이 좋은 해 | 작은 것도 하나하나 모으는 힘이 좋은 사람이에요. |
| 1 | 소해 | 끈기로 결과를 만드는 해 | 끈기로 결과를 만들어 내는 사람이에요. |
| 2 | 호랑이해 | 기세로 밀고 나가는 해 | 마음먹으면 기세로 밀고 나가는 편이에요. |
| 3 | 토끼해 | 사람 사이를 부드럽게 잇는 해 | 어색한 사람들 사이를 부드럽게 이어 주는 편이에요. |
| 4 | 용해 | 판을 키우는 해 | 한번 시작한 일은 크게 키우는 편이에요. |
| 5 | 뱀해 | 눈치와 감이 뛰어난 해 | 말하지 않아도 분위기를 먼저 알아채는 사람이에요. |
| 6 | 말해 | 가만히 못 있는 해 | 가만히 있으면 좀이 쑤시는 성격이에요. |
| 7 | 양해 | 정이 많아 사람을 오래 품는 해 | 정이 많아서 한번 맺은 인연을 오래 품는 사람이에요. |
| 8 | 원숭이해 | 요령이 좋은 해 | 막힌 일도 요령껏 돌아가는 길을 찾아내는 사람이에요. |
| 9 | 닭해 | 부지런함이 무기인 해 | 남들보다 한 시간 일찍 움직이는 부지런한 사람이에요. |
| 10 | 개해 | 의리를 끝까지 지키는 해 | 한번 한 약속은 끝까지 지키는 의리파예요. |
| 11 | 돼지해 | 복이 늦게 크게 오는 해 | 늦게 풀려도 한번 풀리면 크게 풀리는 사람이에요. |

조립 결과는 이렇게 읽힌다. "쥐해에 태어났어요. 작은 것도 하나하나 모으는 힘이 좋은 사람이에요." / "말해에 태어났어요. 가만히 있으면 좀이 쑤시는 성격이에요." / "개해에 태어났어요. 한번 한 약속은 끝까지 지키는 의리파예요."

- 용해의 "판을 키우는"은 도박 속어는 아니다. B3 에서 "판" 계열을 걷어내는 흐름에 맞춰 "일은 크게 키우는"으로 풀었다. "무기"는 다른 문장(`domains.json`·`fortune.json`·`types.json`)에 이미 여러 번 나와서 닭해에서 뺐다.
- 끝말은 12개 모두 "예요/이에요"다(`사람이에요` 7개, `편이에요` 3개, `성격이에요` 1개, `의리파예요` 1개). V3 의 "요."와 task 의 "~예요"를 함께 지킨다.

**새 테스트 두 파일의 모양.** 워커가 이 구조로 쓴다. 테스트 제목은 소스를 안 읽은 사람이 아는 말로 쓴다.

`packages/narrate/src/__tests__/retiredPhrases.test.ts`:

- import 는 `vitest`와 `../copy`(`copyBook`)와 `../packs`(`pack`)다. `narrate.test.ts` 처럼 `KO` 상수로 `"ko"` 를 한 번만 쓴다.
- 헬퍼 `sentences(value: unknown, out: string[] = []): string[]` 는 문자열이면 담고 배열이나 객체면 안으로 들어간다. `pack("ko")` 전체(axes·domains·fortune·types·names 같은 모든 한국어 풀이 사전)를 편다.
- 테스트 1, 제목 "풀이 사전 어디에도 걷어낸 네 문장이 다시 들어오지 않는다". 아래 네 구절을 `[어디, 구절]` 쌍으로 두고 `sentences(pack("ko"))` 에서 `includes` 로 찾아 `hits` 를 `expect(hits).toEqual([])` 로 단언한다(`narrate.test.ts` 의 "걷어낸 표현이 다시 들어오지 않는다"와 같은 방식).
  - B3 적극 짚어줄 점: `크게 먹는 판`
  - A2 신중 짚어줄 점: `정확하게 들어가요`
  - D3 카드 제목: `알려지면 뛰는 평가`
  - E3 카드 본문: `일은 넓히고 돈은 지키는 식으로 따로 정해야 해요`
- 테스트 2, 제목 "D3 조심할 카드는 제목과 본문이 '알려지'를 함께 쓰지 않는다". `const d3 = copyBook(KO).D3` 로 읽는다(`AxisCopyBook` 이 `Record<AxisId, AxisCopy>` 라 `!` 가 필요 없다). `expect(d3.splitTitle.includes("알려지") && d3.split.includes("알려지")).toBe(false)` 로 단언한다.
- 두 테스트는 결과가 다르다(옛 구절 0건 / 제목과 본문의 동시 사용 없음). 합치지 않는다.

`apps/web/lib/__tests__/thaiZodiacLine.test.ts`:

- import 는 `@crossfate/engines` 의 `computeAll`, `@crossfate/narrate` 의 `luckyItems`, `../../i18n/format` 의 `fmt`, `../../i18n/messages` 의 `getMessages`, `vitest` 다. `apps/web/package.json` 의존성에 engines 와 narrate 가 이미 있다.
- 조립은 이렇게 한다. 2020년이 쥐해라서 `2020-06-01` 부터 `2031-06-01` 까지 열두 해를 `computeAll({ date }, NOW)` 로 읽고 `luckyItems(readings, "ko")` 를 거쳐 띠 12개를 한 번씩 만든다. 틀은 `getMessages("ko").ui.fortune.thaiZodiacLine` 이다. 한 줄은 `fmt(틀, { zodiac: lucky.zodiac, copy: lucky.zodiacCopy }).replace(/<\/?b>/g, "")` 로 만든다. 이 길은 `FortunePanels.tsx` 275행의 길과 같다(엔진 index 에서 `names.json` 조회까지 포함).
- 테스트 1, 제목 "띠 열두 개 모두 한 줄이 '{띠 이름}에 태어났어요. '로 시작한다". 먼저 띠 이름의 `new Set(...).size` 가 12 인 것을 단언해 열두 해가 열두 띠를 다 덮는지 못 박는다. 이어서 열두 줄이 각각 `startsWith(`${lucky.zodiac}에 태어났어요. `)` 인지 본다. "쥐해에 태어났어요."처럼 이름이 "해"로 끝나는 것은 맞는 모양이다.
- 테스트 2, 제목 "띠 열두 개 모두 풀이가 '요.'로 끝나고 '…한 해'로 끝나지 않는다". 열두 풀이마다 `endsWith("요.")` 이고 `not.toMatch(/해\.?$/)` 인지 본다. 옛 "…한 해" 모양과 마침표만 붙인 "…한 해." 모양을 모두 막는다.
- 두 테스트는 같은 조립을 보지만 결과(시작 모양과 풀이 끝 모양)가 달라서 나눠 둔다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `packages/narrate/src/__tests__/retiredPhrases.test.ts` — `pack("ko")` 의 모든 문장을 훑어 `크게 먹는 판`·`정확하게 들어가요`·`알려지면 뛰는 평가`·`일은 넓히고 돈은 지키는 식으로 따로 정해야 해요` 가 0건임을 단언. 실행은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main`(안에서 `corepack pnpm test`) | 옛 문장 네 개("크게 먹는 판", A2 의 "정확하게 들어가요", D3 카드의 옛 제목, E3 카드의 옛 본문)가 사전에 다시 들어오지 않는 검사를 새 테스트 파일에 두고 통과한다. |
| V2 | 1 | unit | 같은 파일 — `copyBook("ko").D3` 의 `splitTitle` 과 `split` 이 "알려지"를 함께 담지 않음을 단언 | D3 조심할 카드 제목과 본문이 "알려지"를 함께 쓰지 않는 것을 테스트로 확인한다. |
| V3 | 2 | unit | `apps/web/lib/__tests__/thaiZodiacLine.test.ts` — 2020~2031 열두 해를 `luckyItems` → `fmt(thaiZodiacLine)` → 태그 제거로 조립해 (1) 12개 띠 이름이 모두 다르고 한 줄이 `${이름}에 태어났어요. ` 로 시작함 (2) 풀이가 `요.` 로 끝나고 `/해\.?$/` 에 안 걸림을 단언 | 태국 띠 12개 모두 한국어 틀로 조립하고 태그를 걷어 낸 한 줄이 `{띠 이름}에 태어났어요. ` 로 시작한다. 뒤에 이어지는 풀이(`copy`)는 "해"로 끝나지 않고 "요."로 끝난다. 이 둘을 테스트로 확인한다. 띠 이름 자체가 "쥐해"처럼 "해"로 끝나므로 "쥐해에 태어났어요"는 맞는 모양이다. 막으려는 것은 풀이가 "…한 해"로 끝나 "…한 해에 태어났어요"가 되는 옛 모양이다(2026-10-09 정정). |
| V4 | 1, 2 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` — 안에서 도는 `corepack pnpm test` 전체(루트 `vitest run`)가 통과. 이 안에 `scripts/i18n/check-locale.test.mjs` 의 8개 언어 자리 표시와 `<b>` 수 비교(번역 파일 자리 표시 검사)와 기존 `narrate.test.ts` 회귀가 든다. 마지막 줄 `GATE_VERIFY_RESULT=green` | `corepack pnpm test` 전체가 통과한다(번역 파일 자리 표시 검사 포함). |

## 5. 리스크·트레이드오프

- 리스크: 새 문장이 자연스러운지는 테스트가 못 가른다. 사전 4곳은 기존 AI 투·쉼표 검사(`narrate.test.ts`)가 일부 걸러 준다. 띠 풀이 12개는 그 검사의 대상(`surfaceCopy`)에 들지 않는다.
  - 대응: 워커가 12개를 조립된 한 줄("쥐해에 태어났어요. …")로 읽어 점검한다. 어색한 문장은 3번 절의 뜻을 지키는 선에서 고치고 「6. 자가검증 기록」에 적는다. 이 검사의 대상을 넓히는 일은 이 task 의 범위가 아니다.
- 리스크: 한국어 띠 한 줄만 새 틀이 되어 다른 8개 언어("<b>{zodiac}</b> — you were born in {copy}." 같은 모양)와 달라진다. 영어 `copy` 는 여전히 "year of …" 명사구라 영어 틀에는 그 모양이 맞다.
  - 대응: brief Q2 가 정한 일이다. 번역 파일 검사가 자리 표시와 `<b>` 수만 비교하므로 통과한다. 다른 언어는 원어민 검수 때 본다(`docs/legal-launch-checklist.md` 3절).
- 리스크: 띠 풀이의 주어가 해에서 사람으로 옮겨져 뜻이 조금 달라진다. 옛 "모으는 힘이 좋은 해"는 그 해의 성격이고 새 문장은 그 해에 태어난 사람의 성격이다.
  - 대응: 풀이가 가리키던 낱말 12가지는 그대로 살렸다(A4). 해를 사람처럼 말하지 않게 하는 것이 C4 의 목적이다.
- 리스크: JSON 편집에서 따옴표나 쉼표가 깨지거나 `names.json` 12개 항목의 순서가 바뀌면 엉뚱한 띠에 엉뚱한 풀이가 붙는다.
  - 대응: `name` 은 건드리지 않고 `copy` 값만 `Edit` 로 하나씩 바꾼다. V3 테스트가 12개 이름 모두에 `startsWith` 와 `endsWith` 를 보고 타입 검사(`tsc --build`)와 `check-locale.test.mjs` 가 구조를 본다. 이름과 풀이의 짝(쥐해와 모으는 힘)은 위 표의 순번으로 대조한다.
- 리스크: 옛 문장 검사(V1)는 구절(`includes`) 일부만 막아서 같은 뜻을 살짝 바꿔 되돌리는 것은 못 막는다.
  - 대응: V1 이 요구한 범위가 "옛 문장 네 개가 다시 들어오지 않는 것"이라 구절로 막는다. 뜻 단위 방지는 범위 밖이다.
- 리스크: 새 테스트가 결함 종류 다섯 밖이라 `test-conventions.md` 「언제 테스트를 쓰는가」의 첫째 조건을 형식상 못 채운다.
  - 대응: A8 에 근거를 적었다(task V1~V3 의 요구와 `AGENTS.md` 의 문구 버그 규칙). 케이스는 시나리오 단위로 최소화했다(narrate 2개와 apps/web 2개). 워커는 「6. 자가검증 기록」의 테스트 칸에 결함 종류를 "문구 회귀(다섯 종류 밖)"로 적는다.
- 공용 심볼 fan-in: graphify skip 사유 — 변경이 사전 JSON 문자열과 번역 틀 문자열과 신규 테스트 파일뿐이다. export 된 함수·훅·컴포넌트·타입을 수정하지 않는다. `luckyItems`·`fmt`·`copyBook`·`pack` 은 읽기만 하며 시그니처가 바뀌지 않는다.
- 무인 경로 가정: 사람 확인 없이 진행한다. 「판정 요약」의 17개 문장은 PR 본문에서 사람이 훑는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit packages/narrate/src/__tests__/retiredPhrases.test.ts (옛 문장 네 개 0건)<br>V2 충족 · unit 같은 파일 (D3 제목·본문의 "알려지" 동시 사용 없음)<br>V4(batch 1 몫) 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 5개 검사(install·test·typecheck·lint·build) 모두 ok, `GATE_VERIFY_RESULT=green`. 번역 파일 자리 표시 검사와 `narrate.test.ts`(AI 투·연결어미 쉼표·카드 제목·장면 되풀이)가 이 안에서 통과<br>문장 점검: 3번 절의 새 문장 네 개를 한 글자도 바꾸지 않고 썼다. `narrate.test.ts` 에 걸린 문장 없음 | skip: 변경이 사전 JSON 문자열 네 곳과 신규 테스트 파일뿐이고 export 된 함수·훅·컴포넌트·타입·상수 시그니처를 바꾸지 않았다 | 판별자: `axes.json` 에서 `크게 먹는 판\|알려지면 뛰는 평가` 건수. 새 문장일 때 0, B3 과 D3 제목을 옛 문장으로 되돌리면 2, 복구 뒤 0 (한 회차에 두 곳을 함께 되돌림).<br>되돌린 상태의 래퍼: `GATE_VERIFY_RESULT=red`, test 단계만 실패(`Tests  2 failed \| 457 passed`). 실패한 테스트 둘은 `retiredPhrases.test.ts > 걷어낸 풀이 문장 > 풀이 사전 어디에도 걷어낸 네 문장이 다시 들어오지 않는다`(hits 에 `B3 적극 쪽 점: "크게 먹는 판"`·`D3 카드 제목: "알려지면 뛰는 평가"`)와 `retiredPhrases.test.ts > 걷어낸 풀이 문장 > D3 조심할 카드는 제목과 본문이 '알려지'를 함께 쓰지 않는다`(`expected true to be false`).<br>복구 뒤 래퍼 `GATE_VERIFY_RESULT=green`. 작업 트리 해시가 첫 green 과 같다(`tree=352ecbbd…`) | - 테스트: packages/narrate/src/__tests__/retiredPhrases.test.ts ← V1, V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 결함 종류는 문구 회귀(다섯 종류 밖)다. 쓴 근거는 task V1·V2 요구와 `AGENTS.md` 의 문구 버그 규칙이고 모킹은 0개<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 ("풀이 사전 어디에도 걷어낸 네 문장이 다시 들어오지 않는다", "D3 조심할 카드는 제목과 본문이 '알려지'를 함께 쓰지 않는다")<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응. 둘은 전제가 같아도 결과가 다르다(옛 구절 0건 / 한 카드 안 "알려지" 동시 사용 없음). 제목을 "알려지"가 든 다른 문장으로 바꾸는 변이는 V1 이 못 잡고 V2 만 잡아 합치지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 (파일 주석 1개, 함수 주석 1개, 테스트 위 주석 1개와 테스트 이름 2개를 대조) |
| 2 | V3 충족 · unit apps/web/lib/__tests__/thaiZodiacLine.test.ts (열두 띠 모두 한 줄이 "{띠 이름}에 태어났어요. " 로 시작, 풀이가 "요." 로 끝나고 "해" 로 끝나지 않음)<br>V4(batch 2 몫) 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 5개 검사(install·test·typecheck·lint·build) 모두 ok, `GATE_VERIFY_RESULT=green`. 번역 파일 자리 표시 검사(`scripts/i18n/check-locale.test.mjs`)가 이 안에서 통과<br>문장 점검: 조립된 열두 줄("쥐해에 태어났어요. 작은 것도 하나하나 모으는 힘이 좋은 사람이에요." 꼴)을 읽고 3번 절 표의 새 copy 열두 개를 한 글자도 바꾸지 않고 썼다(뱀해·원숭이해·돼지해는 메인이 고친 표의 현재 값). `names.json` 열두 줄을 Grep 으로 대조해 `docs/conventions.md` 7번 절 금지어·AI 투·기운/재물/흐름 주어·연결어미 뒤 쉼표 0건 | skip: 변경이 한국어 번역 틀 문자열 1개와 사전 JSON 값 12개와 신규 테스트 파일뿐이고 export 된 함수·훅·컴포넌트·타입·상수 시그니처를 바꾸지 않았다 | 판별자: `ui.json` 에서 `<b>{zodiac}</b> — ` 건수와 `names.json` 에서 `모으는 힘이 좋은 해` 건수. 새 문장일 때 0과 0, 틀과 쥐해 풀이를 옛 것으로 되돌리면 1과 1, 복구 뒤 0과 0 (한 회차에 두 곳을 함께 되돌림).<br>되돌린 상태의 래퍼: `GATE_VERIFY_RESULT=red`, test 단계만 실패(`Tests  2 failed \| 459 passed`). 실패한 테스트 둘은 `thaiZodiacLine.test.ts > 태국 띠 한 줄 > 띠 열두 개 모두 한 줄이 '{띠 이름}에 태어났어요. '로 시작한다`(thaiZodiacLine.test.ts:26, startsWith 가 true 를 기대했으나 false)와 `thaiZodiacLine.test.ts > 태국 띠 한 줄 > 띠 열두 개 모두 풀이가 '요.'로 끝나고 '…한 해'로 끝나지 않는다`(`쥐해: 모으는 힘이 좋은 해: expected false to be true`). 원인이 틀(1번)과 풀이(2번)로 갈리지만 두 갈래를 따로 돌리지는 않았다.<br>복구 뒤 래퍼 `GATE_VERIFY_RESULT=green`. 작업 트리 해시가 첫 green 과 같다(`tree=5a94941e…`). 그 뒤 테스트 헬퍼 주석 한 곳을 고쳐 마지막 green 은 `tree=9f64c3d0…` | - 테스트: apps/web/lib/__tests__/thaiZodiacLine.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 결함 종류는 문구 회귀(다섯 종류 밖)다. 쓴 근거는 task V3 요구와 `AGENTS.md` 의 문구 버그 규칙(모든 조합을 도는 테스트)이고 모킹은 0개<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 ("띠 열두 개 모두 한 줄이 '{띠 이름}에 태어났어요. '로 시작한다", "띠 열두 개 모두 풀이가 '요.'로 끝나고 '…한 해'로 끝나지 않는다")<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 둘은 같은 열두 줄을 보지만 결과가 다르다(한 줄의 시작 모양 / 풀이의 끝 모양). 틀을 고치다 어긋나면 1번이, 풀이를 옛 "…한 해" 로 되돌리면 2번이 잡는 구조라 합치지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 (헬퍼 주석 1개와 테스트 이름 2개를 대조. 처음 쓴 "화면이 굵게 그리는 태그" 는 화면을 주어로 세워 "굵은 글씨 표시인 태그" 로 고쳤다) |

## N. Notes

- 조사 근거(작성 시점 base `790c43e`): 교체 대상 행 번호는 `axes.json` 37·133·314·396, `ui.json` 171, `names.json` 218~267 이다. 번역 파일 자리 표시 검사의 실체는 `scripts/i18n/check-locale.test.mjs` 이고 루트 `vitest run` 이 설정 파일 없이 `*.test.mjs` 도 줍는다.
- 이 문서에 적은 새 문장은 워커가 그대로 쓰는 후보다. 쓰다가 기존 AI 투·쉼표 검사나 다른 문장과의 낱말 겹침에 걸리면 뜻을 지키는 선에서 그 문장만 고친다. 바뀐 문장과 이유를 「6. 자가검증 기록」에 적는다.
- 승인 때 메인이 문장 넷을 고쳤다(무인 경로라 메인이 승인자다). B3 는 "몇 배로 돌아온다는 말"이 투자 권유처럼 읽혀 원래 뜻("확률이 낮아도 크게 남는 쪽")으로 되돌렸다. `마음이 가` 는 `axes.json`·`fortune.json` 에 이미 있어 "골라요"로 썼다. 돼지해는 "복이"가 주어인 추상 은유라 사람을 주어로 바꿨다. 뱀해·원숭이해는 칭찬만 남아 있어서 무엇을 하는지 보이게 썼다.
- 착수 지점: 790c43e
- 엔진 `THAI_ZODIAC.copy` 와 `names.json` 의 `thaiZodiac.copy` 는 이미 어긋나 있다(양해는 "정 많고 오래 품는 해"와 "정이 많아 사람을 오래 품는 해", 개해는 "의리로 남는 해"와 "의리를 끝까지 지키는 해"). 엔진 값이 화면에 안 쓰인다는 A6 의 방증이다. 정리는 이 task 밖이다.
