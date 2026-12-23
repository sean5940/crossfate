# TASK-0d 정본 사본

S4a 가 Product 정본에서 옮긴 사본이다. 정본이 바뀌면 이 사본이 낡는다. 아래 해시로 대조한다.

| 원본(Product) | git_blob |
|---|---|
| `epics/manse-daily-taekil-i2/test-plan.md` 1·2·4·5절, N절 | `9d2871b44b0242a6b0d95b05f2149d023c88d90f` |
| `epics/manse-daily-taekil-i2/analytics-spec.md` 1절 | `2631969a0cf0672587321b6485958b501457363b` |
| `epics/manse-daily-taekil-i2/prd.md` 2절(기준 표본) | `d312324e0434959fc8efce5bffb155f4ef152cce` |
| `decisions/adr/0081-date-tool-screens.md` 6·7절 | `0c013a0137cf4e37d4a935547a292478e60a6350` |

- 6절 시그니처 원문은 [TASK-0a.md](./TASK-0a.md) 1절에 있다. 시험이 부르는 것은 `@crossfate/engines/date-tools` 의 엔진 함수와 `apps/web/test-support/manse-daily-taekil-i2.ts` 의 둘(`toBirthInput(draft)`, `personalResultBranchTenGods(input)`)이다.
- 화면 문구와 Key 의 사본은 brief 4.1~4.3 이다. brief 가 자른 문구 표 끝부분은 [TASK-1.md](./TASK-1.md) 4절에 있다.

## 1. 공통 규칙(test-plan 1절 원문)

- integration: 모든 TC 다. 운영 빌드(`next build && next start`)를 띄우고 chromium 으로 화면을 연다. 자바스크립트가 필요 없는 TC 는 Node `fetch` 로 HTML 을 받는다. 기대값은 같은 커밋의 엔진 함수를 시험이 직접 불러 만든다.
- 코드 앵커: 모든 TC 가 Vitest `it('TC-manse-daily-taekil-i2-NNN <시나리오>', ...)` 꼴이다. 브라우저도 Vitest `it()` 안에서 기존 `launchChromium` 도우미로 띄운다(ADR-0081 7절). `@playwright/test` 의 `test()` 는 CIC-0002 의 Vitest 명령이 돌리지 못하므로 쓰지 않는다.
- 요소 찾기: `[data-ux-key="ux.manse_daily_taekil_i2.<01|02|03>.<이름>"]` 로 찾는다. 아래에서 `01.submit` 처럼 뒤만 적는다. 화면 바깥 요소는 `[data-date-tool]` 이고 상태는 그 요소의 `data-status` 로 본다. 입구는 `[data-date-tool-entry]` 로 찾는다.
- 기대값: 계산 결과와 규칙 글·참고용 문장·하루 글·까닭 글은 시험에 글자로 박지 않는다. 화면의 칸에 넣은 값을 `toBirthInput(draft)` 로 바꿔 엔진을 직접 부른 값과 견준다. 화면 표시 꼴(「음력 11월 14일」, 「경오일」 등)은 화면 명세를 따라 시험 파일이 따로 만든다. 구현의 표시 함수를 부르지 않는다. 견주기 전에 양쪽의 이어진 공백을 한 칸으로 줄인다.
- 시계: 화면을 열기 전에 브라우저의 `Date` 를 고정한다. 타이머는 실제로 흐르게 둔다. 엔진에 넘기는 오늘은 고정한 순간을 한국 날짜로 적은 글자다.
- 계산 실패 만들기: 새 문맥에서 화면을 다 연 뒤 `/_next/static/` 스크립트 요청을 중단시키고 처음 「결과 보기」 를 누른다.
- 끊김 만들기: 새 문맥에서 화면을 다 연 뒤 문맥을 오프라인으로 바꾼다. 처음 누르는 갈래와, 이미 결과를 한 번 본 뒤 누르는 갈래를 나눈다.
- 예외 없음: `pageerror` 가 0건이고 `[data-date-tool]` 요소가 계속 보인다. 일부러 막은 요청이 남기는 콘솔 줄은 세지 않는다.
- 이벤트 읽기: init script 로 `window.gtag` 호출을 기록하고 쪽을 옮겨도 남게 시험 쪽으로 바로 넘긴다. GA 수집 요청은 모두 가로채 막고 주소와 본문을 모은다. 측정 ID 는 시험용 가짜 값이다. 동의는 `[data-sdlc-consent=accept]` 를 눌러 한다. 이벤트의 매개변수는 analytics-spec 에 적힌 키 집합과 정확히 같아야 한다.
- 가로 넘침: 폭 375(높이 812)에서 결과를 끝까지 펼친 뒤 `document.documentElement.scrollWidth <= window.innerWidth` 다.
- 머리 단언: 그 TC 가 관측하는 요소가 있는지까지만 본다. 다른 task 가 채울 상수나 다른 화면의 값은 머리에서 견주지 않는다.

