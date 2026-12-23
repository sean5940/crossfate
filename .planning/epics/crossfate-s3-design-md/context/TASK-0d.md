# context/TASK-0d: 테스트 계획 공통 규칙·실행 환경·회귀 보존 사본

원본과 해시(입력 매니페스트의 `git_blob`):

- Product `epics/crossfate-s3-design-md/test-plan.md` `83c2f7cc17b4849fe8dfe3892916fcd919a901a2`
- Product `epics/crossfate-s3-design-md/analytics-spec.md` `c72c172a1cca41dfd823b58bb53227b981eaf9c6`

TC 원문은 green 으로 만드는 task 의 사본에 한 번씩 실었다.

| TC | 링크 줄 | 원문 |
|---|---|---|
| TC-crossfate-s3-design-md-001 | verifies: AC-crossfate-s3-design-md-001; oracle: integration | `TASK-4.md` |
| TC-crossfate-s3-design-md-002 | verifies: AC-crossfate-s3-design-md-001; oracle: widget | `TASK-1.md` |
| TC-crossfate-s3-design-md-003 | verifies: AC-crossfate-s3-design-md-003; oracle: integration | `TASK-1.md` |
| TC-crossfate-s3-design-md-004 | verifies: AC-crossfate-s3-design-md-004; oracle: integration; observes: EVT-01·02 | `TASK-1.md` |
| TC-crossfate-s3-design-md-005 | verifies: AC-crossfate-s3-design-md-005; oracle: integration; observes: EVT-03·04 | `TASK-3.md` |
| TC-crossfate-s3-design-md-006 | verifies: AC-crossfate-s3-design-md-006; oracle: integration | `TASK-3.md` |
| TC-crossfate-s3-design-md-007 | verifies: AC-crossfate-s3-design-md-007; oracle: integration | `TASK-3.md` |
| TC-crossfate-s3-design-md-008 | verifies: AC-crossfate-s3-design-md-008; oracle: integration; baseline: green | `TASK-4.md` |
| TC-crossfate-s3-design-md-009 | verifies: AC-crossfate-s3-design-md-002; oracle: integration | `TASK-4.md` |
| TC-crossfate-s3-design-md-010 | verifies: AC-crossfate-s3-design-md-002; oracle: integration | `TASK-4.md` |
| TC-crossfate-s3-design-md-011 | verifies: AC-crossfate-s3-design-md-004; oracle: integration; baseline: green | `TASK-1.md` |
| TC-crossfate-s3-design-md-012 | verifies: AC-crossfate-s3-design-md-006; oracle: integration; observes: EVT-03 | `TASK-3.md` |
| TC-crossfate-s3-design-md-013 | verifies: AC-crossfate-s3-design-md-006; oracle: integration | `TASK-3.md` |
| TC-crossfate-s3-design-md-014 | verifies: AC-crossfate-s3-design-md-002; oracle: integration | `TASK-4.md` |
| TC-crossfate-s3-design-md-015 | verifies: AC-crossfate-s3-design-md-002; oracle: integration | `TASK-4.md` |
| TC-crossfate-s3-design-md-016 | verifies: AC-crossfate-s3-design-md-007; oracle: integration | `TASK-3.md` |

## 테스트 계획 1절 공통 규칙

- Key: 화면 요소는 `data-ux-key` 로만 찾는다. 값은 레지스트리 표기에서 `uxkey:` 를 뺀 문자열이다(예: `ux.crossfate_s3_design_md.02.scene_frame`). 시험 파일 안 상수 한 곳에 모은다. 공통 부품 비교는 시험 표지 `data-ui`(`button-primary`·`button-secondary`·`button-link`·`patch`)로 찾는다(ADR-0078 2.2). 공통 틀은 `data-frame-chrome`, 언어 고르기는 `data-language-links` 로 찾는다.
- 공개 화면 목록: PRD 2절의 열세 주소를 시험 지원 표 `PUBLIC_SCREENS` 에 둔다. 한국어 첫 화면 `/ko`, 영어 첫 화면 `/en`, 생년월일 입력, 개인 결과, 그룹 결과, 궁합 결과, 상세 리포트, 유형 페이지 하나, 체계 허브 하나, 해설 글 하나, 뽑기 화면 `/ko/omikuji`, 뽑기 결과 하나, 결과별 공유 페이지 하나다. 칸은 여섯이다.
  - 이름과 주소.
  - 그 화면의 주 행동 Key. 화면마다 채운 주 행동은 하나다(UXDR-0073).
  - 링크로 그린 버튼 Key 목록. `Button` 이 `href` 를 받아 `<a>` 로 그린 것이다(예: 첫 화면 `omikuji_entry`·`guides_link`·`types_link`, 뽑기 결과 `saju_cta`·`redraw`).
  - 입력칸 오류를 일으키는 방법. 입력칸이 없으면 빈칸이다.
  - 언어 고르기 기대 대상. 열린 다른 언어마다 가야 할 주소다(TC-014).
  - 결과·리포트·공유처럼 발급 기록이 있어야 열리는 화면은 시험용 D1 에 고정 기록을 넣어 연다.
  - 주소와 Key 와 기대 대상은 TASK-0a 가 공개 페이지 등록부(ADR-0009)와 epic root 빌드의 라우트, 앞 에픽 시험 fixture·레지스트리에서 확정한다. 유형 페이지는 한국어 첫 유형 하나, 해설 글은 등록부 첫 글 하나다.
