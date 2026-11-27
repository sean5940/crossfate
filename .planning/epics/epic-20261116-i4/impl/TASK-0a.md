<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: epic-20261116-i4
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/tasks/TASK-0a.md
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0053 확인 항목을 답하고 기준 파일 둘을 B 에서 뽑으며 유형 페이지 문장 원천을 다섯 절로 넓힌다

## 판정 요약

**멈춤 조건 판정(V5, 계획 시점).** (1) 해당 없음으로 본다: 영역마다 문장 7개·절 5개라 위치 예상이 로캘마다 1050이다. (2) 해당 없음: 결과 공용 문장은 유형 페이지와 같은 `domainCopy` 자료이고 순번은 slot 이다(답 2). (3) 셈 필요: 앞 증분 값은 0이다(답 3). (4) 해당 없음: `apps/web/wrangler.jsonc` 20~23행이 crossfate.app 을 묶는다(답 7). (1)·(3)은 batch 1 이 센다.

- 만드는 것: 화면 변화 없이 확인 12개 답·`baseline-red.json`·기준 파일 새 칸과 견줌 함수·공유 그림 기준 모듈과 스크립트와 기준 파일·인수 시험 판정 모듈·다섯 절 원천과 유형 페이지 읽기·스텁 둘·고칠 위치 기록을 둔다.
- 지금 판정할 것(task·ADR 과 다르게 가는 결정):
  1. `followTypePageSentences`·`RESULT_SECTION_TYPE_PAGE_SECTION` 은 `apps/web/server/result-view/follow-type-page.ts` 에 둔다(원문 task 2절: `packages/narrate/src/subtypes/follow-type-page.ts`). `ResultReading` 이 apps/web 타입이라 narrate 가 가져오면 의존 방향(AGENTS.md)을 어긴다.
  2. `shared-sentences.tsx` 는 `apps/web/components/result-layout/` 에 둔다(원문 task 2절: `components/result/`). 그 폴더가 없다.
  3. `apps/web/package.json` 스크립트 둘은 batch 11 로 미룬다(원문 task 2절 batch 3). 덤프 가드가 이 파일 수정을 세어(`dump-subtype-regression.ts` 73~79행) batch 7 덤프가 종료 1이 된다.
  4. `typePageFixTargets` 에 (나) 위치를 더한다. task batch 5 문구에는 없고 ADR 2.1·S4a 덧붙임에 있다.
  5. `TypePageOverlap` 은 B 모양(`text` 칸)을 지킨다. ADR 6절의 `normalized` 로 바꾸면 QA 인수 시험이 읽는 모양이 깨진다.
  6. `diffUndivided` 의 대응표 확장은 안 한다(원문 context 2.3, task 2절 목록에 없음). 미결 사안 1행이다.
  7. 고정 이미지 플랫폼은 linux/arm64 다(계획은 amd64). 이 장비의 amd64 에뮬레이션에서 esbuild 가 SIGSEGV 로 죽어 인수 시험을 돌릴 수 없었다(확인 5·6). CIC-0002 가 같은 해시를 내려면 arm64 Linux 실행기에서 돌아야 한다. TASK-1 이 러너를 정한다.
- 남은 위험: 확인 12개·기준 뽑기 둘·batch 11개를 3600초 한 세션에 못 끝낼 수 있다. 글꼴을 네트워크로 받아 장기 해시가 흔들릴 수 있다(답 5). 해시 칸을 빼면 기존 인수 시험 일부가 red 로 는다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `diffUndivided`·`diffOutsideSubtype` 를 결과 대응표 구획까지 넓힐 주체. TASK-2 가 `followTypePageSentences` 를 채우면 `otherSections.domain_c·d·e` 글이 바뀌어 `--check` 가 걸린다 | 오케스트레이터(TASK-2 계획) | TASK-2 포함 파일에 `subtype-regression.ts` 와 그 시험을 넣는다 |
| CIC-0002 실행기. ci.yml 19행은 맥 자체 러너라고 적고 `container:` 는 Linux 러너에서만 돈다 | TASK-1(인프라) | CIC-0002 만 Linux 러너로 옮기거나 `container` 없이 래퍼만 쓴다(`gh variable list` 로 `CI_RUNNER` 확인) |
| 공유 그림 글꼴 네트워크 받기(렌더 코드는 안 건드린다) | 오케스트레이터 | 두 번 뽑기가 같으면 그대로 간다. 흔들리면 글꼴 고정 task 를 따로 둔다 |

## 1. 가정·전제

- A1: B 는 `337c2cf950f42954e3fd8a2714425a2984e5fd05` 다. 실행 시점에 `git merge-base HEAD origin/epic/epic-20261116-i4` 로 다시 구한다.
- A2: 고정 Node 는 `.nvmrc` 의 `22.23.4` 다. 판이 다르거나 docker 가 안 돌면 `BLOCK_REASON=needs_human` 으로 멈춘다.
- A3: 가드는 `git diff --name-only --diff-filter=MDR <B> -- apps packages` 로 기존 파일 수정·삭제를 센다. 새 파일은 안 센다. 예외는 `isGuardExempt`(덤프 스크립트·그 시험·`apps/web/test-support/`)뿐이다. batch 2~7 은 이 경로와 새 파일만 고친다. `subtype-plain-renderer.ts`·`subtype-type-page-meta.ts` 는 예외 밖이라 Key 뽑기를 새 파일로 둔다.
- A4: batch 2 에는 narrate 의 새 타입이 없다. `subtype-regression.ts` 안에 같은 이름의 지역 `TypePageSection`·`TYPE_PAGE_SECTIONS` 를 두고 batch 8 이 narrate 것으로 바꾼다.
- A5: 기준 파일의 다섯 절 값은 `typeDomainBody`(`apps/web/server/type-pages/type-page-content.ts` 67~75행)로 뽑는다. 영역은 성격 A·애정 C·직업 D·재물 B·흐름 E 이고 쪽은 `DOMAIN_ORDER`(`page.tsx` 100~106행) 규칙이다. `buildSubtypeRegression` 안에서 동적으로 가져온다.
- A6: 공유 그림 기준은 `docker run --rm --platform linux/arm64` 로 뽑는다(판정 7, 계획 때는 amd64 였다). 저장소는 읽기 전용으로 마운트하고 컨테이너 안 `/work` 로 복사해 `corepack pnpm install --frozen-lockfile` 을 돈다(호스트 `node_modules` 는 darwin 바이너리). 복사에서 `node_modules`·`.git`·`.worktrees`·`.next`·`apps/web/.data`·`apps/web/.dev.vars` 를 뺀다.
- A7: `OWN_EPIC_DIR`(`subtype-regression.ts` 50행)는 안 바꾼다. `changedAcceptanceTests` 가 두 모듈에 생기나 모듈이 달라 충돌하지 않는다.
- A8: qmd 가 끊겨 Grep·Read 로 탐색했다(출처 `read`).

**계획 답(코드를 읽어 낸 답).** 실행 뒤 확정 값은 6절 확인 기록에 적는다.

