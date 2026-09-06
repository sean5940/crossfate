# 경쟁 지형 분석 — 한국어 운세 마이크로서비스

- 조사일: 2026-09-06
- 성격: 시점 박제 (본문 수정하지 않음)
- 조사 대상: horasat.sowonary.com, sowonary.com, horasat.kr, asktian.com

---

## 1. 요약

조사 착수 시점의 가설은 "서브도메인 공장 모델을 복제한다"였으나, 조사 결과 그 모델은 이미 최소 세 곳이 점유하고 있었고 그중 하나는 원래 참고하려던 대상보다 앞서 있었다. 살아 있는 빈틈은 교차 비교 각도이며 한국어권에 없다.

## 2. horasat.sowonary.com (프루퍼 주식회사)

최초 분석 대상. 한국인 대상 태국 점성술 무료 운세 테스트.

### 2.1 운영 정보

| 항목 | 내용 |
|---|---|
| 운영사 | 프루퍼 주식회사 |
| 대표 | 임한솔 |
| 사업자등록번호 | 337-81-03650 |
| 소재지 | 서울 강남구 강남대로112길 47 (논현동) 2층 421A호 |
| 문의 | info@proofer.tech |
| 결제대행 | 페이앱(PayApp) |

### 2.2 허브 구조

단독 서비스가 아니라 `sowonary.com` 허브 아래 운세 마이크로사이트를 찍어내는 구조다.

| 서비스 | 서브도메인 | 훅 카피 |
|---|---|---|
| 태국 점성술 | `horasat.` | 나는 어떤 운명을 타고났을까 |
| 재회 타로 | `reunion-tarot.` | 그 사람, 아직 나 생각할까 |
| 재회 주파수 | `reunion-hz.` | 다시 이어지고 싶다면 |

허브 슬로건은 "답이 없는 질문을 위한 곳 — for the questions you can't Google"이다. 계정(`/me`)과 리딩 기록(`/readings`)은 허브에 공용으로 두고 각 서브도메인이 SSO로 붙는다. 계정과 결제는 한 번 만들고 콘텐츠 테마만 갈아끼우는 공장 모델이다.

### 2.3 사용자 흐름

```
랜딩(/)  ->  /birth 입력  ->  /result/{slug}  ->  /compatibility  ->  결제
 SEO 유입     회원가입 없음      무료 결과          초대 링크        1,900원
```

라우트 목록: `/`, `/birth`, `/compatibility`, `/result/{slug}`, `/tradition/day-buddha`, `/terms`, `/privacy`, `/refund`, `/test/paid`(개발용, noindex).

입력 폼은 닉네임(선택), 양력·음력(윤달 포함), 생년월일 8자리, 태어난 시간 4자리(시간 모름 옵션), 태어난 곳으로 구성된다. 성별은 받지 않는다.

### 2.4 콘텐츠 엔진

계산 로직은 전부 클라이언트에 있고 20줄 남짓이다.

```js
// 8요일 체계: 수요일 18시부터 06시 사이는 wedNight (라후 지배)
const day = WEEKDAYS[new Date(Date.UTC(y, m-1, d)).getUTCDay()]
if (day === 'wed' && (hour >= 18 || hour < 6)) day = 'wedNight'
// 태국 12지: (year - 2020) % 12
// 불기: year + 543
```

실제 자산은 알고리즘이 아니라 데이터와 문장이다.

- 8요일 마스터 데이터: 지배 행성, 수호 불상(태국어 원문과 한글), 행운의 색과 색상값, 피할 색, 방향, 행운의 숫자, 키워드, 해설, 의식
- 24종 운명 유형: `sun-garuda`(태양의 가루다), `moon-tiger`(달의 호랑이), `red-dragon`, `jade-serpent`, `pearl-turtle`, `temple-cat`, `storm-buffalo`, `emerald-peacock`, `night-owl`, `banyan-gecko` 등. 유형마다 전용 일러스트 PNG
- 유형별 서술 구조: `perception{seen, real}`, `money`/`career`/`love` 각각 `{copy, points[5]}`, `stages[]`

`perception`의 대비 장치가 잘 만들어졌다. 예: "무던하고 편한 사람"에서 "다 알고도 그냥 넘어가 주는 사람"으로. 카피 톤도 번역체가 아닌 구어체다.

### 2.5 기술 스택

| 항목 | 내용 |
|---|---|
| 프레임워크 | TanStack Start (TanStack Router SSR, 스트리밍 하이드레이션) |
| 빌드 | Vite, 라우트별 코드 스플리팅 |
| 스타일 | Tailwind, shadcn 토큰 체계, Sonner 토스트, lucide 아이콘 |
| 폰트 | Noto Sans KR, Gowun Batang |
| 백엔드 | Supabase 2개 프로젝트 (서비스용, 허브 SSO용) |
| 호스팅 | Lovable (이용약관에 명시) |
| CDN | Cloudflare |

OG 이미지가 `lovable.app` 프리뷰 경로를 가리킨다. Lovable로 프로토타이핑한 뒤 그대로 운영 중이다. 메인 번들은 715KB이나 백엔드 API 엔드포인트가 사실상 없다.

### 2.6 수익 모델

- 무료: 개인 운명 결과 전체, 회원가입 불필요
- 유료: 연인 궁합 상세 리포트 (디지털 콘텐츠 1회 열람), **1,900원 (부가세 포함)**, 결제 완료 즉시 화면 열람 및 이미지 저장

### 2.7 획득 전략

