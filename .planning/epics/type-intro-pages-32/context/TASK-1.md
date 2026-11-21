# TASK-1 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처·2.1 표·고정 문구·S4a 가 본 Source 값은 `context/TASK-0a.md` 1·2·4·5절에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0032-type-pages-systems-hub.md | 13e6939b3aa8d175990f0e6d4f59817ee75fb156 |
| epics/type-intro-pages-32/test-plan.md | 149b143478b8a21cba54b2ba685ff7c82d27c520 |
| epics/type-intro-pages-32/ux/screens/UX-type-intro-pages-32-01.md | 4129b10e4f174f2ee3c077f2428fdb5cc1ea60c9 |

## 1. ADR-0032 2.1 체계 값과 예시를 뽑는 생성 파일(표 밖 줄)

원본: ADR-0032 2.1 (git_blob `13e6939b3aa8d175990f0e6d4f59817ee75fb156`)

> - 훑는 입력(`TYPE_PROFILE_SCAN`). 1950-01-01~2009-12-31 의 모든 날짜(ADR-0026 604명 표본과 같은 범위) × 성별 셋(없음·`female`·`male`)이다. 출생 시각·출생지는 비운다(생년월일 입력 화면에서 비워 둘 때와 같은 값, AC-type-intro-pages-32-002 가 화면의 날짜·성별만으로 다시 계산한다). 유형은 `computeAxes(input).typeKey` 로 센다. 기준 시각을 받지 않는다(ADR-0026 2.4).
> - 끌림. 유형 T·체계 S·값 v 에 대해 `share = T 입력 가운데 v 비율`, `base = 전체 입력 가운데 v 비율`, `lift = share / base` 다. 「이 유형 쪽으로 이끄는 값」(`leading`)은 lift 가 `LEADING_LIFT_MIN`(1.25) 이상인 값을 lift 내림차순으로 최대 `LEADING_VALUE_MAX`(2)개 고른 것이다. 하나도 없으면 lift 가 가장 큰 값 하나다. 같은 lift 는 표의 값 순서가 앞인 것이 먼저다. 그래서 소절마다 값 이름이 하나 이상이다(AC-type-intro-pages-32-001).
> - 예시. 유형마다 최대 `TYPE_EXAMPLE_MAX`(2)개다. 날짜를 1985-01-01~2004-12-31 오름차순, 그다음 범위의 나머지 날짜 오름차순으로 돌며 그 날짜마다 성별 없음 → `female` → `male` 순서로 넣어 처음 T 가 나오는 입력을 고른다. 성별 없이 T 가 나오면 성별을 적지 않는다. 한 날짜에서 예시는 하나다. 그래서 예시는 화면에 적힌 값(날짜, 있으면 성별)만으로 다시 계산해 같은 유형이 나온다(AC-type-intro-pages-32-002). 범위 전체에서 T 가 한 번도 나오지 않으면 예시가 빈 목록이고 화면은 예시 절을 그리지 않는다(UX-type-intro-pages-32-01 examples, REQ-type-intro-pages-32-002 는 should).
> - 생성과 커밋. `apps/web/scripts/content/build-type-profiles.ts` 가 위 규칙으로 `apps/web/content/type-pages/type-system-profiles.generated.json` 을 쓴다. 키는 정렬하고 수는 소수 넷째 자리로 반올림해 같은 엔진이면 같은 바이트다. 페이지·시험은 이 파일만 읽고 요청 때 유형 계산을 훑지 않는다(Worker 요청 시간에 6만 번 넘는 계산을 하지 않는다). `--check` 는 다시 계산해 파일과 다르면 종료 1 이다. 엔진(`packages/axes`)이나 이 규칙을 바꾸는 PR 은 파일을 다시 만든다. 필수 게이트의 단위 시험 `type profile examples resolve` 가 파일의 모든 예시를 `computeAxes` 에 넣어 유형이 같은지 본다(64번 이하 계산). 그래서 엔진이 바뀌어 예시가 틀리면 병합이 막힌다.
> - ADR-0033 과의 순서. ADR-0033(epic-20261115)은 절입 시각 표와 판정 대조로 유형 계산 결과를 바꿀 수 있다. 그 변경이 이 에픽 분기점 main 에 먼저 들어오면 생성 파일을 만드는 task 가 그 엔진으로 만든다. 이 에픽이 epic root 에 있는 동안 main 에 들어오면 main 으로 rebase 하는 task(또는 S5 앞 머지 PR)가 `build-type-profiles.ts` 를 다시 돌려 생성 파일을 바꾸고 문구 검증(2.2)이 끌림 값이 바뀐 유형의 풀이를 다시 쓰게 한다. 이 에픽이 먼저 main 에 들어가고 ADR-0033 이 뒤에 들어가면 그 머지 PR 의 CIC-0001 에서 `type profile examples resolve` 가 예시 어긋남을 잡는다. 끌림 값만 바뀐 경우는 필수 게이트가 잡지 못해 다음 `--check`(2.8 배포 전 확인 2)에서 드러난다(3절 Risks).
> - 끌림이 약한 체계. 어떤 체계의 값이 유형 판정에 들지 않으면 모든 유형에서 lift 가 1 근처라 고른 값이 우연이다. TASK-0a 가 엔진 코드로 네 체계 값(일간·별자리·생명수·요일)이 유형 판정 입력에 드는지 보고 N절에 적는다. 하나라도 들지 않으면 PRD N절대로 그 소절을 「이 체계는 이 유형 판정에 들지 않는다」 풀이로 바꾸고 AC-type-intro-pages-32-001 의 값 이름 조건을 CR 로 고쳐야 하므로 S4 를 멈추고 상류로 돌린다. 생성 스크립트는 체계마다 유형 32개의 최대 lift 를 함께 기록하고(`maxLiftBySystem`), 1.1 미만인 체계가 있으면 표준 오류에 경고 한 줄을 낸다.

