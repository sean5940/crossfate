# TASK-2 문맥 사본

- ADR-0079: `product/decisions/adr/0079-median-cuts-birth-cell.md`, git_blob `cb769b0b3b306751aeb715005553821f0004339f`(2.3·2.4·2.5·2.10 원문)
- PRD: `product/epics/type-variety/prd.md`, git_blob `35d52227d2f8ac14718393f619b21458a3f25166`(N절 세 줄)
- release.json: `product/epics/type-variety/release.json`, git_blob `01863987eb5f34bf6fbe71cfde9b3560224409c2`(빌드 명령과 출력 경로)
- 함께 읽는 사본
  - `context/TASK-0a.md`: 실제 이름 대응표, ADR-0079 6절 시그니처
  - `context/TASK-0d.md`: TC-type-variety-005~007·009~017 원문과 1.2 기준 문장·1.3 띠 번호(테스트 계획 git_blob `8c0e7541f67edbc4f0f45d83df98a48730d3f64b`)
  - `context/TASK-1.md` 2절: ADR-0079 2.9 공유 결과와 결정성

## 1. ADR-0079 2.3 자기 칸 원문

- 입력은 결과 계산에 지금 쓰는 양력 생년월일과 (있으면) 출생 시각이다. 출생 시각은 입력한 값 그대로 한국 시각으로 본다. ADR-0072 `DdiInput.birthTime` 이 KST 이고 같은 계산을 그대로 쓴다는 요구를 따른다. 시간대 처리는 바꾸지 않는다.
- 날짜 번호 `dateIndexOf(month, day)` 는 윤년 달력의 1월 1일 0 부터 12월 31일 365 까지다. 2월 29일은 59 다.
- 띠는 ADR-0072 `ddi.ts` 의 입춘 기준 셈을 함수 `ipchunDdiOf(birth, birthTime?)` 로 꺼내 쓴다. `computeDdi` 의 `ipchun.ddi` 도 이 함수를 부르게 바꾼다. 그래서 두 값이 같은 코드에서 나온다(AC-type-variety-003). 입춘 당일 출생이고 시각이 없으면 새 해 띠다(ADR-0072 2절 6번). `ipchunDdiOf` 는 보려는 해와 음력 변환을 쓰지 않는다. 입춘 시각 표(`SOLAR_TERM_TABLE`)가 앱이 받는 출생 연도를 모두 덮는지는 TASK-0a 가 확인한다. 모자라면 사주 연주가 쓰는 같은 출처로 넓힌다(ADR-0072 N절 (2)와 같은 일).
- 칸 번호는 `dateIndex × 12 + ddiBranch`(자 0 … 해 11)다. 0 이상 4,391 이하다. 닿을 수 없는 9칸(2월 29일의 쥐·용·원숭이 밖 띠, PRD N절)도 표와 시험은 모두 채운다.
- `birthCellOf` 는 `packages/engines/src/birth-cell.ts` 에 둔다. `packages/axes` 는 이 모듈을 가져오지 않는다. 유형 키는 `computeAxes` 에서만 나오고 자기 칸은 결과 읽기를 만든 뒤 따로 셈한다. 그래서 자기 칸 계산을 빼고 돌려도 유형 키가 같다(AC-type-variety-003). 시험 도움 `findAxesImportsOfBirthCell` 이 `packages/axes/src` 의 가져오기를 훑어 0개를 본다.
- 시계·난수·환경 변수를 읽지 않는다. ADR-0026 `findClockReads` 검사가 새 파일에도 걸린다.

표에 없는 해는 지금 `solarTerms.ts` 의 `jieEntry` 가 태양 황경으로 셈한다. 그래서 표를 넓히지 않아도 1920~2029년 출생이 모두 칸을 받는다. TC-type-variety-006 이 `null` 0건으로 본다.

## 2. ADR-0079 2.4 칸 글 엮기 원문

- 자료는 셋이고 모두 한국어 새 글이다. 출간 책이나 다른 서비스 글을 입력으로 주지 않는다(A-type-variety-06).
  - 날짜 자료 `DATE_PROFILES`: 366개. `prefix`(이름 앞말, 공백 포함 12자 이하)와 `sentence`(날짜 문장, 60자 이상). 달마다 파일 하나(`date-profiles/m01.ts` … `m12.ts`)다.
  - 띠 자료 `DDI_PROFILES`: 12개. `suffix`(이름 뒷말, 공백 없이 6자 이하, 예 「호랑이」)와 `sentence`(띠 문장, 40자 이상).
  - 잇는 문장 `CELL_BRIDGES`: 달 12 × 띠 12 = 144개. 25자 이상.