기준 표본(PRD 2절, 고정 파일 `test/acceptance/manse-daily-taekil-i2/fixtures/births.ts`):

| 이름 | 양력 생년월일 | 태어난 시각 | 성별 | 출생지 | 고른 까닭 |
|---|---|---|---|---|---|
| B1 | 1965-03-21 | 14:00 | 여 | 서울 | 모든 칸이 찬 입력. 을사년이라 사가 든다 |
| B2 | 1990-06-15 | 없음 | 남 | 서울 | 시각 없음. 경오년이라 오가 든다 |
| B3 | 1996-10-05 | 09:00 | 없음 | 서울 | 성별 없음. 병자년이라 자가 든다 |
| B4 | 1995-08-20 | 22:00 | 여 | 없음 | 출생지 없음. 을해년이라 해가 든다 |
| B5 | 1989-05-20 | 없음 | 없음 | 없음 | 생년월일만. 기사년이라 사가 든다 |
| B6 | 1984-12-10 | 11:30 | 남 | 부산 | 서울이 아닌 출생지. 갑자년이라 자가 든다 |

표본 확인은 TC-003 본문이 한다. 여섯 표본의 네 기둥 지지에 자·사·오·해가 모두 하나 이상 들어야 한다.

PRD 2절의 표본 조건: 「기준 표본」 은 S3 QA 가 시험 계획에 적는 출생 입력 목록이고 태어난 시각 없음·성별 없음·출생지 없음을 하나 이상씩, 네 기둥 지지에 자·사·오·해가 드는 입력을 지지마다 하나 이상 담는다.

기준 시계: 택일과 그 밖의 TC 는 한국 시각 2027-01-15 12:00 이다. 이번 달은 2027-01, 다음 달은 2027-02, 열두 달 뒤는 2028-01 이다. 일진 TC 는 자기 시계를 따로 적는다.

## 2. 테스트 케이스(test-plan 2절 원문)

### TC-manse-daily-taekil-i2-001 한국어 첫 화면의 입구 셋이 각각 맞는 화면을 열고 영어 첫 화면에는 입구가 없다
verifies: AC-manse-daily-taekil-i2-001; oracle: integration

- 전제: 로그인하지 않은 새 문맥이다. 폭은 390x844 와 1280x800 이다.
- 동작: 폭마다 한국어 첫 화면을 열고 `[data-date-tool-entry]` 를 모은다. 기능마다 첫 화면을 다시 열어 그 입구를 누른다. 영어 첫 화면 `/en` 도 연다.
- 관측 결과:
  - 한국어 첫 화면에 `manse`·`iljin`·`taekil` 입구가 정확히 하나씩 보인다. 셋 모두 `<a>` 이고 `href` 경로가 `/manse`·`/iljin`·`/taekil` 이며 `target` 이 없다.
  - 누르면 같은 탭에서 그 주소가 열리고 `[data-date-tool]` 값이 누른 기능과 같다. 로그인 화면으로 가지 않는다.
  - 영어 첫 화면은 200 이고 `[data-date-tool-entry]` 와 세 주소로 가는 링크가 0개다.

### TC-manse-daily-taekil-i2-002 만세력 화면이 잘못된 입력과 계산 실패와 끊김에서 넣은 값을 남기고 까닭과 다음 행동을 보인다
verifies: AC-manse-daily-taekil-i2-002; oracle: integration

- 전제: 기준 시계, 폭 390x844. 갈래마다 새 문맥이다. 시각 14:00, 성별 여, 출생지 서울을 함께 넣는다.
- 동작:
  - 입력 잘못 넷: 빈 생년월일, 1990년 2월 30일, 2027년 1월 16일, 1899년 5월 5일을 하나씩 넣고 `01.submit` 을 누른다. 마지막 값은 먼저 `computeManseTable` 을 직접 불러 `out_of_range` 인지 본다.
  - 기다림: B1 을 넣고 스크립트 응답을 2초 늦춘 채 누른다.
  - 계산 실패: B1 을 넣고 1절 방법으로 누른다. 그 뒤 막은 것을 풀고 `01.retry` 를 누른다.
  - 끊김(처음): B1 을 넣고 오프라인에서 누른다. 그 뒤 연결하고 `01.retry` 를 누른다.
  - 끊김(결과를 본 뒤): B1 의 결과를 본 뒤 오프라인으로 바꾸고 `01.edit_input` 으로 B6 을 넣어 누른다.