- 답 1(셈 필요): `TYPE_PAGE_FIXES_KO`·`_EN` 은 `{}` 라 i3 이 넣은 칸은 0이다(각 파일 8행). 문장은 영역마다 7개이고 쪽이 둘이다. 절마다 224 위치에서 첫 위치 14개를 빼면 210이고 다섯 절이면 로캘마다 1050이다(앞 증분 두 절 420 과 맞는다).
- 답 2(코드로 판정): 애정·직업·흐름 절은 `domainCopy(영역, 쪽, locale)` 을 읽는다(`page.tsx` 126~130행). 결과 영역 구획도 같은 `domainCopy` 로 제목줄 slot 0·설명 slot 1(`sentence-sources.ts` 60·61행)·짚을 점 slot 2+i(`profile.ts` 281~284행)를 만든다. 같은 자료이고 순번은 slot 이다. 쪽 규칙은 `typeKeyOf`(`packages/axes/src/keys.ts` 66~77행)와 `DOMAIN_ORDER` 가 같다. 공용 문장 구획 id 는 `personality_features`(`assemble.ts` 29행)·`domain_c`·`domain_d`·`domain_b`·`domain_e`(`result-reading.ts` 37~42행)다. 값: `{ personality_features: "personality", domain_c: "love", domain_d: "career", domain_b: "wealth", domain_e: "flow" }`. 나머지 구획은 뺀다.
- 답 3(셈 필요): 앞 증분 확인 7 은 604명 표본(`syntheticSample604()`)에서 `subtype-trait` 290·`axis-only` 311·`undivided` 3 이고 나눌 수 없는 대유형 반응 항목 중 유형 단위 성격 문장 항목이 0이었다. 반응 항목은 특징 앞 3~4개(`reaction-items.ts` 18~25행)라 소축 문장이 앞선다.
- 답 4: B 에 셋 다 있다. `typePageUxKey`(`apps/web/server/type-pages/ux-key.ts` 61행)·`diffTypePageMeta`(`subtype-regression.ts` 378행)·`typePageMeta` 칸(같은 파일 96·491~496행).
- 답 5(글꼴): 공유 그림 둘(`apps/web/app/[locale]/result/[id]/opengraph-image.tsx` 91행·`match/[id]/opengraph-image.tsx` 126행)은 `ImageResponse` 에 `fonts` 를 안 준다. 시스템 글꼴과 저장소 글꼴 파일을 안 읽는다. next/og 가 패키지 `Geist-Regular.ttf` 를 쓰고(`next/dist/compiled/@vercel/og/index.node.js` 21438~21451행) 한글은 `fonts.googleapis.com` 에서 Noto Sans KR 을 실행 중 받는다(21320~21361행). 그래서 컨테이너가 바깥 네트워크로 나가야 한다. 이미지는 `node:22.23.4-bookworm`이고 digest 는 batch 1 이 적는다. docker 는 이 장비에서 돈다(사용자 확인).
- 답 6(셈 필요): batch 1 지시 2번.
- 답 7: `apps/web/wrangler.jsonc` 20~23행 최상위 `routes` 가 `crossfate.app`·`www.crossfate.app`(`custom_domain: true`)이다. 운영 반영 끝 시각은 쓴다: `apps/web/scripts/release/records.ts` 94행이 `deployed.prodLiveAt` 을 적고 `promote-stage.ts` 140행·`run.ts` 349행이 값을 찍는다.
- 답 8: 하네스 로컬 CI(`~/.ai-config/scripts/ultra/gate_verify.sh` 283행)는 `ultra.config.json`(worktree 에 없는 로컬 파일)의 `gates` 를 `eval` 로만 돈다. workflow `container` 를 안 따르므로 로컬은 래퍼 `test:share-image:linux` 만 쓴다. CIC-0002 `runs-on` 은 `${{ vars.CI_RUNNER || 'ubuntu-latest' }}` 이고 ci.yml 19행 주석은 맥 자체 러너라고 적는다. `container` 는 Linux 러너만 돈다. 변수 값과 러너 CPU 는 못 봤다(워커가 `gh variable list`·`uname -m` 으로 확인). **권고 플랫폼은 linux/amd64.** ci.yml 이 가리키는 Linux 러너는 폴백 `ubuntu-latest`(x64)뿐이고 수리 기록에 amd64 받기 확인이 있다. `sharp` 바이트는 플랫폼마다 달라 CI 와 맞춰야 한다. 이 장비는 arm64 라 에뮬레이션으로 뽑아 느리다. 불안정하면 arm64 digest 로 가고 TASK-1 이 arm64 Linux 러너를 정한다.
- 답 9: 절 제목은 `domainCopy` 의 `title` 이고 쪽과 무관하다(`locales/{ko,en}/domains.json` 5·31·57·83·109행). ko: 성격 설명·애정운·직업운·재물운·운의 흐름. en: Your nature·Love·Career·Money·How your luck unfolds. 화면 순서는 성격·애정·직업·재물·흐름이다.
- 답 10: 결과 구획 본문 컴포넌트는 `apps/web/components/result-layout/SectionSentences.tsx` 다. `section_sentence` 줄은 15~21행 `sentence()` 가 그린다. `shared-sentences.tsx` 는 같은 폴더에 둔다.
- 답 11: 운영 `birthPageElement` 는 `apps/web/components/start-intent/birth-flow.ts` 32~37행 `(locale: AppLocale, searchParams?: Record<string, string>)`. 시험 도움 쪽은 `apps/web/test-support/epic-20261104/forms.ts` 39행 `(locale, opts?: { start?: string })`. `checkoutPageElement` 는 `apps/web/test-support/epic-20261104/checkout.ts` 30행 `(input: { product; subjectId; locale; now?; phase? })`. 유형 페이지 컴포넌트는 `apps/web/components/type-pages/`·`page.tsx`·`apps/web/server/type-pages/` 다.
- 답 12: batch 7 뒤 `node -e 'const b=require("./apps/web/test-support/__fixtures__/subtype-regression-base.json");for(const k of process.argv.slice(1))console.log(k,JSON.stringify(b.typePageSentences.ko[k],null,1))' <키 넷>` 으로 낸다(영어는 `.en`). 키(`locales/ko/types.json`): 구름을 딛는 매 `발산-순환-속전-확장-만기`·새벽의 제비 `발산-순환-속전-확장-조기`·안개 속 여우 `축적-순환-속전-확장-만기`·밤의 부엉이 `축적-순환-속전-심화-만기`.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/subtype-regression.ts` | 수정 | 다섯 절·Key·이벤트 칸·해시 칸 제거·새 견줌 | read |
| `apps/web/test-support/__tests__/subtype-regression.test.ts` | 수정 | 거짓 통과·새 칸 꼴 시험 | read |
| `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | 수정 | `emptyBase`(32~47행) 새 필수 칸 | read |
| `apps/web/scripts/dump-subtype-regression.ts` | 수정 | Key 렌더러 감싸기·`--check` 에 Key 견줌 | read |
| `apps/web/scripts/ops/subtype-type-page-ux-keys.ts` | 신규 | 유형 페이지 `data-ux-key` 목록 | read |
| `apps/web/scripts/ops/__tests__/subtype-type-page-ux-keys.test.ts` | 신규 | 추출 함수 시험 | read |
| `apps/web/test-support/share-image-baseline.ts` | 신규 | 6절 꼴 네 함수 | read |
| `apps/web/test-support/__tests__/share-image-baseline.test.ts` | 신규 | 환경 일치 네 값 등 | read |
| `apps/web/test-support/acceptance-baseline.ts` | 신규 | 인수 시험 실패·바뀐 시험·목록 판정 | read |
| `apps/web/test-support/__tests__/acceptance-baseline.test.ts` | 신규 | 손 자료 시험 | read |
| `apps/web/scripts/dump-share-image-baseline.ts` | 신규 | `docker run` 호스트 길·컨테이너 길·`--test` | read |
| `apps/web/scripts/ops/__tests__/dump-share-image-baseline.test.ts` | 신규 | 인자·종료 코드·docker 인자 시험 | read |
| `apps/web/package.json` | 수정 | 스크립트 둘(batch 11) | read |
| `apps/web/test-support/__fixtures__/subtype-regression-base.json` | 수정(다시 뽑기) | B 기준 | read |
| `apps/web/test-support/__fixtures__/share-image-baseline.json` | 신규 | 고정 이미지 기준 | read |
| `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 수정 | `BASE_COMMIT`(23행)·새 칸 단언 | read |
| `apps/web/test-support/__tests__/share-image-baseline-pin.test.ts` | 신규 | `share image baseline node pin`·파일 꼴 | read |
| `packages/narrate/src/subtypes/type-page-fixes.ts` | 수정 | 다섯 절 타입·원천·위치·겹침 | read |
| `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | 수정 | 다섯 절 시험·손 자료 타입 | read |
| `apps/web/server/type-pages/type-page-content.ts` | 수정 | 다섯 절 모두 `typePageSentences` 읽기(60·69~73행) | read |
| `apps/web/server/type-pages/__tests__/type-page-five-sections.test.tsx` | 신규 | 다섯 절 읽기 시험 | read |
| `apps/web/server/result-view/follow-type-page.ts` | 신규(스텁) | 대응표 값·읽기 그대로 돌려줌 | read |
| `apps/web/components/result-layout/shared-sentences.tsx` | 신규(스텁) | 키 실제·구간 빈 목록 | read |
| `apps/web/test-support/__tests__/adr-0053-exports.test.ts` | 신규 | 6절 심볼 export 줄(선례 `adr-0049-exports.test.ts`) | read |
| `.planning/epics/epic-20261116-i4/impl/type-page-fix-targets.json` | 신규 | ko·en 고칠 위치(`{ typeKey, section, index }`) | read |
| `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` | 수정 | 읽는 경로(15행)를 i4 기록으로 | read |
| `.planning/epics/epic-20261116-i4/impl/baseline-red.json` | 신규 | B 인수 시험 실패 이름 | read |
| `.planning/epics/epic-20261116-i4/impl/TASK-0a.md` | 수정 | 6절 확인 기록 | read |

**손대지 말 것**: 결과 문장·화면 HTML, 반응 항목·항목 키, 유형 페이지 32장(ko·en)의 글·메타·Key(기록이 빈 동안), `page.tsx`(`apps/web/app/[locale]/type/[slug]/`), `computeAxes`, `SUB_AXIS_IDS`·`TYPE_KEYS`, 공유 그림 바이트·`opengraph-image.tsx`, `selection-base.json`, `type-page-fixes-ko.ts`·`-en.ts` 값, `subtype-sentences.ts`·`data/`, `apps/web/server/result-view/`·`apps/web/components/` 의 기존 파일, `ux-key.ts`, `subtype-plain-renderer.ts`·`subtype-type-page-meta.ts`·`subtype-render-hook.mjs`, `isGuardExempt`·`OWN_EPIC_DIR`, `test/acceptance/`·`integration_test/acceptance/`·`.github/`·`ultra.config.json`, `TYPE_PAGE_FIXES` 문장, CIC-0001 다섯 명령.

### 6절 심볼 상태표(PR 본문에 같은 줄을 옮긴다)

| 심볼 | B 의 자리와 시그니처 | 상태 | 이 task 의 변경 |
|---|---|---|---|
| `typePageUxKey`·`TYPE_PAGE_UX_ELEMENTS` | `ux-key.ts` 61행 `(element: TypePageUxElement): string`·31~53행 21개 | B 에 이미 있음 | 없음 |
| `diffTypePageMeta`·`PINNED_NODE_VERSION` | `subtype-regression.ts` 378행 `(before, after)`·46행 `string` | B 에 이미 있음 | 없음 |
| `typePageSentences` | `type-page-fixes.ts` 96~103행 `(typeKey, section: SubtypeSection, locale, fixes = TYPE_PAGE_FIXES)` | 넓힘 | 절 `TypePageSection`·원천 `typePageBaseSentences` |
| `applyTypePageSentences` | 85~93행 `(shared, locale, typeKey, section: SubtypeSection, fixes = TYPE_PAGE_FIXES)` | 넓힘 | 절 타입만 |
| `typePageFixTargets` | 51~68행 `(locale, sentencesOf = 공용 목록)` | 넓힘 | 다섯 절·(나) 더함 |
| `typePageOverlaps` | 133~188행 `(data?: Partial<TypePageOverlapData>)` | 넓힘 | 다섯 절·`text` 칸 유지 |
| `TypePageFixes`·`TypePageFixTarget` | 26~31행·35~39행 | 넓힘 | 절 키 `TypePageSection` |
| `TypePageSection`·`TYPE_PAGE_SECTIONS`·`typePageBaseSentences` | 없음 | 실제(신규) | 같은 파일 |
| `followTypePageSentences` | 없음 | 스텁(신규) | 읽기를 그대로 돌려줌 |
| `RESULT_SECTION_TYPE_PAGE_SECTION` | 없음 | 실제(신규) | 답 2 의 값 |
| `SHARED_SENTENCES_UX_KEY`·`sharedSentenceRuns` | 없음 | 실제·스텁(신규) | 키 실제·구간 빈 목록 |
| `SubtypeRegressionBase`·`diffTypePageFixes` | `subtype-regression.ts` 78~101행·334~369행 | 넓힘 | 칸 추가·해시 칸 제거·다섯 절 |
| `diffTypePageUxKeys`·`share-image-baseline.ts` 네 함수·`acceptance-baseline.ts` 세 함수 | 없음(`changedAcceptanceTests(base, current)` 는 `subtype-regression.ts` 137행에 따로) | 실제(신규) | 이름 겹침(A7) |

