# TASK-2 설계 사본

TASK-2(흉 풀이 끝맺음·미리보기 그림·공유 페이지 Key) 워커와 그 TC 를 쓰는 TASK-0d 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 3절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0044-lite-hardening.md | 764cef35a295455a4b38a41301e92485e1bc25c4 |
| decisions/uxdr/0036-past-result-ink-sound.md | 9a9821429147e33833bffbaba264af4d7934290e |
| epics/omikuji-draw-i4/ux/screens/UX-omikuji-draw-i4-03.md | 1f8d9d4ec14832a8a33cd8092088f2b42451acf0 |
| epics/omikuji-draw-i4/test-plan.md | ca0bbe7dbfbc38106227af50713c8f3483397cee |

## 1. ADR-0044 2.5(원문)

### 2.5 흉 풀이 끝맺음과 미리보기 그림(REQ-004, AC-004·005)

> - 문구 풀(`server/omikuji/verses.ts` 의 소흉·중흉·대흉 풀이)의 마지막 문장을 다시 쓴다. 시조 세 줄, 풀이의 앞 문장들, 「오늘 해 볼 일」 한 줄, 문구 번호는 그대로 둔다(문구 번호를 바꾸면 이미 발급된 기록이 가리키는 글이 바뀐다. 이 계보는 아직 운영에 나간 적이 없어 같은 번호 글을 고쳐도 발급 기록이 없다). 새 글은 UXDR-0036 의 여섯 틀(허락·작은 행동·시간·나에게·날씨·인정)을 돌려 쓰되 틀 안에서도 마지막 어절이 서로 다르게 쓴다.
> - 판정은 순수 함수가 센다. `lastWordOf(reading)` 이 풀이의 마지막 문장(`.`·`!`·`?`·`…` 뒤 공백으로 문장을 나눈다)의 마지막 어절을 돌려주고 끝의 문장부호·따옴표는 뺀다. `hyungClosingViolations(pool)` 이 소흉·중흉·대흉 풀이를 합쳐 마지막 어절별로 센다. 어느 어절이든 `HYUNG_CLOSING_MAX_SAME`(3)을 넘으면, 「걷혀요」 가 `HYUNG_CLOSING_CLEAR_MAX`(2)를 넘으면 위반 문장을 돌려준다. 이 함수가 `validateOmikujiVerses` 에 들어가 풀 검증을 통과해야 한다. 마지막 어절이 같은 것만 센다. 뜻이 같은 다른 어절은 시험이 보지 못한다(UXDR-0036 Negative).
> - 현실성: 흉 풀이가 합쳐 N 편이면 서로 다른 마지막 어절이 올림(N / 3)개 이상 있어야 한다. 마지막 문장은 자유 문장이라 어절을 바꾸는 데 한계가 없고 여섯 틀은 안내일 뿐 어절 상한이 아니다. N 이 18 이하든 넘든 같은 방법으로 닫힌다. TASK-0a 가 머지본의 소흉·중흉·대흉 편수를 읽어 N절에 적는다.
> - 편수는 줄지 않는다: 시험 `omikuji hyung pool keeps size` 가 단계별 편수가 `HYUNG_POOL_FLOOR`(TASK-0a 가 고치기 전 머지본 편수로 채우는 상수) 이상임을 본다.
> - 기존 검증은 그대로 통과해야 한다: 흉 문구 기준표(`HYUNG_FORBIDDEN_TERMS`·`PRICE_PATTERN`), 해요체 검사, 「오늘 해 볼 일」 한 줄, 시조 꼴.
> - 미리보기 그림: 기존 시험 `omikuji preview assets match pool`(ADR-0041, `previewInputHash(spec)` = `JSON.stringify(spec)` 의 sha256 을 `manifest.json` 과 견주는 게이트)이 이 증분의 AC-005 를 막는다. 문구를 바꾼 같은 변경에서 `corepack pnpm --filter @crossfate/web omikuji:previews` 로 그림과 `manifest.json` 을 다시 만든다. 풀이 요약이 첫 문장이면 마지막 문장만 고친 번호는 해시가 바뀌지 않아 다시 그릴 그림이 없고, 요약이나 시조가 바뀐 번호만 다시 그려진다. 어느 쪽이든 시험이 현재 풀과 어긋난 그림을 막는다. 흉 단계 결과별 공유 페이지의 `previewPath`(`/omikuji/og/v1/<grade>-<no>.png`) 파일이 `public/` 에 있어야 응답이 200 이다. 시험이 `previewPath` 마다 파일이 있음을 본다.

