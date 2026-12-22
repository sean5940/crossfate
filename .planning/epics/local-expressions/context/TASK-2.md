# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문 사본이다.

| 사본 | 원본 | git_blob |
|---|---|---|
| 1절 | Product `decisions/adr/0074-locale-route-and-expression-packs.md` 2.7, 6절 표현 자료 부분 | 5072db8feda894c53b190eec6f231c24c0468592 |
| 2절 | Product `epics/local-expressions/test-plan.md` TC-005~008 | 9c366f5812573b04a782e4e654b34912f0ee7aaa |
| 3절 | 같은 테스트 계획 2절 끝 「출처 확인 기록」 | 9c366f5812573b04a782e4e654b34912f0ee7aaa |
| 4절 | 같은 테스트 계획 3절 「흉·건강 문구 기준표」 | 9c366f5812573b04a782e4e654b34912f0ee7aaa |
| 5절 | Product `epics/local-expressions/prd.md` REQ-004·005, AC-005~008, N절 등급 표·항목 이름·시가 칸·문구·새 기능 이름 | c1b729eb3c25155e4b4d00a29644c0ecbabab58b |

2026-12-22 S4a 재계획에서 PRD 재승인(c1b729e) 판으로 다시 옮겼다. 바뀐 것은 AC-006·TC-006·ADR 2.7 의 카이제곱 세는 법뿐이다(한국어 결과 1,000건). 3·4절과 5절의 나머지 원문은 앞 판과 글자가 같다. 시험 고침은 TASK-3 몫이다(`context/TASK-3.md`).

경로 주의: 원문의 `apps/web/src/omikuji/localized-draw.ts` 는 이 저장소에서 `apps/web/server/omikuji/localized-draw.ts` 다. 원문의 `apps/web/test/support/request-key-seed.ts` 는 `apps/web/test-support/request-key-seed.ts` 다(TASK-0a 가 만든다).

## 1. ADR-0074 2.7 표현 자료(원문)