## 2. ADR-0032 2.2 문구 파일

원본: ADR-0032 2.2 (같은 git_blob)

> - `apps/web/content/type-pages/type-pages.ko.ts` 의 `TYPE_PAGE_COPY_KO` 가 유형 키마다 체계 소절 풀이 넷(`systems.saju`·`western`·`numerology`·`thai`)과 유형별 FAQ 둘(`faq[0]`·`faq[1]`, 질문과 답)을 담는다. 문장은 모델이 생성 파일의 `leading` 값을 보고 유형마다 다르게 쓴다(UX-type-intro-pages-32-01 3절 문장 규칙).
> - 고정 문구(절 제목·안내·체계 이름·버튼 글·허브 링크 글·FAQ 셋째 질문과 답·허브 제목과 안내)는 `TYPE_PAGE_UI_COPY_KO` 상수 하나에 두고 값은 UX-type-intro-pages-32-01·02·03 3절 표와 글자까지 같다. ADR-0010 `GUIDE_UI_COPY` 와 같은 까닭으로 메시지 사전에 두지 않는다(한국어에서만 그린다).
> - 검증 `validateTypePageCopy(copy, profiles)` 는 어긴 것마다 `<typeKey>: <이유>` 를 낸다.
>   - `TYPE_KEYS` 32개 모두 있고 그 밖의 키가 없다.
>   - 풀이 넷과 FAQ 둘의 질문·답이 비지 않았다.
>   - 체계 풀이마다 그 체계의 `leading` 값 이름의 짧은 꼴(`정화`·`물병자리`·`7`·`화요일`)을 모두 담는다. 생성 파일을 다시 만들어 값이 바뀌면 이 검사가 그 유형 문장을 다시 쓰게 한다.
>   - `faq[0].question` 은 그 유형의 화면 제목(`typePageHeading`)과 사주 `leading` 첫 값 이름을 담는다. `faq[1].question` 은 서양 점성술·수비학·태국 점성술 가운데 한 체계의 `leading` 값 이름을 담는다(UX-type-intro-pages-32-01 3절, AC-type-intro-pages-32-003 「체계 값 이름을 담은 질문 1개 이상」).
>   - 32 유형의 네 체계 절 본문(값 이름 줄 + 풀이 넷을 이은 글)이 서로 모두 다르다(AC-type-intro-pages-32-001).
> - 문구 테스트(필수 게이트). `typePageCopyViolations(copy, check)` 가 ADR-0010 의 `conventionsCopyCheck()`(금지어·조사·AI 투와 단정 낱말 검사, `docs/conventions.md` 7번 섹션)를 유형마다의 문구 단위(풀이 넷, FAQ 질문·답 둘, 그 유형의 제목·설명 메타)와 `TYPE_PAGE_UI_COPY_KO` 에 돌린다. 시험 이름은 `type page copy <typeKey>`·`type page copy ui`·`type page copy target count`(대상 32) 다. 해요체 검사(ADR-0029 `listKoreanScreenSentences`)의 출처 목록에 이 두 상수를 더한다. 재미용 고지는 지금 문장 그대로라 고치지 않는다(AC-type-intro-pages-32-001).