- 두 판: 밝은 판은 `colorScheme: 'light'`, 어두운 판은 `colorScheme: 'dark'` 문맥이다(`browser.newContext({ colorScheme })`). 판을 고르는 스크립트·쿠키가 없고 CSS `prefers-color-scheme` 으로만 갈린다(ADR-0078 2.1). 설정을 모를 때는 `colorScheme: 'no-preference'` 이고 밝은 판과 같아야 한다.
- 배포 전 빌드: 「배포 전」 은 이 에픽의 epic root 커밋이다(PRD 2절). 그 SHA 는 TASK-0a 가 시험 지원 상수 `EPIC_ROOT_COMMIT` 에 적는다. 배포 전 빌드가 필요한 TC 를 위해 시험 지원 도우미가 `git worktree add` 로 그 커밋을 임시 디렉토리에 꺼낸다. 같은 명령으로 빌드해 다른 포트에 띄우고 두 빌드는 같은 시험용 D1 사본을 읽는다. 이 도우미와 상수는 운영 6절 심볼이 아니다.
- 이벤트 읽기:
  - 동의 배너의 수락 버튼(`[data-sdlc-consent=accept]`)을 누른 뒤 init script 로 `window.gtag` 호출을 기록하는 탐침(앞 에픽의 `installGtagProbe` 꼴)을 단다.
  - 기록은 `page.exposeBinding` 으로 시험 쪽에 바로 넘겨 쪽 이동 뒤에도 남게 한다.
  - GA 수집 주소 요청은 가로채 막고 센다. 측정 ID 는 시험용 가짜 값이다.
- 값 표: 아래 값은 시험 파일 안 표로 옮겨 견준다.
  - `home_view` 의 새 `layout` 값 `jogakbo` 와 허용 값 `dashboard`·`jogakbo`(analytics-spec EVT-crossfate-s3-design-md-01, ADR-0078 2.5).
  - 카드 값 `personal`·`group`·`match`.
  - 첫 화면 링크 대상(UX-crossfate-s3-design-md-01 1절 표).
  - 기능 입구 기대표: 기능마다 주소와 Key(ADR-0078 2.6, 신년 운세 `/newyear` 와 `ux.crossfate_s3_design_md.01.feature_newyear`).
  - 장면 모델 주소 `/omikuji/santong/santong.glb`, 옛 모델 이름 `omikuji-box.glb`, glTF 노드·재질 이름 `Santong`·`SantongWood`·`Stick`, 정지 그림 `santong.webp`(ADR-0078 2.8).
  - 캔버스 크기 폭 390 은 294x330, 폭 1280 은 464x476(ADR-0078 2.8, UX-02 1절).
  - 등급 그림 자리 크기 폭 390 은 152x152, 폭 1280 은 240x240(ADR-0078 2.9, UX-03 1절).
  - DESIGN.md v5 「한국 판」 색 역할 표의 밝은 판·어두운 판 hex 와 대비 쌍 기대표(N절 판단 2).
  - 반경: 버튼 4px, 조각 0(DESIGN.md v5).

  구현 모듈의 상수를 기대값으로 쓰지 않는다. 그렇게 하면 상수가 틀려도 시험이 통과한다. 상수가 표와 같은지는 그 상수를 보는 TC 본문에서 따로 본다.
