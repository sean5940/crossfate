<!-- template: conventions/v1.0 -->
---
doc-type: conventions
template-version: conventions/v1.0
created: 2026-09-25
last-reviewed: 2026-12-27
status: active
project: crossfate
stack: nextjs
input-docs:
  - README.md
  - docs/superpowers/specs/2026-09-06-crossfate-design.md
related:
  - docs/architecture.md
supersedes: null
superseded-by: null
---

# crossfate — Coding Conventions

살아있는 문서. 글로벌 스택 컨벤션을 상속하고 프로젝트별 오버라이드만 명시.

## 1. 글로벌 상속

**상속할 스택 문서가 없다.** `~/.ai-config/stacks/` 에는 `_detect.md` 와 `flutter` 만 있고 nextjs 스택 지식은 아직 없다. 그래서 이 문서가 상속본이 아니라 원본이다.

상속하는 것은 스택과 무관한 글로벌 규칙뿐이다:

- `~/.ai-config/AGENTS.global.md` — 언어, 검색 도구, 산출물 처리, 문체
- `~/.ai-config/references/korean-writing-style.md` — 한국어 산출물(주석·커밋·문서) 문체
- `~/.ai-config/references/coding-principles.md` — 가정 명시·최소 코드·외과적 변경·목표 주도

## 2. 명명 규약

| 대상 | 패턴 | 예시 | 비고 |
|---|---|---|---|
| 워크스페이스 패키지 | `@crossfate/<이름>` | `@crossfate/engines` | 폴더는 `packages/<이름>`, 웹은 `@crossfate/web` |
| 모듈 파일 | camelCase `.ts` | `matchProfile.ts`, `solarTerms.ts`, `typeNames.ts` | 패키지 진입점은 `src/index.ts` |
| 컴포넌트 파일 | PascalCase `.tsx` | `BirthForm.tsx`, `FortunePanels.tsx` | 한 파일에 관련 패널 여러 개를 두기도 함(`FortunePanels`, `MatchPanels`) |
| 체계 폴더·규칙 파일 | 체계 id 소문자 | `engines/src/saju/`, `axes/src/rules/thai.ts` | 체계 id 는 `saju`·`thai`·`western`·`numerology` |
| 대축별 서술 파일 | 영어 대축 이름 | `narrate/src/copy/wealth.ts` | temperament·wealth·relationship·work·timing |
| 축 id | 대축 문자 + 번호 | `A1` ~ `E3` | 대축 `A`~`E`, 소축 19개 |
| 상수 | SCREAMING_SNAKE | `SYSTEM_LABELS`, `FALLBACK_NAMES`, `COPY_BOOK`, `PRODUCTS`, `ART_VERSION` | |
| 함수 | camelCase 동사구 | `computeAll`, `crossRead`, `matchRead`, `buildProfile`, `withJosa` | 계산은 `compute*`, 조립은 `build*` |
| 타입 | PascalCase | `BirthInput`, `AxisVerdict`, `StoredReading` | |
| 상품 id | kebab-case | `match-deep`, `luck-deep`, `bell-wish` | 구매 기록 키라 바꾸지 않음 |
| 유형 그림 | kebab-case 영어 | `cloud-marten.webp`, `cloud-marten.jpg` | 화면용 웹피와 공유용 jpeg 짝 |
| 테스트 파일 | `__tests__/<대상>.test.ts` | `packages/axes/src/__tests__/axes.test.ts` | |
| npm 스크립트 | 콜론으로 묶음 | `cf:preview`, `d1:local`, `test:watch` | |

## 3. 파일·폴더 구조 규약

- 도메인 계산은 `packages/` 에, 화면은 `apps/web` 에 둔다. 새 계산 로직을 `apps/web` 에 만들지 않는다.
- 체계 계산은 `packages/engines/src/<체계>/`, 축 규칙은 `packages/axes/src/rules/<체계>.ts`, 축별 서술은 `packages/narrate/src/copy/<대축>.ts`, 유료 리포트는 `packages/narrate/src/premium/` 에 둔다.
- 소축 판정을 고치면 궁합도 바뀔 수 있다. 궁합 축은 소축을 `sources` 로 받아 쓴다(예: M5 「돈 가치관」은 `B1`·`B2`·`B3`, `packages/match/src/index.ts`). 사주 규칙처럼 소축을 바꾸는 설계는 그 소축을 쓰는 궁합 축을 먼저 찾아 영향 범위에 적는다.
- `apps/web` 안에서:
  - `app/` — 라우트와 서버 액션. 서버 액션은 `app/actions.ts` 한 파일에 모여 있다.
  - `components/` — 화면 조각. 계산하지 않고 받은 값을 그린다. 숫자를 받는 칸은 `components/ui/DigitInput.tsx` 로 그린다. 일본어·중국어 자판이 넣는 전각 숫자를 보통 숫자로 바꿔 넘긴다.
  - `lib/` — 입력 파싱(글로 받은 날짜와 시각은 `lib/plain-digits.ts` 의 `plainDigits` 를 먼저 거친다), 해설 자료(`systemGuide.ts`·`compareGuide.ts`·`faq.ts`·`legal.ts`), 구매, 유형 그림.
  - `lib/db/` — 저장소 인터페이스(`types.ts`)와 구현(`file.ts`, `d1.ts`), 고르기(`index.ts`).
