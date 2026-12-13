# context TASK-1 — 규칙·문장 고치기가 따르는 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래 사본은 S4a 입력 매니페스트의 승인본에서 글자 그대로 옮겼다. ADR-0063 2.1·2.2·2.4·2.5·6절 사본은 `context/TASK-0a.md` 1·2절, TC 원문은 `context/TASK-0d.md` 2절에 있다.

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0063-saju-judgment-value.md` | 0b4bbd4b1d3b537c08d2b5573d9d306d6d6643b5 |
| Product `decisions/uxdr/0058-target-judgment-source-line.md` | f382dd37b014e15593a629400a5f62897da23f1f |
| Product `epics/epic-20261115-i3-redo/ux/screens/UX-epic-20261115-i3-redo-01.md` | 76dc52461fa0ac4889ead1a68d4f85d4ecf633c5 |
| Product `epics/epic-20261115-i3-redo/ux/screens/UX-epic-20261115-i3-redo-02.md` | 7b2c2a99dfc81c8395a0b239e56e225e3d0ba5ae |
| Product `epics/epic-20261115-i3-redo/release.json` | db471f5938cfe01764ab2af4600e44778f0e98b9 |
| Product `epics/epic-20261115-i3-redo/test-plan.md` | 668902c064297b868a9c7d8d361f65859e5270a4 |

## 1. ADR-0063 2.3·2.6·2.7 사본

원본: Product `decisions/adr/0063-saju-judgment-value.md` (git_blob 0b4bbd4b1d3b537c08d2b5573d9d306d6d6643b5)

### 2.3 고치기와 문장(REQ-epic-20261115-i3-redo-001·002·003)

- `mismatch` 행의 `rules/saju.ts` 규칙만 출처 규칙으로 고친다. 평균 식(`scoresFor`·`crossRead` 의 모으는 방식)과 점수→판정 값 함수, 다른 세 체계의 규칙은 고치지 않는다. 출처 없음 행과 범위 밖 판정의 사주 규칙도 고치지 않는다(규칙 원문 기준이 막는다, 2.5).
- 대상 판정의 `opposite` 문장만 `after` 로 바꿔 쓴다. 한국어·영어를 함께 고치고 말투·길이는 다듬지 않는다. 고친 한국어 문장과 한국어 `gist` 는 ADR-0019 문장 규칙을 받는다. 유형 페이지 문구가 같은 글을 쓰면 따라 바꾸고 주소·제목·설명 메타는 그대로 둔다(PRD 5절, ADR-0040 2.4 그대로).
- 출처 줄은 ADR-0040 2.7 장치(`sourceNotesFor`·`SourceNote`·i18n 고정 문구) 그대로다. 대상 판정 행의 `source` 가 문헌으로 바뀌면 출처 줄이 자체 해석 대신 문헌 이름·요지를 보인다. 코드는 바뀌지 않고 대조표 값만 바뀐다(UXDR-0058). 한국어·영어 밖 로캘에 출처 줄을 내지 않는 지금 동작도 그대로다(PRD 6절).
- 사주 규칙을 고쳐 어떤 유형이 표본에서 빠지거나(AC-epic-20261115-i3-redo-004), 궁합·올해·이번 주·다른 분야 판정이 고친 사주 점수를 읽으면(REQ-epic-20261115-i3-redo-005) S4 를 멈추고 CR 로 돌린다(PRD N절).

### 2.6 결정성·구조·고치지 않은 판정(REQ-epic-20261115-i3-redo-004·005)

- 결정성과 32 유형: ADR-0026 의 `countTypeChanges(syntheticSample604(), BOUNDARY_REFERENCE_TIMES)`·`typeKeyCoverage`·`typeCoveragePasses` 를 바꾼 판에서 그대로 돌린다. 소축 ID 목록과 유형 키 집합은 회귀 기준을 뽑은 커밋의 `SUB_AXIS_IDS`·`TYPE_KEYS` 와 견주고 반응 항목 키는 ADR-0016 `ITEM_KEY_PATTERN` 에 맞는다(ADR-0040 2.6 그대로).
- 고치지 않은 판정: 픽스처마다 `diffOutsideFixed(before, after, FIXED_SYSTEMS ∪ DEPENDENT_SYSTEMS)` 가 0개이고, 짝마다 `diffCompat(before.compat[pair], after.compat[pair])` 가 0개다. 궁합은 제외 집합을 두지 않는다. 궁합 축이 고친 판정을 읽으면 REQ-epic-20261115-i3-redo-001·002 와 005 가 함께 설 수 없어 CR 이기 때문이다(PRD N절). 근거 보기 출처 줄은 스냅숏에 들지 않는다. 모든 픽스처를 견준다(바꾸기 전 커밋에 기둥 수정이 이미 들어 있다).

### 2.7 결과 화면·이벤트·결제 화면 진입점(REQ-epic-20261115-i3-redo-003·007·008, UX-epic-20261115-i3-redo-01·02)

- 결과 읽기는 지금처럼 열 때마다 저장된 출생 입력으로 다시 만든다(ADR-0016). 그래서 바꾸기 전에 만든 결과도 바뀐 규칙의 문장과 출처 줄을 보이고 반응 항목은 `pickReactionItems`(앞 3~4개) 그대로 고른다. 유료 열람본의 열람 스냅숏(ADR-0005)은 바꾸지 않는다. 판정이 바뀌었다는 안내 띠를 두지 않는다(UX-epic-20261115-i3-redo-01).
- 화면 요소·Key 는 2증분 그대로다(`ux.epic_20261115_i2.01.*` 여덟, `ux/keys.md`). 묶음·출처 줄 코드는 바꾸지 않는다.
- 이벤트 코드는 바꾸지 않는다. `trait_feedback` 은 ADR-0027 대로 반응 저장·값 바꾸기 응답(`saved`)을 받은 뒤 `{ axis: traitAxisOfSource(source), value }` 로 한 번 나가고 `result_view`·`checkout_view`·`purchase_button_click` 도 ADR-0024·0027 그대로다.
- AC-epic-20261115-i3-redo-007 시험은 골든 픽스처 가운데 반응 항목에 `TARGET_TRAIT_AXES` 축 항목이 든 결과를 골라(`fixtureWithTargetReaction`, 6절) 그 항목의 맞다를 누른다. 그런 픽스처가 없으면 N절대로 적고 판정 기간을 시작하지 않는다(PRD N절, hypothesis 3절).
- AC-epic-20261115-i3-redo-008 시험의 결제 화면 진입점은 ADR-0040 2.8 그대로 `checkoutPageElement` 다. 결과 화면 luck-deep 가격 안내 진입(`ux.epic_20261104.03.guide_button`)의 주소가 그 결과의 결제 주소인지 본 뒤 같은 결과 아이디로 그린다.
- HTTP 응답(반응 API·결제·동의)과 반환 타입에 더하는 필수 칸이 없다. 대조표 행 꼴은 바뀌지 않고(칸 의미만 바뀐다) `JudgmentGoldenCase` 에 더하는 `basis` 는 필수 칸이지만 골든 파일은 대조 task 한 곳에서 다시 쓴다. `RegressionBase` 의 `compat` 은 기준 파일 꼴을 바꾸므로 기준을 읽는 기존 시험(`readRegressionBase` 를 거치는 것)을 기준 task 가 같은 커밋에서 고친다. 응답을 통째로 견주는 인수 시험이 깨질 칸은 없다(design-engineer-03).
- 판정이 바뀌어 기대 문장·유형이 달라지는 기존 시험(결과 문장 단언, ADR-0019 골든 `selection-base.json`, 앞 에픽 렌더 골든)은 이 에픽의 동작 변경이다. 판정을 고치는 task 가 대조표의 고친 판정·고친 문장에서 나온 차이만 다시 뽑고 그 밖 차이가 있으면 멈춘다. 2증분 발견(구획 본문 클래스 차이, 앞 에픽 렌더 골든 4건)은 QA 가 테스트 계획에서 정한다(PRD N절).
- 2증분 인수 시험 TC-epic-20261115-i2-002~008 은 같은 뜻의 이 증분 AC 로 이어지므로 시험 작성 task 가 이 증분 TC 로 옮겨 쓰고 옛 시험은 지운다. 그러지 않으면 대상 판정 0개 머리 단언에서 실패하는 옛 시험이 인수 job 에 남는다. TC-epic-20261115-i2-001(출처 줄)은 그대로 둔다.

## 2. ADR-0063 2.8 사본(배포와 검색 노출)

- 대상: `cloudflare-workers`. 빌드 명령·출력 디렉터리·서비스 이름·사이트는 앞 에픽 release.json(omikuji-shake-sound-haptics·result-expectation-gap-2)과 같다(`corepack pnpm --filter @crossfate/web release:build`, `apps/web/.open-next`, 「교차운세」, `crossfate`). 등록부 `references/infra/integrations.md` 2절 「Cloudflare(Workers·Pages·도메인)」·「Cloudflare D1」·「GA4」 줄과 3절 「Cloudflare Workers + OpenNext」 를 따랐고 새 도구가 없다. D1 이관이 없다(`db_migrations` 빈 목록). 문헌 원문은 대조 task 가 공개 웹 판본을 읽을 뿐 운영·CI 가 부르지 않는다.
- 측정 ID: `GA4_MEASUREMENT_ID` 를 빌드 때 받고 운영 빌드는 값이 없거나 꼴이 틀리면 빌드에서 멈춘다(ADR-0055 2.3 그대로). 값을 코드나 문서에 적지 않는다. 동의 전에는 GA4 를 부르지 않는다(ADR-0024). `trait_feedback` 을 GA4 주요 이벤트로 표시하는 일은 S6 가 analytics-spec 의 `conversion: true` 로 한다.
- 배포 차례와 롤백: ADR-0043 실행기 그대로(`release:dev` → 사람 승인 → `release:promote`). 되돌리려면 배포 커밋을 revert 한다. 결과 읽기가 다시 계산돼 모든 결과가 바꾸기 전 판정·문장·출처 줄로 돌아간다. 저장 칸·이관·시크릿이 없어 되돌릴 데이터가 없다. 바뀐 판정 값에서 생긴 반응 항목 키의 반응 행은 D1 에 남고 되돌린 판에서는 보이지 않는다(ADR-0016).
- 배포 전 확인(hypothesis 3절 배포 전제. Source `.planning/epics/epic-20261115-i3-redo/deploy-checklist.md` 에 항목마다 상태·확인 시각·근거를 적는다):
  1. 대조표 요약: 범위 안 행 수, 문헌을 정한 행 수와 쓴 문헌(서명·판본), `none` 행 수, `match`·`mismatch` 수, `TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES` 값, 고친 규칙 수와 고친 문장 수(ko·en), 골든 픽스처 가운데 화면 판정 값이 바뀐 픽스처 수. `TARGET_TRAIT_AXES` 값이 판정 기간의 측정 기준이다.
  2. `TARGET_TRAIT_AXES` 가 비면 배포는 할 수 있지만 판정 기간을 시작하지 않는다고 적는다(hypothesis 3절 조기 중단 셋째 문장).
  3. 운영에서 반응 저장(`result_reactions`)과 결과 화면 반응 항목이 켜져 있는지 확인한다. 판정 기간 시작일은 대상 판정의 반응 항목이 운영에서 켜진 날이다.
  4. GA4 속성에 사용자 정의 측정기준 `axis`·`value`·`product`·`type_key`·`type_changed` 가 있는지 본다(앞 에픽이 더했다).
- 스모크: 첫 화면 `/`(「교차운세」). 이 에픽이 바꾸는 개인 결과 화면은 생년월일을 넣어야 열리고 색인에서 빠져 있어 스모크가 직접 열 수 없다. 첫 화면이 검색이 들어오는 첫 페이지이고 결과 화면으로 가는 길이다(design-infra-09). 네 이벤트는 모두 결과가 먼저 있어야 나서 trigger 가 `flow` 이고 S6 스모크가 일으키지 않는다(analytics-spec). 스모크 `tc` 는 AC-epic-20261115-i3-redo-008 을 덮는 TC 로 `TC-epic-20261115-i3-redo-008` 을 적었다. QA 가 다른 번호를 쓰면 같은 S3 안에서 release.json 을 고친다(N절).
- 검색 노출: 색인 대상을 늘리거나 줄이지 않는다(PRD 5절). 첫 화면·유형 페이지는 Next.js 서버 렌더라 본문이 스크립트 전 HTML 에 있다. 유형 특징 문장이 바뀌어 유형 페이지 글이 따라 바뀌어도 주소·제목·설명 메타·사이트맵은 그대로다. 메타·Open Graph·schema.org(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 는 기존 앱 코드(공개 페이지 등록표, ADR-0009·0032)가 만들고 이 에픽이 바꾸지 않는다. 운영 주소가 박히는 산출물은 S6 가 넘기는 `SDLC_SITE_URL` 을 읽는 기존 빌드를 쓴다.
- 실패 관측: CIC-0001·0002, S6 스모크, 운영 결과 화면 열기, GA4 실시간의 `trait_feedback`·`result_view`·`checkout_view`, Workers 로그의 결과 페이지 오류. 판정 기간 중 운영 입력의 결정성이 하나라도 깨지면 그날 판정 기간을 멈추고 revert 한다(GA4 로 셀 수 없어 criteria.json 에 넣지 않았다).

## 3. ADR-0063 7절 사본(CI 체크, 이 task 가 지킬 명령)

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`, job name `CIC-0001 local gates`). 필수. 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
  6. `corepack pnpm --filter @crossfate/web release:build`