- 브라우저 갈래:
  - 브라우저 TC 는 Vitest `it()` 안에서 `launchChromium` 으로 브라우저를 띄우고 `browser.newContext()` 로 문맥을 만든다. 테스트 러너 fixture(`page`·`request`)에 기대지 않는다.
  - HTML 만 받는 동작은 Node `fetch` 로 한다.
  - 실제 장면(webgl 판)이 필요한 TC 는 chromium 을 SwiftShader WebGL 로 띄운다(4절). 도우미가 실행 인자를 받지 못하면 TASK-0a 가 인자를 넘기는 선택 칸을 더한다.
  - 폭 390·375 는 `isMobile`·`hasTouch` 문맥이고 폭 1280 은 데스크톱 문맥이다.
  - 대비 검사는 `@axe-core/playwright` 의 `AxeBuilder` 에 그 `Page` 를 넘겨 돈다.
  - WebGL 끔은 init script 로 `HTMLCanvasElement.prototype.getContext` 가 `webgl2`·`webgl` 에 null 을 돌려주게 한다. 동작 줄이기는 `reducedMotion: 'reduce'` 문맥이다.
  - 실시간 3D 캔버스 수는 init script 가 `getContext('webgl2'|'webgl')` 이 null 이 아닌 값을 돌려준 서로 다른 캔버스를 세어 잰다. DOM 의 `canvas` 수만 세지 않는다.
- 머리 단언: 시험마다 공통 머리 단언은 그 TC 가 관측하는 요소의 Key 가 화면에 있는지까지만 본다. 다른 task 가 채울 상수·스위치·함수 값(`HOME_LAYOUT`·`FEATURE_ENTRIES`·`CONTRAST_PAIRS`·`SCENE_CANVAS_SIZE`·`SANTONG_SCENE`·`TEXT_STRETCH_ENV` 등)은 머리에서 견주지 않고 그 값을 보는 TC 본문에서만 본다(plan-qa-07).
- 시험 위치: `test/acceptance/crossfate-s3-design-md/` 아래다. 이 위치는 `trace.test_roots` 의 `test/` 안이다. CIC-0002(job `cic-0002-acceptance`)의 인수 명령이 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 시험 도우미 `extractIndexedText`·`linkTargets` 는 같은 디렉토리의 `helpers.ts` 다(ADR-0078 2.7).

원문은 `EPIC_ROOT_COMMIT` 과 표 값을 TASK-0a 가 시험 지원 파일에 적는다고 했다. 이 계획에서는 시험 경로가 QA 소유라 TASK-0a 는 `impl/TASK-0a.md` 에 값을 적고 TASK-0d 가 시험 지원 파일로 옮긴다.

## 테스트 계획 4절 실행 환경

- 테스트 루트: `test/acceptance/crossfate-s3-design-md/` 이다. Product `pipeline.yaml` `trace.test_roots` 의 `test/` 안이다.
- 도구 판:
  - Node 와 pnpm 판은 Source 저장소 고정 판을 따른다(`corepack pnpm`).
  - Vitest, Playwright 라이브러리(`launchChromium` 이 쓰는 것), axe-core 판도 Source `package.json` 고정 판이다.
  - axe-core 가 없으면 TASK-0a 가 `@axe-core/playwright` 를 devDependency 로 더하고 판을 고정한다.
- 브라우저: `launchChromium` 이 띄우는 chromium 이다. webgl 판이 필요한 TC(001 의 뽑기 화면, 005, 006, 012 의 동작 줄이기 갈래, 013 의 탐침 갈래)는 `--use-angle=swiftshader --enable-unsafe-swiftshader` 로 띄워 WebGL2 를 얻는다.
- 화면 크기: 390x844·375x812(`isMobile`·`hasTouch`)와 1280x800 이다. 판은 TC-001·009 가 light·dark 둘이고 나머지는 light 다.
- 빌드 셋: 운영 빌드, 배포 전 빌드(epic root), 시험 빌드 둘(`build:stretch`, `CF_SCENE_PROBE=1`)이다. 시험 빌드는 필요한 TC 가 있을 때만 한 번씩 빌드한다. 탐침 빌드는 TC-013 이 Node 갈래로 돌면 만들지 않는다.
- 글꼴: Hahmlet·Gothic A1 은 `next/font` 자체 호스팅이다(ADR-0078 2.1). 시험 문맥은 외부 네트워크를 막는다. 운영 빌드가 외부 글꼴 서버를 부르면 그 요청이 실패로 드러난다.
- 시간대는 `Asia/Seoul` 이다. 뽑기 날짜와 하루 세 번 셈이 KST 이기 때문이다.
- 시험용 D1 은 로컬(wrangler·miniflare)이고 이관을 모두 적용한 상태다. 배포 전 빌드와 새 빌드가 같은 사본을 읽는다. 운영 D1·운영 GA4·외부 네트워크에는 닿지 않는다.
- 배포 전 빌드: `git worktree` 로 `EPIC_ROOT_COMMIT` 을 꺼내 같은 빌드 명령으로 빌드한다. 저장소 전체 이력이 필요하므로 얕은 복제를 쓰지 않는다. 한 번 실행에 한 번만 빌드하고 TC-004·008 이 함께 쓴다.
- 돌리는 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 이다(ADR-0078 7절). 이 계획의 TC 열여섯은 브라우저 TC 를 포함해 모두 이 Vitest 명령 하나로 돈다. 결과는 `acceptance-report.json`(artifact `ultra-acceptance-report`)에 남는다. 따로 도는 Playwright 단계는 없다.
- golden TC 는 없다.