- 같은 내용을 두 벌로 두지 않는다. 자주 묻는 질문은 화면과 JSON-LD 가 `lib/faq.ts` 하나에서 나오고, 랜딩의 체계 소개와 `/system/*` 해설은 `lib/systemGuide.ts` 를 함께 쓴다. 기본 호칭은 `FALLBACK_NAMES` 한곳에 둔다.
- 파일 첫머리에 `/** */` 로 이 파일이 무엇이고 왜 이렇게 했는지 적는다(대부분의 모듈이 이렇게 돼 있다).
- 손대지 않는 파일:
  - `apps/web/lib/artVersion.ts` — `scripts/import-type-art.mjs` 가 쓴다.
  - `apps/web/app/icon.svg`, `favicon.ico`, `apple-icon.png` — `scripts/make-icons.mjs` 가 쓴다. 모양을 바꾸려면 스크립트를 고쳐 다시 돌린다.
  - `apps/web/AGENTS.md`, `apps/web/CLAUDE.md` — `next dev` 가 만들고 gitignore 된다.
  - `next-env.d.ts` — Next 가 만든다.
- 파일 크기 상한: TBD — 정한 규칙이 없다. 지금 가장 긴 소스는 `apps/web/components/FortunePanels.tsx`(283줄), 가장 긴 테스트는 `packages/narrate/src/__tests__/narrate.test.ts`(542줄)다.

## 4. 임포트·의존성 규약

- 의존 방향: `engines` → `axes` → `match` → `narrate` → `apps/web`. 역방향 import 금지.
- 워크스페이스 의존은 `"workspace:*"` 로 적는다.
- 패키지 사이는 패키지 이름(`@crossfate/axes`)으로, 패키지 안은 상대 경로로 부른다. 확장자(`.js`)를 붙이지 않는다.
- `apps/web` 안은 `@/` 별칭을 쓴다(`@/lib/store`, `@/components/ShareBar`).
- 예외: 운영자가 `node apps/web/scripts/ops/<이름>.ts` 로 직접 읽는 ops 스크립트 그래프(진입 스크립트와 `ops-cli.ts`·`ops-store.ts`, 그 안에서 값으로 가져오는 `server/time.ts`·`server/purchases/purchase-rules.ts`·`server/metrics/unopened-rate.ts`)만 상대 import 에 `.ts` 확장자를 붙이고 `@/` 를 쓰지 않는다. Node 가 확장자 없는 상대 경로와 `@/` 별칭을 못 읽기 때문이다. 타입만 가져오는 import 는 Node 가 지우므로 `purchase-rules.ts` 는 기존 모양 그대로 둔다. 위 `.js` 금지 규칙은 그대로다. `.ts` 확장자 import 를 쓰는 파일은 모두 Next 의 import 그래프 밖이라 번들러에 걸리지 않는다.
- import 묶음 순서(관찰): 프레임워크(`next`, `react`) → `@crossfate/*` → `@/app` → `@/components` → `@/lib`. 묶음 사이에 빈 줄을 둔다.
- 타입만 가져올 때는 `import type` 을 쓴다.
- `packages/engines` 에 외부 의존성을 더하지 않는다(의존성 0 이 설계 전제).
- 운영 서버 코드에서 `node:fs` 를 쓰지 않는다(Workers 에 없다). `node:crypto` 대신 Web Crypto 를 쓴다. 예외는 로컬 전용 `lib/db/file.ts` 와, 공유 이미지의 그림과 글꼴을 자기 주소에서 못 받을 때만 파일을 읽는 `lib/design/type-art-server.ts`·`server/newyear/kit.ts`·`server/newyear/og-fonts.ts` 다.
- TypeScript: `tsconfig.base.json` 이 `strict`, `noUncheckedIndexedAccess`, `moduleResolution: Bundler` 를 켠다. 배열 접근 뒤 `!` 를 쓰는 곳이 있다(`parts[0]!`).
- 스타일: Tailwind 4. 색과 글꼴은 `apps/web/app/globals.css` 의 `@theme` 토큰을 `var(--color-*)` 로 부른다(`text-[var(--color-muted)]`). 갈림은 붉은 계열(`--color-split`), 합의는 푸른 계열(`--color-consensus`), 다수는 `--color-majority`. 글꼴은 Noto Sans KR(본문), Gowun Batang(제목).
- 여러 화면이 함께 쓰는 부품은 `apps/web/components/ui/` 에서 가져다 쓴다. 조각은 `Patch`·`PatchGrid`(링크가 누름을 스스로 다루면 `patchClass`), 버튼은 `Button`, 입력칸은 `Field`(직접 그리는 칸은 `FIELD_CLASS`·`FIELD_ERROR_CLASS`), 선택지는 `choiceClass()`, 화면 틀은 `PageFrame` 이다. 버튼 조합을 화면에 다시 적거나 지운 옛 부품을 부르면 `lib/__tests__/uiTokens.test.ts` 가 잡는다.
- 키보드 초점 표시는 `globals.css` 의 기본 층이 링크·버튼·접힘에 한 번에 준다. 컴포넌트마다 `focus-visible:outline-*` 를 다시 적지 않는다. 입력 오류는 `aria-invalid` 로 표시하면 `FIELD_CLASS` 테두리가 붉어진다.

## 5. 테스트 규약