- 파일: `apps/web/content/expressions/omikuji.en.ts`·`omikuji.ja.ts`(뽑기)와 `features.en.ts`·`features.ja.ts`(새 기능 다섯). 타입은 `apps/web/content/expressions/types.ts` 에 둔다. 한국어 자료(`slips.ko.ts`)와 같은 키(`OmikujiSlipGrade`·`OmikujiFortuneItem`, 시 번호 `no`)로 짝짓는다. 한국어 이름이 아니라 키로 짝지어 epic-20261220-i2 가 한국어 이름을 바꿔도 자료가 흔들리지 않는다.
- 뽑기 자료 칸: 뽑기 이름(`name`), 등급 열 개의 이름·한 문장 설명(`grades[g].name`·`.description`), 항목 이름(`items[i].name`), 등급×항목 문구(`lines[g][i]`, 3줄 이상), 등급마다 시(`poems[g]`, 3편 이상, 편마다 세 줄)와 시 형식 말(`poemForm`, 예: 「sijo, a Korean three-line verse」·「時調(韓国の三行詩)」). 이름 칸(뽑기 이름·등급 이름·항목 이름)마다 `sources: readonly string[]`(`https://` 로 시작) 이 하나 이상 있다.
- 일본어 등급 이름은 PRD N절 등급 표의 일본어 칸과 같다. 영어 등급 이름은 표의 후보로 두고 출처로 확인해 바꿀 수 있다.
- 자료 파일에 확률·가중치·등급 순서·막대 번호 칸을 두지 않는다. 타입에 그런 칸이 없고, 등급 키 차례는 `OMIKUJI_SLIP_GRADES` 를 쓴다(AC-006 「표현 자료 파일에 확률이나 등급 순서를 담은 칸이 0개」). 시험은 파일 원문에서 `weight`·`prob`·`order`·`stickNo` 같은 칸 이름을 찾는다.
- 등급과 막대 번호는 `drawSlipOutcome(random, pool?)` 가 난수만으로 정하고 언어를 입력으로 받지 않는다(ADR-0069). 언어별 결과는 `localizeSlip(outcome, locale)` 이 바뀐 결과에서 글만 골라 만든다. AC-006 시험은 `drawLocalizedSlip({ requestKey, locale, random })` 을 같은 요청 키·같은 시드로 세 언어 불러 `outcome` 이 같은지 보고, 서로 다른 요청 키 1,000개의 한국어 결과로 센 등급 빈도를 `OMIKUJI_SLIP_GRADE_WEIGHTS` 기대값에 카이제곱 검정한다. 세 언어 결과를 모아 세지 않는다. 같은 키의 세 결과는 같은 뽑기라 모으면 같은 1,000건을 세 번 세어 통계량이 세 배가 된다(questions.md 「AC-local-expressions-006 의 세는 법을 고친다」). 시드는 시험 도우미 `seedOfRequestKey(requestKey)` 가 키에서 만든다.
- 영어·일본어 결과는 이번 배포에서 운영 화면에 나가지 않는다(`/en/omikuji` 는 404 그대로, ja 는 닫힘, A-local-expressions-12). 이 에픽은 화면을 바꾸지 않으므로 뽑기 화면이 `localizeSlip` 을 쓰도록 배선하는 일은 화면 에픽(재디자인 계열)의 몫이다.
- 새 기능 자료: 기능 키 다섯 `FEATURE_EXPRESSION_KEYS = tojeong·ddi_samjae·manseryeok·iljin·taekil` 마다 `name`·`intro`·`sources` 다. 영어 소개 40~300자에 `Korea`, 일본어 소개 20~150자에 `韓国` 이 들어 있다. 토정비결 이름은 `Tojeong Bigyeol`·`土亭秘訣`, 만세력은 `Manseryeok`·`万年暦`, 삼재는 `Samjae`·`三災` 를 쓴다. 厄年·六曜 는 소개 글에서 「비슷한 풍습」 으로만 견주고 이름에 넣지 않는다(A-local-expressions-06·07). 기능 키는 형제 에픽(newyear-tojeong-ddi 의 ADR 초안, manse-daily-taekil 의 ADR-0071)의 기능 이름을 따르며, 그 에픽이 코드에 다른 키를 두면 TASK-0a 가 그 키로 맞춘다. 이 에픽은 그 기능의 화면에 배선하지 않는다. 영어 기능 화면이 이미 이름을 따로 두고 있으면 그 자리를 바꾸는 일도 화면 에픽 몫이다.
- 검사 도우미: `expressionPackViolations(locale)` 가 키 덮음·줄 수·시 편 수·한글 글자(`/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/`)·금지 표현을 한꺼번에 보고, `collectExpressionSources()` 가 출처 주소 목록을 모은다. 금지 표현 목록(`EXPRESSION_FORBIDDEN_TERMS_EN`·`_JA`)은 QA 가 시험 계획에 적는 흉·건강 문구 기준표의 영어·일본어 판을 그대로 옮긴 상수다. AC-008 의 「시험 계획의 확인 기록」 대조는 인수 시험이 시험 계획 사본(고정값 파일)과 `collectExpressionSources()` 를 견준다.
- zh-hant·th·vi 표현 파일을 만들지 않는다(AC-008, 6절 다음 증분). zh-hans·id·ar 의 기존 번역 파일은 지우지 않는다.

6절 시그니처는 `context/TASK-0a.md` 1절 코드 블록의 `apps/web/content/expressions/*`·`localized-draw.ts`·`request-key-seed.ts` 부분이다(같은 git_blob). 이 task 는 그 가운데 자료 네 상수, `index.ts`, `check.ts`, `localized-draw.ts` 의 몸통과 비인수 시험 `apps/web/content/expressions/__tests__/types.test.ts`(`it('expression pack types carry no weight or order fields')`)를 채운다.

## 2. 테스트 계획 원문(이 task 의 TC)

### TC-local-expressions-005 영어·일본어 뽑기 자료가 한국어 키를 모두 덮고 일본어 등급 말이 표와 같으며 한글과 금지 표현이 0개다
verifies: AC-local-expressions-005; oracle: integration