- 관측 결과:
  - 모든 갈래에서 예외가 없고, 결과로 넘어가기 전까지 칸의 값이 넣은 그대로다.
  - 입력 잘못은 `data-status` 가 `input_error` 이고 `01.birth_error` 가 보인다. 글은 차례로 「생년월일을 넣어 주세요.」, 「이 달에는 그런 날이 없어요. 날짜를 다시 확인해 주세요.」, 「생년월일이 오늘보다 뒤예요. 태어난 날짜를 다시 확인해 주세요.」, 「이 해는 아직 계산할 수 없어요. 태어난 해를 다시 확인해 주세요.」 다. 고칠 칸은 빈 칸 모두, 일, 년, 년이다. 그 칸의 `aria-describedby` 가 `01.birth_error` 를 가리킨다.
  - 기다리는 동안 `data-status` 가 `loading` 이고 `01.waiting` 이 보이며 그 뒤 결과가 나온다.
  - 계산 실패는 `failed` 다. `01.fail_title` 이 「네 기둥을 계산하지 못했어요」 이고 `01.fail_reason` 과 `01.retry` 가 보인다. 다시 시도하면 B1 의 결과가 나온다.
  - 처음 끊김은 `offline` 이다. `01.offline_title` 이 「인터넷 연결이 끊겼어요」 이고 `01.offline_reason` 과 `01.retry` 가 보인다. 다시 시도하면 B1 의 결과가 나온다.
  - 결과를 본 뒤의 끊김에서는 오류 없이 B6 의 네 기둥이 보인다. 엔진을 직접 부른 값과 같다.

### TC-manse-daily-taekil-i2-003 만세력 화면의 값이 날짜 계산과 같고 지지 십신이 개인 결과의 계산과 같으며 빈 칸에 까닭이 있다
verifies: AC-manse-daily-taekil-i2-003; oracle: integration

- 전제: 기준 시계, 폭 375. 지장간 정기 표(자 계, 축 기, 인 갑, 묘 을, 진 무, 사 병, 오 정, 미 기, 신 경, 유 신, 술 무, 해 임)와 일간·천간의 오행과 음양으로 십신을 정하는 표를 시험 파일에 손으로 적는다.
- 동작: 표본 여섯을 하나씩 넣고 `01.submit` 을 누른다. 같은 입력으로 `computeManseTable` 과 `personalResultBranchTenGods` 를 부른다.
- 관측 결과(표본마다):
  - 기둥마다 `01.stem_*`·`branch_*` 가 간지와, `stem_god_*`·`branch_god_*` 가 십신 이름과, `hidden_*` 가 지장간의 차례와 같다. 일주 천간의 십신 칸은 「나(일간)」 이다.
  - 오행 다섯 칸의 수가 엔진 값과 같다. `01.luck_item` 은 대운 줄 수와 차례가 같고 나이와 간지가 같다.
  - 네 기둥의 지지 십신이 세 곳에서 모두 같다: 화면, `personalResultBranchTenGods`, 손으로 적은 정기 표. 시각이 없는 표본은 시주를 빼고 세 기둥을 본다.
  - 규칙 세 줄 `01.rule_dst`·`rule_longitude`·`rule_midnight` 이 `MANSE_RULE_LINES` 의 같은 키 글과 같고 `01.disclaimer` 가 결과의 참고용 문장과 같다.
  - B2·B5 는 `01.hour_none` 이 「태어난 시간을 몰라 비워 두었어요.」 이고 시주 간지가 없다. B3·B5 는 `01.luck_none` 이 「성별을 몰라 비워 두었어요.」 로 시작하고 대운 칸이 0개다. 나머지 표본에는 해당 까닭이 없다.
  - `01.note_ten_god`·`note_hidden` 이 비어 있지 않은 글로 보인다. `01.note_luck` 은 대운이 있는 표본에서 보인다.
  - 가로 넘침이 없다.
  - 표본 전체의 지지를 모으면 자·사·오·해가 모두 있다.

### TC-manse-daily-taekil-i2-004 오늘의 일진 화면이 한국 시각 오늘의 값을 보이고 자정에 날이 바뀐다
verifies: AC-manse-daily-taekil-i2-004; oracle: integration

- 전제: 폭 375. 시계 둘은 2026-12-31T14:59:00Z(한국 23:59)와 2026-12-31T15:00:00Z(한국 다음 날 00:00)다. 기기 시간대는 `Asia/Seoul` 과 `America/Los_Angeles` 둘이다.
- 동작:
  - 시계와 시간대를 곱한 네 문맥에서 표본 여섯을 하나씩 넣고 `02.submit` 을 누른다. 같은 입력과 한국 날짜로 `dailyIljin` 을 부른다.
  - 따로 23:59 문맥에서 B1 의 결과를 본 뒤 시계를 00:00 으로 바꾸고 `visibilitychange` 를 일으킨다.