## 3. Commit 로드맵

task 의 batch 1~5 순서를 지킨다. 파일 5개·200줄 한도로 task 단계 2·3·5 를 나눠 11개로 쓴다. batch 2~7 은 운영 파일을 안 고친다. batch 7 전에 batch 8 을 시작하지 않는다. 게이트 한 줄: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i4`. batch 중간은 `--only <시험 파일>` 을 붙이고 커밋 전 마지막은 `--only` 없이 돈다.

| Batch | task 단계 | 제목 | 포함 파일 | 검증 |
|---|---|---|---|---|
| 1 | 1 | 확인 실행·B 인수 시험 실패 목록 | `.planning/epics/epic-20261116-i4/impl/baseline-red.json`, `.planning/epics/epic-20261116-i4/impl/TASK-0a.md` | `grep -c '^- 확인 [0-9]*:'` 가 12 |
| 2 | 2 | 기준 새 칸·다섯 절·Key 견줌 | `apps/web/test-support/subtype-regression.ts`, `apps/web/test-support/__tests__/subtype-regression.test.ts`, `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | `--only` 두 시험. 게이트 typecheck green |
| 3 | 2 | 공유 그림 기준 모듈 | `apps/web/test-support/share-image-baseline.ts`, `apps/web/test-support/__tests__/share-image-baseline.test.ts` | `--only` 그 시험 |
| 4 | 2 | 인수 시험 판정 모듈 | `apps/web/test-support/acceptance-baseline.ts`, `apps/web/test-support/__tests__/acceptance-baseline.test.ts` | `--only` 그 시험 |
| 5 | 3 | 덤프 스크립트의 Key 뽑기 | `apps/web/scripts/dump-subtype-regression.ts`, `apps/web/scripts/ops/subtype-type-page-ux-keys.ts`, `apps/web/scripts/ops/__tests__/subtype-type-page-ux-keys.test.ts` | `--only` 새 시험·`dump-subtype-regression.test.ts` |
| 6 | 3 | 공유 그림 덤프 스크립트 | `apps/web/scripts/dump-share-image-baseline.ts`, `apps/web/scripts/ops/__tests__/dump-share-image-baseline.test.ts` | `--only` 그 시험 |
| 7 | 4 | 기준 두 파일 뽑기 | `apps/web/test-support/__fixtures__/subtype-regression-base.json`, `apps/web/test-support/__fixtures__/share-image-baseline.json`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts`, `apps/web/test-support/__tests__/share-image-baseline-pin.test.ts` | batch 7 지시. `--only` 두 시험 |
| 8 | 5 | 다섯 절 원천·고칠 위치 기록 | `packages/narrate/src/subtypes/type-page-fixes.ts`, `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts`, `.planning/epics/epic-20261116-i4/impl/type-page-fix-targets.json`, `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts`, `apps/web/test-support/subtype-regression.ts` | `--only` narrate·기록 시험. `--check-all` 종료 0 |
| 9 | 5 | 유형 페이지가 다섯 절을 읽는다 | `apps/web/server/type-pages/type-page-content.ts`, `apps/web/server/type-pages/__tests__/type-page-five-sections.test.tsx` | `--only` 새 시험·`type-page-reads-sentences.test.tsx`. `--check-all` 종료 0 |
| 10 | 5 | 스텁 둘과 export 시험 | `apps/web/server/result-view/follow-type-page.ts`, `apps/web/components/result-layout/shared-sentences.tsx`, `apps/web/test-support/__tests__/adr-0053-exports.test.ts` | `--only` export 시험 |
| 11 | 5 | 공유 그림 스크립트를 pnpm 으로 부른다 | `apps/web/package.json` | `share-image:baseline` 재실행 뒤 `git status --short` 빈 출력. 전체 게이트 |

결함 종류는 batch 2 경계값·null 빈값, 3·4 판정 순서·경계값, 5·7 null 빈값, 6 경계값, 8 판정 순서, 9 화면 동작 판정이다.

**batch 1 지시(아무것도 고치기 전)**
1. `node --version` 이 `v22.23.4`·`docker version` 이 도는지 본다(아니면 `needs_human`). `docker buildx imagetools inspect node:22.23.4-bookworm` 의 linux/amd64 `Digest` 로 `docker pull --platform linux/amd64 node:22.23.4-bookworm@<digest>` 를 확인한다. 이 `이미지@digest` 문자열을 모든 곳에 같게 쓴다.
2. 확인 6: `git worktree add --detach <임시> <B>` 뒤 `docker run --rm --platform linux/amd64 -v <임시>:/work -w /work -e COREPACK_ENABLE_DOWNLOAD_PROMPT=0 <이미지> bash -c 'corepack enable && corepack pnpm install --frozen-lockfile --prefer-offline && corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=/work/acceptance-report.json'`(CIC-0002 와 같은 명령·앞 증분 약 10분·백그라운드).
3. 확인 1·2·3·7: 미커밋 임시 시험 `apps/web/test-support/__tests__/tmp-adr0053-confirm.test.ts` 로 센다(끝나면 삭제). (가) `TYPE_KEYS` × 다섯 절을 `typePageFixTargets` 알고리즘으로 훑은 ko·en 위치 수와 절별·유형별 수. (나) 나눌 수 없는 대유형 문장이 `SUBTYPE_SENTENCES` 와 정규화 뒤 같은 수. (다) `TYPE_PAGE_FIXES` 칸 수(기대 0). (라) `syntheticSample604()` 를 `buildResultReading(input, 로캘, REGRESSION_REFERENCE_TIME)` 로 읽어 `subtypeKindOfFeatures` 갈래별 수. (마) `undivided` 결과의 반응 항목 중 `isTypeSentenceItemKey(itemKey, "personality")` 인 수와 (가) 위치에 든 수. (바) `undivided` 결과 다섯 구획의 `domain:<영역>_positive|negative` 문장 글이 `domainCopy` 목록 `[slot]` 과 다른 수(기대 0). 명령: `corepack pnpm test <그 파일>`.
4. 확인 5·8: `gh variable list`·러너 `uname -m` 값을 적는다.
5. 멈춤 판정: (1) 위치 수 ko·en 모두 0 (2) (바) 1 이상 (3) (마)의 위치에 든 수 1 이상 (4) 답 7 이 틀림. 맞으면 확인 기록과 `baseline-red.json` 만 커밋하고 `BLOCK_REASON=spec_gap` 으로 멈춘다(사유에 항목·셈 값). 위치 수가 1050 과 크게 다르면 사유만 적는다.
6. 안 걸리면 `baseline-red.json` 을 쓴다. 칸 `sourceCommit`(B 40자)·`image`(`이미지@digest`)·`failures`(정렬·중복 없음·꼴 `<저장소 기준 경로> › <전체 이름>`·파일 단위 실패는 `<경로> › (파일 실패)`). 6절에 `- 확인 N:` 12줄을 적고 확인 6 에 i3 14건과의 차이를 쓴다. 커밋한다. 실패 수가 달라도 멈추지 않는다.

**batch 2 지시**: `SubtypeRegressionBase` 의 `typePageSentences` 를 다섯 절(지역 타입 A4)로 넓히고 필수 칸 `typePageUxKeys`(로캘 → 유형 키 → 문자열 목록)·`analyticsEventParams`(여섯 이벤트 → 키 목록)를 더한다. `PersonalRegression`·`CompatRegression` 의 `shareImageSha256` 저장 칸을 뺀다. 렌더러 메서드 `personalShareImageSha256`·`compat` 은 남기고(QA 렌더러가 구현한다) `compat` 반환을 새 타입 `CompatRender`(`CompatRegression` + `shareImageSha256`)로 둔다. 선택 메서드 `typePageUxKeys?` 를 더한다. `buildSubtypeRegression` 은 다섯 절을 `typeDomainBody` 로 `[headline, copy, ...points]` 순서로 만들고 `analyticsEventParams` 는 `ANALYTICS_EVENT_PARAMS`(`apps/web/lib/analytics/events.ts` 68~95행)의 여섯 이벤트(`type_page_view`·`calc_start`·`result_view`·`trait_feedback`·`checkout_view`·`purchase_button_click`)를 복사한다. `typePageBodyOutsideSections`(151~162행)는 다섯 절 문장을 모두 지운다. `diffTypePageFixes` 는 다섯 절로 넓히고 `diffTypePageUxKeys` 는 ko·en × `TYPE_KEYS` 순으로 목록이 다른 유형의 경로를 낸다. 시험(`subtype-regression.test.ts`): 「diffTypePageFixes 다섯 절: 애정 절 한 칸을 바꾼 사본이 빈 목록이 아니다」, 「직업·흐름 절 겹치던 fixes 위치는 통과한다」, 「흐름 절 길이가 다르면 절 경로를 낸다」, 「diffTypePageUxKeys: 한 칸 바꾼 사본은 경로를 내고 같은 사본은 빈 목록이다」, 「buildSubtypeRegression: typePageSentences 가 ko·en × 32 유형 × 다섯 절이다」, 「analyticsEventParams 가 여섯 이벤트이고 calc_start 는 빈 목록이다」, 「개인·궁합 칸에 공유 그림 해시 칸이 없다」, 「typePageBodyOutsideSections 가 다섯 절 문장을 모두 지운다」. 기존 대역 `renderer` 는 `CompatRender` 를 돌려주고 `emptyBase` 는 새 칸을 채운다.

**batch 3 지시**: `share-image-baseline.ts` 는 6절 꼴 네 함수와 `serializeShareImageBaseline`(키 정렬·들여쓰기 2칸·끝 개행)·`SHARE_IMAGE_BASELINE_PATH` 를 낸다. `currentShareImageEnv()` 는 환경 변수 `SHARE_IMAGE_BASELINE_IMAGE`(없으면 null)와 `process.versions.node`·`platform`·`arch` 를 낸다. `dumpShareImageBaseline()` 은 환경 변수나 `/.dockerenv` 가 없거나 `platform` 이 `linux` 가 아니면 던진다(주입 인자로 시험). 해시는 `plainNodeRenderer` 로 개인 픽스처·궁합 짝 × `REGRESSION_LOCALES` 마다 뽑아 키 `personal.<id>.<로캘>`·`compat.<id>.<로캘>` 에 담는다. 시험: 「shareImageEnvMatches: 네 값이 모두 같으면 참이다」, 「image·nodeVersion·platform·arch 중 하나만 달라도 거짓이다」, 「currentShareImageEnv: 환경 변수가 없으면 image 가 null 이다」, 「dumpShareImageBaseline: 컨테이너 밖이면 던진다」, 「serializeShareImageBaseline: 키를 정렬하고 들여쓰기 2칸에 끝 개행을 붙인다」.

**batch 4 지시**: `newAcceptanceFailures(baseline, report)` 는 vitest JSON 파일별 `assertionResults` 의 `failed` 이름 `<REPO_ROOT 기준 경로> › <fullName>` 중 `baseline.failures` 에 없는 것을 정렬해 낸다. 실패 assertion 이 없는 실패 파일은 `<경로> › (파일 실패)` 다. `changedAcceptanceTests(base)` 는 `git cat-file -e <base>^{commit}` 으로 B 를 보고 없으면 「B 커밋 없음」 으로 던진다. 이어 `git diff --name-only <base>..HEAD -- '**/acceptance/**'` 의 `*.test.ts`·`*.test.tsx` 만 내고 `/epic-20261116-i4/` 아래 새 시험은 뺀다. `readAcceptanceDiffList()` 는 `integration_test/acceptance/epic-20261116-i4/acceptance-diff.md`(TASK-0d 가 만든다)를 읽고 순수 도움 `parseAcceptanceDiffList(markdown)` 가 표 머리 `시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC` 아래 행을 `{ file, name, changed, ac }` 로 낸다. 시험은 임시 git 저장소와 손 자료를 쓴다: 「newAcceptanceFailures: 기준 실패에 없는 실패만 낸다」, 「통과·건너뜀과 기준 실패는 세지 않는다」, 「파일 단위 실패는 (파일 실패) 로 센다」, 「changedAcceptanceTests: B 이후 바뀐 .test.ts·.test.tsx 만 낸다」, 「epic-20261116-i4 아래 새 시험은 뺀다」, 「B 커밋이 없으면 B 커밋 없음 으로 던진다」, 「parseAcceptanceDiffList: 표 행 네 칸을 읽고 표 머리가 없으면 던진다」.

**batch 5 지시**: `subtype-type-page-ux-keys.ts` 는 `withTypePageUxKeys(renderer)`(hook 뒤 동적 import)와 순수 `uxKeysOfHtml(html): string[]` 를 낸다. 메서드는 `TypePage` 를 `withI18nProvider` 로 감싸 HTML 로 그리고 `data-ux-key` 값을 나온 순서대로(중복 포함) 낸다(`subtype-plain-renderer.ts` 126~131행과 같은 경로). 덤프 스크립트는 `withTypePageUxKeys(await withTypePageMeta(await plainNodeRenderer(...)))` 로 감싸고(97·123행) `checkPaths` 에 `diffTypePageUxKeys` 를 더하고(124~131행) 머리 주석·USAGE 를 맞춘다. 시험: 「uxKeysOfHtml: data-ux-key 값을 나온 순서대로 낸다(중복 포함)」, 「Key 가 없는 HTML 은 빈 목록이다」, `dump-subtype-regression.test.ts` 「--check 가 Key 목록이 다르면 그 경로를 내고 종료 1 이다」.

**batch 6 지시**: 호스트 길은 `--image <이미지@digest>`(없으면 기준 파일 `image`·첫 뽑기는 필수)와 `--platform`(기본 `linux/amd64`)으로 A6 방식의 `docker run` 을 돌려 결과를 `share-image-baseline.json` 에 옮긴다(`-e SHARE_IMAGE_BASELINE_IMAGE`·`-v <저장소>:/src:ro`·`-v <출력 폴더>:/out`). `--in-container` 는 `dumpShareImageBaseline()` 결과를 `/out` 에 쓰고 컨테이너 밖에서는 종료 1이다. `--test` 는 같은 이미지에서 인수 시험 `test/acceptance/epic-20261116-i4/share-image-baseline.test.ts`(경로 상수·TASK-0d 가 쓴다)만 돌린다. 인자는 순수 함수 `dockerRunArgs(options)` 가 만든다. 시험: 「--image 가 없고 기준 파일도 없으면 종료 1」, 「이미지@digest 꼴이 아니면 종료 1」, 「컨테이너 밖에서 --in-container 는 종료 1」, 「dockerRunArgs 가 --rm·--platform·읽기 전용 마운트·SHARE_IMAGE_BASELINE_IMAGE 를 담는다」, 「--test 의 시험 경로 상수가 test/acceptance/epic-20261116-i4/share-image-baseline.test.ts 다」.

**batch 7 지시(순서 고정)**
1. `git diff --name-only --diff-filter=MDR <B> -- apps packages` 가 예외 경로만 내는지 본다.
2. `node apps/web/scripts/dump-subtype-regression.ts --base-commit <B 40자> --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 을 돈다(`--legacy-out` 없이). 같은 명령을 `--out <임시 디렉터리>/second.json` 으로 다시 돌려 `cmp` 로 같은지 본다.
3. 운영 파일 한 줄(예: `apps/web/lib/typeSlug.ts` 주석)을 바꾼 채 임시 `--out` 으로 돌려 종료 1을 보고 `git checkout -- <파일>` 로 되돌린다.
4. `node apps/web/scripts/dump-share-image-baseline.ts --image <이미지@digest> --platform linux/amd64` 로 `share-image-baseline.json` 을 쓰고 한 번 더 돌려 바이트가 같은지 본다.
5. `subtype-fixtures.test.ts`: `BASE_COMMIT` 을 B 40자로 바꾸고 「유형 페이지 문장 칸의 %s 는 유형 키 32개이고 칸마다 다섯 절 문장이 있다」, 「typePageUxKeys 가 ko·en 모두 유형 키 32개이고 비어 있지 않다」, 「analyticsEventParams 가 여섯 이벤트이고 calc_start 는 빈 목록이다」, 「개인·궁합 칸에 공유 그림 해시 칸이 없다」를 단언한다.
6. `share-image-baseline-pin.test.ts`: `describe("share image baseline node pin")` 의 「기준 파일 nodeVersion 이 PINNED_NODE_VERSION 및 process.versions.node 와 같다」·「기준 파일 꼴」(`image.digest` 꼴·`nodeVersion`·`platform` `linux`·`hashes` 비어 있지 않음).
7. 답 12 의 명령으로 네 유형 목록을 확인 12 에 옮긴다.