- 칸 이름은 `${prefix} ${suffix}` 다(19자 이하). 뒷말에 공백이 없고 앞말 366 과 뒷말 12 가 저마다 다르면 이름 4,392 가 모두 다르다.
- 핵심 글은 `${날짜 문장} ${띠 문장} ${CELL_BRIDGES[month][ddiBranch]}` 다(127자 이상). 날짜 문장이 366 모두 다르고 띠 문장이 12 모두 다르면 핵심 글 4,392 도 모두 다르다. 같은 날짜 12칸은 띠가 달라 잇는 문장이 12개 모두 다르다(AC-type-variety-004).
- 글자 수는 `Array.from(text).length`(공백·문장부호 포함)로 센다. QA 가 시험 계획에서 같은 셈을 쓴다.
- 날짜 문장끼리 연속 20자 이상 같은 구간이 없어야 한다(AC-type-variety-004). 자료를 쓰는 task 의 단위 시험이 같은 셈(`longestCommonRun`)을 CIC-0001 에서 먼저 돌린다.
- 금지 낱말 `BIRTH_CELL_FORBIDDEN_WORDS` 는 「사주」·「태국」·「별자리」·「수비학」·「네 체계」·「교차」·「입춘」 이다. 이름·날짜 문장·띠 문장·잇는 문장 어디에도 0건이다. 「입춘」 을 넣은 것은 S3 의 결정이다. 3월~12월 출생 출력에 「입춘」 이 든 문장이 없어야 하므로(AC-type-variety-005) 칸 글에서 이 낱말을 막는다. 새 글은 ADR-0019 문체 검사도 받는다.
- 기준 문장은 둘이다. 칸 글과 따로 낸다.
  - `CELL_BASIS_TEXT`: 「이 유형은 태어난 날과 띠만으로 정한 것입니다.」 모든 출력에 있다.
  - `CELL_IPCHUN_TEXT`: 「1월·2월에 태어난 분의 띠는 입춘을 기준으로 셈했습니다.」 결과 생년월일의 달이 1·2 일 때만 낸다(입춘 전후로 실제 띠가 갈렸는지와 상관없다).
  - 두 문장의 글자는 이 ADR 의 값이다. S3 QA 는 시험 계획에 같은 글자를 적는다. 글을 고치면 이 ADR 과 시험 계획을 함께 고친다.
- `birthCellView(input, locale)` 는 한국어(`ko`)에서만 값을 내고 다른 언어는 `null` 이다. 다른 다섯 언어는 PRD 6절 「다음 증분」 이다. 다른 언어 결과는 32 유형 배정만 바뀐다.

원문의 `CELL_BRIDGES[month][ddiBranch]` 에서 배열 자리는 `month - 1` 이다(6절 시그니처와 TC-type-variety-007).

## 3. ADR-0079 2.5 개인 결과에 내기 원문

- 자리는 ADR-0016 의 `type_block`(기존 유형 그림과 이름) 안이다. ADR-0070·0078 이 결과 화면 꼴을 바꿨으면 그 꼴에서 유형 이름이 나오는 묶음이다. 정확한 컴포넌트는 TASK-0a 가 확인한다.
- `type_block` 의 자식으로 이름(`p`)·핵심 글(`p`)·기준 문장(`p`, 1·2월생은 둘)을 기존 유형 이름 뒤에 더한다. 요소에는 UX Key 가 아닌 시험용 속성 `data-birth-cell="name" | "text" | "basis" | "ipchun"` 을 단다(ADR-0016 `data-result-layout` 선례). 새 UX Key·구획·단추·배치는 없다. `type_block` 은 `result_body` 의 직계 자식 그대로라 `RESULT_BODY_CHUNK_ELEMENTS` 와 구획 목록(`section_list`)이 바뀌지 않는다. 그래서 구획의 이름·개수·순서가 바꾸기 전과 같다(AC-type-variety-006).
- 서버 결과 페이지가 저장된 출생 입력으로 `birthCellView` 를 셈하고 유형 묶음 컴포넌트에 선택 prop `birthCell?: BirthCellView | null` 로 넘긴다. 결과 읽기(`buildResultReading`)와 페이지 모델의 기존 반환 타입에는 칸을 더하지 않는다. 그래서 응답이나 모델을 통째로 견주는 기존 시험은 칸 때문에 깨지지 않는다(design-engineer-03). 렌더 HTML 을 통째로 견주는 한국어 결과 골든은 바뀐다. 이 골든은 재생성(2.6)이 다시 뽑는다.
- 이벤트는 손대지 않는다. `result_view`·`result_section_open`·`trait_feedback` 의 이름·매개변수·세는 시점은 앞 에픽 코드 그대로다. 자기 칸 값은 `trackEvent` 를 부르는 컴포넌트에 넘기지 않는다. 그래서 어느 매개변수에도 생년월일·칸 이름·칸 번호가 실릴 수 없다.
- 그룹·궁합 결과에는 칸을 내지 않는다(PRD N절, 다음 증분).