- 관측 결과:
  - 23:59 문맥은 「2026년 12월」 31일 목요일, 00:00 문맥은 「2027년 1월」 1일 금요일이다(`02.today_month`·`today_day`·`today_weekday`). 시간대를 바꿔도 같다.
  - `02.today_lunar` 가 그 날짜의 `solarToLunar` 값, `02.today_iljin` 이 엔진의 일진, `02.relation` 이 관계 이름, `02.daily_text` 가 하루 글, `02.disclaimer` 가 참고용 문장과 같다.
  - 두 시계의 일진이 서로 다르다.
  - `02.midnight_note` 가 「오늘의 일진은 한국 시각 자정에 바뀌어요.」 다.
  - 열어 둔 화면은 다시 입력하지 않아도 2027년 1월 1일의 값으로 바뀐다.
  - 가로 넘침이 없다.

### TC-manse-daily-taekil-i2-005 택일 화면의 고른 날과 까닭이 날짜 계산과 같고 이번 달에 지난 날이 없다
verifies: AC-manse-daily-taekil-i2-005; oracle: integration

- 전제: 기준 시계(어느 달 15일), 폭 375.
- 동작: 표본 여섯과 목적 넷(이사·혼인·개업·계약)과 달 셋(2027-01, 2027-02, 2028-01)을 모두 짝지어 넣고 `03.submit` 을 누른다. 나온 날마다 `03.reason_toggle` 을 눌러 까닭을 펼친다. 같은 입력으로 `pickTaekil` 을 부르되 `from` 은 2027-01 이면 2027-01-15, 나머지는 그 달 1일이다.
- 관측 결과:
  - `03.month_select` 의 선택지가 2027-01 부터 2028-01 까지 차례대로 13개다. `03.range_note` 가 「2027년 1월부터 2028년 1월까지 고를 수 있어요.」 다.
  - 고른 날의 수와 차례, `03.pick_date`·`pick_lunar`·`pick_relation`(일진과 관계 이름)이 엔진의 `picks` 와 같다. `03.pick_son` 은 엔진의 `sonFree` 가 참인 날에만 있다. 그 날의 음력 날짜 끝자리는 9 나 0 이다.
  - 처음에는 까닭이 모두 접혀 있다(`aria-expanded="false"`, `03.pick_reason` 0개). 펼치면 `aria-expanded` 가 `true` 이고 글이 엔진의 `reason` 과 같다.
  - 2027-01 결과에 1월 15일보다 앞선 날이 0개다.
  - 시작 날이 실제로 걸리는지 엔진에서 따로 본다. 2027-01 의 짝 가운데 `from` 없이 부르면 15일보다 앞선 날이 나오는 짝이 하나 이상 있다. 그 짝에서 `from` 없는 결과의 15일 이후 날은 `from` 을 준 결과에 모두 들어 있다.
  - 모든 결과에 `03.rule_son`·`rule_purpose`·`rule_scope` 가 `taekilRuleLines(purpose)` 의 같은 키 글로, `03.disclaimer` 가 참고용 문장으로 보인다.
  - 가로 넘침이 없다.
- 비고: 고른 날이 없는 짝은 이 TC 에서 `picks` 가 0개인 것만 같은지 보고 안내는 TC-012 가 본다.

### TC-manse-daily-taekil-i2-006 한 번 넣은 출생 입력으로 세 결과를 보고 주소·분석 요청·서버 저장소에 그 값이 없으며 새 탭은 비어 있다
verifies: AC-manse-daily-taekil-i2-006; oracle: integration

- 전제: 기준 시계, 폭 390x844, 분석 쿠키에 동의한 새 문맥이다. 이 TC 만 쓰는 로컬 D1 사본을 붙인 서버를 띄운다. 시작할 때 모든 테이블의 행 수를 적는다. 모든 요청의 메서드·주소·본문과 쪽 주소를 모은다.
- 동작:
  - `/manse` 에서 B1 을 넣고 결과를 본다. `01.link_iljin` 을 누르고, 그 화면에서 `02.link_taekil` 을 누른다. 택일에서 이사와 2027-01 을 골라 `03.submit` 을 누르고 까닭 하나를 펼친다.
  - `03.edit_input` 을 눌러 출생 입력을 B6 으로 고치고 결과를 본다. `03.link_manse` 를 누른다.
  - 같은 문맥에서 새 탭을 열어 세 주소를 차례로 연다.
- 관측 결과:
  - 일진 화면은 출생 입력을 다시 묻지 않고 바로 B1 의 결과를 보인다. 택일 화면은 `03.input_summary` 에 B1 이 채워져 있고 목적과 달만 고르면 결과가 나온다. 값은 엔진을 직접 부른 값과 같다.
  - 고친 뒤에는 택일과 만세력이 모두 B6 의 값이다.
  - 열린 쪽 주소에 질의와 조각이 없다.
  - 자기 서버로 간 GET 이 아닌 요청이 0건이다. 자기 서버 요청의 주소(`/_next/static/` 파일 이름은 뺀다)에 출생 입력과 고른 날짜가 0건이다.
  - gtag 기록이 하나 이상 있고 그 매개변수와 GA 요청의 쪽 주소·제목·이벤트 매개변수에 출생 입력과 고른 날짜가 0건이다. 찾는 꼴은 출생 해 네 자리, `YYYY-MM-DD`, `YYYYMMDD`, 시각 `14:00`·`11:30`, 성별 값, 출생지 이름, 고른 날의 세 꼴(`YYYY-MM-DD`·`YYYYMMDD`·「1월 17일」 꼴)이고 URL 인코딩을 푼 글에서도 찾는다. GA 가 스스로 만드는 난수·시각 칸은 뺀다.
  - 끝난 뒤 D1 의 모든 테이블 행 수가 시작할 때와 같다.
  - 새 탭의 세 화면은 `data-status` 가 `input` 이고 년·월·일·시각·출생지 칸이 비었으며 성별이 골라져 있지 않다.

