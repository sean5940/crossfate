# TASK-0d 설계 사본: 인수 테스트 실행 환경과 TC 배정(테스트 계획 1·4·5절)

워커는 Product 저장소를 읽지 못한다. 정본은 아래 원본이다.

| 원본(Product 경로) | git_blob |
|---|---|
| epics/epic-20261115-2/test-plan.md | e3e03535bdcc0ec459f812a332d6d34f340a75ae |
| decisions/adr/0034-landing-source-measurement.md | 45f761b1b2d6e5b35df21836235b49302f4de884 |
| epics/epic-20261115-2/ux/keys.md | e3f32fbf539a9399d707adbf92e7526c9af20da2 |

TC 원문: TC-001~007 은 `context/TASK-1.md` 5절, TC-008~014 는 `context/TASK-2.md` 6절에 그대로 있다. 시그니처는 `context/TASK-0a.md` 2절, S4a 가 본 Source 값(공유 부품 경로, 카카오 `sendScrap`, 앞 에픽 시험 목록)은 같은 파일 4절이다.

## 1. 테스트 계획 1절 oracle 표와 공통 규칙(원문)

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0034 6절) |
|---|---|---|
| widget | jsdom 에서 결과·궁합·초대·그룹 화면(또는 그 상자 부품)을 앞 에픽 시험의 렌더 진입점으로 그리고 Key 로 버튼을 찾아 누른 뒤 나간 링크와 GA4 대역 이벤트를 본다 | `captureOutgoingShares`, 앞 에픽 렌더 진입점·GA4 대역(epic-20261104 테스트 계획 1절), Key(keys.md 와 앞 에픽 Key) |
| integration | Node 환경 프로세스 안에서 순수 모듈·Worker 감싸개·보고 스크립트·연기 테스트 도우미를 부르고 반환값·가로챈 데이터 포인트·로그 줄·종료 코드·시험 서버가 받은 요청을 본다. 페이지 모듈은 앞 에픽 시험처럼 프로세스 안에서 부른다 | `share-tag.ts`, `landing-classify.ts`, `decide.ts`, `landing-fetch.ts`, `traffic-report.ts`, `test-support/landing.ts`, `scripts/smoke-lib.mjs` |

공통 규칙 원문은 `context/TASK-1.md` 4절(공유 몫)과 `context/TASK-2.md` 6절 머리(착지·보고 스크립트 몫)에 나눠 실었다. 그 밖 한 줄:

- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261115-2-008 외부 문서 요청만 착지 한 건이 쓰인다', ...)`. 테스트 태그에는 두지 않는다.
- 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-006·007).

## 2. 테스트 계획 4절 실행 환경(원문)

- 테스트 루트: widget TC(002·003·004·005·007)는 `test/acceptance/epic-20261115-2/`, integration TC(001·006·008~014)는 `integration_test/acceptance/epic-20261115-2/` 에 둔다. 골든 파일은 `test/acceptance/epic-20261115-2/__golden__/` 이다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0034 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
- 파일 나눔: TC 마다 소유 task 가 다를 수 있어 TC 하나나 같은 모듈을 보는 TC 묶음을 한 파일에 둔다. 한 파일의 머리 단언은 그 파일 TC 가 쓰는 심볼만 본다.
- 실행기: vitest. integration TC 파일은 머리에 `// @vitest-environment node`, widget TC 파일은 `// @vitest-environment jsdom` 을 둔다. `server-only` 는 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
- `scripts/smoke-lib.mjs` 는 저장소 뿌리 파일을 그대로 import 한다(타입은 `scripts/smoke-lib.d.mts`). `scripts/smoke.mjs` 는 모듈 최상위에서 브라우저를 띄우므로 import 하지 않고 TC-epic-20261115-2-014 가 소스 글로만 읽는다.
- `worker.ts` 는 빌드된 `.open-next` 를 import 해 시험에서 부르지 않는다(ADR-0034 2.3). 착지 TC 는 `withLanding` 에 대역 처리기를 넣어 부른다. `worker.ts` 가 `withLanding` 으로 감싸는지는 S4b 구현 PR 검토와 배포 전 `capture` 확인(ADR-0034 2.6 배포 전 3)이 본다.
- 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. TC-epic-20261115-2-012 의 경계 줄이 UTC 날짜와 KST 날짜가 다르게 놓여 한쪽만 red 면 시간대 의존 결함이다.
- 시크릿·환경 값: `CLOUDFLARE_ACCOUNT_ID`·`CLOUDFLARE_API_TOKEN`·`LANDING_MODE`·`GA4_MEASUREMENT_ID`·`ENABLED_LOCALES` 를 CI job 환경에 넣지 않는다(ADR-0034 7절 전제). 보고 스크립트 TC 는 1절 고정 값을 `env` 객체로 넘긴다. 그래서 `runTrafficReport` 는 `process.env` 를 읽지 않고 넘긴 `env` 만 읽어야 한다(시그니처 그대로).
- 외부 호출: Cloudflare API·운영 Worker·운영 데이터셋·GA4 에 닿지 않는다. 보고 스크립트 TC 는 `127.0.0.1` 시험 서버만 부른다. 착지 TC 는 가로채는·던지는 데이터셋 대역만 쓴다. 공유 TC 는 `captureOutgoingShares` 로 나가는 링크를 모아 실제 공유·클립보드·카카오에 닿지 않는다.
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

## 3. 테스트 계획 5절 회귀 보존(원문, 이 task 몫 표시)