## 3. ADR-0032 2.3 한국어 유형 페이지와 화면 명세 문장 규칙

원본: ADR-0032 2.3 (같은 git_blob)

> - 범위. 기존 라우트 `app/[locale]/type/[slug]/page.tsx` 가 `locale === 'ko'` 일 때만 이 절의 요소를 그린다. 영어판(`/en/type/<slug>`)은 HTML·메타·이벤트가 지금 그대로다.
> - 유형 찾기. `typeKeyForSlug(slug)`·`typePageSlug(typeKey)` 가 지금 slug 목록(ADR-0009 `publicPageSlugs('type')`)과 `TYPE_KEYS` 를 잇는다. slug 는 바꾸지 않는다.
> - 순서(UXDR-0025, 화면 명세 1절 표): 기존 머리·그림·`h1`(`page_title`)·한 줄 소개 → `TypeCtaLink`(`top`) → `TypeSystemsSection` → 안내 한 줄과 `TypeCtaLink`(`systems`, 테두리 꼴) → `TypeExamplesSection`(예시가 있을 때만) → 기존 다섯 절 → `TypeFaqSection` → `TypeCtaLink`(`bottom`) → 기존 다른 유형 링크 → `TypeIndexLink`(`01.hub_link`) → 기존 재미용 고지. 네 체계 절과 `cta_systems` 사이에는 안내 한 줄 밖의 요소를 두지 않는다.
> - 기존 「내 유형 확인하기」 버튼(UXDR-0025 N절 확인 요청 (1)). TASK-0a 가 지금 자리를 보고, 그림·소개 바로 아래면 그 자리를 `TypeCtaLink`(`top`)로 바꾸고 다섯 절 뒤나 끝이면 그 버튼을 지우고 `bottom` 자리의 `TypeCtaLink` 가 맡는다. 어느 쪽이든 버튼은 세 자리에 하나씩이고 글은 같다.
> - `h1` 글은 지금 그대로다. 그 글을 `typePageHeading(typeKey)` 로 꺼내 제목·FAQ 검증·허브가 같은 값을 쓴다(ADR-0009 `publicPageHeading` 과 같은 값).
> - 네 체계 절(`systems_section`): `h2`(`systems_heading`) → 안내 `p` → `ul` 안 `li`(`system_item`) 넷을 `SYSTEM_ORDER`(`saju`·`western`·`numerology`·`thai`) 순서로. 소절마다 `h3`(`system_name`) → `p`(`system_value`, `leading` 값 이름을 `, ` 로 이음) → `p`(`system_body`, 문구 파일 풀이). 페이지에 하나다.
> - 예시 절(`example_section`): `h2`(`example_heading`) → 안내 `p` → `ul` 안 `li`(`example_item`) 마다 `formatTypeExampleLine(example)` 글(「1992년 2월 11일생」, 성별이 있으면 뒤에 「 여성」·「 남성」). `parseTypeExampleLine` 이 그 글을 다시 `{ date, gender }` 로 읽는다(AC-type-intro-pages-32-002 시험이 쓴다).
> - FAQ 절(`faq_section`): `typeFaqItems(typeKey)` 가 `[faq[0], faq[1], 고정 셋째]` 를 `FaqItem[]` 로 낸다. 접힘이 없다. `section` 에 ADR-0009 `FAQ_DOM_ATTRS` 의 `data-faq-list`, `li`(`faq_item`)에 `data-faq-item`, `h3`(`faq_question`)에 `data-faq-question`, `p`(`faq_answer`)에 `data-faq-answer` 를 `data-ux-key` 와 함께 단다. ADR-0009 `faqItemsFor(page, 'ko')` 가 `type` 항목에 이 값을 돌려주고 페이지는 그 반환값 하나를 `TypeFaqSection` 과 `faqPageJsonLd` 에 넘긴다. 그래서 응답 HTML(서버 렌더)의 FAQPage 질문·답 목록이 화면 목록과 순서까지 같다(AC-type-intro-pages-32-003). 영어 유형 페이지의 `faqItemsFor` 는 지금 값 그대로다. 지금 한국어 유형 페이지가 `lib/faq.ts` 의 공통 FAQ 를 보이면 그 블록을 이 절이 대신한다(페이지에 FAQ 블록과 FAQPage 블록이 하나씩, TASK-0a 가 N절에 적는다).
> - 메타(REQ-type-intro-pages-32-004). 한국어 `generateMetadata` 의 `title` 은 `typePageTitle(typeKey)` = `<제목>: 사주 <사주 leading 첫 값>·<서양 점성술 leading 첫 값> 유형 풀이`(예: 「알쏭달쏭한 새벽의 제비: 사주 일간 정화·물병자리 유형 풀이」)이고 레이아웃의 기존 제목 뒷붙이는 그대로다. `description` 은 `typePageDescription(typeKey)` = `사주·서양 점성술·수비학·태국 점성술로 본 <제목>. <네 체계 leading 첫 값을 ', ' 로 이음>에서 자주 나오는 유형의 풀이와 생년월일 예시를 볼 수 있어요.` 이고 예시가 없는 유형은 「와 생년월일 예시」 를 뺀다. 둘 다 유형 제목을 담아 32개가 서로 다르다(AC-type-intro-pages-32-004). 기존 `WebPage` JSON-LD 의 `description` 은 같은 변수를 받으므로 함께 바뀐다(ADR-0009 「같은 문장 보장」). 대표 주소·대체 주소는 그대로다.
> - 버튼(`TypeCtaLink`, 클라이언트). `a` 요소이고 `href` 는 ADR-0010 `birthInputPath('ko')`(지금 버튼의 대상, TASK-0a 확인)다. 누르면 `trackEventThen('type_cta_click', { type_key, cta_position }, () => location.assign(href))` 이다(300ms 상한, ADR-0024 2.4). 보조 키(ctrl·meta·shift·alt)를 누른 클릭이나 가운데 버튼은 `trackEvent` 만 부르고 브라우저 기본 동작을 막지 않는다. 동의가 없거나 GA4 가 막혀도 `trackEventThen` 이 이어가므로 이동이 같고 throw 하지 않는다(AC-type-intro-pages-32-008). 스크립트가 꺼진 브라우저에서도 `href` 로 간다.
> - 보기 이벤트. 한국어 유형 페이지 본문에 `<TrackOnMount key={typeKey} event="type_page_view" params={{ type_key: typeKey }} />`(ADR-0024)를 둔다. 페이지 보기마다 한 번이고 다른 유형 페이지로 클라이언트 이동하면 `key` 가 바뀌어 새로 한 번이다. 영어판에는 두지 않는다(AC-type-intro-pages-32-007).