## 테스트 계획 5절 회귀 보존

- 이번 계획의 보존 TC 는 둘이다. TC-008 은 색인 페이지, TC-011 은 동의 갈래를 본다.
- 앞 에픽 epic-20261220·epic-20261220-i2 인수 시험 가운데 아래 것은 그대로 서야 한다. Key 와 관측이 바뀌지 않는다.
  - 뽑기 동작의 흐름(흔들기 시작·꾹 누르기·게이지·남은 횟수·하루 세 번), 첫 청크에 three·Rapier 0개.
  - 무료 열기.
  - i2 의 결과 발급 자료(등급 이름·열 항목·산가지 번호)와 앞 증분 기록을 처음 글로 여는 회귀 시험(epic-20261220-i2 REQ-003).
- 기대값이 바뀌는 앞 시험(ADR-0078 2.10)은 S4a 가 기존 시험 변경 task 로 둔다. 이 계획의 TC 가 대신 판정하는 몫은 아래와 같다.
  - 옛 육각 상자 단언(모델 `omikuji-box.glb`·노드 이름·벽 수 6·치수): 상자가 산통으로 바뀌므로 그 단언을 지운다. 산통 모델·벽 수 14 는 TC-006, 이탈 0 은 TC-013 이 본다.
  - ADR-0070 판 이 계획의 고정 장면 TC(장면 파일 blob 같음, `OMIKUJI_FIXED_SCENE_FILES`): 장면 코드를 고치게 되어(PRD N절) 폐기했다. 시험 파일이 이미 있으면 지운다.
  - 첫 화면의 주 CTA·까치·누적 수·가격 절 Key 단언(home-first-screen-ac·epic-20261102 계열): 걷힌 요소이므로 그 단언을 지운다. 진입 조각과 링크 대상은 TC-003·004 가 본다.
  - 첫 화면 `layout` 단언(`dashboard`·`design_v3`): TC-004 가 `jogakbo` 와 허용 값을 본다.
  - calm 부품 시험(UXDR-0039 계열): 부품이 지워지므로 그 시험을 지운다. 0개인지는 TC-010 이 본다.
  - 옛 토큰(`DESIGN_TOKENS`·`--cf-color-*`·반경 14·18)과 다크 갈래 없음 단언: 토큰이 `KR_TOKENS` 두 판으로 바뀌므로 지운다. TC-002 가 본다.
  - 뽑기 화면 액자·캔버스 크기 단언(342x300·260x270 등): TC-005 가 294x330·464x476 을 본다.
  - 결과 화면 쪽지 Key(`ux.crossfate_s3_design_md.03.slip`)·여덟 항목 단언: 쪽지를 걷었다. 내용·순서는 TC-007, 움직임 없는 문맥은 TC-016 이 본다.
  - 물러서기 판 `render`=`svg_only` 단언: 정지 그림 판은 `fallback` 이다(analytics-spec). TC-012 가 본다.
  - 뽑기·결과·공유 골든과 화면 스냅샷: 새 배치로 다시 뽑거나 지운다.
- 궁합 공유 상자의 「다시 결제해야 해요」 문구는 앞 에픽 몫이다(PRD N절). 이 계획은 그 문구를 보지 않고, 골든을 다시 뽑을 때도 문구를 그대로 둔다.

## 테스트 계획 N절 판단 1·2·3