- 전제: `OMIKUJI_EXPRESSIONS_EN`·`OMIKUJI_EXPRESSIONS_JA`(ADR-0074 `omikujiExpressions('en'|'ja')`)와 한국어 기준 `OMIKUJI_SLIP_POOL_KO`·`OMIKUJI_SLIP_GRADES`·`OMIKUJI_FORTUNE_ITEM_LABELS`. 이 시험은 자기 검사기를 따로 두고 `expressionPackViolations` 의 결과도 함께 본다.
- 동작: 두 언어 자료를 한국어 기준과 견준다.
- 관측 결과:
  - 등급 키 열 개(`OMIKUJI_SLIP_GRADES` 길이 10) 모두에 `grades[g].name.value` 와 `grades[g].description` 이 빈 문자열이 아니다. 영어 description 은 마침표 등 문장 끝 하나 이상인 한 문장 이상이다.
  - 한국어 자료의 항목 키 전부에 `items[i].name.value` 가 있다. 두 언어 자료에 한국어에 없는 등급·항목 키가 없다.
  - 등급 × 항목 칸 전부에 `lines[g][i]` 가 있고 칸마다 빈 문자열이 아닌 줄이 3줄 이상이다.
  - 등급마다 `poems[g]` 가 3편 이상이고 편마다 `lines` 가 정확히 3줄이다.
  - 일본어 등급 이름이 아래 표의 일본어 칸과 열 개 모두 같다(PRD N절 등급 표).

    | 등급 키 | 일본어 |
    |---|---|
    | daikichi | 大吉 |
    | kichi | 吉 |
    | chukichi | 中吉 |
    | shokichi | 小吉 |
    | hankichi | 半吉 |
    | suekichi | 末吉 |
    | sueshokichi | 末小吉 |
    | shokyo | 小凶 |
    | kyo | 凶 |
    | daikyo | 大凶 |

  - 두 언어 자료의 모든 문자열 값(출처 주소 포함)에서 한글(ADR-0074 `HANGUL_PATTERN` 과 같은 `[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]`) 글자가 0개다. 양성 대조로 같은 정규식이 `오`·`ㄱ` 에 맞고 `お`·`吉`·`a` 에 맞지 않는다.
  - 3절 「흉·건강 문구 기준표」 의 금지 표현이 대상 칸에서 0개다.
  - `expressionPackViolations('en')`·`expressionPackViolations('ja')` 가 둘 다 빈 배열이다. `EXPRESSION_FORBIDDEN_TERMS_EN`·`EXPRESSION_FORBIDDEN_TERMS_JA` 가 3절 표의 낱말을 모두 담는다(표가 바뀌면 상수가 따라 바뀌었는지 본다).

### TC-local-expressions-006 같은 뽑기 요청은 언어가 달라도 같은 등급과 막대 번호를 내고 표현 자료에 확률 칸이 없다
verifies: AC-local-expressions-006; oracle: integration

- 전제: 요청 키 `req-0000`~`req-0999` 1,000개. 확률표 `OMIKUJI_SLIP_GRADE_WEIGHTS`.
- 동작: 요청 키마다 ko·en·ja 세 언어로 `drawLocalizedSlip({ requestKey, locale, random: createSeededRandom(seedOfRequestKey(requestKey)) })` 를 한 번씩 부른다. 부를 때마다 난수기를 새로 만든다.
- 관측 결과:
  - 요청 키마다 세 결과의 `outcome` 등급 키와 막대 번호가 모두 같다(불일치 0건).
  - 서로 다른 요청 키 1,000개의 한국어(ko) 결과 1,000개로 센 등급 빈도로 확률표 기대값에 대한 카이제곱 적합도 통계를 구하면 자유도 9, 유의수준 0.0001 의 기각값 33.72 이하다. en·ja 결과는 빈도에 더하지 않는다(같은 키의 세 결과는 같은 뽑기라 모으면 같은 1,000건을 세 번 센다, questions.md 「AC-local-expressions-006 의 세는 법을 고친다」). 기대값이 5 미만인 등급이 있으면 그 수를 시험 출력에 남긴다.
  - 양성 대조: 빈도 합이 정확히 1,000 이다(3,000 이 아니다).
  - 표현 자료 파일(`content/expressions/omikuji.en.ts`·`omikuji.ja.ts`·`features.en.ts`·`features.ja.ts`)의 객체 키와 원문에 `weight`·`prob`·`probability`·`odds`·`order`·`rank`·`stick` 이름의 칸이 0개다. 양성 대조로 같은 검사기가 `{ grades: { daikichi: { weight: 1 } } }` 에서 1건을 찾는다.
  - 양성 대조: 1,000 키에서 나온 서로 다른 등급 수가 2 이상이다(난수기가 실제로 돈다).