- 트렌드 서핑: "요즘 유튜브에서 화제인 태국 점성술, 나도 해볼까"
- 한국 검색엔진 정조준: `robots.txt`에 Yeti(네이버), Yeti-Mobile, Daumoa, kakaotalk-scrap 개별 허용
- JSON-LD FAQPage로 6개 문답을 구조화 데이터로 삽입
- 경쟁 키워드 흡수: FAQ 첫 항목이 "한국 사주와 어떻게 다른가요"
- 마찰 제로: 회원가입 없이 결과까지, 로그인은 결과를 본 다음에 권유
- 바이럴 루프: 결과 URL 공유와 궁합 초대 링크
- 법적 방어: 모든 페이지 하단에 오락 목적 명시

## 3. horasat.kr (유메타랩 주식회사)

이름이 겹치는 별개 회사이며, 공장 모델을 sowonary보다 정교하게 실행하고 있다.

| 항목 | 내용 |
|---|---|
| 운영사 | 유메타랩 주식회사 |
| 대표 | 서승완 |
| 사업자등록번호 | 188-86-02466 |
| 소재지 | 서울 양화로7안길 41, 2층 |
| 문의 | support@yumeta.kr, 070-8655-2123 |

### 3.1 점술 체계

서브도메인으로 쪼개지 않고 한 사이트에 세 체계를 담았다.

- 태국 호라삿 타이: 태어난 순간의 하늘을 그려 보는 태국 점성술
- 베트남 뜨비: 베트남에서 체계화된 뜨비로 별을 보세요
- 미얀마 마하보테: 태어난 해와 요일로 일곱 집을 펼치는 버마 점성술

### 3.2 유료 상품

조사 시점 전 상품 50퍼센트 할인 중.

| 상품 | 정가 | 할인가 |
|---|---|---|
| 재물 흐름 | 3,800원 | 1,900원 |
| 뜨비 연운 | 4,400원 | 2,200원 |
| 인연 찾기 | 7,800원 | 3,900원 |
| 일과 명예 | 7,800원 | 3,900원 |
| 인생 대운 | 9,800원 | 4,900원 |
| 재회 가능성 | 13,800원 | 6,900원 |

AI 챗봇 "호리로 대화하기"도 제공한다.

### 3.3 sowonary와의 비교

| 항목 | sowonary | horasat.kr |
|---|---|---|
| 점술 체계 | 3개 (서브도메인 분리) | 3개 (단일 사이트) |
| 유료 상품 | 1종 | 6종 |
| 가격대 | 1,900원 | 1,900원에서 6,900원 |
| AI | 없음 | 챗봇 |

"재회 가능성"이 6,900원으로 최고가인 점이 시사적이다. sowonary가 서비스 3개 중 2개를 재회 주제에 건 것과 같은 결론을 가리킨다.

## 4. asktian.com

영어와 중국어권 서비스. 태그라인은 "one birth date, read across 23 systems"이다.

사주팔자, 자미두수, 서양 점성술, 베다 점성술, 휴먼디자인, 수비학 등 23개 체계를 한 번에 돌려 하나의 해석으로 엮는다. 결정적인 카피는 다음과 같다.

> Where the traditions disagree, it says so.

개별 운세 사이트가 구조적으로 만들 수 없는 문장이다. 한국어판은 없다.

## 5. 미선점 주제 조사

한국어 전용 사이트가 없는 주제들이다. 다만 검색량도 그만큼 작다.

| 주제 | 한국어 현황 |
|---|---|
| 켈트 나무 점성술 | 보석 판매 페이지와 블로그 글만, 전용 테스트 없음 |
| 마야 츠올킨 (260일력) | 운세 매체 기사 1건 |
| 이집트 데칸 (십분각) | 위키백과만 |
| 베다 점성술 | 다국어 자동번역 사이트 존재, 품질 낮음 |
| 베트남 뜨비 | horasat.kr 선점 |
| 미얀마 마하보테 | horasat.kr 선점 |

## 6. 트렌드 관찰

태국 점성술 유행은 조사 시점 기준 진행 중이다. X와 Threads에서 확산 중이며, "챗지피티로 태국 점성술 보는 프롬프트"가 함께 돌고 있다. 즉 사용자들이 이미 LLM으로 직접 결과를 뽑아 보고 있다.

## 7. 결론

1. 서브도메인 공장 모델과 다체계 단일 사이트 모델은 모두 점유됐다.
2. horasat.kr이 수익화 정교함에서 앞서며, 다음 트렌드 주제도 먼저 꽂을 가능성이 높다.
3. 미선점 주제로 가면 경쟁은 없으나 트래픽도 없다.
4. 교차 비교 각도만 한국어권에 비어 있고, 개별 체계 서비스가 구조적으로 따라올 수 없다.

## 8. 참고 자료

- https://horasat.sowonary.com/
- https://sowonary.com/
- https://horasat.kr/
- https://asktian.com/
- https://ko.wikipedia.org/wiki/십성_(사주팔자)
- https://www.sajustudy.com/50
- https://www.solzigi.com/ko/blog/sipsin-career-guide
- https://www.ongphrawallpaper.com/en/4627/Lucky-numbers-according-to-birth-date/
- https://thailandfoundation.or.th/astrology-in-thailand-life-guidance-from-the-stars/
- https://lyabadgley.com/2023/11/17/eight-birth-days-of-burmese-astrology/
- https://www.fortunade.com/unse/bbs/view.php?b_id=1&c_id=1&seq=17