- 단위 테스트 위치: 각 패키지 `src/__tests__/`(엔진은 `src/lunar/__tests__/` 도), 웹은 `apps/web/lib/__tests__/`. 루트 `vitest run` 이 `@` 별칭만 둔 `vitest.config.ts` 로 모든 `*.test.ts` 를 모은다.
- 통합 테스트 위치: `scripts/smoke.mjs`. Playwright 로 시스템 Chrome 을 먼저 띄우고 없으면 playwright 가 받아둔 브라우저로 물러선다. 랜딩부터 궁합·결제까지 사람이 누르는 순서대로 본다. 검사는 `check("한국어 이름", 통과여부)` 로 적는다.
- 네이밍 패턴: `describe` 는 대상 명사구("교차 판정 우선순위"), `it` 은 동작을 한국어 문장으로 적는다("같은 입력이면 같은 결과가 나온다", "소수가 강하게 반대하면 다수가 아니라 갈림이다"). 테스트 위에 왜 이 검사가 있는지 주석을 단다.
- 설계 약속을 테스트로 못박는다:
  - 개수: 소축 19개, 규칙 64개, 참여 4체계 소축 13개·3체계 4개·0체계 2개, 궁합 축 6개, 유형 이름 32개
  - 결정론: 같은 입력이면 같은 판정·같은 프로필, 궁합은 순서를 바꿔도 같은 점수
  - 알려진 값: 만세력 기준일, 입춘 경계, 설날·추석·윤달, 수비학 생명수
  - 화면 문구: 금지어, 조사, 호칭(7번 섹션의 표)
  - 문서와 동작의 일치: 자주 묻는 질문의 음력 답이 실제 동작과 맞는지, 그림 해시가 파일과 맞는지
- 문구 버그를 고치면 문제 사례 하나가 아니라 모든 조합을 도는 검사를 더한다(예: 유형 32개의 모든 짝에서 조사).
- 연기 테스트에는 설계에서 약속한 것을 넣는다(결과 주소에 생년월일이 없는지, 시간을 모를 때 정밀도가 떨어진다고 밝히는지, 열기 전 궁합 점수가 안 보이는지).
- 저장소·런타임·자산을 바꾸면 로컬(Node)과 workerd 프리뷰 둘 다에서 연기 테스트를 돌린다(최근 커밋의 관례).
- 시험 위치와 게이트: 로컬 무인 게이트와 CI `CIC-0001` 은 `corepack pnpm test --exclude '**/acceptance/**'` 로 경로에 `acceptance` 가 든 파일을 뺀다. 반드시 돌아야 하는 단위 시험(예: 문체 위반 0 검사)은 경로에 `acceptance` 가 없는 곳에 둔다. 인수 시험 경로에 두면 게이트가 green 이어도 돌지 않는다.
- 모노레포 모듈 대체: 루트 `node_modules` 에는 `server-only` 와 `next` 가 없고 `apps/web` 에만 있다. `server-only` 를 import 하는 파일을 시험이 부르면 `vi.mock("server-only", () => ({}))` 한 줄로는 풀리지 않는다. 원문 형 줄과 함께 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 도 건다(`@` 가 `apps/web` 이다). `next/headers`·`next/navigation` 같은 `next/*` 도 `@/node_modules/next/headers.js` 꼴로 바꾼다.
- `connection()`: 홈이나 페이지 요소를 직접 부르는 시험은 `next/server` 의 `connection()` 이 요청 범위 밖에서 던지므로 `vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }))` 로 바꾼다(`integration_test/acceptance/global-launch/support/render.ts` 의 `nextServerConnection` 이 같은 값이다). 형제 시험 파일에 있는 `server-only`·`connection` 대체 줄을 새 시험 파일에 빠뜨리면 실패한다.
- 연쇄 인수 시험을 두지 않는다(2026-12-14 결정): 앞 증분 인수 시험 디렉터리나 묶음 전체를 자식 vitest 로 다시 돌려 「실패 0」 을 요구하는 시험은 만들지 않는다. 그 디렉터리들은 CI `CIC-0002` 가 이미 돌아 같은 실패를 두 번 세고 실행 시간만 늘린다(한 파일이 20~30분). 앞 증분이 green 인지는 `CIC-0002` job 결과로 본다. 이 결정으로 지운 시험: `TC-ko-omikuji-2026-11-009`, `TC-epic-20261119-i3-001`·`002`, `TC-epic-20261104-034`, `TC-svg-css-8-280ms-010`, `TC-three-js-bucket-011`, `TC-epic-20261116-i4-004` 의 자식 실행 몫, `TC-epic-20261122-009` 의 묶음 실행 몫.
- 기대값 변경 원장 시험의 창: 「기준 커밋 B 뒤 바뀐 인수 시험이 모두 목록에 있다」 꼴은 B 부터 그 에픽이 main 에 병합된 커밋까지만 본다. 뒤 에픽의 변경까지 요구하면 다른 에픽이 시험을 고칠 때마다 red 가 된다(`integration_test/acceptance/epic-20261116-i4/acceptance-baseline.test.ts`).
- 실험실 측정: 성능 수치(LCP 등)를 기준 판과 견주는 인수 시험은 `ACCEPTANCE_LAB=1` 일 때만 돈다. CI 호스티드 러너는 공유 vCPU 라 수십~수백 ms 차이를 가를 수 없다(2026-12-14 `TC-three-js-bucket-003` 이 중앙값 차 888ms 로 red). 조용한 기기에서 손으로 돌린다.
- 시간·애니메이션 시험의 가짜 시계: `vi.useFakeTimers` 를 실제 시각에 켠 뒤 `vi.setSystemTime` 으로 과거로 돌리지 않는다. fake-timers 는 `requestAnimationFrame` 을 설치 시각 기준 16ms 격자에 맞춰서, 시계를 과거로 돌리면 다음 프레임이 16~31ms 뒤로 밀리고 그 값이 실제 시각의 ms 에 따라 달라진다. `vi.useFakeTimers({ now: T0, toFake: [...] })` 로 처음부터 기준 시각에 켠다(`test/acceptance/svg-css-8-280ms/support/kit.ts` 의 `openDrawWorld`).
- 커버리지 목표: TBD — 커버리지 설정이 없다. 목표를 정할지 확인해야 한다.
- 단위 테스트가 닿지 않는 곳(연기 테스트로만 확인): `apps/web/components/*`, `apps/web/app/**`(페이지·공유 이미지·서버 액션), `apps/web/lib/db/d1.ts`, `apps/web/lib/purchase.ts`, `packages/narrate/src/fortune.ts`, `packages/narrate/src/premium/luckReport.ts`. `db.test.ts` 는 파일 저장소만 검사한다.