원본: `UX-type-intro-pages-32-01.md` 3절 「문장 규칙」 (git_blob `4129b10e4f174f2ee3c077f2428fdb5cc1ea60c9`)

> - 해요체로 쓴다. 「~로 풀어요」·「~편으로 봐요」 처럼 풀이라는 것을 문장 안에 둔다. 「반드시」·「틀림없이」·「확실히」 같은 단정 낱말과 건강·돈·관계의 결과를 약속하는 문장을 쓰지 않는다(REQ-type-intro-pages-32-001, 기존 문구 테스트의 단정 낱말 검사).
> - 네 체계 절 풀이는 유형마다 다른 문장이다. 체계 값 이름만 바꿔 끼운 같은 틀 문장을 32번 쓰지 않는다(AC-type-intro-pages-32-001, venture-brief A-type-intro-pages-32-04).
> - FAQ 셋 가운데 둘은 그 유형의 체계 값을 묻는 질문, 하나는 확인 방법을 묻는 고정 질문으로 둔다. 질문 1 은 유형 이름과 일간을, 질문 2 는 별자리·생명수·요일 가운데 하나를 담는다. 끝 화살표·가운데점 메타 문자열을 쓰지 않는다.
> - 체계 값 이름의 표기(「일간 정화」·「물병자리」·「생명수 7」·「화요일」)는 엔지니어가 정하는 체계 값 이름 목록과 같게 둔다. 목록 표기가 다르면 목록을 따르고 이 표를 고친다.

S4a 주: 같은 화면 명세 N절은 「새로 더하는 문단도 낱말 중간에서 줄이 끊기지 않게 한다(`word-break: keep-all`). 지금 코드의 공개 페이지 본문 줄바꿈 규칙이 다르면 그 규칙을 따른다」 고 적었다. 시각 값(17px 제목 서체, 16px 700 gold-soft 값 이름, 주 버튼 높이 56·테두리 버튼 높이 44)은 `brief.md` 4.1·4.4절과 DESIGN.md 사본(4.5절)을 따른다.

## 4. TC 원문

원본: `epics/type-intro-pages-32/test-plan.md` 2절 (git_blob `149b143478b8a21cba54b2ba685ff7c82d27c520`). 1절 공통 규칙은 `context/TASK-0a.md` 6절.