- 로컬 게이트와 차이: 없다. 입력 사본 `settings/local-gates.json` 의 `gates` 여섯과 같은 명령·같은 순서다(출처는 Source `ultra.config.json`, 템플릿이 아니다). 2 는 이미 인수 테스트를 뺀 꼴이다. `ci.yml` 의 CIC-0001 에 6 이 있는지와 운영 측정 ID 없이 도는지는 N절 확인 항목이 본다(TASK-0a 확인 기록).
- main 머지 PR: Product `pipeline.yaml` `test_scope.merge_drop`·`merge_related` 가 2 를 바뀐 파일의 관련 시험(`corepack pnpm exec vitest run --changed {base} --passWithNoTests --exclude '**/acceptance/**'`)으로 바꾼다. 3~6 은 그대로 돈다. task PR 은 여섯 줄 그대로다.
- 이 에픽에서 덮는 것: 6절 「시험(비인수, 필수 게이트)」 다섯이 2 에서 돈다. 범위 안 행의 `codeRule` 이 `rules/saju.ts` 밖을 가리키거나, 골든이 화면 판정 값 기준으로 남거나, 출처 없음 행의 사주 규칙 글이 기준과 달라지거나, 문장 데이터가 대조표의 고친 글과 다르거나, 요지가 해요체 검사를 어기면 병합이 막힌다. 3 이 `JudgmentGoldenCase.basis`·`RegressionBase` 타입을 본다. 5·6 이 규칙·문장을 고친 판에서 운영 빌드가 깨지지 않는지 본다(유형 페이지 글이 따라 바뀌는 경우 포함).
- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`). 비필수. 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`. 이 에픽이 바꾸는 것: 없다.
- 이 에픽이 지킬 전제: 시험은 네트워크·운영 GA4·운영 D1·문헌 웹 판본을 쓰지 않는다. `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CIC-0002 환경에 넣지 않는다. 운영 측정 ID 값을 workflow 에 적지 않는다. CIC-0001 의 6 이 빌드 값을 어디서 받는지(저장소 `.env.production` 이나 게이트 실행기)는 이 에픽이 바꾸지 않고 앞 에픽 설정을 그대로 쓴다. CI 를 green 으로 만들려고 키나 자리값을 새로 넣지 않는다. 판정 계산은 시계를 읽지 않아 실행기 시간대와 상관없다(ADR-0026 2.4).

## 4. 화면(UXDR-0058 2절 사본)

원본: Product `decisions/uxdr/0058-target-judgment-source-line.md` (git_blob f382dd37b014e15593a629400a5f62897da23f1f)

**결정**: 대상 판정의 출처 줄은 2증분 출처 줄 요소를 그대로 쓰고 판정 이름 다음에 「따른 문헌」 이름표, 문헌 이름, 규칙 요지를 순서대로 보인다. 출처 없음 판정은 2증분 자체 해석 문장을 그대로 둔다.

- 문헌 이름 꼴: 책이면 『서명』 장·절, 논문이면 「제목」 저자·학술지·연도다. 값은 대조표 출처 칸이 준다. 영어 판은 대조표 영어 칸 값을 그대로 쓰고 이름표는 「Source」 다.
- 규칙 요지는 원문을 옮기지 않고 자기 말로 쓴 한두 문장이다.
- 두 종류는 색·배지·아이콘으로 가르지 않는다. 이름표 유무와 글로 가른다. 출처 줄의 색·글꼴·간격은 2증분 그대로이고 DESIGN.md 토큰만 쓴다.
- 판정이 바뀌었다는 안내 띠나 새 요소를 두지 않는다. 새 UX Key 가 없고 2증분 Key 여덟을 글자 그대로 이어 쓴다(`ux/keys.md`).
- 결제 화면(UX-epic-20261115-i3-redo-02)은 바꾸지 않는다.

S4a 더함: 이 결정은 코드 변경 없이 대조표 값으로만 선다(ADR-0063 2.3 셋째 줄). TASK-1 은 출처 줄 렌더 코드를 고치지 않는다. 화면 명세 두 장(UX-01·02) 원문은 승인 스냅샷 brief.md 에서 읽는다.

## 5. release.json 사본

원본: Product `epics/epic-20261115-i3-redo/release.json` (git_blob db471f5938cfe01764ab2af4600e44778f0e98b9)

```json
{
  "template": "release/v1",
  "epic": "epic-20261115-i3-redo",
  "adr": "ADR-0063",
  "target": "cloudflare-workers",
  "project": "crossfate",
  "service_name": "교차운세",
  "site": "crossfate",
  "build": {"command": "corepack pnpm --filter @crossfate/web release:build", "output_dir": "apps/web/.open-next", "cwd": "."},
  "smoke": [{"path": "/", "tc": "TC-epic-20261115-i3-redo-008", "expect_text": "교차운세"}],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

## 6. 이 task 의 TC(테스트 계획 사본 위치)

`tested-by` TC-epic-20261115-i3-redo-001~009 의 원문은 `context/TASK-0d.md` 2절이다. 이 task 가 red 에서 green 으로 바꾸는 것은 대조 결과에 따라 TC-001·002(`mismatch` 규칙 고치기)와 TC-003(고친 판정의 문장·출처 줄)이다. TC-004~009 는 `baseline: green` 이고 이 task 뒤에도 green 이어야 한다(고치지 않은 판정·결정성·대조 장치·이벤트 보존).