### 고치면 함께 깨지는 시험

고친 자리에서 먼 시험이 떨어질 때가 많다. PR 을 올리기 전에 아래에서 해당하는 줄을 먼저 돌린다. 기준을 다시 만들었으면 바뀐 곳을 눈으로 본다. 그 시험 파일의 머리 주석 끝에 「골든 대체」 와 까닭을 적는다.

| 고친 것 | 떨어지는 시험 | 기준을 다시 만드는 법 |
|---|---|---|
| 공통 부품, 생년월일 폼, 결과·궁합·초대 화면의 모양과 글 | `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, 같은 폴더의 `golden-non-korean.test.tsx`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` | 그 파일만 `vitest run <파일> -u` 로 돌린다 |
| 유형·체계·비교·해설 쪽의 본문 | `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` | 위와 같다 |
| 체계(`/system/`)와 해설(`/guides/`)의 글 | `test/acceptance/crossfate-s3-design-md/indexed-pages.test.ts` | `TEXT_BASE_COMMIT` 을 그 글이 든 커밋으로 올린다 |
| 한국어 유형 글(`apps/web/content/type-pages/type-pages.ko.ts`, `packages/narrate/src/subtypes/`) | `test/acceptance/epic-20261116`·`-i2`·`-i3` 의 `regression.test.ts`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 글을 먼저 커밋한다. 깨끗한 작업 폴더에서 `apps/web/scripts/dump-subtype-regression.ts` 를 돌리고 시험의 `BASE_COMMIT` 을 그 커밋으로 바꾼다 |
| 판정과 궁합 점수 | `test/acceptance/epic-20261115-i2/regression.test.ts`, `test/acceptance/type-variety/regeneration.test.ts` | 코드와 글을 먼저 커밋한다. `READING_REGEN_GOLDEN_BASE` 와 `REGENERATED_BASE_COMMIT` 을 그 커밋으로 올리고 `apps/web/scripts/regenerate-reading-data.ts` 를 돌린다 |
| 결과·궁합의 공유 그림 | `apps/web/test-support/__fixtures__/share-image-baseline.json` 과 견주는 시험 | 이 기기에서 뽑지 않는다. 글자 모양이 기기마다 달라 고정 이미지(linux/arm64) 안에서만 뽑는다 |
| 2027년 달력에 인쇄되는 글(`apps/web/content/calendar/copy/`) | `apps/web/scripts/calendar/__tests__/calendar-files.test.ts` | `calendar:files` 로 PDF 를 다시 만든다. 구글 글꼴을 내려받으므로 먼저 허락을 받는다. 화면에만 쓰는 `more` 의 글은 상관없다 |
| 첫 화면 시험 여섯 파일 | `type-intro-pages-32` 의 시험 | `integration_test/acceptance/type-intro-pages-32/support/constants.ts` 의 `HOME_TEST_BLOBS` 를 `git hash-object <파일>` 값으로 바꾸고 까닭을 적는다 |
| 부품과 함수의 공개 이름과 인자 | `apps/web/test-support/__tests__/` 의 `*-exports.test.ts` | 이름을 정한 결정이 바뀐 것인지 먼저 본다 |
| 번역 파일(`apps/web/i18n/`) | `scripts/i18n/check-locale.test.mjs` | 아홉 언어의 열쇠와 자리 표시와 태그를 한국어와 맞춘다. 닫아 둔 언어도 채운다 |
| 저장 함수(`apps/web/lib/store.ts`) | 저장을 흉내 내는 대역을 쓰는 인수 시험 | 대역을 함께 고친다. `integration_test/acceptance/open-to-unlock/support/page-env.ts`, `integration_test/acceptance/seo-geo-aeo/fixtures/private-pages.ts`, `apps/web/test-support/epic-20261104/forms.ts` 에 있다 |

- 기준 커밋을 해시로 가리키는 시험이 있다. 그 커밋이 main 에 남아야 하므로 PR 을 스쿼시하지 않는다.
- 타입 검사는 루트에서 `corepack pnpm typecheck` 로 돌린다. `apps/web` 만 보는 `tsc` 는 `packages/` 의 시험 파일을 보지 않는다.
- 인수 시험이 도는 동안 같은 폴더에서 `cf:build` 를 돌리지 않는다. 둘이 같은 `.next` 를 써서 시험이 떨어진다.

## 6. 커밋·PR 규약

