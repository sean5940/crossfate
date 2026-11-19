# TASK-0d 설계 사본

TASK-0d(QA) 워커가 읽는다. 테스트 계획 머리말·1·4·5절과 N절 엔지니어 확인 요청에 대한 S4a 의 답을 싣는다. TC 원문은 TC 를 `tested-by` 로 가진 구현 task 의 context 에 있다(TC-001·002·003·004·012 → `context/TASK-1.md`, TC-005·006·009 → `context/TASK-2.md`, TC-007·008·010·011 → `context/TASK-3.md`). 해시는 입력 매니페스트와 대조한다.

| 원본(Product) | git_blob |
|---|---|
| epics/omikuji-draw-i4/test-plan.md | ca0bbe7dbfbc38106227af50713c8f3483397cee |
| epics/omikuji-draw-i4/ux/keys.md | cfb03bc00393dedd7dba844b8c8b1fd4d35f1ab7 |
| decisions/adr/0044-lite-hardening.md | 764cef35a295455a4b38a41301e92485e1bc25c4 |

## 1. 테스트 계획 머리말과 1절 공통 규칙(원문)

> TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다. 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-omikuji-draw-i4-002 지난 날짜 결과에는 횟수 숫자 줄이 없다 (sqlite)', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획의 device_manual TC 는 TC-011·012 뿐이고 `phase: post_deploy` 를 달지 않는다.
> 지금 동작이 그대로인지 보는 새 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-009·010 둘).

> | oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
> | integration | Node 환경 시험 프로세스 안에서 처리기·저장소·순수 함수·페이지 진입점·`public/` 파일을 부르거나 읽고 반환값·저장소 행·렌더 HTML 을 본다. HTML 은 `react-dom/server` 의 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`, `resolveOmikujiResultPage`·`loadResultView`·`loadSharedView`·`renderOmikujiSharedPage`, 결과 라우트의 `generateMetadata`·`OMIKUJI_RESULT_ROBOTS`, `OmikujiResultNotFound`, `inkArtSrc`, `verseFor`·`validateOmikujiVerses`·`hyungClosingViolations`·`lastWordOf`·`OMIKUJI_VERSES_KO`, `previewInputHash`, `DrawStore.ensureShareId`·`listDrawRows`, `OMIKUJI_SHARE_QUERY`, `uxKeyI4` |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트나 페이지 진입점이 낸 요소를 렌더하고 `fireEvent` 로 누르고 `fetch`·`IntersectionObserver`·오디오·진동·`localStorage`·캔버스 대역의 기록과 GA4 기록을 본다 | 위 페이지 진입점, `OmikujiDrawPanel`·`OMIKUJI_SOUND_SRC`·`SOUND_PREF_KEY`·`HOLD_ADVANCE_MS`, `createSoundPlayer`, `OmikujiResult`·`OmikujiSaveButton`·`buildShareImageSpec`·`renderShareImage`·`SHARE_IMAGE_SIZE`, `stubAudio`(test-support), ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`, epic-20261102 테스트 계획 1절 「동의 문맥」 의 `renderWithConsent`·「결제 흐름」 의 `checkoutFlowScreenElement` |