### TC-manse-daily-taekil-i2-007 만세력과 일진 화면이 열 때와 결과를 볼 때 이벤트를 한 번씩 보내고 동의가 없으면 보내지 않는다
verifies: AC-manse-daily-taekil-i2-007; oracle: integration; observes: EVT-manse-daily-taekil-i2-01, EVT-manse-daily-taekil-i2-02

- 전제: 기준 시계, 폭 390x844. 동의한 문맥과 거절한 문맥이 있다. 화면마다 새 문맥이다.
- 동작: `/manse` 와 `/iljin` 마다 빈 생년월일로 「결과 보기」 를 누르고 이벤트를 센다. 그 뒤 B1 을 넣어 결과를 보고, 다시 B6 으로 고쳐 결과를 본다. 거절한 문맥에서도 같은 일을 한다.
- 관측 결과:
  - 동의한 문맥: 화면을 열면 `date_tool_open` 이 1건이고 매개변수가 `tool` 하나(`manse` 나 `iljin`)다. 입력 오류만 본 때는 `date_tool_result` 가 0건이다. B1 의 결과에서 `date_tool_result` 가 같은 `tool` 로 1건이고 B6 으로 고친 뒤에도 합이 1건이다.
  - 거절한 문맥: 결과는 똑같이 보이고 여섯 이벤트의 gtag 호출과 GA 수집 요청이 0건이다.

### TC-manse-daily-taekil-i2-008 세 주소가 자바스크립트 없이도 서로 다른 제목과 안내를 내고 색인과 사이트맵에 열려 있다
verifies: AC-manse-daily-taekil-i2-008; oracle: integration

- 전제: Node `fetch` 로 받는다. 쿠키가 없고 이동을 따라가지 않는다.
- 동작: `/manse`·`/iljin`·`/taekil` 과 사이트맵, robots.txt 를 받는다. `/ko/manse`·`/ko/iljin`·`/ko/taekil` 도 받는다.
- 관측 결과:
  - 세 주소가 200 이다. `<title>` 이 차례로 「만세력 · 교차운세」, 「오늘의 일진 · 교차운세」, 「택일 · 교차운세」 다.
  - 설명 메타와 `<h1>` 이 비어 있지 않고 셋이 서로 다르다. `<h1>` 은 쪽마다 하나다.
  - 본문의 `page_lead` 와 안내 항목이 비어 있지 않다. 안내 항목은 만세력 `guide_pillars`·`guide_luck`·`guide_words`, 일진 `guide_day`·`guide_relation`·`guide_text`, 택일 `guide_pick`·`guide_reason`·`guide_rule` 이다. 본문에 release.json 스모크가 찾는 「만세력」·「오늘의 일진」·「택일」 이 각각 있다.
  - robots 메타와 `X-Robots-Tag` 에 `noindex` 가 없고 robots.txt 가 세 주소를 막지 않는다.
  - canonical 이 하나이고 자기 주소다. `/ko/` 가 붙은 주소가 200 을 내면 canonical 은 접두어 없는 주소다.
  - `<link rel="alternate" hreflang>` 이 0개다.
  - 사이트맵에 세 주소가 한 번씩 있고 canonical 과 글자까지 같다.

### TC-manse-daily-taekil-i2-009 한국어 개인 결과 화면의 입구 셋이 각각 맞는 화면을 열고 영어 개인 결과에는 입구가 없다
verifies: AC-manse-daily-taekil-i2-001; oracle: integration

- 전제: 한국어와 영어 개인 결과가 하나씩 열리도록 시험용 D1 에 고정 기록을 넣었다. 로그인하지 않은 새 문맥이고 폭은 390x844 와 1280x800 이다.
- 동작: 폭마다 한국어 개인 결과를 열어 `[data-date-tool-entry]` 를 모은다. 기능마다 결과를 다시 열어 그 입구를 누른다. 영어 개인 결과도 연다.
- 관측 결과:
  - 한국어 결과에 세 기능의 입구가 정확히 하나씩 보인다. 셋 모두 `<a>` 이고 `href` 경로가 `/manse`·`/iljin`·`/taekil` 이며 질의가 없다.
  - 누르면 그 화면이 로그인 요구 없이 열리고 `data-status` 가 `input` 이며 출생 입력 칸이 비어 있다. 개인 결과의 생년월일을 옮겨 오지 않는다(PRD N절).
  - 영어 결과는 결과 본문이 보이고 `[data-date-tool-entry]` 와 세 주소로 가는 링크가 0개다.