- 판단 1(AC-002 의 기준 부품):
  - 주 행동 기준: AC-002 는 「한국어 첫 화면의 같은 부품」 과 견주라고 한다. 첫 화면은 채운 주 행동을 개인 운세 조각으로 두고 채운 버튼(`button-primary`)을 따로 두지 않았다(UX-01, 아래 버튼은 모두 테두리 버튼). 그래서 색·글꼴은 개인 조각에서, 버튼 반경은 같은 화면의 `Button` 부품에서 잡는다.
  - 조각 기준: 조각은 한 부품 `Patch` 가 바탕 토큰(`tone`)만 바꿔 그린다(ADR-0078 2.2). 조각마다 바탕색이 다른 것이 조각보 설계라 「배경색이 같다」 를 「첫 화면 조각이 쓰는 바탕색 가운데 하나다」 로 읽었다. 테두리와 반경은 그대로 같아야 한다.
  - 「버튼·카드 글 요소」(AC-002 1.5배 부분): `[data-ui^=button-]`·`[data-ui=patch]` 와 그 안의 글 요소로 읽었다.
  - AC-001 의 부품 범위: 「버튼·입력칸 경계」 라고 적었다. 그래서 조각 링크는 경계 3:1 대상에서 뺐다. 조각은 글자로 식별되는 링크다(WCAG 1.4.11). 조각 안 글자 대비는 axe 가, 조각 링크의 포커스 표시는 TC-001 포커스 검사가 본다.
- 판단 2(대비 쌍 기대표):
  - 기대표 A 는 DESIGN.md v5 「한국 판」 색 역할 표와 「한국 판 다크 쌍」 표의 잰 대비 칸을 판마다 옮긴다. `CONTRAST_PAIRS` 에 같은 `min` 으로 있어야 한다(ADR-0078 6절 주석). 최소한 아래를 든다.
    - 밝은 판 글자 4.5: 본문 글자 × `kr-changho`·`kr-saemosi`·`kr-yeonjjok`·`kr-yeonchija`·`kr-yeonssuk`·`kr-chija`, `#ffffff` × `kr-hongwha`.
    - 어두운 판 글자 4.5: `kr-mosi`·`kr-mosi-muted` × `kr-ottchil`·`kr-ottchil-raised`·`kr-jjok-night`·`kr-ssuk-night`, `#ffffff` × `kr-hongwha`.
    - 두 판 경계·포커스·오류 3: 버튼 테두리·입력칸 테두리·포커스 링·오류 테두리 색 × 그 판 바탕과 조각 바탕.
  - 기대표 B 는 `CONTRAST_PAIRS` 에 없어도 되는 사용 쌍이다(예: 산가지 꼬리표 쪽 테두리 글자 × `kr-saemosi`, 어두운 판 낙관 `kr-jagae-pink` × `kr-ottchil-raised`). 값만 `KR_TOKENS` 로 잰다. 쌍 이름은 TASK-0a 가 DESIGN.md v5 표 이름으로 맞춘다.
  - 실제 화면의 쌍(모시 결 위 글자 포함)은 TC-001 이 본다.
- 판단 3(AC-008 의 본문): 「본문 글자(태그를 뺀 문자열, 언어 고르기 글은 뺀다)」 를 ADR-0078 2.7 의 `extractIndexedText` 로 읽었다. 언어 고르기(`data-language-links`)와 공통 틀(`data-frame-chrome`: 머리줄·서랍·바닥 내비)은 이번 증분이 모든 화면에 새로 넣는 것이라 색인 본문이 아니다. 바닥 링크 라벨 「취소·환불 정책」 → 「취소 정책」 은 AC-003 이 바꾸라고 하는 것이다. 이 바닥 줄이 공통 틀 표지 밖에 있으면 TC-008 에서 차이로 드러나므로 TASK-0a 가 바닥 줄을 `data-frame-chrome` 안에 두는지 확인한다.

## 이벤트(analytics-spec 1절 요지)

| 이벤트 | 매개변수 | 세는 시점 |
|---|---|---|
| `home_view` | `layout`=`jogakbo` | 동의 뒤 첫 화면 마운트 때 한 번 |
| `home_card_click` | `card`=`personal`·`group`·`match` | 진입 조각을 누를 때 한 번. 기능 입구는 보내지 않는다 |
| `omikuji_render` | `render`=`webgl`·`fallback`·`svg_only` | 장면의 판이 정해질 때 한 번. 정지 그림 판은 `fallback` |
| `omikuji_draw` | 앞 에픽 정의 그대로 | 결과 화면이 처음 그려질 때 한 번 |