> 공통 규칙: 앞 증분 계획(epics/omikuji-draw-i3/test-plan.md) 1절의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「기본 export 진입점」·「가짜 서버」·「이동」·「누르고 있기」·「글 접기」·「GA4 대역」·「화면에 들어옴」·「캔버스·내려받기 대역」·「오디오·진동 대역」·「개인정보 대조」·「경로」·「단계」·「흉 문구 기준」·`server-only` 와 운영 주소·토큰·요청 키 상수)은 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.
>
> - Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.omikuji_draw_i4.` 를 붙인 문자열이다(예: `02.redraw_past` = `ux.omikuji_draw_i4.02.redraw_past`). keys.md 열두 값 밖의 요소는 앞 레지스트리의 Key 를 그대로 쓴다: 앞 증분 결과 화면 요소는 `o3.<NN>.<element>`(= `ux.omikuji_draw_i3.<NN>.<element>`, 예: `o3.02.sijo_chojang`·`o3.02.todo_line`·`o3.02.saju_cta`), 첫 증분 뽑기 화면 요소는 `old01.<element>`(= `ux.omikuji_draw.01.<element>`, 예: `old01.remaining`·`old01.shake_start`)로 적는다. 옮겨 간 Key 의 옛 이름(`ux.omikuji_draw_i3.02.save_image` 처럼 keys.md N절이 i4 로 옮겼다고 적은 열두 개)은 화면에 0개인지 TC 안에서 함께 본다. 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수로 두고 `[data-ux-key="..."]` 로 찾는다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(문구 상수, 자산 파일, 새 Key)을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다, plan-qa-07).
> - 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `DAY0 = '2026-12-01'`, `T1 = '2026-12-02T03:00:00.000Z'`(KST 12-02 12:00), `DAY1 = '2026-12-02'`. KST 자정 경계: `T_EDGE_SAME = '2026-12-01T14:59:59.999Z'`(KST 12-01 23:59:59.999, 같은 날), `T_EDGE_NEXT = '2026-12-01T15:00:00.000Z'`(KST 12-02 00:00:00, 지난 날짜. UTC 날짜는 아직 12-01 이라 UTC 로 비교하면 틀린다). 시계는 `world.clock.set(new Date(iso))` 로, 시계를 받지 않는 진입점은 `vi.setSystemTime` 으로 옮기고 끝에서 되돌린다.
> - 횟수 숫자 줄 판정: `COUNT_LINE_RE = /\d+\s*번\s*남/`. 「지난 날짜」 문맥에서 이 식에 맞는 글이 화면 전체 `norm(textContent)` 에 0개이고 `다시 뽑기` 글도 0개다. 같은 날 문맥의 `02.redraw` 글은 `다시 뽑기(오늘 N번 남음)` 이고 N 은 3 에서 그날 시드한 기록 수를 뺀 값이다.
> - 단계 파일 이름(테스트 안 독립 상수): `INK_FILE = { daeun: 'daeun', jungun: 'jungun', soun: 'soun', botong: 'botong', sohyung: 'sohyung', junghyung: 'junghyung', daehyung: 'daehyung' }`. 기대 경로 `inkPathOf(g) = '/omikuji/ink/' + INK_FILE[g] + INK_EXT`. `INK_EXT` 는 `inkArtSrc('daeun')` 의 확장자(`.webp`, ADR-0044 N절이 `.png` 로 바꿨으면 `.png`)이고 일곱 모두 같은 확장자여야 한다. 파일 위치는 테스트 파일에서 `apps/web` 까지 올라가 정한 `PUBLIC_DIR = <apps/web>/public` 이고 「응답 200」 은 `PUBLIC_DIR + 경로` 정규 파일이 있고 0바이트가 아니라는 뜻이다(정적 자산은 파일이 있으면 200 으로 나간다).
> - 수묵화 대체 글(테스트 안 독립 상수, UX-omikuji-draw-i4-02 3절 표): `INK_ALT` 일곱 — 대운 `대운 수묵화: 동쪽 산 소나무 위로 아침 해가 걸린 그림`, 중운 `중운 수묵화: 보름달 아래 매화 가지가 핀 그림`, 소운 `소운 수묵화: 바람에 살짝 기운 대나무 몇 줄기 그림`, 보통 `보통 수묵화: 잔잔한 물 위 돌다리가 이어진 그림`, 소흉 `소흉 수묵화: 옅은 안개 속 산길이 굽어 오르는 그림`, 중흉 `중흉 수묵화: 비 내리는 처마 아래 빈 의자가 놓인 그림`, 대흉 `대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림`.
> - 이미지 머리 해석(테스트가 따로 짠 함수): `imageSize(bytes)` 는 webp(`RIFF`…`WEBP`, 청크 `VP8X`·`VP8L`·`VP8 `)와 png(`IHDR`)의 가로세로를 읽는다. 두 형식 밖이면 null 이다.
> - 흉 풀이 끝맺음 판정(테스트 안 독립 함수, 구현의 `lastWordOf` 와 따로 짠다): `endWordOf(reading)` 은 풀이를 `trim` 하고 `/(?<=[.!?…])\s+/` 로 문장을 나눠 비지 않은 마지막 문장을 잡은 뒤 끝의 `[.!?…"'“”‘’」』)\s]+` 를 떼고 공백으로 나눈 마지막 토큰이다. `HYUNG = ['sohyung', 'junghyung', 'daehyung']`. 「풀」 은 `retired` 가 아닌 글만 센다.
> - 소리 대역: `audio = stubAudio()`(ADR-0044 6절)를 TC 안에서 놓고 끝에서 `audio.restore()` 한다. `audio.created` 는 `new Audio(src)` 가 불린 `src` 의 기록, `audio.plays` 는 `play()` 가 불린 `src` 의 기록이다. 「소리 파일 요청」 은 `audio.created` 의 `pathOf` 가 `OMIKUJI_SOUND_SRC` 두 값(`/omikuji/sound/shake.wav`·`/omikuji/sound/open.wav`) 가운데 하나인 것을 센다. 「늦게 오는 문맥」 은 `play()` 가 끝나지 않는 Promise 를 내는 대역이고 「거부 문맥」 은 `DOMException('', 'NotAllowedError')` 로 reject 하는 대역이다. 가짜 서버의 `requests` 에도 `/omikuji/sound/` 로 가는 `fetch` 가 없어야 한다.

## 2. 테스트 계획 4절 실행 환경·5절 회귀 보존(원문)

> - 테스트 루트: 자동 TC 는 모두 `test/acceptance/omikuji-draw-i4/` 에 둔다(ADR-0044 7절 CIC-0002). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - 실행기: vitest. integration TC 파일 머리에 `// @vitest-environment node`, widget TC 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. 공유 설정 파일 없이 테스트 파일 안에서 정한다. TC-003 의 `PUBLIC_DIR` 읽기는 `node:fs` 로 한다(integration 환경).
> - 저장소: `createOmikujiTestWorld` 의 `'sqlite'` 는 이관을 모두 적용한 `sqliteD1()`, `'file'` 은 임시 디렉터리를 쓰고 끝에서 지운다. TC-001·002 는 두 구현에서 같은 단언으로 돌고 테스트 이름 끝에 `(sqlite)`·`(file)` 을 붙인다. TC-003·006 은 `sqlite` 만 쓴다. widget TC 는 `db: 'memory'` 를 쓴다.
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 `kstDateKey` 가 실행기 시간대와 상관없이 내고 시각은 시험 세계 시계와 `vi.setSystemTime` 으로 옮긴다. TC-002 의 `T_EDGE_NEXT` 가 UTC 날짜 비교를 잡는다.
> - 난수: 발급 TC 는 `createSeededRandom` 으로 결정적으로 돈다. 공유 ID 는 실제 `newShareId` 를 쓰고 값이 아니라 꼴·같음·다름만 견준다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0044 7절). 운영 주소는 앞 증분 계획 1절대로 시험 안에서 정하고 되돌리며 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
> - 외부 호출: 운영 GA4·운영 D1·Google 광고 서버·네트워크에 닿지 않는다. jsdom 은 오디오·이미지 자원을 받지 않고 소리는 `stubAudio()` 가 `new Audio(src)` 호출을 센다.
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. user-event 는 들이지 않는다.