### TC-manse-daily-taekil-i2-010 오늘의 일진 화면이 잘못된 입력과 계산 실패와 끊김에서 넣은 값을 남기고 까닭과 다음 행동을 보인다
verifies: AC-manse-daily-taekil-i2-002; oracle: integration

- 전제: TC-002 와 같다. 화면은 `/iljin` 이고 Key 는 `02.` 이다. 범위 밖 해는 `dailyIljin` 으로 확인한다.
- 동작: TC-002 의 갈래(입력 잘못 넷, 기다림, 계산 실패, 처음 끊김, 결과를 본 뒤 끊김)를 그대로 한다.
- 관측 결과:
  - 예외가 없고 넣은 값이 그대로 남는다. 네 오류의 글과 고칠 칸이 TC-002 와 같고 `02.birth_error` 로 보인다.
  - 기다리는 동안 `02.waiting` 이 보인다.
  - 계산 실패는 `02.fail_title` 이 「오늘의 일진을 계산하지 못했어요」 이고 `02.fail_reason`·`02.retry` 가 보인다. 처음 끊김은 `02.offline_title`·`02.offline_reason`·`02.retry` 가 보인다. 둘 다 다시 시도하면 B1 의 결과가 나온다.
  - 결과를 본 뒤의 끊김에서는 B6 의 관계 이름과 하루 글이 엔진 값대로 보인다.

### TC-manse-daily-taekil-i2-011 택일 화면이 잘못된 입력과 계산 실패와 끊김에서 출생 입력과 목적과 달을 남기고 까닭과 다음 행동을 보인다
verifies: AC-manse-daily-taekil-i2-002; oracle: integration

- 전제: TC-002 와 같다. 화면은 `/taekil` 이고 Key 는 `03.` 이다. 모든 갈래에서 목적은 계약, 달은 2027-02 로 바꿔 둔다. 범위 밖 해는 `pickTaekil` 로 확인한다.
- 동작: TC-002 의 갈래(입력 잘못 넷, 기다림, 계산 실패, 처음 끊김, 결과를 본 뒤 끊김)를 그대로 한다.
- 관측 결과:
  - 예외가 없고 출생 입력과 함께 목적 「계약」 과 달 2027-02 도 그대로 남는다. 네 오류의 글과 고칠 칸이 TC-002 와 같고 `03.birth_error` 로 보인다.
  - 기다리는 동안 `03.waiting` 이 보인다.
  - 계산 실패는 `03.fail_title` 이 「맞는 날을 고르지 못했어요」 이고 `03.fail_reason`·`03.retry` 가 보인다. 처음 끊김은 `03.offline_title`·`03.offline_reason`·`03.retry` 가 보인다. 둘 다 다시 시도하면 B1·계약·2027-02 의 결과가 나온다.
  - 결과를 본 뒤의 끊김에서는 B6·계약·2027-02 의 결과가 엔진 값대로 보인다.

### TC-manse-daily-taekil-i2-012 고른 날이 없는 달에는 까닭과 다른 달을 고르는 길이 보이고 다른 달의 결과로 이어진다
verifies: AC-manse-daily-taekil-i2-005; oracle: integration

- 전제: 기준 시계, 폭 375. 표본 여섯·목적 넷·고를 수 있는 달 열셋을 차례로 `pickTaekil` 에 넣어 `picks` 가 0개인 첫 짝을 쓴다(이번 달은 `from` 2027-01-15). 같은 표본과 목적에서 `picks` 가 있는 달도 하나 찾는다. 짝을 찾지 못하면 시험이 실패한다. 건너뛰지 않는다.
- 동작: 그 짝을 넣고 `03.submit` 을 누른다. `03.other_month` 를 누르고 고른 날이 있는 달로 바꿔 다시 `03.submit` 을 누른다.
- 관측 결과:
  - `data-status` 가 `result` 이고 `03.empty_reason` 이 비어 있지 않은 글로 보인다. 고른 날과 까닭 버튼이 0개다.
  - `03.other_month` 와 `03.month_select` 가 보인다. `03.other_month` 를 누르면 초점이 `03.month_select` 로 간다.
  - `03.range_note`, 규칙 세 줄, `03.disclaimer` 가 TC-005 와 같은 기준으로 보인다. 가로 넘침이 없다.
  - 달을 바꾼 뒤에는 `03.empty_reason` 이 없고 고른 날이 엔진 값과 같다.