### TC-local-expressions-007 다섯 기능마다 두 언어 이름과 소개가 있고 소개에 한국이 밝혀지며 남의 풍습 이름이 0개다
verifies: AC-local-expressions-007; oracle: integration

- 전제: `FEATURE_EXPRESSIONS_EN`·`FEATURE_EXPRESSIONS_JA`, 기능 키 `FEATURE_EXPRESSION_KEYS`(`tojeong`·`ddi_samjae`·`manseryeok`·`iljin`·`taekil`).
- 동작: 두 언어 자료를 기능 키마다 검사한다.
- 관측 결과:
  - 키가 정확히 다섯이고 두 언어 모두 키마다 `name.value` 와 `intro` 가 있다.
  - 영어 intro 길이가 40~300자, 일본어 intro 길이가 20~150자다(길이는 코드 포인트 수, 앞뒤 공백을 뺀다).
  - 영어 intro 마다 `Korea` 가, 일본어 intro 마다 `韓国` 이 들어 있다(`Korean` 처럼 `Korea` 로 시작하는 낱말도 든다).
  - `tojeong` 의 영어 이름에 `Tojeong`, 일본어 이름에 `土亭秘訣` 이 들어 있다.
  - 다섯 기능의 두 언어 이름에 `厄年`·`六曜`·`大安`·`yakudoshi`·`rokuyo`(대소문자 무시)가 0개다. 소개 글에서 「비슷한 풍습」 으로 견주는 것은 막지 않는다(PRD N절).
  - 두 언어 값에 한글 글자가 0개다(TC-005 와 같은 정규식).

### TC-local-expressions-008 이름 항목마다 출처 주소가 있고 모은 주소가 이 계획의 확인 기록과 같으며 다음 증분 언어 파일이 없다
verifies: AC-local-expressions-008; oracle: integration

- 전제: `collectExpressionSources()` 와 2절 끝 「출처 확인 기록」 표. 시험은 표의 주소 열을 상수로 옮겨 둔다.
- 동작: 두 언어 자료의 뽑기 이름(`name`)·등급 이름(`grades[g].name`)·항목 이름(`items[i].name`)·기능 이름(`features[k].name`)을 모두 모아 `sources` 를 본다.
- 관측 결과:
  - 모은 항목 수가 1(뽑기 이름) + 10(등급) + 항목 키 수 + 5(기능)에 언어 수 2 를 곱한 값과 같다.
  - 항목마다 `sources` 가 하나 이상이고 모두 `https://` 로 시작한다.
  - `collectExpressionSources()` 가 낸 주소의 집합이 확인 기록 표 주소의 집합과 같다(빠짐 0, 남음 0). 양성 대조로 집합이 비어 있지 않다.
  - `EXPRESSION_LOCALES` 가 `['en', 'ja']` 이고 `content/expressions/` 디렉토리에 이름이 `zh-hant`·`zh_hant`·`zhHant`·`th`·`vi` 언어 꼬리를 단 파일(`*.zh-hant.ts`·`*.th.ts`·`*.vi.ts` 등)이 0개다.

## 3. 출처 확인 기록(원문)

TC-008 이 견주는 주소 목록이다. 자료의 이름 항목에 남는 출처 주소의 집합이 이 표의 주소 집합과 같아야 한다. 확인한 날은 S0 조사 기록(venture-brief 4절)의 날짜다. 이 QA 세션은 주소를 다시 열어 보지 않았다(N절). 구현 task 가 자료를 쓰다가 출처를 바꾸거나 더해야 하면 이 표를 고치는 CR 로 돈다.