S4a 주: ADR 은 `HYUNG_POOL_FLOOR` 를 TASK-0a 가 채운다고 적었다. 이 상수는 이 task 의 시험(`omikuji hyung pool keeps size`)만 쓰고 문구 풀을 고치는 이 task 가 고치기 전 편수를 알아야 하므로 이 task 가 더한다(고치기 전 값은 이 task 의 첫 단계에서 `verses.ko.ts` 에서 센다). TASK-0a 는 `HYUNG_CLOSING_MAX_SAME`·`HYUNG_CLOSING_CLEAR_MAX` 를 실제 값으로, `lastWordOf`·`hyungClosingViolations` 를 스텁으로 이미 놓았다. S4a 가 본 머지본: 미리보기 그림이 단계마다 번호 1~5(`apps/web/public/omikuji/og/v1/`), `verses.ko.ts` 의 `reading:` 줄이 36개(`verses.ts` 의 `OMIKUJI_MIN_VERSES_PER_GRADE` 가 5, `HYUNG_FORBIDDEN_TERMS`·`PRICE_PATTERN` 이 `verses.ts` 에 있다). `omikuji:previews` 스크립트는 `apps/web/scripts/omikuji-preview/render.mts`(글꼴 파일은 `scripts/omikuji-preview/fonts/` 에 둔다. README 참고). 공유 페이지의 풀이 요약 함수는 `readingSummary`(`verses.ts`)이고 지금 첫 문장을 돌려준다고 ADR 이 적었다. 구현이 다르면 TC-006 (3)(`firstSentence(v.reading)`)이 어긋나므로 확인해 적는다.

## 2. UXDR-0036 흉 풀이 끝맺음 안내(원문 발췌)

> PRD AC-004 의 수치 기준(마지막 문장의 마지막 어절이 같은 풀이는 3편 이하, 「걷혀요」 는 2편 이하, 흉 문구 기준표의 금지 표현 0개, 「오늘 해 볼 일」 한 줄, 문구 수 변경 전 이상)을 지키려고 문구를 쓰는 쪽이 보는 안내다. 실제 글은 구현(문구 풀)이 쓰고 아래는 틀의 보기다. 여섯 틀을 돌려 쓰면 어느 어절도 3편을 넘기 어렵다.
>
> | 틀 | 끝맺음의 뜻 | 마지막 어절 보기 |
> |---|---|---|
> | 허락 | 쉬어도 된다고 말한다 | 「…쉬어 가도 괜찮아요」 |
> | 작은 행동 | 한 가지만 고르게 한다 | 「…한 가지만 골라 보세요」 |
> | 시간 | 오늘이 하루뿐임을 말한다 | 「…내일은 내일의 바람이 불어요」 |
> | 나에게 | 자신에게 말을 건네게 한다 | 「…나에게 따뜻한 말을 먼저 건네 주세요」 |
> | 날씨 | 구름·비가 지나감을 다른 동사로 말한다 | 「…구름은 오래 머물지 않고 지나가요」 |
> | 인정 | 지금까지를 인정한다 | 「…이미 충분히 잘하고 있어요」 |
>
> - 한 풀이는 한 틀로 끝난다. 앞 증분의 「내일이면 걷혀요」 꼴은 날씨 틀의 하나이고 풀이 2편까지만 둔다.
> - 첫 문장은 오늘의 모양을 말하고 둘째 문장이 이유나 위로를 말한다. 마지막 문장이 위 틀 중 하나다. 어느 문장도 흉 문구 기준표(UX-omikuji-draw-i3-02 1절)의 불안·결제 표현을 쓰지 않는다.
> - 공유 페이지 풀이 요약은 첫 문장이라 이 틀이 드러나지 않는다. 문구를 바꾸면 그 문구 번호의 공유 미리보기 그림을 같은 변경에서 다시 만든다(AC-005).