### TC-manse-daily-taekil-i2-013 택일 화면이 열기·결과·까닭 버튼 보임·까닭 펼침 이벤트를 보내고 빈 결과와 동의 없음에서는 정한 대로 보내지 않는다
verifies: AC-manse-daily-taekil-i2-007; oracle: integration; observes: EVT-manse-daily-taekil-i2-01, EVT-manse-daily-taekil-i2-02, EVT-manse-daily-taekil-i2-03, EVT-manse-daily-taekil-i2-04

- 전제: 기준 시계, 폭 390x844. 고른 날이 있는 짝은 B1·이사·2027-01 이고 `picks` 가 1개 이상인지 엔진으로 먼저 본다. 고른 날이 없는 짝은 TC-012 와 같은 방법으로 찾는다. 갈래마다 새 문맥이다.
- 동작:
  - 동의한 문맥에서 빈 생년월일로 `03.submit` 을 누른다. 그 뒤 고른 날이 있는 짝을 넣어 결과를 보고 첫 까닭 버튼을 뷰포트에 들인다. 그 까닭을 펼치고 접는다.
  - 다른 동의한 문맥에서 고른 날이 없는 짝의 결과를 끝까지 내려 본다.
  - 거절한 문맥에서 첫 갈래를 되풀이한다.
- 관측 결과:
  - 첫 갈래: `date_tool_open` `{ tool: 'taekil' }` 1건. 입력 오류 때 `date_tool_result` 0건. 결과 뒤 `date_tool_result` `{ tool: 'taekil' }` 1건. 까닭 버튼이 보인 뒤 `taekil_reason_view` 1건이고 보낸 매개변수가 없다. 펼칠 때 `taekil_reason_open` `{ purpose: 'move' }` 1건이고 접을 때 늘지 않는다.
  - 빈 결과 갈래: `date_tool_result` 가 1건이고 `taekil_reason_view` 와 `taekil_reason_open` 이 0건이다.
  - 거절한 문맥: 결과와 까닭이 똑같이 보이고 여섯 이벤트의 gtag 호출과 GA 수집 요청이 0건이다.

### TC-manse-daily-taekil-i2-014 첫 화면과 개인 결과의 입구가 보일 때와 누를 때 이벤트를 한 번씩 보내고 home_card_click 과 동의 없는 전송이 없다
verifies: AC-manse-daily-taekil-i2-007; oracle: integration; observes: EVT-manse-daily-taekil-i2-05, EVT-manse-daily-taekil-i2-06

- 전제: 폭 390x844. 한국어 첫 화면과 한국어 개인 결과(TC-009 의 고정 기록)를 쓴다. 화면과 기능의 짝마다 새 문맥이고 동의한 문맥과 거절한 문맥이 있다.
- 동작: 화면을 열어 입구 셋을 뷰포트에 들였다가 벗어나고 다시 들인다. 기능 하나의 입구를 누르고 새 화면이 뜰 때까지 기다린다. 기능 셋을 되풀이한다.
- 관측 결과:
  - 동의한 문맥: `date_tool_entry_view` 가 `{ place }` 로 1건이다. `place` 는 첫 화면 `home`, 개인 결과 `result` 다. 누르면 `date_tool_entry_click` 이 `{ place, tool }` 로 1건이고 `tool` 이 누른 기능이다. `home_card_click` 은 0건이다. 옮겨 간 화면의 `date_tool_open` 이 같은 `tool` 로 1건이다.
  - 거절한 문맥: 이동은 똑같이 되고 여섯 이벤트의 gtag 호출과 GA 수집 요청이 0건이다.

### TC-manse-daily-taekil-i2-015 영어를 쓰는 브라우저와 로봇이 세 주소를 열어도 다른 주소로 옮기지 않고 한국어 화면을 받는다
verifies: AC-manse-daily-taekil-i2-008; oracle: integration

- 전제: Node `fetch` 로 받고 이동을 따라가지 않는다. 요청 갈래는 둘이다. 하나는 `Accept-Language: en-US,en;q=0.9` 이고 쿠키가 없다. 다른 하나는 앱의 언어 고르기로 영어를 골라 얻은 쿠키를 싣는다.
- 동작: 갈래마다 `/manse`·`/iljin`·`/taekil` 을 받는다. `/en/manse`·`/en/iljin`·`/en/taekil` 도 받는다.
- 관측 결과:
  - 두 갈래 모두 세 주소가 200 이고 `Location` 머리글이 없다. `<html lang>` 이 `ko` 이고 `<title>` 이 TC-008 과 같다.
  - 세 화면의 `lang_en` 링크가 `/en` 을 가리킨다.
  - `/en/` 이 붙은 세 주소는 404 다.

## 3. 실행 환경(test-plan 4절 원문)

