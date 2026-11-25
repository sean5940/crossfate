# TASK-3 컨텍스트: 앞 에픽 골든 HTML 다시 뽑기와 TC-009

원본과 해시(입력 매니페스트 git_blob):

- `epics/epic-20261122/test-plan.md` 15f95e98e0a7fc43ffb7ef7b14e660676153afb2 (TC-epic-20261122-009, 5절·N절 일부 사본)
- `decisions/adr/0051-legacy-type-art-restore.md` 9ae2941d9abc1f33772aa61bcc4a92c32fd4610a (2.5 사본)
- 공통 규칙(「글자 조각」, 「시험 자식 실행」)과 실행 환경은 `context/TASK-0d.md` 1·3절에 있다.

## 1. 이 task 가 green 으로 만드는 TC 원문(테스트 계획 2절 사본)

### TC-epic-20261122-009 인수 시험 묶음을 통째로 돌리면 실패가 0건이고 골든 HTML 과 시험 글에 /types/ 아래 SVG 주소가 남아 있지 않다
verifies: AC-epic-20261122-007; oracle: integration

- 전제: 1절 「글자 조각」 과 앞 에픽 계획 1절 「시험 자식 실행」(리포트 거짓 통과 방지 단언 포함). 훑는 정규식은 조각을 이어 만든다: `'/types/'` 다음에 공백·따옴표·꺾쇠·닫는 괄호가 아닌 글자가 0개 이상 오고 `SVG_EXT` 가 오는 꼴. 견본을 먼저 본다: 조각으로 만든 `'/types/' + 'stone-bee' + SVG_EXT + '?v=1'` 은 잡고 `'/types/stone-bee.webp?v=1'` 과 `'/icons/x' + SVG_EXT` 는 잡지 않는다. 이 TC 의 파일 안 시간 제한은 20분이다.
- 동작: (가) `test/acceptance/` 와 `integration_test/acceptance/` 아래 모든 정규 파일(글로 읽히는 `.ts`·`.tsx`·`.js`·`.mjs`·`.json`·`.html`·`.snap`·`.txt`·`.md`)을 줄마다 훑는다. 이 에픽 디렉터리도 훑는다. (나) CIC-0002 와 같은 작업 디렉터리에서 `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261122/**' --reporter=json --outputFile.json=<임시 파일>` 을 자식 프로세스로 돌리고 리포트를 읽는다(자기 자신을 다시 돌리지 않는다). 자식 환경에 표지 `TYPE_ART_SUITE_CHILD=1` 을 넣는다. 이 TC 가 그 표지가 이미 있는 프로세스에서 돌면(다른 에픽의 묶음 재실행 TC 가 이 TC 의 자식 안에서 다시 이 디렉터리를 돌린 경우) (나)를 다시 돌리지 않고 (가)만 본다. 자식 실행이 끝없이 겹치는 것을 막는 장치이고 CIC-0002 job 이 직접 도는 실행에는 표지가 없어 (나)가 늘 돈다.
- 관측 결과: (가) 훑은 파일이 1개 이상이고 그 가운데 `.html` 골든이 1개 이상이다(골든을 훑는 범위에 넣었다). 일치가 0건이다(있으면 `path:line` 을 실패 메시지에 싣는다). (나) 자식 종료 코드가 0 이고 리포트의 `numFailedTests` 가 0, `numPassedTests` 가 1 이상이다. 「시험 자식 실행」 의 리포트 단언(파일이 JSON 으로 읽힌다, 개수가 `assertionResults` 를 센 값과 같다, 종료 코드와 실패 0 이 같은 참·거짓)이 모두 선다. 이 에픽 디렉터리의 TC 는 이 인수 job 자체의 리포트가 본다.

## 2. ADR-0051 2.5 걷는 것과 시험 맞추기 가운데 골든 대목(사본)