> ### TC-type-intro-pages-32-001 32 페이지 모두 네 체계 절이 하나이고 소절 넷이 값 이름과 풀이를 담으며 본문이 서로 다르고 단정 문장이 없다
> verifies: AC-type-intro-pages-32-001; oracle: integration
>
> - 전제: 1절 「유형 목록」. `allSystemValueLabelsKo('saju')`·`('western')`·`('thai')` 가 각각 `SAJU_LABELS`·`WESTERN_LABELS`·`THAI_LABELS` 와 같은 집합이고 `allSystemValueLabelsKo('numerology')` 의 모든 값이 `NUMEROLOGY_LABEL` 에 맞으며 비지 않았는지, `SYSTEM_ORDER.map(s => SYSTEM_NAMES_KO[s])` 가 `SYSTEM_NAMES` 와 같은지 먼저 본다. 단정 검사 `check = conventionsCopyCheck()` 의 단정 낱말 규칙(규칙 이름은 ADR-0010 N절에 TASK-0a 가 적은 것)이 대조 문장 `반드시 큰돈이 들어와요.` 에 위반 하나 이상을 내는지 먼저 본다(검사기가 늘 0 을 내 거짓 통과하는 일을 막는다).
> - 동작: 32 slug 마다 `ko` 로 페이지를 렌더한다. 대조로 첫 slug 를 `en` 으로 렌더한다(켜진 언어 `ko,en`).
> - 관측 결과: 페이지마다 `01.systems_section` 이 정확히 1개이고 그 안에 `01.system_item` 이 정확히 4개다. 소절 i 의 `01.system_name` 글이 `SYSTEM_NAMES[i]` 다. 소절마다 `01.system_value` 글을 `', '` 로 나눈 이름이 1개 이상이고 모두 그 체계의 목록(사주 `SAJU_LABELS`, 서양 점성술 `WESTERN_LABELS`, 수비학 `NUMEROLOGY_LABEL`, 태국 점성술 `THAI_LABELS`)에 있다. 소절마다 `01.system_body` 글이 비지 않았다. 32 페이지의 `norm(01.systems_section 의 textContent)` 가운데 서로 같은 쌍이 0개다(496쌍). 페이지마다 렌더 본문(`script` 요소를 뺀 `body` 글) 안에 `norm(FUN_NOTICE_KO)` 가 글자 그대로 들어 있다. 페이지 본문 글을 문장 끝(`.`·`?`·`!` 뒤 공백이나 끝)으로 나눈 문장마다 `check` 를 돌려 단정 낱말 규칙 위반이 0개다. 영어 대조 렌더에는 `01.systems_section` 이 0개다.
>
> ### TC-type-intro-pages-32-002 페이지에 보인 생년월일 예시를 유형 계산에 넣으면 그 페이지의 유형이 나온다
> verifies: AC-type-intro-pages-32-002; oracle: integration
>
> - 전제: 1절 「유형 목록」. 테스트 안 독립 읽기 `readExample(text)`: `norm(text)` 가 정규식 `^(\d{4})년 (\d{1,2})월 (\d{1,2})일생(?: (여성|남성))?$` 에 맞으면 `{ date: 'YYYY-MM-DD'(두 자리로 채움), gender: 여성 → 'female' | 남성 → 'male' | 없음 → null }` 을 내고 맞지 않으면 throw 한다. `readExample('1992년 2월 11일생 여성')` 이 `{ date: '1992-02-11', gender: 'female' }`, `readExample('1992년 2월 11일생')` 의 `gender` 가 null 인지 먼저 본다. `exampleBirthInput({ date: '1992-02-11', gender: null })` 이 그 날짜만 담고 출생 시각·출생지가 빈 값인지(성별을 넣지 않은 생년월일 입력과 같은 꼴, ADR-0032 2.1) 먼저 본다.
> - 동작: 32 slug 마다 `ko` 로 렌더하고 `01.example_section` 안의 `01.example_item` 글을 모두 모은다. 글마다 `e = readExample(글)` 과 `parseTypeExampleLine(글)` 을 부르고 `computeAxes(exampleBirthInput(e)).typeKey` 를 계산한다.
> - 관측 결과: 페이지마다 `01.example_section` 이 1개이고 `01.example_item` 이 1개 이상이다. 모든 예시 글이 `readExample` 에 맞고 `parseTypeExampleLine(글)` 이 `readExample(글)` 과 깊게 같다. 모든 예시의 계산 결과 유형 키가 그 페이지의 유형 키 K 와 같다. 예시 절이 없는 페이지가 있으면 이 TC 는 실패한다(`skip` 으로 넘기지 않는다). 그때는 PRD N절대로 REQ-type-intro-pages-32-002 를 CR 로 범위 밖으로 돌릴 일이다.
> - 엔진 변경과의 관계: 이 TC 는 시험 때마다 지금 코드의 `computeAxes` 로 다시 계산하고 생성 파일의 값을 믿지 않는다. 그래서 ADR-0033(`computePillars`, 절입 시각 표와 판정 대조로 유형 계산이 바뀔 수 있다)이 이 에픽 앞이나 뒤에 main 에 들어와 예시가 다른 유형을 내면 이 TC 가 빨개진다(ADR-0032 2.1 「ADR-0033 과의 순서」). 기대값을 고치지 않고 생성 파일과 그 유형 풀이를 다시 만든다.
>
> ### TC-type-intro-pages-32-003 페이지마다 FAQ 가 셋 이상이고 체계 낱말 질문이 있으며 응답 HTML 의 FAQPage 가 화면 FAQ 와 순서까지 같다
> verifies: AC-type-intro-pages-32-003; oracle: integration
>
> - 전제: 1절 「유형 목록」. 화면 FAQ 목록은 테스트 안 독립 도우미 `screenFaq(document)` 로 만든다(seo-geo-aeo 테스트 계획 TC-seo-geo-aeo-012 와 같은 꼴): `[data-faq-list] [data-faq-item]` 을 문서 순서로 돌아 `[data-faq-question]`·`[data-faq-answer]` 의 `norm(textContent)` 를 모은다. `FAQ_DOM_ATTRS` 의 네 값이 이 선택자의 속성 이름과 같은지 먼저 본다. 체계 낱말 집합 `SYSTEM_WORDS` = `SYSTEM_NAMES` ∪ {`별자리`} ∪ `SAJU_LABELS` ∪ `WESTERN_LABELS` ∪ `THAI_LABELS` 이고 생명수 이름은 `NUMEROLOGY_LABEL` 로 본다.
> - 동작: 32 slug 마다 `ko` 로 페이지를 렌더한다(서버 렌더 문자열이라 브라우저 스크립트가 돌기 전 HTML 이다).
> - 관측 결과: 페이지마다 `01.faq_section` 이 1개이고 그 요소가 `[data-faq-list]` 이며 페이지의 `[data-faq-list]` 도 1개다. `01.faq_item` 수와 `screenFaq` 항목 수가 같고 3 이상이다. 질문 가운데 `SYSTEM_WORDS` 의 낱말을 담거나 `생명수 [1-9][0-9]?` 에 맞는 부분을 담은 것이 1개 이상이다. JSON-LD 가운데 `@type` 이 `FAQPage` 인 블록이 정확히 1개다. 그 `mainEntity[i].name` 을 `norm` 한 목록이 `screenFaq` 질문 목록과, `mainEntity[i].acceptedAnswer.text` 를 `norm` 한 목록이 답 목록과 길이·차례까지 같다. 원소마다 `@type` 이 `Question`, `acceptedAnswer.@type` 이 `Answer` 다.
>
> ### TC-type-intro-pages-32-004 제목에 유형 이름과 그 페이지 체계 값 이름이, 설명 메타에 체계 낱말이 있고 32개가 서로 다르다
> verifies: AC-type-intro-pages-32-004; oracle: integration
>
> - 전제: 1절 「유형 목록」. 문서 `<title>` 은 테스트 도우미 `resolvedTitle(pageMeta, layoutMeta)` 로 만든다: 페이지 `generateMetadata` 의 `title` 이 문자열이고 한국어 레이아웃 `metadata`(또는 `generateMetadata`)의 `title.template` 이 있으면 그 `%s` 자리에 넣은 글, 없으면 페이지 `title` 그대로다. 레이아웃 모듈 자리는 TASK-0b 가 ADR-0032 N절의 TASK-0a 기록에서 옮긴다.
> - 동작: 32 slug 마다 `ko` 로 `generateMetadata` 를 부르고 같은 페이지를 렌더한다.
> - 관측 결과: 페이지마다 `<title>` 글에 그 페이지 `01.page_title`(`h1`) 글이 들어 있고, 그 페이지 `01.system_value` 네 칸에 보인 이름 가운데 하나 이상이 들어 있다. `description` 이 문자열이고 `사주`·`별자리`·`수비학`·`태국 점성술` 가운데 하나 이상을 담는다. 32 `<title>` 가운데 서로 같은 쌍이 0개이고 32 `description` 가운데 서로 같은 쌍이 0개다.
>
> ### TC-type-intro-pages-32-007 동의한 방문의 한국어 유형 페이지에서만 type_page_view 가 type_key 하나로 1건 나간다
> verifies: AC-type-intro-pages-32-007; oracle: widget; observes: EVT-type-intro-pages-32-01
>
> - 전제: 1절 「GA4 대역」. 유형 키 K 의 페이지는 1절 「유형 목록」 의 첫 짝이다. 렌더할 요소는 `await TypePage({ params })` 가 낸 요소다(N절 확인 요청 1). 세 문맥: (가) GA4 대역 granted, (나) `renderWithConsent` 의 `initialConsent` 가 거부, (다) 저장된 선택이 없는 첫 방문. 거짓 통과를 막으려고 같은 파일에서 (가) 문맥으로 `trackEvent('type_page_view', { type_key: K })` 를 한 번 불러 1건이 잡히는지 먼저 본 뒤 대역을 다시 놓는다. `ANALYTICS_EVENT_PARAMS.type_page_view` 가 `['type_key']` 인지 먼저 본다.
> - 동작: (가) `ko` K 페이지를 렌더한다. 같은 문맥에서 `StrictMode` 로 감싸 한 번 더 렌더한다. 같은 문맥에서 `en` K 페이지를 렌더한다(켜진 언어 `ko,en`). (나)·(다) 마다 `ko` K 페이지를 렌더한다. (다) 는 렌더 뒤 배너에서 거부를 고른다.
> - 관측 결과: (가) `ko` 렌더마다(`StrictMode` 포함) `type_page_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ type_key: K }` 하나뿐이다. `en` 렌더 뒤 `type_page_view` 는 0건이다. (나)·(다) 의 GA4 요청 합이 0 이고 `window.dataLayer` 에 `type_page_view` 항목이 0건이다.
>
> ### TC-type-intro-pages-32-008 세 버튼마다 type_cta_click 이 자리 값과 함께 1건 나간 뒤 입력 화면을 열고 GA4 를 막아도 입력 화면이 열린다
> verifies: AC-type-intro-pages-32-008; oracle: widget; observes: EVT-type-intro-pages-32-02
>
> - 전제: 1절 「GA4 대역」·「생년월일 입력 경로」. 유형 키 K 의 `ko` 페이지 요소(TC-type-intro-pages-32-007 과 같다). `TYPE_CTA_UX_KEY` 가 `top` → `01.cta_top`, `systems` → `01.cta_systems`, `bottom` → `01.cta_bottom` 인지, `ANALYTICS_EVENT_PARAMS.type_cta_click` 이 `['type_key', 'cta_position']` 인지 먼저 본다. 두 문맥: (가) GA4 대역 granted(`callbackDelayMs: 0`), (나) GA4 를 막은 문맥: 동의 granted 로 `renderWithConsent` 를 쓰되 gtag.js 가 내려받히지 않고(jsdom 은 바깥 스크립트를 받지 않는다) `fetch`·`navigator.sendBeacon`·`XMLHttpRequest.prototype.open`·`Image.src` 가 GA4 주소면 throw 하게 바꾼다. (나′) 같은 문맥에서 `window.gtag` 를 부르면 throw 하는 함수로 바꾼 경우를 함께 돈다. (나)·(나′) 는 `vi.useFakeTimers()` 로 돌리고 `window` 의 `error`·`unhandledrejection` 이벤트와 `console.error` 를 기록한다.
> - 동작: 렌더 뒤 세 버튼 Key 의 요소와 `01.systems_section`·`01.faq_section` 을 찾는다. (가) `01.cta_top`·`01.cta_systems`·`01.cta_bottom` 을 차례로 누른다(누를 때마다 기록을 비운다). (나)·(나′) 각각 같은 세 버튼을 차례로 누르고 누를 때마다 `ANALYTICS_HANDOFF_TIMEOUT_MS` 만큼 시계를 앞당긴다. 누르기 전과 뒤에 `main` 의 `norm(textContent)` 를 적는다.
> - 관측 결과: 세 버튼이 각각 정확히 1개이고 모두 `a` 이며 `href` 의 `pathOf` 가 `BIRTH_KO`, 글이 버튼 글 상수다. `01.cta_top` 이 `01.systems_section` 보다 앞, `01.cta_systems` 가 `01.systems_section` 보다 뒤이고 그 사이에 다른 Key 요소가 없으며, `01.cta_bottom` 이 `01.faq_section` 보다 뒤다(문서 순서). (가) 누를 때마다 `type_cta_click` 이 1건이고 사용자 정의 매개변수가 `{ type_key: K, cta_position }` 둘뿐이며 `cta_position` 이 차례로 `top`·`systems`·`bottom` 이다. 그 이벤트 기록이 `location.assign` 기록보다 앞이고 `location.assign` 이 1번, 인자의 `pathOf` 가 `BIRTH_KO` 다. (나)·(나′) 누를 때마다 `location.assign` 이 1번, 인자의 `pathOf` 가 `BIRTH_KO` 다. 기록한 `error`·`unhandledrejection` 이 0건, `console.error` 가 0건이고 `main` 글이 누르기 전과 같다(화면에 오류 문구가 생기지 않는다).
>
> ### TC-type-intro-pages-32-009 판정 기준이 쓰는 결과·결제 화면 이벤트가 앞 에픽 정의 그대로 나간다
> verifies: AC-type-intro-pages-32-008; oracle: widget; observes: EVT-type-intro-pages-32-03, EVT-type-intro-pages-32-04, EVT-type-intro-pages-32-05; baseline: green
>
> - 전제: 버튼이 연 생년월일 입력 뒤의 길(결과 → 결제 화면)에서 MET-type-intro-pages-32-02 보조 값과 MET-type-intro-pages-32-03(criteria.json 의 `checkout_view`)이 기대는 이벤트가 그대로 나는지 본다. 이 에픽은 이 이벤트들을 바꾸지 않으므로 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). 결과 화면은 e2-e3-54-23 테스트 계획 TC-e2-e3-54-23-022 의 `ResultViewTracker`·유형 키·`TypeSeenStore` 대역·`now` 를, 결제 화면은 epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`(luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)를 그대로 쓴다.
> - 동작: `<ResultViewTracker typeKey={K} store={store} now={now} />` 를 렌더한다. 대역을 다시 놓고 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
> - 관측 결과: `result_view` 가 정확히 1건이고 사용자 정의 매개변수 키가 `type_key`·`type_changed` 둘이며 `type_key` 가 K 다. 결제 화면 렌더 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 이며 그 기록이 `opener.open` 기록보다 앞이다. 세 이벤트 어디에도 `type_page_view`·`type_cta_click`·`cta_position` 이 섞이지 않는다.

S4a 주: TC 원문의 「TASK-0b」 는 이 계획에서 TASK-0d(QA)다(인수 시험 경로가 QA 소유라 lite 의 TASK-0a 대신 옮겼다). TC-009 는 이 task 가 결과·결제 화면을 고치지 않아도 green 이고, 이 task 가 그것을 깨지 않는지 보는 회귀 TC 다.

## 5. 테스트 계획 5절 가운데 이 task 몫

원본: test-plan.md 5절 (같은 git_blob)

> - seo-geo-aeo TC-seo-geo-aeo-015(유형·체계 해설·비교 본문 텍스트 골든): 한국어 유형 페이지 본문이 이 에픽의 의도대로 바뀐다. 한국어 유형 페이지를 바꾸는 task 가 같은 커밋에서 한국어 `type-<slug>` 골든 32개만 새로 뽑는다. 영어 유형·체계 해설·비교 골든 파일은 diff 가 0 이어야 한다(영어 유형 페이지는 바꾸지 않는다, PRD 1절). N절 확인 요청 3.
> - seo-geo-aeo TC-seo-geo-aeo-014(WebPage JSON-LD 의 `description` 이 설명 메타와 같다)·006·008(유형 페이지 대체 주소·대표 주소)·llms.txt 목록 TC: 기대값 그대로다. 허브는 llms.txt 에 넣지 않는다(ADR-0032 N절).
> - 기존 유형 페이지의 「내 유형 확인하기」 버튼 자리를 단언하는 기존 시험이 있으면, 그 버튼을 `cta_top`·`cta_bottom` 으로 쓰는 task 가 ADR-0032 2.3 규칙에 맞춰 자리 단언만 고친다(글과 대상 경로 단언은 그대로).

S4a 주: 첫 줄의 「같은 커밋에서 골든 32개를 새로 뽑는다」 는 골든 경로가 QA 소유라 이 task 범위에 두지 않았다. Product `owns.qa.snapshots` 에 그 glob 이 있을 때만 이 PR 에서 뽑는다(`tasks/TASK-1.md` N절 「렌더 스냅숏」).

S4a 주: 마지막 줄의 「자리 단언만 고친다」 가 QA 소유 인수 시험이면 이 엔지니어 task 는 고치지 못한다. 그런 시험이 빨개지면 `needs_test_fix` 로 멈추고 하네스 시험 수정 task 를 받는다.