> 5절: 앞 증분 인수 시험(`test/acceptance/omikuji-draw-i3/` 의 TC-omikuji-draw-i3-001~018)은 이 증분이 지킨다. 단 keys.md N절이 i4 로 옮긴 Key(`sound_toggle`, 02 의 `grade_name`·`result_art`·`ink_art`·`reading`·`save_image`·`redraw`·`not_found_title`·`not_found_link`)를 `ux.omikuji_draw_i3.*` 문자열로 찾던 단언은 Key 문자열의 이름만 같은 커밋에서 바꾼다(ADR-0044 2.6). 단언 내용은 고치지 않는다. 같은 Key 이름 바꾸기로 앞 증분 TC-002·003·005·006·007·010·014 가 영향을 받을 수 있다.
> `TC-ad-open-global-009`·`TC-omikuji-draw-i2-020` 의 기대값 정리와 `TC-omikuji-draw-i3-006`·`007`·`010` 뒤쪽 단언이 실제로 도는지의 확인은 TC 가 아니라 `derived: true` TASK 하나다(ADR-0044 2.6 ①②). 처리방침 시험의 읽기 방식은 바꾸지 않는다(③).
> 소리: 앞 증분 TC-014 가 「켜면 채우는 동안과 결과가 열릴 때 소리가 난다」 를 `HTMLMediaElement.prototype.play` 대역으로 본다. 소리 파일 요청을 켠 뒤로 늦추면(ADR-0044 2.4) TC-014 의 단언(켠 뒤 재생 기록)은 그대로 서지만 대역이 `new Audio` 를 화면 열림 때 기대했다면 그 줄만 소리 켜짐을 먼저 켠 뒤 세도록 바꾼다(ADR-0044 Risks 넷째 줄). 단언은 고치지 않는다.
> 수묵화 규격: ADR-0044 6절이 1080×1080 이던 앞 ADR-0035 의 `omikuji ink assets exist`(있으면)를 2:1 규격 시험으로 바꾼다고 적었다. TC-003 이 그 규격(2:1, 가로 1200 이상, 200KB 이하)을 AC 단언으로 본다.