S4a 주: 「마지막 어절」 은 같은 틀이어도 다르게 끝나야 한다(여섯 틀 보기가 모두 다른 어절이다). 해요체이고 불안·재촉·결제 표현이 없어야 한다(`HYUNG_FORBIDDEN_TERMS`). 마지막 어절 비교는 끝의 문장부호·따옴표를 뗀 뒤 글자가 같은지 본다.

## 3. 이 task 의 TC 원문(테스트 계획 2절)

### TC-omikuji-draw-i4-005 흉 풀이 끝맺음이 한 어절로 몰리지 않고 흉 문구 기준표 금지 표현이 없으며 오늘 해 볼 일이 모두 있고 문구 수가 변경 전 이상이다
verifies: AC-omikuji-draw-i4-004; oracle: integration

- 전제: 1절 「단계」·「흉 문구 기준」(앞 증분 계획의 `ANXIETY_TERMS` 열둘·`PUSH_TERMS` 일곱·`PRICE_RE`)·「흉 풀이 끝맺음 판정」. 변경 전 편수 `HYUNG_BEFORE = { sohyung: n1, junghyung: n2, daehyung: n3 }` 는 이 TC 를 쓰는 task 가 `main`(변경 전 머지본)의 `OMIKUJI_VERSES_KO` 에서 `retired` 가 아닌 글을 세어 테스트 안 숫자로 적는다(구현 상수 `HYUNG_POOL_FLOOR` 를 import 하지 않는다). 거짓 통과를 막으려고 세 값이 모두 5 이상인지 먼저 본다. `endWordOf('오늘은 쉬어 가요. 구름은 내일이면 걷혀요.')` 가 `걷혀요` 이고 `endWordOf('이미 충분히 잘하고 있어요!')` 가 `있어요` 인지 먼저 본다.
- 동작: 소흉·중흉·대흉의 `OMIKUJI_VERSES_KO[g]` 에서 `retired` 가 아닌 글을 합친 목록 `POOL` 을 만든다. `validateOmikujiVerses()` 와 `hyungClosingViolations()` 를 부른다. `POOL` 의 풀이마다 `endWordOf(v.reading)` 을 어절별로 센다. `verseFor(g, v.no)` 도 글마다 부른다.
- 관측 결과: 어느 어절이든 같은 마지막 어절을 가진 풀이가 3편 이하이고, 마지막 어절이 `걷혀요` 인 풀이가 2편 이하이며, 서로 다른 마지막 어절이 올림(`POOL.length / 3`)개 이상이다. `hyungClosingViolations()` 가 빈 배열이고 `validateOmikujiVerses()` 가 빈 배열이다. 글마다 `todo` 가 비지 않았고 다섯 글 칸(`chojang`·`jungjang`·`jongjang`·`reading`·`todo`)이 비지 않았으며 `verseFor` 가 null 이 아니다. 풀 전체(`retired` 포함) 다섯 글 칸에서 `ANXIETY_TERMS`·`PUSH_TERMS` 낱말과 `PRICE_RE` 일치가 0개다. 단계 안에서 `no` 가 겹치지 않는다. 단계마다 `retired` 가 아닌 글의 수가 `HYUNG_BEFORE[g]` 이상이다.

### TC-omikuji-draw-i4-006 모든 흉 문구 번호에 공유 미리보기 그림이 있고 현재 문구로 만든 것이며 흉 공유 페이지의 풀이 요약과 미리보기 주소가 그 문구를 따른다
verifies: AC-omikuji-draw-i4-005; oracle: integration