- 테스트 루트: `test/acceptance/manse-daily-taekil-i2/` 다. Product `pipeline.yaml` `trace.test_roots` 의 `test/` 안이다.
- 돌리는 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 이다. CIC-0001 은 인수 시험을 뺀다.
- 도구 판: Node·pnpm·Vitest 와 `launchChromium` 이 쓰는 Playwright 라이브러리는 Source 저장소의 고정 판을 따른다.
- 브라우저: chromium 이다. 390x844 와 375x812 는 `isMobile`·`hasTouch` 문맥이고 1280x800 은 데스크톱 문맥이다. 판은 밝은 판이다. 기기 시간대는 `Asia/Seoul` 이고 TC-004 만 하나를 더 쓴다.
- 빌드: 운영 빌드 하나다. 측정 ID 는 release.json 의 `analytics.measurement_env` 이름으로 가짜 값을 주고 빌드한다.
- 서버 저장소: 로컬 D1 에 이관을 모두 적용하고 개인 결과 고정 기록을 넣는다. 행 수를 세는 TC-006 은 다른 TC 와 같은 사본을 쓰지 않는다.
- 네트워크: 자기 서버 밖의 요청은 모두 막는다. 운영 D1·운영 GA4 에 닿지 않는다.
- 저장소 루트의 시험은 엔진과 `apps/web/test-support/manse-daily-taekil-i2.ts` 를 상대 경로로 부른다(ADR-0081 N절).

release.json 의 `analytics.measurement_env` 는 `GA4_MEASUREMENT_ID` 다.

## 4. 회귀 보존(test-plan 5절 원문)

- manse-daily-taekil 의 인수 시험은 그대로 통과해야 한다. `pickTaekil` 에 `from` 을 주지 않은 결과가 바뀌지 않는지 이 시험들이 본다.
- 개인 결과의 지지 십신 시험(reading-accuracy-fix)은 그대로 통과해야 한다. 정기 기준 이름이 바뀌면 안 된다.
- crossfate-s3-design-md 의 첫 화면 시험 가운데 기능 입구의 수나 목록을 정확히 견주는 단언은 입구가 셋 늘어 바뀔 수 있다. S4a 가 기존 시험 변경 task 로 다룬다. `home_card_click` 과 동의 없음 단언은 그대로 둔다.
- 사이트맵과 공개 페이지 등록부의 개수를 정확히 견주는 기존 시험도 주소 셋만큼 바뀔 수 있다. 기존 주소가 남아 있는지 보는 단언은 지우지 않는다.

## 5. 이벤트가 나가는 때(analytics-spec 1절)

- `date_tool_open`(`tool`): 세 화면 가운데 하나가 처음 그려질 때 한 번. 입구로 왔든 바로 왔든 같다.
- `date_tool_result`(`tool`): 화면을 연 뒤 결과가 처음 그려질 때 한 번. 고른 날이 없는 택일 결과도 결과다. 입력 오류·계산 실패·끊김만 보인 때는 보내지 않는다. 입력을 고쳐 다시 그리거나 자정이 지나 바뀌어도 더 보내지 않는다.
- `taekil_reason_view`(없음): 까닭 버튼 가운데 하나가 뷰포트에 처음 보일 때 화면마다 한 번. 고른 날이 없는 결과에서는 보내지 않는다.
- `taekil_reason_open`(`purpose`): 접힌 까닭을 펼칠 때마다. 접을 때는 보내지 않는다.
- `date_tool_entry_view`(`place`): 첫 화면이나 개인 결과 화면에서 세 입구 가운데 하나라도 뷰포트에 처음 보일 때 화면마다 한 번. 입구마다 따로 세지 않는다.
- `date_tool_entry_click`(`place`, `tool`): 입구를 누를 때마다. 이때 `home_card_click` 은 보내지 않는다. 세 화면 안에서 서로 오가는 링크는 입구가 아니라 보내지 않는다.

## 6. test-plan N절 가운데 시험 작성이 지킬 것(원문)

- `baseline: green` 을 단 TC 는 없다. 영어 화면의 입구 0개와 동의 없는 문맥의 0건은 구현 전에도 맞는 말이라, 한국어 입구와 동의한 문맥의 1건을 보는 같은 TC 에 묶었다. 그래서 모든 TC 가 구현 전에는 실패한다.
- 지지 십신은 TC-003 에서 화면 값과 함께 본다. 개인 결과 계산과 만세력 계산이 같은 함수를 쓰면 둘 다 틀려도 서로 같으므로 손으로 적은 정기 표를 셋째 기준으로 두었다.
- TC-008 의 번호는 release.json 스모크 셋이 가리킨다. 번호를 바꾸지 않는다.
- 표본의 간지와 고른 날이 없는 달은 계산을 돌려 확인하지 않았다. 표본이 조건에 맞지 않으면 TC-003 이나 TC-012 가 실패하고 인수 시험 작성 task 가 표본을 바꾼다. 이때 조건(PRD 2절 「기준 표본」)은 그대로 지킨다.