| 주소 | 열어 본 날 | 뒷받침하는 말 |
|---|---|---|
| https://en.wikipedia.org/wiki/O-mikuji | 2026-12-22 | 영어 뽑기 이름 omikuji, 영어 등급 말(great blessing·blessing·middle blessing·small blessing·half blessing·future blessing·future small blessing·small misfortune·misfortune·great misfortune), 영어 항목 이름(Wishes·Awaited person·Lost articles·Travel·Business·Studies·Love·Health·Disputes·Moving) |
| https://kyoto.travel/en/travel-inspiration/omikuji-fortune/ | 2026-12-22 | 영어 뽑기 이름 omikuji, 영어 등급 말, 영어 항목 이름 |
| https://www.asoview.com/note/8185/ | 2026-12-22 | 일본어 뽑기 이름 おみくじ, 일본어 등급 말(大吉·吉·中吉·小吉·末吉·凶), 일본어 항목 이름(願望·待人·失物·旅行·商売·学問·恋愛·病気·争事·転居) |
| https://allabout.co.jp/gm/gc/220579/2/ | 2026-12-22 | 일본어 등급 말(半吉·末小吉·小凶·大凶 포함 열 가지), 일본어 항목 이름 |
| https://sajuplus.com/jp/home | 2026-12-22 | 일본어 기능 이름 土亭秘訣·万年暦 |
| https://sajuplus.com/en/tojeong-secret | 2026-12-22 | 영어 기능 이름 Tojeong Bigyeol |
| https://www.koreatimes.co.kr/lifestyle/others/20130131/222-samjae-three-ill-fated-years | 2026-12-22 | 영어·일본어 기능 이름 Samjae·三災(띠별 신년 운세와 삼재) |
| https://www.data.go.kr/dataset/15012679/openapi.do | 2026-12-22 | 영어·일본어 기능 이름 Manseryeok·Iljin·万年暦·日辰(간지 달력과 일진) |
| https://www.gunghap.com/taekil/taekil_ilban.php3 | 2026-12-22 | 영어·일본어 기능 이름 Taekil·択日(좋은 날 고르기) |

이 계획이 정한 짝짓기(기본 갈래): 뽑기 이름·등급 이름·항목 이름의 영어 항목은 앞 두 주소를, 일본어 항목은 셋째·넷째 주소를 단다(일본어 등급 가운데 半吉·末小吉·小凶·大凶 은 넷째 주소만). 기능 이름은 표의 「뒷받침하는 말」 에 그 기능 이름이 든 주소를 단다. 토정비결 영어는 sajuplus `en`, 일본어는 sajuplus `jp`. 띠별 신년 운세와 삼재(`ddi_samjae`)는 koreatimes. 만세력(`manseryeok`) 일본어는 sajuplus `jp` 와 data.go.kr, 영어는 data.go.kr. 일진(`iljin`)은 data.go.kr. 택일(`taekil`)은 gunghap. 이렇게 하면 아홉 주소가 모두 한 번 이상 쓰인다.

## 4. 흉·건강 문구 기준표(원문)

대상 칸: 흉 표는 등급 `shokyo`·`kyo`·`daikyo` 의 모든 항목 문구(`lines`)와 시가(`poems`)와 등급 설명(`description`)이다. 건강 표는 모든 등급의 건강 항목(일본어 이름 病気, 영어 Health 인 항목 키) 문구다. 항목 이름 그 자체(`病気`·`Health`)는 대상이 아니다.

| 표 | 영어 금지 표현(낱말 경계, 대소문자 무시) | 일본어 금지 표현(부분 문자열) |
|---|---|---|
| 흉 | curse, disaster, catastrophe, doom, death, die, dies, accident, danger, dangerous, ruin, evil spirit, ward off, right now, buy, purchase, pay, payment, 숫자 뒤나 앞의 `$` | 不吉, 災い, 災難, 呪い, 死, 事故, 危険, 破滅, 厄払い, 今すぐ, 購入, 決済, 숫자 뒤의 円 |
| 건강 | diagnos(접두), disease, illness, medicine, medication, pill, drug, treatment, therapy, doctor, hospital, cure, symptom | 薬, 治療, 診察, 受診, 病院, 症状, 診断, 病(문구 안) |