- 전제: 1절 「시험 세계」(sqlite)·「경로」·「단계」·「글 접기」(`firstSentence`). 미리보기 그림은 `PUBLIC_DIR/omikuji/og/v1/<단계>-<번호>.png` 이고 같은 디렉터리의 `manifest.json` 이 번호별 입력 해시를 담는다(ADR-0044 2.5, ADR-0041). 해시를 만드는 진입점은 기존 시험 `omikuji preview assets match pool` 이 `previewInputHash(spec)` 에 넘기는 `spec` 의 출처를 그대로 import 해 쓴다(ADR-0044 6절에 이름이 없어 N절의 엔지니어 확인 요청). 기대 경로 `previewPathOf(g, no) = '/omikuji/og/v1/' + g + '-' + no + '.png'`.
- 동작: 소흉·중흉·대흉 단계마다 `retired` 가 아닌 글 `v` 마다 (1) `PUBLIC_DIR + previewPathOf(g, v.no)` 를 읽는다. (2) `manifest.json` 에서 그 번호의 입력 해시를 읽고 현재 풀의 `(g, v.no)` 로 만든 `previewInputHash` 와 견준다. (3) 새 세계에 `rec = seed(TOKEN_A, DAY0, 1, g, verseNo: v.no)`·`ss = sid(rec)` 를 두고 `loadSharedView(ss, pd(world, null))` 와 `renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 렌더, 공유 페이지 `generateMetadata({ params: Promise.resolve({ locale: 'ko', shareId: ss }) })` 를 부른다.
- 관측 결과: (1) 모든 번호에서 파일이 있고 0바이트가 아니며 앞 8바이트가 PNG 서명이다. (2) 입력 해시가 현재 풀로 만든 해시와 같다. `manifest.json` 의 흉 단계 항목 가운데 현재 풀(`retired` 포함)에 번호가 없는 것이 0개다. 입력 문구가 현재 풀과 다른 그림이 0개다. (3) `view.previewPath` 의 경로가 `previewPathOf(g, v.no)` 이고 `view.readingSummary` 가 `firstSentence(v.reading)` 이다. 렌더에서 `03.reading_summary` 가 1개이고 글이 `firstSentence(v.reading)` 이다(`norm` 기준). 메타의 `openGraph.images` 첫 항목(문자열이나 `url` 칸)의 `pathname` 이 `previewPathOf(g, v.no)` 이며 그 경로의 파일이 (1) 처럼 있어 응답 200 에 해당한다. 렌더 HTML 에 `leaks(rec)` 이 새지 않는다. 옛 Key `ux.omikuji_draw_i2.03.reading_summary` 가 있었다면 0개다.

### TC-omikuji-draw-i4-009 흉 단계의 결과별 공유 페이지를 열면 omikuji_shared_view 가 그 단계로 1건 나가고 찾을 수 없음과 동의 전에는 나가지 않는다
verifies: AC-omikuji-draw-i4-005; oracle: widget; observes: EVT-omikuji-draw-i4-04; baseline: green

- 전제: 1절 「GA4 대역」·「시험 세계」(memory)·「페이지 deps」. 공유 페이지와 이 이벤트는 앞 증분에서 머지됐고 이 증분은 이벤트를 바꾸지 않는다(analytics-spec 1절). `ANALYTICS_EVENT_PARAMS.omikuji_shared_view` 가 `['grade']` 인지 먼저 본다. 기록 `rs = seed(TOKEN_A, DAY0, drawIndex 1, 'junghyung')`, 공유 ID `ss = sid(rs)`. 새 Key(`03.reading_summary`)를 쓰지 않아 쓰자마자 green 이다.
- 동작: granted 문맥에서 (1) `renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 가 낸 요소를 렌더한다. 지우고 다시 렌더한다. (2) 공유 페이지 `not-found.tsx` 기본 export 를 렌더한다. (3) 거부 문맥에서 `ss` 로 렌더한다.
- 관측 결과: (1) 첫 렌더 뒤 `omikuji_shared_view` 1건이고 사용자 정의 매개변수가 `{ grade: 'junghyung' }` 하나다. 다시 연 렌더 뒤 1건 더 는다(페이지 보기마다 한 번, 누적 2건). 매개변수 값에 `ss`·`TOKEN_A`·`rs.drawId` 가 0번 나온다. (2) 늘지 않는다. (3) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_shared_view` 항목이 0건이다.