- 커밋 메시지 패턴: `<type>: <한국어 요약>`
  - type: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`. 앱을 고친 커밋은 `fix(web):` 처럼 자리를 괄호로 붙인다.
  - 요약은 짧은 명사형으로 끝낸다: "~바꿈", "~고침", "~넣음", "~옮김", "~하게 함", "~추가".
  - 본문: 2026-09-14 부터는 `- ` 목록으로 쓴다. 무엇이 문제였는지(겪은 증상) → 무엇을 바꿨는지(파일 이름을 앞세움) → 어떻게 확인했는지 순서다. 목록 문장은 "~했음", "~함" 으로 끝낸다. 그 전 커밋은 "~다" 체 문단이었다.
  - 본문 끝에 검증 결과를 숫자로 적는다: "단위 N개와 브라우저 흐름 M개가 통과한다", "로컬과 workerd 프리뷰 모두 61개 통과".
  - 운영자 결정이 이유면 그렇다고 적는다("운영자 결정: ...").
  - 모든 커밋 끝에 `Co-Authored-By:` 트레일러가 있다.
- PR 템플릿 위치: 없음.
- 머지 정책: 가지에서 PR 을 올리고 `CIC-0001` 이 통과하면 머지 커밋으로 합친다. 스쿼시하지 않는다.

## 7. 글로벌 컨벤션과의 차이

| 항목 | 글로벌 | 이 프로젝트 | 근거 |
|---|---|---|---|
| 사용자 노출 문자열 | `korean-writing-style.md` 는 제품 UI 문구를 대상에서 빼고 l10n 소관으로 둔다 | 한국어 단일 서비스라 l10n 체계가 없다. 문구가 `packages/narrate`, `apps/web/lib/*`, 컴포넌트에 직접 있다. 아래 「사용자 노출 문구 규약」을 따른다 | `apps/web/app/layout.tsx`(`lang="ko"`), `packages/narrate/src/copy/` |
| 영문·코드 낱말 뒤 조사 | 글로벌 문체 문서에 규칙 없음 | 최근 커밋·README·주석은 한 칸 띄운다("D1 은", "`curl` 로", "`getCloudflareContext` 는"). 초기 커밋에는 붙여 쓴 예("engines와")도 있다 | 커밋 `28c9258`, `c03e4dc`, `README.md` |
| 산문 속 수 | 글로벌 문체 문서에 규칙 없음 | 문장 속 개수는 고유어 수로 쓰는 경향("서른두 가지", "여섯 가지", "여덟 구간"). 값·가격은 숫자("1,000원") | `README.md`, `packages/narrate/src/products.ts` |

### 사용자 노출 문구 규약

원칙은 하나다. 읽는 사람은 몇 개 체계가 갈렸는지가 아니라 자기 재물과 연애가 어떤지를 보러 온다. 교차 비교는 결과를 만드는 방법이라 접힘 안에 둔다.

내부 용어 금지. 테스트가 막는 낱말:

| 표면 | 금지어 | 지키는 테스트 |
|---|---|---|
| 개인 결과 유형 한 줄·영역 문단·짚어줄 점·조심할 것 | `체계`, `갈림`, `일치`, `축 가운데`, `사주는`, `수비학` | `packages/narrate/src/__tests__/narrate.test.ts` "사용자에게 보이는 문장에 체계 이야기가 새지 않는다" |
| 궁합 총평·등급·이름·조언 | `체계`, `갈림`, `일치`, `사주`, `수비학`, `점성술` | 같은 파일 "총평에 체계 이야기가 새지 않는다" |
| 축별 서술문(`COPY_BOOK`) | `정재`, `편재`, `정관`, `편관`, `식신`, `상관`, `비견`, `겁재`, `정인`, `편인`, `타크사`, `보리완`, `깔라끼니`, `웃사하`, `몬뜨리` | 같은 파일 "서술문에 전문 용어를 쓰지 않는다" |
| 자주 묻는 질문 답 | `정재`, `편재`, `십신`, `타크사`, `아야남사` | `apps/web/lib/__tests__/faq.test.ts` "답변에 전문 용어를 그대로 쓰지 않는다" |
| 결과 겉면(유형 설명·장면, 축 결론·짚어줄 점·갈림 설명·카드 제목, 영역 풀이) | AI 투 표현: `뜻입니다`, `로 봅니다`, `형태예요`, `형태입니다`, `타고났습니다`, `유일한`, `드문 유형`, `이 유형`, `최대의 적`, `관건`, `커리어`, `번아웃`, `능력치`, `협상력`, `다만` | `narrate.test.ts` "걷어낸 표현이 다시 들어오지 않는다" |
| 위와 같은 결과 겉면 | 연결어미 뒤 쉼표(`다가, `, `는데, `, `지만, `, `면서, `, `어서, `, `아서, `, `니까, `, `고, `) | `narrate.test.ts` "연결어미 뒤에 쉼표를 찍지 않는다" |
| 영어 해설 글(제목·요약·짧은 답·본문)과 영어 고정 화면 문구 | 영어 AI 투 표현(대소문자 무시): `unlock your potential`, `embark on a journey`, `delve into`, `in today's fast-paced world`, `it's important to note`, `navigate the complexities`, `harness the power`, `rich tapestry`, `elevate your`, `the stars align` | `apps/web/server/guides/__tests__/guide-copy.test.ts` 의 글마다 도는 "guide copy en/<slug>" 와 "guide copy ui en" |

축 설명(`about`)은 접힌 곳에서 무엇을 보는지 밝히는 말이라 AI 투 검사에서 빠진다. 끝맺음은 다른 화면 문장처럼 해요체다("~봐요"). `badbfcd` 본문에 따르면 궁합·인생 흐름·유료 리포트·안내 문구는 아직 이 기준으로 다시 쓰지 않았고 검사도 그쪽을 보지 않는다.

연결어미 뒤 쉼표 금지는 위 표의 결과 겉면 문구(`packages/narrate` 가 만드는 유형 설명·축 결론·영역 풀이)에만 건다. 결제·법적 고지 원문에는 적용하지 않는다. 법적 뜻을 그대로 옮긴 문장이라 쉼표를 없애려고 고치지 않는다(예: `apps/web/i18n/open-step.json` 의 `anyoneOpensNotice`). `narrate.test.ts` 의 쉼표 검사도 결과 겉면 문구만 훑는다.

영어 문구도 한국어와 같은 원칙을 따른다. 누구에게나 들어맞는 칭찬("unlock your potential"), 서비스가 스스로를 설명하는 말, 경영서 어휘("harness the power", "navigate the complexities"), 별·운명·여정을 주어로 세운 추상 은유("the stars align", "embark on a journey")를 쓰지 않고 사람과 장면으로 쓴다. 표의 영어 목록은 실제 글 문장과 우연히 겹치지 않도록 한 낱말이 아니라 구절만 담는다. "unlock"·"journey" 같은 낱말 하나는 막지 않는다. 검사 코드(`apps/web/server/guides/guide-copy.ts` 의 `EN_AI_TONE_PHRASES`)와 인수 시험(`integration_test/acceptance/seo-geo-aeo/copy-check.test.ts` 의 `EN_AITONE_PHRASES`)이 이 목록을 따로 들고 있어 목록을 바꾸면 셋을 함께 고친다.

- 목록에 없는 내부어도 같다. 우리 지표 이름 대신 사용자가 궁금한 말로 바꾼다: "체계 합의도" → "기운의 세기"(`8c3b7fe`), "판정하지 않는 축" → "정답이 없는 축"(`2b6d1f7`).
- 십신·타크사 궁 이름 같은 전문어는 근거로 쓸모가 있어 접힘 안에만 남긴다.

조사와 호칭:

- 이름을 문장에 넣을 때 조사를 고정하지 않는다. `withJosa(word, "과")` 처럼 받침을 보고 고른다. 한글이 아닌 끝 글자는 받침 없음으로 치고, "으로/로"는 ㄹ 받침이면 "로"다(`packages/narrate/src/josa.ts`).
- 두 이름을 잇는 제목은 `combineTitle` 이 앞말 받침을 본다.
- 닉네임에는 "님"을 붙이고 기본 이름("초대한 사람", "초대받은 사람")에는 붙이지 않는다(`honor`). 궁합의 앞사람은 늘 초대한 쪽이다(`submitMatch` 가 `saveReadingAndMatch(inviterId, …)` 로 저장).
- 동물만 같은 서로 다른 유형은 "닮은 다람쥐"로 묶지 않고 이름을 다 쓴다(`combineTitle`, 테스트 "동물만 같은 다른 유형은 '닮은'으로 묶지 않는다").
- 개인 결과 첫 문장은 "지민님은 ~이에요"에 장면 한 줄을 붙인다. 닉네임이 없으면 "당신은" 같은 주어 없이 한 줄 설명부터 한다. "당신은 ~을 타고났습니다"는 누구에게나 들어맞는 말투라 쓰지 않는다(`badbfcd`, 테스트 "닉네임이 없으면 주어 없이 설명부터 한다").

문장:

- 결론을 한 문장으로 먼저 말하고 부연은 두세 개를 넘기지 않는다(`DirectionCopy`). 영역마다 짚어줄 점은 다섯 개를 넘기지 않는다(테스트).
- 화면 문장은 해요체로 끝맺고 약관 본문(약관·개인정보처리방침·취소·환불 정책 본문)만 합니다체로 쓴다. 한 화면 안에서 두 말투가 함께 나오지 않게 한다. 결제 화면 법 고지의 옛 판처럼 일부러 남긴 합니다체는 `apps/web/lib/copy/haeyo.ts` 의 `HAEYO_ALLOWLIST` 에 출처·키·이유를 적는다. 그 밖의 합니다체는 `apps/web/scripts/qa/haeyo-check.ts` 와 단위 시험이 잡는다.
- 추상어 대신 구체 명사를 쓴다(예: "안전장치" 대신 "고정비를 낮게 잡으라").
- 사람과 장면으로 쓴다. 기운·재물·흐름을 주어로 세운 추상 은유를 쓰지 않는다. 말할 때마다 "대신·다만"으로 반대편을 붙여 달래지 않는다(`badbfcd`).
- 같은 틀을 찍어내지 않는다. 유형 설명 32개는 "사람" 또는 "쪽"으로 끝나고 유형마다 장면(`scene`) 한 줄이 붙는다. 예전처럼 모두 "~기운"으로 끝나면 찍어낸 티가 난다(테스트가 지킨다).
- "이건 조심하세요" 카드 제목(`splitTitle`)은 축 이름("에너지 방향") 대신 생활어("사람 만난 뒤의 방전")로 쓴다(테스트 "카드 제목이 축 이름과 다르다").
- 한 화면에서 같은 장면이나 같은 낱말이 되풀이되지 않게 영역 풀이·축 문구·카드의 장면을 서로 가른다.
- 참고한 서비스의 표현을 그대로 옮기지 않는다.
- 무엇을 가리키는지 안 보이는 "데·자리·쪽"으로 문장을 잇지 않는다. "잘 맞는 데, 부딪히는 데"는 무엇이 부딪히는지 읽히지 않았다. 궁합 항목은 "잘 맞는 부분 / 부딪히는 부분"으로 부른다.
- 한자어를 피하려고 사람들이 쓰지 않는 말을 만들지 않는다. 고친 예: "열 해" → "10년", "값을 받다" → "돈을 받다"(약관은 "요금을 받다"), "지키는 별" → "수호성", "같은 짜임" → "같은 구성", "선제·내재" 같은 축 양끝 이름 → "먼저 움직이기·담아 두기".
- 조각을 이어 붙이는 틀(`{topic}`, `{title}`, `{side}`)은 모든 조각을 넣어 읽어 본다. "누가 앞에 설지인데"처럼 절이 명사 자리에 들어가면 깨진다.
- 영역은 성격 → 애정 → 직업 → 재물 → 시기 순서로 늘어놓는다. `packages/axes/src/definitions.ts` 의 `DOMAINS` 배열이 막대와 영역 풀이 순서를 정한다. 결과 화면·유형 페이지·유료 인생 흐름 카드는 순서 목록을 따로 들고 있어 함께 고친다(2026-09-26 사용자 결정, ADR-0005).

사실만 쓴다:

- 없는 기능, 아직 안 되는 것을 된다고 쓰지 않는다. 구현 여부가 바뀌는 문답은 테스트로 동작과 맞춘다(음력 문답).
- 돈 받는 상품 설명은 표시·광고 기준을 받는다(`3ac6a72` 에서 없는 "이미지로 저장"을 뺌).
- 결제 수단이 없으면 없다고 밝힌다(`paymentAdapter().notice`). 사업자 정보가 비어 있으면 비어 있다고 밝힌다(`apps/web/lib/legal.ts`).
- 받지 못한 입력(시간·성별)은 무엇이 왜 빠졌는지 밝힌다.
- 체계 해설에는 그 체계가 보지 못하는 것도 함께 적는다.
- 건강·의료·투자 조언으로 읽힐 표현을 쓰지 않는다. 모든 페이지 하단에 오락 목적 안내를 둔다.
- 디지털 콘텐츠는 열람하면 청약철회가 제한된다는 것을 결제 전에 밝힌다.
- 해설 글(`apps/web/content/guides/`)이 우리 서비스의 동작을 말할 때는 코드와 대조한다. 틀리기 쉬웠던 사실 셋:
  - 서비스 이름은 화면에 나오는 대로 쓴다. 한국어는 "교차운세", 영어는 "Crossfate" 다(`apps/web/i18n/en/ui.json` 의 `brand`).
  - 출생 장소는 선택 입력이다. 장소가 없으면 서울 좌표와 시간대로 계산한다(`apps/web/lib/parse.ts` 의 `SEOUL`). "장소가 있어야 계산된다"고 쓰지 않는다.
  - 태국 점성술은 태어난 요일에서 출발한다. 수요일을 낮과 밤으로 나눠 여덟 요일로 본다(`packages/engines/src/thai/data.ts`).
- 해설 글 본문은 여섯 가지 블록(`heading`·`paragraph`·`compare`·`table`·`link`·`sources`)으로 쓴다(`apps/web/server/guides/guide-types.ts`). 표는 네 열까지이고 줄마다 칸 수가 머리와 같다. `link` 의 `to` 는 공개 쪽 등록표의 열쇠다. 그 언어에 쪽이 없으면 링크가 그려지지 않으니 글은 링크 없이도 뜻이 통하게 쓴다. `sources` 는 글마다 하나이고 맨 끝이다. `guide-validate.ts` 와 그 시험이 막는다.
- 해설 글 목록 아래의 주제 묶음은 `apps/web/server/guides/guide-topics.ts` 에 등록표 열쇠로 적는다. 설명은 그 쪽이 이미 쓰는 글에서 가져온다.

### 문구 파일 위치

- 화면 문구 틀은 `apps/web/i18n/<언어>/` 의 `ui.json`·`faq.json`·`systems.json`·`compares.json` 에 둔다. 한국어 기준본이 곧 타입이라(`apps/web/i18n/messages.ts`) 다른 언어 파일에 빠진 키가 있으면 타입 검사가 걸린다. `ui.json` 에 키를 더하면 언어 아홉 개의 파일을 함께 고쳐야 한다.
- 자기 칸 글은 한국어를 `packages/narrate/src/birth-cell/` 의 코드에, 다른 다섯 언어를 `birth-cell/locales/<언어>.json` 에 둔다. 아홉 언어 공통 키를 견주는 `packages/narrate/src/locales/` 와 따로 둔 자료다. 고치면 `birth-cell-locales.test.ts` 가 언어마다 4,392개를 모두 엮어 빈 글·한글 섞임·겹치는 이름·길이를 본다. 여섯 언어가 함께 실리므로 `"use client"` 컴포넌트에서 가져오지 않고 엮은 글만 넘긴다.
- 1,000원 소원지의 글은 한국어에만 있어 `apps/web/content/wish/copy.ko.json`(화면)과 `lines.ko.json`(미리 지어 둔 서른아홉 문장)에 둔다. 다른 언어로 옮기지 않는다. 미리 지은 문장은 읽지 않고 바로 펴지므로 고치면 `server/wish/__tests__/text-rules.test.ts` 를 돌린다.
- 결과 세부형 문장·유형 화면 네 체계 풀이·해설 글은 자료가 있는 언어에만 나온다. 언어를 더하는 자리는 세 곳이다. 결과 문장은 `packages/narrate/src/rich/data/<언어>/` 여섯 파일과 `RICH_LOCALES`, 유형 화면은 `apps/web/content/type-pages/type-pages.<언어>.json` 과 `TYPE_PAGE_LOCALES`, 해설 글은 `apps/web/content/guides/translations.<언어>.json` 과 `GUIDE_LANGS` 다. 이름을 적으면 타입 검사가 빠진 등록 줄을 짚는다. 메뉴·언어 이동·사이트맵·hreflang 은 이 목록을 읽어 따라온다. 시험은 `rich-locales.test.ts`·`type-page-locales.test.ts`·`guide-translations.test.ts`·`result-locale-parity.test.ts` 가 언어마다 돈다.
- 한두 언어(한국어·영어)에만 필요한 새 문구는 `i18n/<언어>/` 폴더나 `ui.json` 에 넣지 않는다. 언어를 키로 삼은 단일 JSON(`apps/web/i18n/privacy-ga4.json`·`apps/web/i18n/result-layout.json`)이나 컴포넌트 옆 `messages.ts` 상수(예: `apps/web/components/reactions/messages.ts`)에 둔다.

### UX Key

화면 요소에 다는 `data-ux-key` 값이다. 꼴은 `ux.<에픽>.<화면 번호>.<요소>` 다(예: `ux.global_launch.04.pay_error`).

- Key 는 명세 문구의 접두가 아니라 코드가 실제로 쓰는 값에 맞춘다. 결제 화면 04 에 `ux.open_to_unlock.04.consent_checkbox`·`pay_button`(`apps/web/components/open-step/CheckoutOpenStepBlock.tsx`)과 `ux.global_launch.04.pay_error`(`uxKeyGL`, `apps/web/components/premium/CheckoutForm.tsx`·`apps/web/components/global-launch/CheckoutPayFlow.tsx`)가 함께 있다. 결제 진행·실패 Key 를 task 문구의 `open_to_unlock` 접두로 맞추면 앱이 쓰는 `global_launch` 와 어긋난다.
- Key 는 화면이 지금 실제로 그리는 컴포넌트에 단다. 결제 폼을 `SaleCheckoutForm` 으로 바꿨는데 Key 가 옛 폼에만 남은 적이 있다. 컴포넌트를 바꾸거나 병합 충돌을 풀 때는 Key 를 새 요소로 옮기고 Key 가 유지되는지 보는 시험을 한 건 더한다.

### 코드 주석

- 한국어 "~다" 체로 쓴다. 무엇을 하는지보다 왜 그렇게 했는지, 무엇이 깨졌었는지를 적는다(예: `lib/db/file.ts` 의 `turbopackIgnore` 주석).
- 설계 결정 번호(ADR)를 인용할 때는 어느 저장소 것인지 밝힌다. 이 저장소의 `docs/adr/` 는 ADR-0001~0005 이고 Product 저장소(`~/Product/crossfate/decisions/adr/`)에도 0001 부터 시작하는 다른 ADR 이 있어 번호가 겹친다. 예를 들어 `apps/web/server/open-step/open-report.ts` 주석의 「ADR-0001 6절」은 Product 의 `0001-open-step-server-gate` 이고 이 저장소의 ADR-0001(Cloudflare Workers + D1)이 아니다. 「저장소 ADR-0005」, 「Product ADR-0007 6절」처럼 쓴다.
- 한자어 대신 쉬운 우리말을 쓰는 경향이 뚜렷하다: "열쇠"(key), "표"(table), "물러선다"(fallback), "연기 테스트"(smoke test), "이름씨·꾸밈말".

## N. Notes

### 근거

- 명명·구조: `packages/*/package.json`, `packages/*/src/index.ts`, 파일 목록(`find`), `apps/web/next.config.ts`, `apps/web/lib/artVersion.ts`, `apps/web/.gitignore`, `.gitignore`
- 임포트: `packages/**/*.ts`, `apps/web/{app,components,lib}/**` 파일마다 import 대상을 읽은 결과, `apps/web/app/actions.ts`·`apps/web/app/result/[id]/page.tsx`(묶음 순서), `tsconfig.base.json`, `apps/web/tsconfig.json`, `apps/web/app/globals.css`, `apps/web/app/layout.tsx`
- 테스트: `packages/{engines,axes,match,narrate}/src/__tests__/*.test.ts`, `packages/engines/src/lunar/__tests__/lunar.test.ts`, `apps/web/lib/__tests__/{db,faq,parse,typeArt}.test.ts`(describe·it 이름, import), `scripts/smoke.mjs`, 루트 `package.json`(`vitest run`), vitest 설정 파일 부재
- 문구: `packages/narrate/src/{josa,matchProfile,products,types}.ts`, `packages/narrate/src/__tests__/narrate.test.ts`(금지어), `apps/web/lib/__tests__/faq.test.ts`, `apps/web/lib/purchase.ts`, `apps/web/lib/legal.ts`, `apps/web/app/invite/[id]/page.tsx`, `apps/web/components/InviteLink.tsx`, 설계 스펙 12절
- 커밋: `git log` 33개 전체 제목·본문(`5cf5aaf` ~ `badbfcd`), `badbfcd` 의 `narrate.test.ts` diff(AI 투 검사), `git log --merges`(0개), `git branch -a`
- 글로벌: `~/.ai-config/stacks/` 목록, `~/.ai-config/templates/_conventions.md`, `~/.ai-config/templates/_frontmatter.md`