- 흉 문구는 겁주지 않고 할 일(쉬기·정리하기·기다리기)로 끝낸다. 건강 문구는 일상 습관(잠·걷기·물 마시기)만 말한다. 이 두 문장은 검토가 보고 시험은 위 표의 낱말만 본다.
- 양성 대조: 검사기가 영어 `"Beware of disaster."` 와 일본어 `"今すぐ厄払いを"` 에서 각각 1건 이상을 찾고, `"Take a short walk and rest."`·`"よく休みましょう"` 에서 0건을 찾는다. `die` 가 `diet` 에 맞지 않는다(낱말 경계).

## 5. PRD 원문(이 task 몫)

### REQ-local-expressions-004 흔들어 뽑는 운세의 영어·일본어 표현 자료를 그 나라 풍습 말로 새로 쓰고 등급과 확률은 한국어와 같게 둔다

뽑기 결과를 영어나 일본어로 낼 때 시스템은 한국어 자료와 같은 키의 영어·일본어 표현 자료(뽑기 이름, 등급 열 가지의 이름과 짧은 설명, 항목 이름, 등급×항목 문구, 시가 칸)를 써야 하고, 이름과 등급 말은 그 나라 출처로 확인한 풍습 말(일본어는 おみくじ 와 大吉 같은 등급 말, 영어는 omikuji 와 뜻이 통하는 말과 짧은 설명)이어야 하며, 등급·확률·막대 번호는 언어와 상관없이 한국어와 같아야 한다(A-local-expressions-03·04·11).

### REQ-local-expressions-005 새 기능 다섯의 영어·일본어 이름과 소개는 한국 것임을 밝히고 다른 나라 풍습 이름으로 바꿔 쓰지 않는다

새 기능 다섯(토정비결 방식 신년 운세, 띠별 신년 운세와 삼재, 만세력, 오늘의 일진, 택일)의 이름과 소개를 영어나 일본어로 낼 때 시스템은 한국 이름을 살린 이름(예: Tojeong Bigyeol, 土亭秘訣)과 한국 풍습임을 밝힌 짧은 소개를 써야 하고, 厄年·六曜 같은 다른 나라 풍습 이름을 기능 이름으로 쓰지 않아야 하며, 이름과 풍습 말마다 확인한 출처 주소를 자료에 남겨야 한다(A-local-expressions-06·07).

### AC 원문

- AC-local-expressions-005: 시험 문맥에서 영어·일본어 뽑기 자료를 한국어 자료와 견줘 검사하면 두 언어 모두 한국어의 등급 키 열 개·항목 키 전부·등급×항목 칸 전부에 값이 있고 칸마다 문구가 3줄 이상이며 등급마다 시가 3편 이상이고, 일본어 등급 이름이 N절 등급 표의 일본어 칸과 열 개 모두 같으며 영어 등급마다 이름과 한 문장 설명이 있고, 두 언어 값에 한글 글자가 0개이고, S3 흉·건강 문구 기준표의 영어·일본어 금지 표현이 0개다.
- AC-local-expressions-006: 시험 문맥에서 서로 다른 요청 키 1,000개마다 서버 뽑기 발급을 ko·en·ja 세 언어로 한 번씩 불러 실행하면 같은 요청 키의 세 결과가 등급 키와 막대 번호에서 모두 같고, 서로 다른 요청 키 1,000개의 한국어 결과로 센 등급 빈도가 한국어 확률표 기대값에 대한 카이제곱 적합도 검정에서 유의수준 0.0001 로 기각되지 않으며, 표현 자료 파일에 확률이나 등급 순서를 담은 칸이 0개다.
- AC-local-expressions-007: 시험 문맥에서 새 기능 다섯의 영어·일본어 자료를 검사하면 기능마다 두 언어의 이름과 정한 길이(영어 40~300자, 일본어 20~150자)의 소개가 있고, 영어 소개마다 `Korea` 가, 일본어 소개마다 `韓国` 이 들어 있으며, 토정비결 이름에 영어 `Tojeong`·일본어 `土亭秘訣` 이 들어 있고, 다섯 이름에 `厄年`·`六曜`·`大安`·`yakudoshi`·`rokuyo` 가 0개이며, 두 언어 값에 한글 글자가 0개다.
- AC-local-expressions-008: 시험 문맥에서 영어·일본어 표현 자료의 뽑기 이름·등급 이름·항목 이름·새 기능 이름 항목을 모두 모아 검사하면 항목마다 `https://` 로 시작하는 출처 주소가 하나 이상 있고, 모은 주소 목록이 S3 QA 가 시험 계획에 적은 확인 기록(주소마다 열어 본 날짜와 뒷받침하는 말)과 빠짐도 남음도 없이 같으며, 자료에 zh-hant·th·vi 표현 파일이 새로 생긴 것이 0개다.