실제 자리: `apps/web/components/result-layout/ResultBody.tsx` 의 `type_block` 안 `div.min-w-0` 에 `type_name` 과 `type_link` 가 있다. 결과 페이지는 `apps/web/app/[locale]/result/[id]/page.tsx` 이고 `stored.input` 이 저장된 출생 입력이다.

재생성 골든이 결과 화면의 칸 글까지 담으면 이 task 가 재생성 스크립트를 한 번 돌려 골든을 함께 커밋한다. 스크립트 코드는 고치지 않는다.

## 4. ADR-0079 2.10 지표 이벤트와 배포 원문

- 새 이벤트는 없다(PRD 4절). 측정 ID 는 빌드 때 `release.json` 의 `analytics.measurement_env`(`GA4_MEASUREMENT_ID`) 환경 변수로 받고 값은 코드에 적지 않는다. 동의 전에는 GA4 를 부르지 않는다. 지금 앱의 동의 배너(수락 버튼 `[data-sdlc-consent=accept]`)와 동의 뒤에만 보내는 `trackEvent`(ADR-0024)를 그대로 쓴다.
- 배포 대상은 지금 호스팅 그대로 Cloudflare Workers + OpenNext 다(`apps/web/wrangler.jsonc`, 등록부 「Cloudflare(Workers·Pages·도메인)」 줄). `release.json` 의 `target` 은 `cloudflare-workers`, 빌드는 `corepack pnpm --filter @crossfate/web release:build`, 출력은 `apps/web/.open-next` 다(ADR-0073 2.11 과 같다).
- 검색 노출은 바꾸지 않는다. 본문은 Next.js App Router 서버 렌더로 HTML 에 든다. 메타·Open Graph·schema.org(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 는 기존 빌드 단계(ADR-0032·ADR-0064)가 만드는 그대로다. 자기 칸은 결과 안 글뿐이고 결과 페이지는 지금도 색인 대상이 아니다(PRD 5절).
- 운영 배포 전 운영자 확인은 2.6 의 영향 보고로 받는다. CIC-0002 가 보고를 artifact 로 올리고(7절) S6 가 운영자에게 보인 뒤 운영에 낸다.

## 5. PRD N절에서 이 task 가 따르는 줄(원문)

- 띠 기준(PO 결정, A-type-variety-08): newyear-tojeong-ddi 는 입춘·설 두 기준을 함께 낸다. 자기 칸에는 띠 하나가 필요해 입춘 기준을 골랐다. 사주 연주와 같은 기준이라 같은 결과 안에서 띠가 어긋날 일이 적다. 설 기준이 다른 1·2월생에게는 입춘 기준이라는 문장을 밝힌다(AC-type-variety-005).
- 글 짓기(A-type-variety-06): 날짜 자료와 띠 자료는 출간된 생일 성격 책이나 다른 서비스 글을 입력으로 주지 않고 새로 짓는다. 출간 글은 시험 입력으로 가질 수 없어 겹침 검사는 이 에픽 글끼리만 건다(AC-type-variety-004). 핵심 글 120자·이름 20자는 PO 가 정한 분량이다.
- 보이는 자리(REQ-type-variety-006): 화면을 만들지 않는다는 착상 원문과, 바뀐 글이 결과 화면에 보여야 재는 HYP-type-variety-01 을 함께 지키려고 기존 유형 글 자리 안에 글로만 넣는다. 어느 글 자리인지는 S3 엔지니어가 Source 에서 정한다. 그룹·궁합 결과는 이번 증분에 32 유형 배정만 바뀐다.