**batch 8 지시**: `type-page-fixes.ts` 에 `TypePageSection`·`TYPE_PAGE_SECTIONS`(화면 순서)를 둔다. `typePageBaseSentences(typeKey, section, locale)` 는 성격·재물이면 `sharedTypeSentences`·애정(영역 C·키 셋째 칸 `속전`)·직업(D·넷째 `확장`)·흐름(E·다섯째 `만기`)이면 `domainCopy` 의 `[headline, copy, ...points]` 를 낸다. 다른 함수와 타입의 절 타입·`SECTIONS` 는 `TYPE_PAGE_SECTIONS` 로 바꾸고 `shared` 기본값을 `typePageBaseSentences` 로 둔다. `typePageFixTargets` 는 (가) 뒤에 (나)를 더한다. `subtype-regression.ts` 의 지역 타입(A4)은 narrate 것으로 바꾼다. 시험(`type-page-fixes.test.ts`): 「typePageBaseSentences: 성격·재물은 sharedTypeSentences 와 같고 애정·직업·흐름은 domainCopy 목록과 같다(ko·en × 32)」, 「TYPE_PAGE_SECTIONS 는 성격·애정·직업·재물·흐름 순서다」, 「typePageFixTargets: 절 순서가 성격·애정·직업·재물·흐름이다」, 「typePageFixTargets: 나눌 수 없는 대유형 문장이 세부형 문장과 같으면 (나) 위치로 더한다」, 「typePageSentences: 다섯 절 모두 기록이 비면 원천과 같고 칸이 있으면 그 자리만 바뀐다」, 「typePageOverlaps: 흐름 절 문장 쌍도 page 로 낸다」. 기존 시험의 손 자료 함수 타입은 `TypePageSection` 으로 바꾼다. `type-page-fix-targets.json` 은 `JSON.stringify({ ko, en }, null, 2)` + 개행으로 쓰고 `RECORD_PATH` 를 옮긴다. 같은 commit 이라 CIC-0001 이 늘 green 이다.