### N절 등급 표(PO 결정)

일본어는 실물 오미쿠지에 있는 등급 말을 키에 맞췄다(A-local-expressions-03). 영어는 A-local-expressions-04 관례에서 짝지은 후보이고 S3 가 출처로 확인해 바꿀 수 있다(AC 는 영어 이름을 고정하지 않는다).

| 등급 키 | 일본어 | 영어 후보 |
|---|---|---|
| `daikichi` | 大吉 | Great blessing |
| `kichi` | 吉 | Blessing |
| `chukichi` | 中吉 | Middle blessing |
| `shokichi` | 小吉 | Small blessing |
| `hankichi` | 半吉 | Half blessing |
| `suekichi` | 末吉 | Future blessing |
| `sueshokichi` | 末小吉 | Future small blessing |
| `shokyo` | 小凶 | Small misfortune |
| `kyo` | 凶 | Misfortune |
| `daikyo` | 大凶 | Great misfortune |

### N절 그 밖(원문)

- 항목 이름(가정): 일본어는 願望·待人·失物·旅行·商売·学問·恋愛·病気, 더해지는 둘은 争事·転居다. 영어는 Wishes·Awaited person·Lost articles·Travel·Business·Studies·Love·Health·Disputes·Moving 이다(A-local-expressions-04). 한국어 자료에 항목 키가 더 있으면 같은 방식으로 짝짓는다.
- 시가 칸(가정): 한국어 결과의 시조 한 수 자리다. 영어·일본어는 그 언어로 새로 지은 세 줄 시를 두고 「sijo, a Korean three-line verse」·「時調(韓国の三行詩)」 처럼 한국 형식임을 밝힌다. 일본 와카로 바꾸지 않는다(idea.md 1절, 한국 고유는 한국 것임을 밝힌다).
- 문구: 영어·일본어 문구는 한국어 문구를 옮기지 않고 그 언어로 새로 짓는다. 신사 원문이나 다른 서비스 글을 옮기지 않는다. 흉 문구는 겁주지 않고 할 일로 끝내고 건강 항목은 의학 조언으로 읽히지 않게 쓴다(epic-20261220 의 기준표를 두 언어 판으로 S3 가 적는다).
- 새 기능 이름(가정): 토정비결은 Tojeong Bigyeol·土亭秘訣, 만세력은 Manseryeok·万年暦(A-local-expressions-06), 삼재는 Samjae·三災 를 이름으로 쓰고 일본 厄年·六曜 는 소개 글에서 「비슷한 풍습」 으로만 견준다(A-local-expressions-07). 기능 키는 형제 에픽(newyear-tojeong-ddi, manse-daily-taekil) spec 의 기능을 따르고 그 에픽이 키를 바꾸면 S3 엔지니어가 맞춘다.

### 이 저장소의 항목 키 짝(계획 세션이 본 값)

`apps/web/content/omikuji/slips.ko.ts` 의 `OMIKUJI_FORTUNE_ITEMS` 차례대로 짝짓는다.

| 항목 키 | 일본어 | 영어 |
|---|---|---|
| wish | 願望 | Wishes |
| waiting | 待人 | Awaited person |
| lost | 失物 | Lost articles |
| travel | 旅行 | Travel |
| business | 商売 | Business |
| study | 学問 | Studies |
| love | 恋愛 | Love |
| health | 病気 | Health |