S4a 주: 마지막 줄(`omikuji ink assets exist` 바꾸기)은 비인수 시험(`apps/web/**/__tests__/`)이라 TASK-1 이 한다. 처리방침 시험·사이트맵·llms.txt·등록표 시험은 고치지 않는다.

## 3. 테스트 계획 N절 엔지니어 확인 요청 여덟에 대한 S4a 의 답

S4a 가 Source(epic root 의 머지본)에서 본 값이다. 확신이 서지 않는 것은 TASK-0a 기록(`impl/TASK-0a.md`)을 따른다.

1. 사이트맵 진입점은 `apps/web/app/sitemap.ts`, llms.txt 는 `apps/web/app/llms.txt/route.ts` 가 있다(경로는 계획과 같다). 반환 꼴은 TASK-0a 기록을 따른다.
2. 공유 페이지 `apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx` 에 `generateMetadata` 가 있다. 찾을 수 없으면 `{ title, robots: { index: false } }` 를 돌려준다(32줄). 인자·`openGraph.images` 꼴은 TASK-0a 기록을 따른다.
3. 미리보기 스크립트는 `apps/web/scripts/omikuji-preview/render.mts`, 그림은 `apps/web/public/omikuji/og/v1/<단계>-<번호>.png`(단계마다 1~5), 입력 해시는 같은 디렉터리 `manifest.json` 이다. 해시 칸 이름·`spec` 진입점은 TASK-0a 기록을 따른다(기존 시험 `omikuji preview assets match pool` 의 import 를 그대로 쓴다).
4. `inkArtSrc` 는 지금 `.webp` 를 돌려주고 `OMIKUJI_RESULT_COPY_KO` 에 `inkAlt` 일곱·`notFoundTitle`·`notFoundLink` 가 있다. `redrawPast` 는 TASK-0a 가 더한다. `INK_EXT` 는 TASK-0a 기록의 확장자 결정을 따른다.
5. `renderShareImage` 의 수묵화 그리기는 `ctx.drawImage(art, x, y, w, h)` 꼴(인자 다섯)이다. 2:1 단언은 TASK-1 이 그리기를 바꾼 뒤 선다.
6. `stubAudio` 는 머지본 `test-support/omikuji.ts` 에 없다. TASK-0a 가 지연·거부 옵션을 모두 주는 꼴로 더한다.
7. React 는 19.2.8 이라 메타 태그 방식(`OmikujiResultNotFound` 안 `<meta>`)이 서는 판이다. 이 TC 의 헤더 갈래는 TASK-0a 기록이 헤더로 바꿨다고 적을 때만 쓴다.
8. `HYUNG_BEFORE`: 미리보기 그림이 단계마다 5장이다(번호 1~5). 실제 편수와 `retired` 여부는 이 task 를 쓰는 시점 `verses.ko.ts` 에서 세어 적는다.