**batch 9 지시**: `type-page-content.ts` 의 `SENTENCE_SECTION`(60행)을 영역 다섯 모두(`A` personality·`C` love·`D` career·`B` wealth·`E` flow)로 넓힌다. 읽기 모양과 영어·한국어 밖 로캘 물러서기는 그대로다. 시험 `type-page-five-sections.test.tsx`: 「typeDomainBody: 기록이 비면 다섯 영역 모두 domainCopy 와 같다(ko·en × 32)」, 「typeDomainBody: 애정·직업·흐름 절 한 자리에 기록이 있으면 그 자리만 새 글이다」(`type-page-reads-sentences.test.tsx` 처럼 `type-page-fixes-ko` 를 `vi.mock`), 「유형 페이지: 애정·직업·흐름 절 본문이 typePageSentences 와 같고 절 제목은 그대로다」(제목은 답 9 문구 상수). 끝난 뒤 `--check-all` 이 종료 0 이어야 한다.

**batch 10 지시**: `follow-type-page.ts` 는 `ResultSectionId = string`·`RESULT_SECTION_TYPE_PAGE_SECTION`(답 2 의 값)·`followTypePageSentences(reading: ResultReading, typeKey: TypeKey): ResultReading`(그대로 돌려줌)을 낸다. `ResultReading` 은 `./result-reading-source` 에서 타입으로만 가져온다. `shared-sentences.tsx` 는 `SHARED_SENTENCES_UX_KEY = "ux.epic_20261116_i4.02.shared_sentences"`(`as const`)·`SentenceRun`·`sharedSentenceRuns`(빈 목록)를 낸다. 쓰지 않는 인자는 `void` 로 받는다. `adr-0053-exports.test.ts` 는 `adr-0049-exports.test.ts` 와 같은 표다. 시험: 「표의 파일마다 이름의 export 줄이 있다」, 「한 파일 안에서 이름이 겹치지 않는다」, 「RESULT_SECTION_TYPE_PAGE_SECTION 의 구획 id 다섯이 결과 구획 id 와 같다」, 「followTypePageSentences 스텁은 받은 읽기를 그대로 돌려준다」, 「sharedSentenceRuns 스텁은 빈 목록이다」.

**batch 11 지시**: `apps/web/package.json` 에 `"share-image:baseline": "node scripts/dump-share-image-baseline.ts"`·`"test:share-image:linux": "node scripts/dump-share-image-baseline.ts --test"` 를 더한다. 이어 V4 확인을 돌린다. 마지막에 전체 게이트 한 줄.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 11 | unit | 게이트 한 줄의 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` green | V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116-i4 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다. |
| V1 | 11 | static | 같은 줄의 typecheck·lint·build. V1 의 `git diff --stat` 줄이 빈 출력 | (위와 같음) |
| V2 | 10 | unit | 같은 명령 통과·건너뜀 0. 거짓 통과·손 자료·네 값·`share image baseline node pin`·export 줄 시험이 모두 돈다(3절 batch 2~10). 상태 줄은 2절 표를 PR 본문에 옮긴다 | V2: `corepack pnpm test apps/web/test-support/__tests__ apps/web/scripts/ops/__tests__ apps/web/server/type-pages packages/narrate/src/subtypes` 가 통과하고 건너뜀이 0 이며 2절 「비인수 단위 시험」 이 모두 돈다. ADR-0053 6절 심볼이 모두 export 된다(`adr-0053-exports.test.ts`). PR 본문에 심볼마다 상태(실제·스텁·B 에 이미 있음·넓힘)를 한 줄씩 적는다. |
| V3 | 7 | integration | `node apps/web/scripts/dump-subtype-regression.ts --base-commit <B> --out <경로>` 를 `v22.23.4` 에서 두 번(둘째 임시 디렉터리) 돌려 `cmp` 같음. 운영 파일 한 줄을 바꾼 채 종료 1 | V3: 회귀 기준 파일을 B 에서 고정 Node 판으로 뽑았다. `node --version` 이 `v22.23.4` 인 환경에서 `node apps/web/scripts/dump-subtype-regression.ts` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 파일의 `sourceCommit` 이 B 의 40자 sha(`git merge-base HEAD epic/epic-20261116-i4`)다. `typePageSentences` 가 ko·en × 32 유형 × 다섯 절이고 절마다 목록이 비어 있지 않다. `typePageMeta`·`typePageUxKeys`(ko·en × 32)와 `analyticsEventParams`(여섯 이벤트, `calc_start` 는 빈 목록)가 있다. 공유 그림 해시 칸이 없다. 운영 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다). |
| V3 | 7 | unit | `subtype-fixtures.test.ts`: `sourceCommit` B 40자·다섯 절·Key·이벤트 칸·해시 칸 없음 | (위와 같음) |
| V4 | 7 | integration | `dump-share-image-baseline.ts --image <이미지@digest> --platform linux/amd64` 가 컨테이너 안에서 기준 파일을 쓰고 다시 돌려 바이트가 같다 | V4: 공유 그림 기준 파일을 고정 이미지에서 뽑았고 바뀐 글이 없다. `share-image-baseline.json` 의 `image.digest` 가 `sha256:` 뒤 64자 16진수이고 `nodeVersion` 이 `22.23.4`, `platform` 이 `linux` 이며 `hashes` 가 비어 있지 않다. `corepack pnpm --filter @crossfate/web share-image:baseline` 을 한 번 더 돌린 뒤 `git status --short apps/web/test-support/__fixtures__/share-image-baseline.json` 출력이 비어 있다(바이트까지 같다). batch 5 뒤 `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(차이 0개). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat --diff-filter=M epic/epic-20261116-i4 -- apps/web/components apps/web/server/result-view packages/narrate/src/subtypes/type-page-fixes-ko.ts packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다. |
| V4 | 7 | unit | `share-image-baseline-pin.test.ts` 의 `share image baseline node pin`·「기준 파일 꼴」 | (위와 같음) |
| V4 | 11 | integration | `share-image:baseline` 재실행 뒤 `git status --short` 빈 출력. `--check-all` 종료 0 | (위와 같음) |
| V4 | 11 | unit | `corepack pnpm test apps/web/server/results` 통과(`selection-base.json` 불변) | (위와 같음) |
| V4 | 11 | static | V4 의 `git diff --stat --diff-filter=M` 줄이 빈 출력 | (위와 같음) |
| V5 | 1 | static | `grep -c '^- 확인 [0-9]*:' <이 문서>` 가 12. 멈춤 조건 (1)~(4) 판정 줄이 6절에 있고 PR 본문에도 12줄을 옮긴다 | V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 1~12 의 답이 한 줄씩 있다. 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) 다섯 절 고칠 위치 수가 두 로캘 모두 0, (2) 나눌 수 없는 대유형 결과의 공용 문장이 유형 페이지 같은 절 원천과 다른 자료이거나 순번이 맞지 않음, (3) 나눌 수 없는 대유형 결과 가운데 반응 항목이 고칠 위치 문장인 결과가 1 이상, (4) crossfate.app 이 이 Worker 의 `routes` 에 묶이지 않음. 워커 머신 Node 가 22.23.4 가 아니거나 docker 를 쓸 수 없으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 그 사실을 적는다. |
| V5 | 8 | unit | `type-page-fix-targets-record.test.ts`(ko·en 기록이 비어 있지 않고 `typePageFixTargets` 와 같다). 위치 수 0이면 (1)이 다시 걸린다 | (위와 같음) |

## 5. 리스크·트레이드오프