- epic-20261104 TC-epic-20261104-029: 클립보드·카카오 대역이 받은 주소가 `matchShareUrl(...)` 와 같고 `utm_` 이 0번이라고 단언한다. 이 에픽(REQ-epic-20261115-2-001)이 그 동작을 바꾸므로 궁합 보내기 버튼에 표지를 붙이는 task 가 같은 task 에서 그 기대값을 `tagShareUrl(<지금 기대 주소>, <수단>)` 으로 바꾼다(ADR-0034 2.7). 실패 표시·`share_native` 수·두 문맥 본문 같음 단언은 그대로다. **S4a: 시험 파일이 QA 소유라 이 task(TASK-0d)가 고친다. TASK-1 이 green 으로 만든다.**
- epic-20261104 TC-epic-20261104-042(보내기 상자 보기·누름 이벤트)·043(결제 이벤트)·045(GA4 를 막아도 링크 복사가 된다): 이벤트 이름·매개변수·시점이 그대로라 기대값 그대로다. TC-epic-20261115-2-003·007 이 같은 성질을 표지 단 판에서 본다.
- epic-20261104 TC-epic-20261104-022·023(초대 화면 상자 자리)과 fortune-calendar 그룹 화면 TC(`invite_link` 의 `href` 가 `invitePath`): 보이는 주소와 자리는 그대로다. 그룹 초대 복사 글을 글자 그대로 견주는 시험이 있으면 표지를 붙이는 task 가 같은 task 에서 그 기대값만 `tagShareUrl` 꼴로 바꾼다(ADR-0034 2.7, TASK-0a 가 목록을 적는다). **S4a: 인수 시험에서는 찾지 못했다. TASK-0a 대응표에 있으면 이 task 가 고친다.**
- seo-geo-aeo TC-seo-geo-aeo-005(공개 페이지 대표 주소는 쿼리와 상관없다)와 색인 제외 TC: 대표 주소·robots 는 그대로다. TC-epic-20261115-2-006 이 비공개 경로 쪽을 본다.
- scripts-smoke-mjs-db TC-scripts-smoke-mjs-db-003: `smokeBrowserContextOptions` 의 `extraHTTPHeaders` 를 두 표지 헤더와 깊게 같다고 단언한다. ADR-0034 2.4 가 그 값에 `x-crossfate-smoke: '1'` 을 더하므로 2.4 를 맞추는 task(둘 가운데 나중에 머지되는 task)가 그 기대값에 그 헤더를 더한다. 표지 헤더 두 값 단언의 뜻은 그대로다. **S4a: 시험 파일(`integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` 44·46행)이 QA 소유라 이 task 가 고친다. 토큰이 null 인 46행도 `{ 'x-crossfate-smoke': '1' }` 가 된다. TASK-2 가 green 으로 만든다.**
- 기존 연기 테스트 시험(`scripts/smoke-lib.test.mjs` 의 `parseSmokeArgs`·`summarizeResults` 등): 인자·단계·출력은 그대로다.
- epic-20261102 GA4 동의·`sanitizePageUrl` 시험: 이 에픽은 GA4 쪽 코드를 바꾸지 않으므로 그대로다.
- `worker.ts` 의 noindex 헤더를 보는 시험(seo-geo-aeo TC-seo-geo-aeo-053 등): `withLanding` 이 응답 객체를 바꾸지 않으므로 그대로다.

## 4. TC 와 task 짝

| TC | oracle | 루트 | 쓰는 task(authors) | green 으로 만드는 task(tested-by) | red-first |
|---|---|---|---|---|---|
| TC-epic-20261115-2-001 | integration | integration_test | TASK-0d | TASK-1 | assertion 실패 |
| TC-epic-20261115-2-002 | widget | test | TASK-0d | TASK-1 | assertion 실패 |
| TC-epic-20261115-2-003 | widget | test | TASK-0d | TASK-1 | assertion 실패 |
| TC-epic-20261115-2-004 | widget | test | TASK-0d | TASK-1 | assertion 실패 |
| TC-epic-20261115-2-005 | widget | test | TASK-0d | TASK-1 | assertion 실패 |
| TC-epic-20261115-2-006 | integration | integration_test | TASK-0d | TASK-1 | baseline green |
| TC-epic-20261115-2-007 | widget | test | TASK-0d | TASK-1 | baseline green |
| TC-epic-20261115-2-008 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261115-2-009 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261115-2-010 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261115-2-011 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261115-2-012 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261115-2-013 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261115-2-014 | integration | integration_test | TASK-0d | TASK-2 | assertion 실패 |
| TC-epic-20261104-029(기대값 고침) | widget | test(epic-20261104) | TASK-0d | TASK-1 | assertion 실패 |
| TC-scripts-smoke-mjs-db-003(기대값 고침) | integration | integration_test(scripts-smoke-mjs-db) | TASK-0d | TASK-2 | assertion 실패 |

- TASK-1 몫 TC 와 TASK-2 몫 TC 를 같은 시험 파일에 섞지 않는다. 파일 머리 단언은 그 파일 TC 의 심볼만 본다(plan-qa-07).
- 스텁 기본값(`context/TASK-0a.md` 2.2)이 red 자리다. `tagShareUrl` 스텁이 `''` 를 돌려주므로 고친 TC-epic-20261104-029 의 복사 단언이 assertion 으로 red 다.
- 골든 `share-urls.before.json` 은 TASK-0a 대응표가 적은 「epic root 가 갈라진 main 커밋」 에서 뽑는다. 그 커밋에는 이 에픽 Key 가 없으므로 버튼은 접근 이름과 앞 에픽 Key 로 찾는다(테스트 계획 1절).
