# crossfate 온톨로지 T-Box

개념 스키마(T-Box). 사람이 소유한다. 정렬(overlay)·A-Box(graph.json)와 분리한다.
첫 판은 2026-10-10 에이전트 초안이다(사용자 위임). 출처는 `docs/architecture.md` §4 모듈 경계·§4.4 화면과 README 「구조」다.
도메인은 이 판에서 끝나지 않는다. 재빌드 원장이 어느 도메인에도 안 걸린 기능 디렉토리를 새 도메인 후보로 올리면
세션에서 수락(`axiom_ledger.py accept`)하거나 도메인이 아니라고 기록(`ack`)해 키운다.

의존 방향(engines ← axes ← match ← narrate, architecture §4.1)은 아래 [[axioms]] 의 forbidden_edge 가 지킨다. 2026-12-22 부터 그래프가
TypeScript import 를 실제 파일로 이어 검사할 수 있다. 2026-12-25 에 import 공리마다 함수 호출 짝을 더했다. 두 날 모두 위반은 0건이었다.
시험 파일은 Test class 라 걸리지 않는다.

```toml
version = 1

# 순서 주의: class 는 첫 매칭에서 멈춘다. 테스트·다국어를 맨 앞에 둬서 각 레이어 안의 __tests__ 와 locales 가
# 레이어 class 로 잡히지 않게 한다. 둘은 도메인이 없는 공용 계층이라 domain_neutral 이다.
[[classes]]
name = "Test"
synonyms_ko = ["테스트"]
path_patterns = ["/__tests__/", ".test.ts", ".test.tsx"]
domain_neutral = true

[[classes]]
name = "Locale"
synonyms_ko = ["다국어"]
path_patterns = ["apps/web/i18n/", "packages/narrate/src/locales/"]
domain_neutral = true

[[classes]]
name = "Route"
synonyms_ko = ["라우트", "서버 액션"]
path_patterns = ["apps/web/app/[locale]/", "apps/web/app/api/", "apps/web/app/"]

[[classes]]
name = "Component"
synonyms_ko = ["화면 조각"]
path_patterns = ["apps/web/components/"]

[[classes]]
name = "WebLib"
synonyms_ko = ["웹 라이브러리"]
path_patterns = ["apps/web/lib/"]

[[classes]]
name = "Engine"
synonyms_ko = ["체계 계산"]
path_patterns = ["packages/engines/src/"]

[[classes]]
name = "Axis"
synonyms_ko = ["소축"]
path_patterns = ["packages/axes/src/"]

[[classes]]
name = "MatchRule"
synonyms_ko = ["결합 규칙"]
path_patterns = ["packages/match/src/"]

[[classes]]
name = "Narrative"
synonyms_ko = ["서술 문장"]
path_patterns = ["packages/narrate/src/"]

# 계산(engines)부터 문장(narrate)까지 한 방향으로만 기댄다. 거꾸로 가는 import 를 막는다.
[[axioms]]
id = "no-engine-to-axis"
type = "forbidden_edge"
from_class = "Engine"
to_class = "Axis"
relation = "imports_from"

[[axioms]]
id = "no-engine-to-match"
type = "forbidden_edge"
from_class = "Engine"
to_class = "MatchRule"
relation = "imports_from"

[[axioms]]
id = "no-engine-to-narrate"
type = "forbidden_edge"
from_class = "Engine"
to_class = "Narrative"
relation = "imports_from"

[[axioms]]
id = "no-axis-to-match"
type = "forbidden_edge"
from_class = "Axis"
to_class = "MatchRule"
relation = "imports_from"

[[axioms]]
id = "no-axis-to-narrate"
type = "forbidden_edge"
from_class = "Axis"
to_class = "Narrative"
relation = "imports_from"

[[axioms]]
id = "no-match-to-narrate"
type = "forbidden_edge"
from_class = "MatchRule"
to_class = "Narrative"
relation = "imports_from"

# 위 import 공리마다 하나씩 둔 함수 호출 짝이다. 네 층 밖 파일(apps/web 등)이 다시 내보낸 함수를 부르면 위 공리에 안 걸린다.
# import 가 그 파일에서 끊기기 때문이다. 호출(calls)은 진짜 선언까지 이어져 걸린다. 층 밖에서 감싸거나 이름을 바꿔 내보낸
# 함수는 둘 다 못 잡는다.
[[axioms]]
id = "no-engine-calls-axis"
type = "forbidden_edge"
from_class = "Engine"
to_class = "Axis"
relation = "calls"

[[axioms]]
id = "no-engine-calls-match"
type = "forbidden_edge"
from_class = "Engine"
to_class = "MatchRule"
relation = "calls"

[[axioms]]
id = "no-engine-calls-narrate"
type = "forbidden_edge"
from_class = "Engine"
to_class = "Narrative"
relation = "calls"

[[axioms]]
id = "no-axis-calls-match"
type = "forbidden_edge"
from_class = "Axis"
to_class = "MatchRule"
relation = "calls"

[[axioms]]
id = "no-axis-calls-narrate"
type = "forbidden_edge"
from_class = "Axis"
to_class = "Narrative"
relation = "calls"

[[axioms]]
id = "no-match-calls-narrate"
type = "forbidden_edge"
from_class = "MatchRule"
to_class = "Narrative"
relation = "calls"

# 도메인도 첫 매칭에서 멈춘다. 체계별 판정 규칙 파일(axes/src/rules/<체계>.ts)이 교차 판정(crossread)보다
# 먼저 체계 도메인에 잡히도록 체계 넷을 앞에 둔다. 디렉토리 꼴은 끝 슬래시로 닫는다.
[[domains]]
name = "saju"
synonyms_ko = ["사주", "명리"]
description = "사주 계산(간지·십신·대운)과 사주 판정 규칙."
path_hints = ["packages/engines/src/saju/", "packages/axes/src/rules/saju.ts"]

[[domains]]
name = "thai"
synonyms_ko = ["태국 점성술"]
description = "태국 점성술 계산(요일·타크사)과 판정 규칙."
path_hints = ["packages/engines/src/thai/", "packages/axes/src/rules/thai.ts"]

[[domains]]
name = "western"
synonyms_ko = ["서양 점성술", "별자리"]
description = "서양 점성술 계산(태양·달·상승궁 근사식)과 판정 규칙."
path_hints = ["packages/engines/src/western/", "packages/axes/src/rules/western.ts"]

[[domains]]
name = "numerology"
synonyms_ko = ["수비학"]
description = "수비학 계산과 판정 규칙."
path_hints = ["packages/engines/src/numerology/", "packages/axes/src/rules/numerology.ts"]

[[domains]]
name = "lunar"
synonyms_ko = ["음력", "양력 변환"]
description = "음력·윤달 입력을 양력으로 바꾸는 삭 시각 계산."
path_hints = ["packages/engines/src/lunar/"]

[[domains]]
name = "crossread"
synonyms_ko = ["교차 판정"]
description = "엔진 원시 값을 19소축 점수로 옮기고 축마다 체계 사이 일치·갈림을 판정한다."
path_hints = ["packages/axes/src/"]

[[domains]]
name = "reading"
synonyms_ko = ["개인 결과", "생년월일 입력"]
description = "생년월일 입력부터 개인 결과 화면까지. 입력 파싱·결과 저장·유형과 영역 문단."
path_hints = ["apps/web/app/[locale]/birth/", "apps/web/app/[locale]/result/", "apps/web/lib/parse.ts", "packages/narrate/src/profile.ts", "packages/narrate/src/fortune.ts", "apps/web/components/result-layout/"]

[[domains]]
name = "match"
synonyms_ko = ["궁합"]
description = "두 사람의 교차 판정을 궁합 6축으로 결합하고 초대 링크로 상대 입력을 받는다."
path_hints = ["packages/match/src/", "apps/web/app/[locale]/match/", "apps/web/app/[locale]/invite/", "packages/narrate/src/matchCopy.ts", "packages/narrate/src/matchProfile.ts", "apps/web/components/MatchPanels.tsx"]

[[domains]]
name = "fortunetype"
synonyms_ko = ["유형 이름"]
description = "서른두 유형의 이름·문양과 유형 해설 화면."
path_hints = ["apps/web/app/[locale]/type/", "packages/narrate/src/names.ts", "packages/narrate/src/typeNames.ts", "packages/narrate/src/emblem.ts"]

[[domains]]
name = "systemguide"
synonyms_ko = ["체계 해설", "체계 비교"]
description = "체계 넷의 해설과 두 체계 비교 화면."
path_hints = ["apps/web/app/[locale]/system/", "apps/web/app/[locale]/compare/"]

[[domains]]
name = "premium"
synonyms_ko = ["유료 리포트"]
description = "유료로 여는 인생 흐름·궁합 상세 리포트와 잠금 안내."
path_hints = ["packages/narrate/src/premium/", "apps/web/components/premium/", "apps/web/components/PremiumReports.tsx"]

[[domains]]
name = "payment"
synonyms_ko = ["결제", "구매", "환불", "포트원", "웹훅", "동의 시각", "계약 내용"]
description = "상품 결제·구매 기록·영수증. PG 연동과 웹훅."
path_hints = ["apps/web/lib/payment/", "apps/web/app/api/payment/", "apps/web/lib/purchase.ts", "apps/web/lib/checkoutCustomer.ts", "apps/web/lib/receipt.ts"]

[[domains]]
name = "birthplace"
synonyms_ko = ["출생지"]
description = "출생지 검색과 좌표·시간대. 상승궁 계산에 쓰인다."
path_hints = ["apps/web/components/place/", "apps/web/lib/geo/"]

[[domains]]
name = "legal"
synonyms_ko = ["약관", "개인정보처리방침", "환불 정책", "약관 개정 공지"]
description = "이용약관·개인정보처리방침·취소 환불 정책 문서와 화면."
path_hints = ["apps/web/app/[locale]/legal/", "apps/web/lib/legal.ts", "apps/web/i18n/legal/"]

[[domains]]
name = "open-step"
synonyms_ko = ["열어보기", "열기 단계", "결과 열기"]
description = "결제 전 결과를 단계별로 열어 보는 흐름(open-step API 와 화면 컴포넌트)"
path_hints = ["apps/web/app/api/open-step/", "apps/web/components/open-step/"]

[[domains]]
name = "fortune-calendar"
synonyms_ko = ["운세 달력", "주간 운세"]
description = "올해·이번 주 운세 달력 화면과 API"
path_hints = ["apps/web/app/api/fortune-calendar/", "apps/web/components/fortune-calendar/"]

[[domains]]
name = "global-launch"
synonyms_ko = ["해외 판매", "해외 출시"]
description = "영어판 켜기와 해외 결제 화면 조각"
path_hints = ["apps/web/components/global-launch/"]

[[domains]]
name = "group"
synonyms_ko = ["그룹 궁합", "모임 궁합"]
description = "여러 사람을 묶어 보는 그룹 궁합 화면"
path_hints = ["apps/web/app/[locale]/group/", "apps/web/app/api/groups/"]

[[domains]]
name = "guides"
synonyms_ko = ["가이드 글"]
description = "검색 유입용 해설 가이드 글 화면"
path_hints = ["apps/web/app/[locale]/guides/", "apps/web/components/guides/"]

[[domains]]
name = "seo"
synonyms_ko = ["검색 노출", "구조화 데이터"]
description = "검색엔진·AI 노출용 메타데이터와 구조화 데이터 조각"
path_hints = ["apps/web/components/seo/", "apps/web/app/llms.txt/"]

[[domains]]
name = "reactions"
synonyms_ko = ["결과 반응", "맞다 아니다 반응"]
description = "결과에 맞다·아니다로 답하는 반응 버튼 화면 조각"
path_hints = ["apps/web/components/reactions/"]

[[domains]]
name = "db"
synonyms_ko = ["저장소 구현", "파일 저장소", "D1 저장소"]
description = "결과·궁합·구매 기록을 메모리·파일·D1 구현으로 저장하는 저장소 계층(apps/web/lib/db/)"
path_hints = ["apps/web/lib/db/"]

[[domains]]
name = "analytics"
synonyms_ko = ["지표 수집", "분석 동의", "이벤트 추적"]
description = "GA4 동의 배너와 화면 보기·결제 이벤트를 보내는 지표 수집 코드"
path_hints = ["apps/web/components/analytics/", "apps/web/lib/analytics/"]

[[domains]]
name = "home"
synonyms_ko = ["메인 화면", "홈 대시보드"]
description = "첫 화면의 카드·결과 수·그룹 카드 같은 홈 대시보드 컴포넌트"
path_hints = ["apps/web/components/home/"]

[[domains]]
name = "start-intent"
synonyms_ko = ["시작 목적", "진입 선택"]
description = "처음 들어온 사람이 개인 결과·궁합·그룹 가운데 어디로 갈지 고르는 화면"
path_hints = ["apps/web/components/start-intent/"]

[[domains]]
name = "omikuji"
synonyms_ko = ["오미쿠지", "운세 뽑기", "흉 불태우기", "뽑기 공유"]
description = "하루 한 번 운세 쪽지를 뽑고 결과를 공유하거나 흉을 불태우는 기능"
path_hints = ["apps/web/app/[locale]/omikuji/", "apps/web/app/api/omikuji/", "apps/web/components/omikuji/", "apps/web/server/omikuji/", "apps/web/content/omikuji/"]

[[domains]]
name = "ad-unlock"
synonyms_ko = ["광고 열기", "보상형 광고", "광고 보고 열기"]
description = "결제 대신 보상형 광고를 보고 결과를 여는 기능과 광고 서버 확인(SSV) 콜백"
path_hints = ["apps/web/app/api/ad-unlock/", "apps/web/components/ad-unlock/", "apps/web/server/ad-unlock/"]

[[domains]]
name = "newyear"
synonyms_ko = ["신년 운세", "토정비결", "띠별 운세", "삼재"]
description = "새해 토정비결 괘와 띠별 신년 운세·삼재를 보여 주고 공유하는 기능"
path_hints = ["apps/web/components/newyear/", "apps/web/server/newyear/"]
```