- 리스크 1(기준 칸 제거): 해시 칸을 빼면 `shareImageSha256` 을 읽는 인수 시험(i2·i3 의 `regression`·`node-pin-and-share-hash` 시험과 `epic-20261116/regression.test.ts`)이 red 로 는다. 대응: QA 소유라 TASK-0d 가 고치고 `newAcceptanceFailures` 가 새 red 를 가른다.
- 리스크 2(해시 안정성): 한글 글꼴을 실행 중 받는다(답 5). 서버 글꼴이 바뀌거나 네트워크가 막히면 해시가 달라진다. 대응: batch 7·11 이 두 번 뽑아 같은지 본다.
- 리스크 3(플랫폼): 맥 러너가 남으면 CIC-0002 는 `container` 없이 돈다. 해시 견줌이 `skipped` 알림이 된다(context 2.4). 대응: TASK-1 이 러너를 정한다.
- 리스크 4(세션 시간·가드): 확인 6 과 컨테이너 설치가 길다. 못 끝내면 끝난 batch 까지 PR 에 적는다. 이어받는 세션은 batch 7 전에 운영 파일을 안 고친다.
- 리스크 5(위치 수 증가): 앞 증분 기록(`epic-20261116-i3/impl/type-page-fix-targets.json`·시점 박제라 둔다)과 달라져 기록 시험을 batch 8 에서 i4 기록으로 옮긴다. QA 소유 i3 `type-page-overlap.test.ts` 는 B 에서 이미 red 일 가능성이 높고 건수만 는다.
- fan-in(공용 심볼 수정): `typePageSentences`·`typePageFixTargets`·`typePageOverlaps`·`applyTypePageSentences`·`TypePageFixes` 호출 파일을 Grep 으로 센 값은 운영 2곳(`type-page-content.ts`·`apps/web/server/result-view/subtype-reading.ts` 41행)·시험 도움 1곳·덤프 스크립트 1곳·비인수 시험 약 9곳·QA 인수 시험과 지원 약 8곳이다. caller 가 5개를 넘는다. 호환성 전략: 절 타입을 `SubtypeSection` ⊂ `TypePageSection` 으로 넓히기만 하고 인자 순서·반환형·기본 인자를 그대로 둔다. 기존 호출(성격·재물)은 그대로 컴파일된다. 손 자료 타입이 좁은 시험만 batch 8 에서 고친다. `typeDomainBody` 호출처는 `page.tsx` 하나다. graphify skip 사유: `.planning/graphify-out/graph.json` 이 없고 worktree 에서 hook 이 MCP 를 막는다. 대조군은 Grep 이 이미 `typePageSentences` 를 쓰는 두 운영 파일을 찾은 것이다.
- 되돌리기: batch 단위로 `git revert` 한다. batch 7 기준 두 파일은 B 기준이라 batch 8 이후를 되돌려도 그대로 쓴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
`V 대조`: V별 충족/미충족과 실제로 돌린 게이트. `테스트`: `test-conventions.md` 「보고」 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족(확인 1~12 줄, 멈춤 조건 넷 해당 없음). 돌린 것: B 인수 시험 전체(컨테이너, 1982건 중 실패 17), 임시 셈 시험(`--only`, green) | skip(graph.json 없음) | 해당 없음(코드 변경 없음) | 커밋한 시험 없음(임시 셈 시험은 지움) |
| 2 | 이 batch 에 배정된 V 는 없다(V3 의 기준 파일 뽑기는 batch 7). 3절 검증 줄 기준: `--only` 두 시험 green · 전체 게이트 `GATE_VERIFY_RESULT=green`(typecheck·lint 포함) | skip: worktree 에서 hook 이 MCP 를 막는다. 대조군은 Grep 이 센 호출 파일 10곳(자기 파일 제외, 인수 시험·지원 4곳 포함)이고 caller 가 5개를 넘는다. 호환성: `PersonalRegression.shareImageSha256` 제거·`SubtypeRegressionBase` 새 필수 칸 둘·`typePageSentences` 다섯 절. `subtype-plain-renderer.ts` 가 `Promise<CompatRegression>` 로 표기해 `CompatRegression.shareImageSha256` 를 선택 칸으로 남기고 `CompatRender` 는 별칭으로 뒀다(운영 파일을 안 고치려고) | `diffTypePageFixes` 의 둘째 순회를 두 절(`SECTIONS`)로 되돌려 시험을 돌리자 「애정 절 한 칸을 바꾼 사본이 빈 목록이 아니다」·「흐름 절 길이가 다르면 절 경로를 낸다」 둘이 red 였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/subtype-regression.test.ts` ← 3절 batch 2 — 케이스 11개 신규 / 경계값 6·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트: `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` — 새 케이스 없음(`emptyBase` 새 필수 칸만 채움)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음 — 「diffTypePageFixes 다섯 절: 애정 절 한 칸을 바꾼 사본이 빈 목록이 아니다」·「직업·흐름 절 겹치던 fixes 위치는 통과한다」·「흐름 절 길이가 다르면 절 경로를 낸다」·「diffTypePageUxKeys: 한 칸 바꾼 사본은 경로를 내고 같은 사본은 빈 목록이다」·「순서나 중복이 달라도 그 유형의 경로를 낸다」·「buildSubtypeRegression: typePageSentences 가 ko·en × 32 유형 × 다섯 절이다」·「analyticsEventParams 가 여섯 이벤트이고 calc_start 는 빈 목록이다」·「개인·궁합 칸에 공유 그림 해시 칸이 없다」·「Key 메서드가 없는 렌더러는 typePageUxKeys 를 빈 칸으로 담는다」·「Key 메서드가 있는 렌더러는 typePageUxKeys 에 로캘 둘 × 유형 32개의 목록을 담는다」·「typePageBodyOutsideSections 가 다섯 절 문장을 모두 지운다」<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응. 「Key 메서드」 시험은 처음 한 케이스에 시나리오 둘이 있어 둘로 나눴다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 이 batch 에 배정된 V 는 없다(V4 의 기준 파일 뽑기는 batch 7·11). 3절 검증 줄 기준: `--only` 그 시험 green(14건). 새 파일이라 export 변경이 아니다 | skip: 새 파일만 더했고 기존 export 를 안 바꿨다 | `shareImageEnvMatches` 에서 `arch` 비교를 지우자 「image·nodeVersion·platform·arch 중 하나만 달라도 거짓이다: arch」 한 건이 red 였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/share-image-baseline.test.ts` ← 3절 batch 3 — 케이스 14개 / 경계값 6·단위 변환 0·판정 순서 6·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응(`it.each` 다섯 행은 네 값 각각과 이미지 없음이 서로 다른 변이를 문다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 이 batch 에 배정된 V 는 없다(`newAcceptanceFailures`·`changedAcceptanceTests` 는 TASK-0d·TASK-3 이 쓴다). 3절 검증 줄 기준: `--only` 그 시험 green(10건). 새 파일이라 export 변경이 아니다 | skip: 새 파일만 더했고 기존 export 를 안 바꿨다. `changedAcceptanceTests(base)` 는 `subtype-regression.ts` 의 `changedAcceptanceTests(base, current)` 와 이름이 같지만 모듈이 달라 충돌하지 않는다(A7) | `changedAcceptanceTests` 에서 `epic-20261116-i4/` 제외 조건을 지우자 「B 이후 바뀐 .test.ts·.test.tsx 만 낸다」·「epic-20261116-i4 아래 새 시험은 뺀다」 둘이 red 였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/acceptance-baseline.test.ts` ← 3절 batch 4 — 케이스 10개 / 경계값 3·단위 변환 0·판정 순서 4·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 결함 종류 대응(「표 행의 칸이 넷이 아니면 던진다」는 처음 계획에 없던 케이스인데 행을 잘못 읽는 것을 막는 판정이라 남겼다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | 이 batch 에 배정된 V 는 없다(V3 의 기준 파일 뽑기는 batch 7, `--check-all` 종료 0 은 batch 8·9 가 본다). 3절 검증 줄 기준: `--only` 새 시험·`dump-subtype-regression.test.ts` green(24건). 전체 게이트 `GATE_VERIFY_RESULT=green` | skip: worktree 에서 hook 이 MCP 를 막는다. `dump-subtype-regression.ts` 는 `diffPathsOf` 만 새로 내보냈고 `main`·`DumpDeps`·`isGuardExempt` 는 그대로다(Grep 호출 파일: 그 시험과 `adr-0039-exports.test.ts` 둘) | `diffPathsOf` 에서 `diffTypePageUxKeys` 줄을 지우자 「--check 가 Key 목록이 다르면 그 경로를 내고 종료 1 이다」 한 건이 red(종료 코드 0)였다. 되돌린 뒤 green | 테스트: `apps/web/scripts/ops/__tests__/subtype-type-page-ux-keys.test.ts` ← 3절 batch 5 — 케이스 3개 / 경계값 1·판정 순서 1·null 빈값 1<br>테스트: `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` ← 3절 batch 5 — 새 케이스 2개 / 경계값 2<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 결함 종류 대응(「Key 목록이 같으면 종료 0」은 다른 경로가 있으면 종료 1 인 케이스의 양성 대조다)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | 이 batch 에 배정된 V 는 없다(V4 의 컨테이너 뽑기는 batch 7·11). 3절 검증 줄 기준: `--only` 그 시험 green(14건) · `--only` 없는 전체 게이트 `GATE_VERIFY_RESULT=green`(typecheck·lint 포함). docker 는 이 batch 에서 돌리지 않았다 | skip: 새 파일만 더했고 기존 export 를 안 바꿨다 | `DEFAULT_PLATFORM` 을 `linux/amd64` 로 바꾸자 「--image 와 --platform 을 빼면 기준 파일의 이미지와 기본 플랫폼 linux/arm64 로 docker 를 돈다」 한 건이 red 였다. 되돌린 뒤 green | 테스트: `apps/web/scripts/ops/__tests__/dump-share-image-baseline.test.ts` ← 3절 batch 6 — 케이스 14개 / 경계값 6·단위 변환 0·판정 순서 5·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응. 계획에 없던 호스트 길 케이스(결과 옮기기·docker 실패·결과 파일 없음·`--test` 명령·복사 제외 목록)는 docker 를 대역으로 둬서 batch 7 전에 호스트 길을 확인하려고 더했다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 충족 · integration: 메인이 `dump-subtype-regression.ts --base-commit <B>` 를 `v22.23.4` 에서 제자리와 임시 경로로 두 번 돌려 바이트까지 같았고 운영 파일(`typeSlug.ts` 주석)을 바꾸면 종료 1 이었다 / unit `subtype-fixtures.test.ts` 의 새 단언 넷(다섯 절·Key·이벤트·해시 칸 없음) green. V4 충족(batch 7 몫) · integration: 메인이 `dump-share-image-baseline.ts --image node:22.23.4-bookworm@sha256:386131d8…211c9f --platform linux/arm64` 를 두 번 돌려 바이트가 같았다(`git status` 가 `A ` 만) / unit `share-image-baseline-pin.test.ts` 2건 green. 래퍼 `--only` 두 시험 `GATE_PARTIAL_RESULT=green`. V4 의 `--check-all`·`share-image:baseline`·`apps/web/server/results`·`git diff --stat` 줄은 batch 8·9·11 몫 | skip: 시험 파일과 기준 파일만 고쳤고 export 를 안 바꿨다 | 해당 없음: 기준 파일이 입력이고 구현 코드를 안 바꿨다. 기준 파일의 해당 칸을 망가뜨리는 대신 batch 2 의 `buildSubtypeRegression` 시험이 같은 칸 꼴을 구현 쪽에서 문다 | 테스트: `apps/web/test-support/__tests__/subtype-fixtures.test.ts` ← V3 — 새 케이스 3개와 바꾼 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0<br>테스트: `apps/web/test-support/__tests__/share-image-baseline-pin.test.ts` ← V4 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음 — 「유형 페이지 문장 칸의 %s 는 유형 키 32개이고 칸마다 다섯 절 문장이 있다」·「typePageUxKeys 가 ko·en 모두 유형 키 32개이고 비어 있지 않다」·「analyticsEventParams 가 여섯 이벤트이고 calc_start 는 빈 목록이다」·「개인·궁합 칸에 공유 그림 해시 칸이 없다」·「기준 파일 nodeVersion 이 PINNED_NODE_VERSION 및 process.versions.node 와 같다」·「기준 파일 꼴」<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응. 「해시 칸 없음」은 칸 안 값이 비어 있지 않다는 `length` 단언을 앞에 둬 빈 입력 통과를 막았다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V5 충족 · unit `type-page-fix-targets-record.test.ts`: ko·en 기록이 비어 있지 않고 `typePageFixTargets` 와 같은 순서·같은 값이며 절마다 210·합 1050 이다(위치 수 0 이 아니라 멈춤 조건 (1) 안 걸림). 확인 1 의 셈 값과 같다: 임시 셈 시험(지움)이 ko·en 모두 1050(절마다 210)이고 (가) 만의 수도 1050 이라 (나) 위치는 0 임을 확인했다. V4 의 `--check-all` 줄은 커밋 뒤 돌려 notes 에 적는다. 래퍼 `--only` 네 시험(`type-page-fixes`·`type-page-fix-targets-record`·`subtype-regression`·`subtype-fixtures`) `GATE_PARTIAL_RESULT=green`, 전체 게이트 `GATE_VERIFY_RESULT=green`(typecheck·lint 포함) | skip: worktree 에서 hook 이 MCP 를 막는다. Grep 으로 센 호출 파일 13곳(정의·`-ko`·`-en` 제외, QA 인수 시험·지원 4곳 포함)이라 caller 가 5개를 넘는다. 호환성: `TypePageSection` 이 `SubtypeSection` 을 포함하게 넓히기만 했다. `typePageFixTargets` 는 선택 인자 `subtypeData` 만 더했고 인자 순서·반환형·기본 인자를 안 바꿨다. `SECTIONS`(지역 상수)는 `SUBTYPE_SECTIONS` 로 이름만 바꿨다. 손 자료 함수 타입만 시험에서 `TypePageSection` 으로 고쳤다. 대조군(운영 호출 둘: `type-page-content.ts`·`subtype-reading.ts`)은 Grep 이 찾았다 | `typePageBaseSentences` 의 애정 절 칸 번호를 2 에서 3 으로 바꾸자 「typePageBaseSentences: 성격·재물은 sharedTypeSentences 와 같고 애정·직업·흐름은 domainCopy 목록과 같다(ko·en × 32)」 한 건이 red 였다(ko 발산-순환-속전-확장-만기 love). 되돌린 뒤 green | 테스트: `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` ← 3절 batch 8 — 새 케이스 9개 / 경계값 3·단위 변환 0·판정 순서 5·null 빈값 1·화면 동작 0<br>테스트: `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` ← V5 — 새 케이스 1개와 읽는 경로를 i4 기록으로 옮김 / 경계값 1<br>테스트 이름: 제목 10개 대조, 걸린 것 없음 — 「TYPE_PAGE_SECTIONS 는 성격·애정·직업·재물·흐름 순서다」·「typePageBaseSentences: 성격·재물은 sharedTypeSentences 와 같고 애정·직업·흐름은 domainCopy 목록과 같다(ko·en × 32)」·「typePageFixTargets: 절 순서가 성격·애정·직업·재물·흐름이다」·「typePageFixTargets: 나눌 수 없는 대유형 문장이 세부형 문장과 같으면 (나) 위치로 더한다」·「typePageFixTargets: 나눌 수 있는 대유형 문장은 세부형 문장과 같아도 (나) 위치가 아니다」·「typePageFixTargets: (가) 위치에 이미 든 위치는 (나) 에서 다시 더하지 않는다」·「typePageSentences: 다섯 절 모두 기록이 비면 원천과 같다」·「typePageSentences: 애정·직업·흐름 절에 칸이 있으면 그 자리만 새 문장이고 길이와 나머지는 그대로다」·「typePageOverlaps: 흐름 절 문장 쌍도 page 로 낸다」·「%s 기록은 다섯 절마다 210 위치이고 합이 1050 이다」<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응. 지시의 「다섯 절 모두 기록이 비면 원천과 같고 칸이 있으면 그 자리만 바뀐다」 한 제목은 결과가 둘이라 둘로 나눴다. (나) 위치는 지시 한 건에서 포함·제외·중복 셋으로 나눴다(전제나 결과가 서로 다르다)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | 이 batch 에 배정된 V 는 없다(`--check-all` 종료 0 은 V4 의 batch 5·11 줄이고 3절 검증 줄이 batch 9 에도 요구한다). 3절 검증 줄 기준: `--only` 새 시험·`type-page-reads-sentences.test.tsx` green · 전체 게이트 `GATE_VERIFY_RESULT=green`(typecheck·lint 포함). `--check-all` 결과는 커밋 뒤 돌려 notes 에 적는다 | skip: 공용 심볼 시그니처를 안 바꿨다. `typeDomainBody` 는 export 이름·인자·반환형이 그대로이고 안쪽 상수 `SENTENCE_SECTION`(export 아님)의 값만 영역 셋(C·D·E)을 더했다. 호출 파일은 Grep 으로 `page.tsx`·`subtype-regression.ts`·그 시험 둘이다 | `SENTENCE_SECTION` 에서 `E: "flow"` 를 지우자 「typeDomainBody: flow 절 한 자리에 기록이 있으면 그 자리만 새 글이다」와 「유형 페이지: 애정·직업·흐름 절 본문이 typePageSentences 와 같고 절 제목은 그대로다」 두 건이 red 였다(운의 흐름 절 글이 새 문장이 아닌 영역 문구). 되돌린 뒤 green | 테스트: `apps/web/server/type-pages/__tests__/type-page-five-sections.test.tsx` ← 3절 batch 9 — 케이스 3개(둘째는 애정·직업·흐름 세 행) / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 — 「typeDomainBody: 기록이 비면 다섯 영역 모두 domainCopy 와 같다(ko·en × 32)」·「typeDomainBody: $section 절 한 자리에 기록이 있으면 그 자리만 새 글이다」·「유형 페이지: 애정·직업·흐름 절 본문이 typePageSentences 와 같고 절 제목은 그대로다」<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 결함 종류 대응. 셋째의 절 제목은 화면 명세 문구 상수를 쓰고 구현 값을 읽지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 충족(batch 10 몫) · unit `adr-0053-exports.test.ts`: 6절 심볼 일곱 파일의 이름마다 export 줄이 있다(상태 실제·스텁·타입·기존·넓힘). 래퍼 `--only` 그 시험 `GATE_PARTIAL_RESULT=green`, 전체 게이트 `GATE_VERIFY_RESULT=green`(typecheck·lint 포함). V2 의 비인수 단위 시험 전체 묶음 실행은 batch 11 의 `--only` 없는 전체 게이트가 맡는다 | skip: 새 파일 둘(`follow-type-page.ts`·`shared-sentences.tsx`)만 더했고 기존 export 를 안 바꿨다. 스텁 둘은 새 파일이라 호출처가 이 batch 의 시험뿐이다 | `RESULT_SECTION_TYPE_PAGE_SECTION` 의 `domain_e` 키를 `domain_x` 로 바꾸자 「RESULT_SECTION_TYPE_PAGE_SECTION 의 구획 id 다섯이 결과 구획 id 와 같다」 한 건이 red 였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/adr-0053-exports.test.ts` ← V2 — 케이스 5개(첫째는 파일 일곱 행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음 — 「%s 에 표의 이름마다 export 줄이 있다」·「한 파일 안에서 표의 이름이 서로 겹치지 않는다」·「RESULT_SECTION_TYPE_PAGE_SECTION 의 구획 id 다섯이 결과 구획 id 와 같다」·「followTypePageSentences 스텁은 받은 읽기를 그대로 돌려준다」·「sharedSentenceRuns 스텁은 빈 목록이다」<br>케이스 판단: 시나리오 5개 = 케이스 5개. 빈 목록 스텁 1개는 null 빈값 종류이고 나머지 4개는 V2 가 export 이름과 스텁 계약을 직접 요구한 것이라 결함 종류 다섯 밖이다(선례 `adr-0049-exports.test.ts` 와 같은 표). 스텁이 TASK-1·TASK-2 에서 바뀌면 둘 다 고친다<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=4 sha=93c3fc6a`(task 모드: 설치·바뀐 파일 관련 시험·typecheck·lint. 전체 시험과 build 는 묶음 필수 CI 가 돈다). `git diff --stat origin/epic/epic-20261116-i4 -- test/acceptance integration_test/acceptance .github` 빈 출력. V2 충족 · `corepack pnpm test apps/web/test-support/__tests__ apps/web/scripts/ops/__tests__ apps/web/server/type-pages packages/narrate/src/subtypes apps/web/server/results` 68파일 830건 통과·건너뜀 0. V4 충족 · `corepack pnpm --filter @crossfate/web share-image:baseline` 을 다시 돌린 뒤 `git status --short` 기준 파일 빈 출력(바이트 같음) · `dump-subtype-regression.ts --check-all` 「기준과 다른 경로가 없다」 · `apps/web/server/results` 시험이 `selection-base.json` 을 고치지 않고 통과 · `git diff --stat --diff-filter=M` 네 경로 빈 출력 | skip: 스크립트 줄 둘만 더했고 export 를 안 바꿨다 | 해당 없음: 설정 줄 추가라 시험 대상 코드가 없다. 스크립트가 부르는 `main` 은 batch 6 시험이 문다 | 커밋한 시험 없음 |
| 리뷰 수정 | 리뷰 제안 1: `changedAcceptanceTests` 가 이름 바꾸기를 하나로 묶어 이 증분 폴더로 옮긴 옛 시험의 옛 경로를 놓쳤다. `git diff` 에 `--no-renames` 를 더했다. 래퍼 `--only` 그 시험 green, 이어 전체 게이트 green | skip: export 시그니처를 안 바꿨다 | `--no-renames` 를 빼자 「changedAcceptanceTests: B 이후 바뀐 .test.ts·.test.tsx 만 낸다」·「이 증분 폴더로 옮긴 옛 시험은 옛 경로로 센다」 두 건이 red 였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/acceptance-baseline.test.ts` ← 리뷰 제안 1 — 새 케이스 1개와 바꾼 기대값 1개 / 판정 순서 1·경계값 0·null 빈값 0<br>테스트 이름: 「이 증분 폴더로 옮긴 옛 시험은 옛 경로로 센다」, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. 앞 단언이 git 이 실제로 R100 으로 묶는지 먼저 확인해 전제 없는 통과를 막는다<br>주석 문체: 직역·의인화·자리 0건 |

### 확인 기록

B 는 `337c2cf950f42954e3fd8a2714425a2984e5fd05` 다. 셈은 커밋하지 않은 임시 시험(`tmp-adr0053-confirm.test.ts`, 끝난 뒤 지움)으로 냈다. 이 시험은 1절 계획의 (가)~(바) 알고리즘을 그대로 따랐다.

- 확인 1: 다섯 절 고칠 위치는 ko 1050·en 1050 이다. 모두 (가) 위치끼리 겹침이고 (나) 세부형 문장 겹침으로 더해지는 위치는 0이다. 절마다 210(성격·애정·직업·재물·흐름 같음)이고 절마다 목록 길이는 7이다. 나눌 수 없는 대유형 셋(`발산-축적-속전-심화-만기`·`축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기`)에 든 위치는 105다. i3 이 넣은 `TYPE_PAGE_FIXES` 칸은 0이다. 예상 1050 과 같다. 멈춤 조건 (1) 해당 없음.
- 확인 2: 애정·직업·흐름 절은 `domainCopy(영역, 쪽, locale)`(`packages/narrate`, 호출은 `apps/web/app/[locale]/type/[slug]/page.tsx` 126~130행과 `type-page-content.ts` 67~75행)을 `[headline, copy, ...points]` 로 읽는다. 604명 표본의 나눌 수 없는 대유형 결과(ko·en 각 3명)에서 `domain:<영역>_positive|negative` 출처 문장 62개가 모두 유형 페이지 같은 절 원천의 같은 순번(slot) 글과 같다(불일치 0). 결과 구획 id 와 대응표 값은 `{ personality_features: "personality", domain_c: "love", domain_d: "career", domain_b: "wealth", domain_e: "flow" }` 다(1절 답 2 근거). 멈춤 조건 (2) 해당 없음.
- 확인 3: 604명 표본 갈래는 ko·en 모두 `subtype-trait` 290·`axis-only` 311·`undivided` 3 이다. 나눌 수 없는 대유형 결과 3명의 반응 항목(`selectReactionItemsFor`) 가운데 다섯 절 고칠 위치 문장인 항목은 0개이고 그런 결과도 0명이다. 멈춤 조건 (3) 해당 없음.
- 확인 4: B 에 `typePageUxKey`(`apps/web/server/type-pages/ux-key.ts` 61행)·`diffTypePageMeta`(`apps/web/test-support/subtype-regression.ts` 378행)·`typePageMeta` 칸이 모두 있다. 다시 만들지 않는다.
- 확인 5: 공유 그림 두 라우트는 `ImageResponse` 에 `fonts` 를 주지 않아 저장소 글꼴과 시스템 글꼴을 읽지 않는다. next/og 의 패키지 Geist 와 실행 중 받는 Noto Sans KR 을 쓴다(1절 답 5). 그래서 기준 뽑기 컨테이너는 바깥 네트워크가 필요하다. docker 는 이 장비에서 돈다(Docker Desktop 4.7.1, 서버 linux/arm64). 고른 이미지는 `node:22.23.4-bookworm@sha256:386131d80f111363058fd205ddde9f534fd824ae056aef18f32268433a211c9f`(linux/arm64/v8) 다. 같은 이미지 색인의 linux/amd64 digest 는 `sha256:539d4d5b9c0df96bb9d1229264d358dc816e8592cb8867828a580b527e7ad0fa` 다. amd64 를 먼저 골랐으나 이 장비의 에뮬레이션에서 esbuild 가 SIGSEGV 로 죽고 vitest 가 멈춰 쓸 수 없었다. 그래서 장비 고유 플랫폼 arm64 로 바꿨다(N절 판정).
- 확인 6: B 를 컨테이너(위 arm64 이미지) 안에서 `git clone` 해 CIC-0002 와 같은 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌렸다. 시험 1982건 가운데 실패 17건, 파일 456개 가운데 실패 12개, 걸린 시간 417초다. 실패와 별개로 vitest 가 `Timeout calling "onTaskUpdate"` 처리 안 된 오류 1건을 냈다. 실패 이름은 `impl/baseline-red.json` 에 정렬해 적었다. i3 의 14건과 견주면 알려진 여섯(`page-chunks`·`prior-acceptance`·`legacy-result-screen`·`personality-judgments`·`wealth-business-judgments`·`trait-feedback`)과 i2 두 건(`TC-epic-20261116-i2-008`·`-005`)은 그대로 red 다. i3 에서 red 였던 `test/acceptance/epic-20261119/` 여섯 건은 이번에 통과다. 새로 red 인 것은 아홉 건이다. `TC-epic-20261116-i3-006`, `TC-epic-20261116-i3-001` (가)~(바) 여섯, `TC-epic-20261116-i3-004` (나), `TC-epic-20261122-009` 다. bind 마운트에서 돌리면 pnpm 복사가 EPERM 으로 실패해 컨테이너 안 clone 으로 돌렸다.
- 확인 7: `apps/web/wrangler.jsonc` 20~23행 최상위 `routes` 가 `crossfate.app`·`www.crossfate.app`(`custom_domain: true`)을 이 Worker 에 묶는다. 실행기는 운영 반영 끝 시각을 배포 리포트에 쓴다(`apps/web/scripts/release/records.ts` 94행 `deployed.prodLiveAt`). 멈춤 조건 (4) 해당 없음.
- 확인 8: 하네스 로컬 CI(`gate_verify.sh`)는 workflow `container` 를 따르지 않고 `ultra.config.json` 의 `gates` 만 돈다. 그래서 로컬은 래퍼 `test:share-image:linux` 만 쓴다. ci.yml 19행 주석은 CIC-0002 러너를 맥 자체 러너(`vars.CI_RUNNER`)라고 적는다. GitHub `container:` job 은 Linux 러너에서만 돈다. 이 장비는 Apple Silicon(arm64)이다. `gh variable list` 는 무인 권한에서 거부돼 변수 값은 직접 보지 못했다. 맥 자체 러너가 남으면 CIC-0002 는 `container` 없이 돌고 해시 견줌은 환경 불일치로 `skipped` 가 된다. arm64 Linux 러너(또는 이 장비의 docker)에서 돌면 해시가 같다. 러너 선택은 TASK-1 몫이다.
- 확인 9: 다섯 절 제목은 `domainCopy` 의 `title` 이고 쪽과 무관하다(`locales/{ko,en}/domains.json` 5·31·57·83·109행). ko 는 성격 설명·애정운·직업운·재물운·운의 흐름이고 en 은 Your nature·Love·Career·Money·How your luck unfolds 다. 화면 순서는 성격·애정·직업·재물·흐름이다.
- 확인 10: 결과 구획 본문 컴포넌트는 `apps/web/components/result-layout/SectionSentences.tsx` 이고 `section_sentence` 줄은 그 파일 15~21행 `sentence()` 가 그린다. `shared-sentences.tsx` 는 같은 폴더 `apps/web/components/result-layout/` 에 둔다(task 가 적은 `components/result/` 폴더는 없다).
- 확인 11: 운영 `birthPageElement` 는 `apps/web/components/start-intent/birth-flow.ts` 32~37행 `(locale: AppLocale, searchParams?: Record<string, string>)` 다. 시험 도움 쪽은 `apps/web/test-support/epic-20261104/forms.ts` 39행 `(locale, opts?: { start?: string })` 다. `checkoutPageElement` 는 `apps/web/test-support/epic-20261104/checkout.ts` 30행 `(input: { product; subjectId; locale; now?; phase? })` 다. 유형 페이지 컴포넌트 소스는 `apps/web/components/type-pages/`·`apps/web/app/[locale]/type/[slug]/page.tsx`·`apps/web/server/type-pages/` 다.
- 확인 12: 기준 파일을 뽑은 뒤 네 유형 다섯 절 목록은 기준 파일 `apps/web/test-support/__fixtures__/subtype-regression-base.json` 의 `typePageSentences.ko[<키>]`(영어는 `.en`)에서 읽는다. 키는 구름을 딛는 매 `발산-순환-속전-확장-만기`·새벽의 제비 `발산-순환-속전-확장-조기`·안개 속 여우 `축적-순환-속전-확장-만기`·밤의 부엉이 `축적-순환-속전-심화-만기` 다(`locales/ko/types.json`). 명령은 1절 답 12 의 `node -e` 한 줄이다.

멈춤 판정: (1)·(2)·(3)·(4) 모두 해당 없음이고 Node `v22.23.4`·docker 사용 가능이라 batch 2 로 간다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`·`~/.ai-config/references/infra/cloudflare-workers.md`(확인 7 은 `routes` 만 읽었다).
- 스텁이 TC 를 red 로 둔다: `followTypePageSentences` 는 읽기를 그대로·`sharedSentenceRuns` 는 빈 목록이라 TC-001 의 결과 화면 갈래가 red 다. 겹침이 남아 TC-001·009 도 red 다(task N절).
- `verify_gate_mapping.py epic-20261116-i4 TASK-0a` 결과: `GATE_MAPPING=green`(`scope=assignment-only`).
- 착수 지점: _N/A_