- 앞 에픽 골든 HTML(그림 주소가 든 것): 갱신 명령으로 다시 뽑는다. 바뀌는 곳은 파일마다 그림 주소(`link rel="preload"` 의 `href`, `img` 의 `src`)와 `img` 의 틀 클래스뿐이어야 한다. 다른 글자가 바뀌면 다시 뽑지 않고 원인을 먼저 본다(epic-20261104 발견 목록 2026-11-13 TASK-9 줄과 같은 확인).
- AC-007 관측: 인수 시험 전체를 돌려 실패 0건(CIC-0002 와 같은 명령의 리포트), 그리고 `test/acceptance/**` 의 골든 HTML·시험 글 가운데 `/types/` 뒤에 `.svg` 주소를 담은 것이 0개다. 뒤쪽은 이 에픽 시험 파일이 스스로 걸리지 않게 찾는 글자를 조각 이어 붙이기로 만든다.
- 누가 고치는지: 시험 코드와 골든은 QA 소유 경로다. 그림을 되돌리는 구현 task 가 머지되면 앞 에픽 SVG 단언이 red 가 되므로 S4a 계획이 시험 고침과 골든 다시 뽑기를 같은 웨이브에 둔다. 응답 타입·공용 타입에 필수 칸을 더하지 않아 통째 비교로 줄줄이 깨지는 시험은 없다(design-engineer-03).

테스트 계획 5절 회귀 보존의 같은 대목(사본):

- 그림 주소가 든 앞 에픽 골든 HTML: 갱신 명령으로 다시 뽑는다. 바뀌는 곳은 파일마다 그림 주소(`link rel="preload"` 의 `href`, `img` 의 `src`)와 `img` 의 틀 클래스, 새 Key 셋의 `data-ux-key` 뿐이어야 한다. 다른 글자가 바뀌면 다시 뽑지 않고 원인을 먼저 본다.
- 그 밖의 앞 에픽 시험은 기대값을 고치지 않는다. 다른 이유로 red 가 되면 고치지 않고 발견 목록에 적는다. TC-009 가 묶음 전체의 실패 0건을 본다.

테스트 계획 N절(사본):

- AC-007 의 위험: 문장이 「인수 시험 전체 실패 0건」 이라 TC-009 는 이 에픽과 무관한 앞 에픽 시험의 실패에도 red 가 된다(예: 시각을 고정하지 않은 골든, discoveries 2026-11-13 TASK-8·10 줄). 그런 실패가 나오면 TC-009 를 느슨하게 고치지 않고 그 시험의 소유 쪽에서 고친다.

## 3. S4a 가 epic root(main 47c24a63)에서 읽은 골든 쪽 사실

워커가 머지본에서 다시 확인한다. 다르면 머지본이 이긴다.

- 그림 주소가 든 골든 HTML 은 `test/acceptance/fortune-calendar/__golden__/*.result.html`·`*.match.html`·`result-r-x.closed.html`(19개)와 `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`·`private-match.ko.html` 이다. 모두 `toMatchFileSnapshot` 이라 그 시험 파일을 `-u` 로 돌려 다시 뽑는다.
- TASK-2 가 화면에서 바꾸는 것(다시 뽑은 골든에서 바뀌어도 되는 글자의 기준, `context/TASK-2.md` 7절):
  - 그림 주소가 `/types/<이름>.webp?v=<ART_VERSION>` 꼴이 된다(`ART_VERSION` 은 TASK-1 이 스크립트로 다시 낸 값).
  - 결과 화면과 궁합 카드의 `img` 에 `width`·`height` 속성(88·56)이 붙고 틀 클래스(원·`object-cover`·고리 4px·자리 바탕 lilac)가 붙는다.
  - 궁합 카드의 그림에 `data-ux-key="ux.epic_20261122.03.type_art"`, 유형 이름 `p` 에 `data-ux-key="ux.epic_20261122.03.type_name"`, 유형 해설 페이지 그림에 `data-ux-key="ux.epic_20261122.02.type_art"` 가 붙는다.
  - `TypeArt` 가 `img` 하나만 그리게 되어 `TypeArt` 가 든 화면의 골든에서는 감싼 `div` 와 불러오는 중 표시가 사라진다.
- 이 밖의 글자(문구, 요소 순서, 다른 Key, 구조화 데이터, 메타)가 바뀌면 이 에픽의 변경이 아니다.
