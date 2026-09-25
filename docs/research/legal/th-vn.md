# 태국·베트남 진출 법률 조사 — 교차운세(CROSSFATE)

- 조사일: 2026-09-25
- 성격: 시점 박제 (본문 수정하지 않음)
- 범위: 태국, 베트남. 한국 법(한국 부가세, 전자상거래법 등)은 다루지 않는다.
- 주의: 법률 자문이 아니라 공개 자료 조사다. 결정 전에 6장의 현지 전문가 검토를 거친다.

## 0. 읽는 법

### 0.1 출처 표기

각 주장 뒤에 `(출처: [이름](URL) · 등급 · 확인일)`을 단다. 확인일은 모두 2026-09-25다. 등급은 네 가지다.

| 등급 | 뜻 |
|---|---|
| 1차 | 정부·관보·관영 매체·법령 원문, 서비스 회사 공식 페이지 |
| 준1차 | 법령 데이터베이스, 비공식 번역 조문 (원문을 옮긴 것이지만 공식본은 아님) |
| 2차 | 로펌·컨설팅·언론 해설 |
| 검색요약 | 검색 결과 요약만 보고 원문 페이지를 열지 못한 것. 가장 약한 근거 |

### 0.2 조사 한계

- 태국 국세청 영문 페이지(rd.go.th)가 500 오류를 냈고 국세청 FAQ PDF는 텍스트를 추출하지 못했다. 태국 VAT는 BDO 해설과 검색 결과로 채웠다.
- 베트남 법령 포털 thuvienphapluat.vn이 403으로 막혔다. 베트남 조문은 luatvietnam.vn, 위키문헌(vi.wikisource.org), 정부 뉴스 포털로 대신 확인했다.
- luatvietnam.vn 본문은 요약 모델을 거쳐 읽었다. 조문 번호와 금액은 원문 대조가 필요하다.
- 조사 도중 웹 검색 호출 한도에 걸렸다. 이후에는 이미 찾은 주소만 열어 확인했다. 반증 검색을 충분히 못 한 항목은 5장에 모았다.

---

## 1. 요약

### 1.1 한눈에 보기

| 항목 | 태국 | 베트남 |
|---|---|---|
| 점술 콘텐츠 자체 | 금지·인허가 조문을 찾지 못했다. 광고에서 영적·미신적 효과 약속 금지 | 영리 목적 미신 활동 조직은 행정처벌, 재범은 형사처벌. 온라인 미신 조장 정보도 처벌 |
| 유료 판매 진입 장벽 | 낮음~중간 | 높음. 베트남어 + 온라인 주문 기능이면 운영 전 산업통상부 등록과 베트남 내 수권 법인 지정 |
| 개인정보 | PDPA 역외 적용. 현지 대리인 지정 여부 판단, 국외 이전 근거 마련 | PDPL 역외 적용. 처리 영향평가(DPIA)·국외 이전 영향평가(TIA)를 60일 안에 제출해야 할 가능성 |
| 세금 | 연 180만 바트 초과 시 30일 안에 VAT 등록, 세율 7% | 문턱 없음. 첫 매출부터 국외 공급자 세무 등록 |
| 판단 | 조건부로 열 수 있다 | 무료판은 조건부로 열 수 있다. 유료판은 등록·대리인 준비를 마친 뒤 연다 |

### 1.2 태국 — 조건부로 열 수 있다

점술·운세 제공 자체를 막는 태국 법령은 이번 조사에서 나오지 않았다. 주된 위험은 광고·결과 문구의 효과 약속, 태국어 고지 누락, PDPA 미준수다. 매출이 연 180만 바트를 넘기 전까지는 VAT 등록 의무도 없다.

열기 전 필수 조치 상위 3개:

1. PDPA 준비: 태국어 개인정보처리방침(PDPA 23조 항목), 국외 이전 보호조치(클라우드 계약의 표준계약조항 확인), 현지 대리인 지정 여부 판단(37조 5호, 38조 예외).
2. 태국어 약관·판매 고지: 직접판매법 30~31조 항목을 담고 7일 해지·15일 환불을 약관에 넣는다. 이 법이 국외 사업자에게 실제로 적용되는지는 불확실하지만 1,000원 상당 상품이라 지키는 비용이 작다.
3. 문구 가드레일: 광고와 결과 문구에서 효과 보장·의식·영적 약속을 뺀다. 왕실 관련 인물·상징에 대한 예측과 언급을 생성하지 않는다(형법 112조).

### 1.3 베트남 — 무료판부터 여는 편이 안전하다

점술 자체가 일률적으로 금지되지는 않는다. 영리 목적으로 미신 활동을 조직하거나 온라인에서 미신을 조장하면 처벌 대상이다. 관영 매체는 "무료 운세로 모은 뒤 유료 상세 풀이로 유도하는" 모델을 문제 사례로 들었다. CROSSFATE의 과금 구조가 겉보기에 이와 닮아서 표현 수위를 관리해야 한다.

가장 큰 장벽은 2026-07-01 시행된 전자상거래법과 시행령 248/2026이다. 베트남어를 고를 수 있고 온라인 주문 기능이 있는 국외 직접 판매형 플랫폼은 베트남에서 운영하기 전에 산업통상부 등록 확인을 받아야 하고 베트남 내 수권 법인을 지정해야 한다. 세무 등록은 매출 문턱 없이 첫 매출부터 필요하다.

열기 전 필수 조치 상위 3개:

1. 유료판을 열기 전 전자상거래 등록: 한국 사업자 등록 완료 → 베트남 내 수권 법인(베트남 법인 또는 베트남 거주 개인) 선정 → 산업통상부 등록 확인. 그 전에는 결제 없는 무료판만 연다.
2. PDPL 준비: 베트남어 목적별 분리 동의 화면, DPIA·TIA 제출 필요 여부 판단과 제출(처리·이전 시작 후 60일 안), 행태 추적 분석 도구 최소화.
3. 국외 공급자 세무 등록과 콘텐츠 가드레일: 첫 유료 매출 전에 세무 포털 등록. 액막이·부적·의식·해운(giải hạn) 판매 금지, 불안을 자극하는 문구 금지, 오락 목적 고지.

### 1.4 권장 진행 순서

1. 한국 사업자 등록을 먼저 끝낸다. 베트남 전자상거래 등록 서류에 사업 허가 사본이 들어간다.
2. 결제 구조를 정한다. 2026-09-25 기준 Stripe 가입 가능 국가에 한국이 없다(4.3절).
3. 태국판을 유료로 연다.
4. 베트남판은 무료로 먼저 열고 유료 전환 전에 6장의 현지 검토를 받는다. 무료판도 생년월일을 받으므로 PDPL 의무는 그대로 남는다.

---

## 2. 나라별 법 요건·근거·출처

### 2.1 태국

#### 2.1.1 점술·운세 콘텐츠와 광고

**점술 자체의 합법성**

- 이번 조사에서 점술·운세 제공을 금지하거나 인허가를 요구하는 태국 법령은 찾지 못했다. 반증 검색을 충분히 하지 못해 "없다"고 단정하지는 않는다(5장 TH-1).

**광고 표현 규제**

- 소비자보호위원회 산하 광고위원회 고시 「입증이 어려운 사실을 단정하는 광고 문구 사용 지침 및 광고 문구 입증 지침 B.E. 2565(2022)」(Notification of the Committee on Advertisement Re: Guidelines on Use of Advertisement Statements by Confirming Facts that are Difficult to Prove and Guidelines on Proof of Advertisement Statements B.E. 2565 (2022))가 2023-01-14 시행됐다. 근거는 소비자보호법(Consumer Protection Act)이다. (출처: [Tilleke & Gibbins](https://www.tilleke.com/insights/thailand-issues-regulation-on-language-and-other-content-in-advertisements/) · 2차 · 2026-09-25)
- 이 고시는 광고 문구를 태국어로 쓰도록 하고 외국어 광고에는 태국어 번역을 함께 두도록 한다. (출처: 위 Tilleke · 2차 · 2026-09-25)
- 영적 약속·미신적 주장으로 개인 신념에 호소하는 문구를 금지한다. 금지 예시로 "이 상품은 즉시 효과를 준다", "의식을 치러 헤어진 연인을 돌아오게 해 준다"를 든다. 위반이 의심되면 광고위원회가 입증 자료를 요구할 수 있다. (출처: 위 Tilleke · 2차 · 2026-09-25)
- CROSSFATE 적용: "재물운 상승 보장", "이 리포트로 운명이 바뀐다" 같은 문구를 광고와 상품 설명에서 뺀다. 오락 목적임을 표시한다.

**컴퓨터범죄법**

- 컴퓨터 관련 범죄법(Computer-Related Crime Act B.E. 2550 (2007)), 2017년 개정(No. 2) 14조는 다섯 가지 행위를 처벌한다. 공중에 손해를 끼칠 수 있는 왜곡·위조 데이터 입력, 국가안보·공공안전·경제안보를 해치는 허위 데이터, 국가안보·테러 관련 범죄 데이터, 공중이 접근할 수 있는 음란 데이터, 이를 알면서 유포하는 행위다. 5년 이하 징역 또는 10만 바트 이하 벌금이다. (출처: [위키문헌 비공식 영문 번역](https://en.wikisource.org/wiki/Translation:Computer_Crimes_Act_(No._2)_2017) · 준1차 · 2026-09-25)
- 15조: 서비스 제공자가 자신이 통제하는 시스템에서 14조 위반에 협력·동의·묵인하면 같은 처벌을 받는다. 장관 고시가 정한 경고·삭제 절차를 지켰음을 증명하면 처벌받지 않는다. (출처: 위 위키문헌 번역 · 준1차 · 2026-09-25)
- 20조: 법원 명령에 따라 위법 데이터를 삭제·차단한다. (출처: 위 위키문헌 번역 · 준1차 · 2026-09-25)
- CROSSFATE 적용: 공유 결과 페이지에는 이용자가 입력한 닉네임이 뜬다. 닉네임에 금지 표현이 들어갈 수 있으므로 신고 창구와 삭제 절차를 두면 15조 면책에 유리하다.

**왕실모독죄**

- 형법(Criminal Code) 112조는 왕실 구성원에 대한 명예훼손·모욕·위협을 처벌하며 형량은 건당 3~15년이다. (출처: [ThaiLawOnline](https://www.thailawonline.com/lese-majeste-in-thailand/) · 검색요약 · 2026-09-25)
- 2015년 유명 점술가가 왕실 이름을 사적 이익에 이용한 혐의로 112조 사건에 연루된 보도가 있다. (출처: [Fox News 보도](https://www.foxnews.com/world/3-arrested-in-thailand-for-allegedly-violating-law-that-protects-monarchy) · 검색요약 · 2026-09-25)
- CROSSFATE 적용: 결과 생성 규칙에서 왕실 관련 인물·상징에 대한 예측과 언급을 막는다. 정치·국가안보 예측도 생성하지 않는다.

**디지털 플랫폼 서비스 칙령**

- 「신고가 필요한 디지털 플랫폼 서비스 사업에 관한 칙령 B.E. 2565(2022)」(Royal Decree on Digital Platform Service Businesses that Require Notification B.E. 2565 (2022))는 사업자와 이용자를 잇는 중개 플랫폼이 대상이다. 자기 상품·서비스만 제공하는 공식 사이트는 적용 밖이다. 2023-08-20 시행됐다. (출처: [Norton Rose Fulbright](https://www.nortonrosefulbright.com/en/knowledge/publications/66b1e9fc/thailand-the-impact-of-digital-platform-services-law) · 2차 · 2026-09-25)
- CROSSFATE 적용: 자사 리포트만 팔므로 위 해설 기준으로는 적용 밖이다. 태국 전자거래개발청(ETDA) 원문은 열어 보지 못했다.

**진행 중인 개정**

- 태국 소비자보호위원회 사무국(OCPB)이 소비자보호법 개정안을 2026-09-09부터 2026-10-10까지 공개 의견 수렴 중이다. 소비자 정의 확대, 광고 관련자(인플루언서 포함) 책임 확대, 허위 광고 벌칙 강화가 들어 있다. (출처: [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/09/thailand-proposed-amendments-to-thailands-consumer-protection-act) · 검색요약 · 2026-09-25)
- 출시 시점에 따라 광고 규정이 바뀔 수 있으니 출시 직전에 다시 확인한다.

#### 2.1.2 소비자보호·온라인 판매

**직접판매 및 직접마케팅법**

- 「직접판매 및 직접마케팅법 B.E. 2545(2002)」(Direct Sales and Direct Marketing Act B.E. 2545 (2002))은 2017년 개정법(No. 3) B.E. 2560이 2017-09-15 시행되면서 바뀌었다. (출처: [LawPlus](https://www.lawplusltd.com/2018/12/new-rules-direct-sales-direct-marketing/) · 2차 · 2026-09-25, [OCPB 게시 개정법 PDF](https://www.ocpb.go.th/images/article/article_20250715151212.pdf) · 1차 · 주소만 확인하고 본문은 열지 못함)
- 3조: 직접마케팅은 원격으로 소비자에게 직접 판매 정보를 전달해 응답·구매를 기대하는 방식이다. 온라인 판매가 여기에 들어간다. (출처: [ThailandLawOnline 영문 번역](https://www.thailandlawonline.com/translations/law-translation-direct-sales-and-marketing-act-thailand) · 준1차 · 2026-09-25)
- 27조: 등록 없이 직접마케팅 사업을 할 수 없다. (출처: 위 번역 · 준1차 · 2026-09-25)
- 등록 요건: 파트너십은 자본금 50만 바트, 유한·공개회사는 100만 바트 이상이 필요하고 등록관에게 보증금을 낸다. (출처: [Tilleke & Gibbins](https://www.tilleke.com/insights/thailand-amendments-direct-sales-and-direct-marketing-act/2/) · 2차 · 2026-09-25) 신규 법인 보증금은 사업 유형당 25,000바트다. (출처: 위 LawPlus · 2차 · 2026-09-25)
- 2018-11-20 시행 부령은 다음 전자상거래를 직접마케팅에서 뺀다. 직접마케팅 미등록 개인으로 연 전자상거래 매출 180만 바트 이하, 태국 중소기업진흥법상 중소기업(SME), 사회적기업, 농업협동조합·농민 단체. (출처: 위 LawPlus · 2차 · 2026-09-25)
- 30조: 판매 문서는 쉬운 태국어로 쓰고 구매자·판매자 이름, 판매일, 인도일을 적는다. 31조는 결제, 인도 방법, 해지 방법, 반품, 보증 등 최소 항목을 정한다. 해지권은 다른 정보보다 눈에 띄게 적어야 한다. (출처: 위 번역 · 준1차, 위 Tilleke · 2차 · 2026-09-25)
- 33조: 소비자는 상품·서비스를 받은 날부터 7일 안에 서면으로 계약을 해지할 수 있다. 칙령으로 정한 품목·가격·유형은 예외다. (출처: 위 번역 · 준1차 · 2026-09-25)
- 36조: 사업자는 해지 통지를 받은 날부터 15일 안에 대금 전액을 돌려준다. (출처: 위 번역 · 준1차 · 2026-09-25)
- CROSSFATE 적용 판단:
  - 태국 안에 법인·지점이 없는 한국 사업자에게 27조 등록 의무가 실제로 미치는지는 확인하지 못했다. 등록 요건이 태국 법인의 자본금을 전제로 해서 국외 사업자는 등록 자체가 어렵다(5장 TH-2).
  - 디지털 콘텐츠를 7일 해지권 예외로 둔 칙령이 있는지 찾지 못했다(5장 TH-3).
  - 실무 권고: 등록 여부와 별개로 7일 해지와 15일 환불을 태국 약관에 넣는다. 상품 가격이 1,000원 상당이라 환불 비용이 작고 분쟁 위험을 크게 줄인다.

#### 2.1.3 개인정보 — PDPA

- 법령: 「개인정보보호법 B.E. 2562(2019)」(Personal Data Protection Act B.E. 2562 (2019), PDPA). 2022-06-01 전면 시행. (출처: [DLA Piper](https://www.dlapiperdataprotection.com/index.html?t=law&c=TH) · 2차 · 2026-09-25)

**역외 적용**

- 5조 2항: 태국 밖 사업자가 태국 내 정보주체에게 상품·서비스를 제공하거나 그들의 행동을 모니터링하면 PDPA가 적용된다. 해외 서버에서 처리한다는 사실만으로 적용되지는 않는다. (출처: [Formichella & Sritawat](https://fosrlaw.com/2026/thailand-pdpa-cross-border-data-transfers/) · 2차 · 2026-09-25)
- CROSSFATE 적용: 태국어판을 두고 태국 이용자에게 판매하므로 적용된다.

**현지 대리인**

- 37조 5호: 5조 2항으로 PDPA를 적용받는 국외 컨트롤러는 태국 내 대리인을 서면으로 지정한다. (출처: 위 Formichella & Sritawat · 2차 · 2026-09-25)
- 38조: 다음 컨트롤러는 37조 5호를 적용받지 않는다. 위원회가 정한 공공기관, 그리고 26조 민감정보를 다루지 않고 41조 2항에 따라 위원회가 정한 "대량" 개인정보를 보유하지 않는 컨트롤러다. (출처: [PDPA 38조 영문](https://pdpathailand.com/pdpa/content_eng/article38_eng.php) · 검색요약 · 2026-09-25)
- 개인정보보호책임자(DPO) 지정 고시는 2023-09-14 관보 게재, 2023-12-13 시행이고 정보주체 10만 명 이상을 대규모 처리로 본다. (출처: [Tilleke & Gibbins](https://www.tilleke.com/insights/thailand-releases-notification-on-data-protection-officer-appointment/) 외 · 검색요약 · 2026-09-25)
- CROSSFATE 적용: 생년월일·출생시간·성별·출생지·닉네임은 26조 민감정보가 아니다. 태국 이용자가 10만 명 미만인 동안은 38조 예외를 주장할 근거가 있다. 다만 38조의 "대량"을 DPO 고시 기준으로 읽어도 되는지 확인하지 못했다(5장 TH-4).

**처리방침 항목(23조)**

- 수집 전이나 수집 시점에 다음을 알린다. 처리 목적(동의가 필요 없는 24조 근거 포함), 제공이 법·계약상 의무인지와 미제공 시 결과, 수집 항목과 보유 기간, 제공받는 자의 범주, 컨트롤러와 대리인·DPO의 연락처, 정보주체 권리(19, 30~34, 36, 73조). (출처: [PDPA 23조 영문](https://pdpathailand.com/pdpa/content_eng/article23_eng.php) · 준1차 · 2026-09-25)

**동의와 처리 근거**

- 동의는 명확하고 자유로워야 하며 다른 사항과 구분되고 주는 것만큼 철회도 쉬워야 한다. (출처: 위 Formichella & Sritawat · 2차 · 2026-09-25)
- CROSSFATE 적용: 운세 계산과 리포트 제공은 계약 이행 근거로 처리하고 동의는 마케팅 수신 같은 선택 목적에만 쓴다. 동의에 기대는 범위를 줄이면 미성년자 동의 문제도 줄어든다.

**민감정보(26조)**

- 인종, 민족, 정치적 견해, 교리·종교·철학적 신념, 성적 행동, 범죄 기록, 건강, 장애, 노동조합, 유전, 생체 정보 등이다. (출처: [PDPA 26조 영문](https://pdpathailand.com/pdpa/content_eng/article26_eng.php) · 준1차 · 2026-09-25)
- CROSSFATE 적용: 종교를 묻는 입력 항목을 만들지 않는다.

**미성년자(20조)**

- 10세 미만은 친권자 동의를 받는다. 10세 이상 미성년자는 민상법 22~24조상 혼자 할 수 있는 행위가 아니면 친권자 동의도 받는다. (출처: [PDPA 20조 영문](https://pdpathailand.com/pdpa/content_eng/article20_eng.php) · 준1차 · 2026-09-25)

**국외 이전(28·29조)**

- 개인정보보호위원회(PDPC)가 28조(적정성 기준)와 29조(적절한 보호조치) 고시를 2023-12-25 게재했고 2024-03-24 시행됐다. 적정성 국가 목록이 나오기 전에는 구속력 있는 기업 규칙(BCR), 표준계약조항(SCC), 인증 등이 필요하다. 인정되는 SCC에는 아세안 모델계약조항(ASEAN MCC)과 EU GDPR 표준계약조항이 있다. (출처: [Linklaters](https://www.linklaters.com/en/insights/blogs/digilinks/2024/january/thailand---new-rules-for-transborder-dataflow) 외 · 검색요약 · 2026-09-25)
- EU SCC는 도움이 되지만 태국 요건을 모두 채우지는 않으므로 태국 부속서로 빈 곳을 메운다. 동의도 근거가 되지만 수시 이전에 맞고 반복 이전에는 맞지 않는다. (출처: 위 Formichella & Sritawat · 2차 · 2026-09-25)
- 외부인이 접근할 수 없는 중계 네트워크·클라우드 저장은 이전으로 보지 않을 수 있다. (출처: [Gentle Law IBL](https://www.gentlelawibl.com/post/thailand-pdpa-2026-for-foreign-smes-lawful-bases-dpo-cross-border-transfers-sme-exemptions-and) · 2차 · 2026-09-25)
- CROSSFATE 적용: 태국 이용자 정보가 한국 운영자와 Cloudflare D1(아시아태평양)로 간다. 국외 사업자가 태국 이용자에게서 직접 수집하는 구조를 "이전"으로 보는지 해설이 갈린다(5장 TH-5). 안전하게 가려면 Cloudflare 데이터 처리 계약의 SCC 포함 여부를 확인하고 처리방침에 국외 저장 사실과 보호조치를 적는다.

**그 밖의 의무**

- 유출 통지: 인지 후 72시간 안에 PDPC에 통지하고 고위험이면 정보주체에게도 알린다. (출처: 위 DLA Piper · 2차 · 2026-09-25)
- 처리 기록(39조): 중소기업 등 소규모 컨트롤러의 일부 기록 항목을 면제하는 PDPC 고시가 있다. 민감정보나 고위험 처리는 면제 밖이다. (출처: 위 Gentle Law IBL · 2차 · 2026-09-25) 태국 법상 중소기업 지위가 한국 사업자에게 인정되는지는 확인하지 못했다(5장 TH-10).
- 벌칙: 행정 과징금 최대 500만 바트, 여기에 형사·민사 책임이 더해질 수 있다. (출처: 위 DLA Piper · 2차 · 2026-09-25) 2025-08-04 기준 누적 과징금이 2,150만 바트를 넘었다는 정부 발표가 보도됐다. (출처: [Formichella & Sritawat](https://fosrlaw.com/2025/thailand-pdpa-compliance-enforcement-cross-border-transfers/) · 검색요약 · 2026-09-25)

#### 2.1.4 약관·고지 언어

- 판매 문서는 태국어로 쓴다(직접판매법 30조). 광고 문구도 태국어로 쓰거나 번역을 붙인다(광고위원회 고시). (출처: 2.1.1·2.1.2절 출처)
- PDPA 처리방침을 태국어로 쓰라는 조문은 이번 조사에서 찾지 못했다(5장 TH-6). 이용자가 이해할 수 있어야 한다는 원칙을 고려하면 태국어판은 사실상 필수로 본다.

#### 2.1.5 미성년자 결제

- 민상법(Civil and Commercial Code): 만 20세에 성년이 된다(혼인 시 예외). 24조는 미성년자가 자기 신분에 맞고 합리적 필요에 실제로 필요한 행위를 혼자 할 수 있게 한다. (출처: [Siam Legal 법령 도서관](https://library.siam-legal.com/thai-law/civil-and-commercial-code-natural-persons-sections-15-36/) · 검색요약 · 2026-09-25)
- 그 밖의 법률행위는 법정대리인 동의가 필요하고 동의 없이 한 행위는 취소될 수 있다. 이 부분은 조문을 직접 열어 보지 못했다(5장 TH-13).
- CROSSFATE 적용:
  - 약 25바트 수준 오락 콘텐츠 구매가 24조 범위에 드는지는 법원 판단 영역이다. 금액이 작아 위험은 낮고 취소 요청은 환불 절차로 흡수한다.
  - 서비스가 생년월일을 받으므로 이용자가 미성년자인지 알 수 있는 구조다. 하지만 친구·가족의 생년월일을 넣는 이용이 흔해서 입력된 생년월일로 결제자 나이를 판정할 수는 없다. 약관에 "20세 미만은 보호자 동의를 받고 결제한다"를 넣는다.

### 2.2 베트남

#### 2.2.1 미신 관련 규제

**형법**

- 형법 2015(Criminal Code No. 100/2015/QH13) 320조 미신 행위죄: 점술·영매·그 밖의 미신 형태를 이용한 사람이 같은 행위로 행정처벌이나 유죄 판결을 받고 전과가 말소되기 전에 다시 위반하면 1천만~1억 동 벌금, 3년 이하 비구금 교정 또는 6개월~3년 징역이다. 사망, 2억 동 이상 부당이득, 사회 질서 위협 같은 가중 사유가 있으면 3~10년이다. (출처: [베트남 변호사 잡지 lsvn.vn](https://lsvn.vn/hanh-nghe-me-tin-di-doan-va-cac-che-tai-xu-ly-a174659.html) · 2차 · 2026-09-25)
- 같은 기사는 점술(bói toán), 사주(xem tử vi), 관상(xem tướng)이 영리 목적 직업으로 행해질 때 미신 형태로 분류돼 처벌 대상이 된다고 설명한다. 미신(mê tín dị đoan)과 신앙(tín ngưỡng)을 구분한다. (출처: 위 lsvn.vn · 2차 · 2026-09-25)

**행정처벌 — 문화·광고 분야**

- 「문화·광고 분야 행정위반 처벌 법령」(Decree No. 87/2026/NĐ-CP)이 2026-03-27 공포, 2026-05-15 시행됐다. (출처: [luatvietnam.vn 법령 페이지](https://luatvietnam.vn/vi-pham-hanh-chinh/nghi-dinh-87-2026-nd-cp-xu-phat-vi-pham-hanh-chinh-trong-van-hoa-va-quang-cao-431418-d1.html) · 준1차 · 2026-09-25) 기존 38/2021/NĐ-CP를 대체해 벌금을 올렸다는 보도가 있다. (출처: [안장성 공안 안내](https://congan.angiang.gov.vn/nghi-dinh-quy-dinh-xu-phat-vi-pham-hanh-chinh-trong-linh-vuc-van-hoa-va-quang-cao-co-hieu-luc-thi-hanh-ke-tu-ngay-1552026) · 검색요약 · 2026-09-25)
- 20조(축제) 8항: 미신 활동을 조직하면 2천만~3천만 동. 조직(법인)은 개인의 두 배라서 최대 6천만 동이다. (출처: 위 luatvietnam.vn · 준1차, 위 lsvn.vn · 2차 · 2026-09-25)
- 이 조항은 축제 조항 안에 있다. 온라인 운세 서비스에 그대로 적용되는지는 확인하지 못했다(5장 VN-3).

**행정처벌 — 온라인 정보**

- 「우편·통신·정보기술·전자거래 분야 행정처벌 법령」(Decree No. 15/2020/NĐ-CP, Decree No. 14/2022/NĐ-CP로 개정) 101조 1항 d호: SNS로 풍속·미신을 조장하는 정보를 제공·공유하면 1천만~2천만 동이다. (출처: [Tien Phong 2026-06-02 기사](https://hoahoctro.tienphong.vn/dang-noi-dung-mang-mau-sac-me-tin-di-doan-len-mang-xa-hoi-co-the-bi-xu-phat-ra-sao-post1848342.tpo) · 2차 · 2026-09-25)
- 새 처벌 법령 174/2026/NĐ-CP가 2026-05-15 공포, 2026-07-01 시행되면서 15/2020의 상당 부분을 대체했다. (출처: [khome.asia 요약](https://khome.asia/nghi-dinh-174-2026-nd-cp-tom-tat-noi-dung-va-nhung-dieu-can-chu-y) · 2차 · 2026-09-25)
- 174/2026 93조(전자정보페이지·웹사이트): 폭력·음란·범죄·사회악·미신·봉건 조장 선전 등의 벌금을 2천만~3천만 동에서 3천만~4천만 동으로 올렸다. (출처: [lsvn.vn](https://lsvn.vn/tang-muc-xu-phat-tien-doi-voi-cac-vi-pham-ve-trang-thong-tin-dien-tu-a177134.html) · 2차 · 2026-09-25) 174/2026의 금액이 조직 기준이고 개인은 절반이라는 보도가 있다. (출처: [Nhan Dan 보도](https://nhandan.vn/tu-172026-tung-tin-gia-sai-su-that-tren-mang-co-the-bi-phat-den-50-trieu-dong-post972356.html) · 검색요약 · 2026-09-25)

**신앙·종교법과 당국 시각**

- 신앙·종교법 2016(Law on Belief and Religion 2016)은 신앙·종교를 영리에 이용하는 행위를 금지한다. (출처: [vietnam.vn 2026-03-04 기사](https://www.vietnam.vn/en/boi-toan-dau-nam-can-than-tien-mat-tat-mang) · 1차(관영 포털) · 2026-09-25)
- 같은 기사는 점술 자체를 일률적으로 금지하지 않는다고 설명한다. 영리 목적으로 남의 믿음을 착취하거나 해를 끼칠 때 위반이 된다고 본다. (출처: 위 vietnam.vn · 1차 · 2026-09-25)
- 같은 기사는 TikTok·Facebook에서 무료 운세로 팔로워를 모은 뒤 "상세 사주 풀이", 풍수 물품, 영적 강좌 같은 유료 서비스로 유도하는 수익 모델을 문제 사례로 든다. 영수증 없이 전자지갑·계좌이체로 거래한다는 점도 지적한다. (출처: 위 vietnam.vn · 1차 · 2026-09-25)
- CROSSFATE 적용 판단:
  - 오락 목적 운세 콘텐츠를 파는 행위 자체를 처벌한 조문이나 사례는 이번 조사에서 찾지 못했다.
  - 다만 "무료 기본 결과 + 유료 상세 리포트" 구조가 관영 매체가 지적한 모델과 겉모습이 닮았다. 경계가 불명확하므로 표현 수위가 핵심 통제 수단이다.
  - 금지할 것: 액막이·해운(giải hạn)·부적·의식·풍수 물품 판매, "화를 피하려면 리포트를 사라" 같은 불안 유도 문구, 결과의 확실성 주장.
  - 할 것: 모든 결과 화면과 결제 화면에 오락 목적 고지, 전자 영수증 발행.

#### 2.2.2 인터넷 서비스·정보 콘텐츠

**법령 147/2024/NĐ-CP**

- 「인터넷 서비스와 온라인 정보의 관리·제공·이용 법령」(Decree No. 147/2024/NĐ-CP)은 2024-11-09 공포, 2024-12-25 시행이고 72/2013/NĐ-CP를 대체했다. (출처: [베트남 정부 포털 baochinhphu.vn](https://baochinhphu.vn/nhung-diem-moi-trong-quan-ly-cung-cap-su-dung-dich-vu-internet-thong-tin-tren-mang-102241128112139376.htm) · 1차 · 2026-09-25, [Tilleke & Gibbins](https://www.tilleke.com/insights/a-closer-look-at-vietnams-decree-147-on-internet-services-and-online-information/) · 2차 · 2026-09-25)
- 국경 간 정보 제공은 국외 조직·개인이 베트남 이용자가 접근·사용하도록 정보와 온라인 정보 콘텐츠 서비스를 제공하는 것이다. 모든 국경 간 제공자는 베트남 법을 지켜야 한다. (출처: 위 Tilleke · 2차 · 2026-09-25)
- 베트남 안에 데이터 저장소를 임차하거나 6개월 연속 월평균 방문이 10만 회 이상인 제공자는 아래 강화 의무를 진다. 계정 인증 같은 의무는 SNS 대상이다. (출처: 위 baochinhphu.vn · 1차, 위 Tilleke · 2차 · 2026-09-25)
  - 60일 안에 당국에 연락처 통지
  - 당국 요청 시 24시간 안에 위법 콘텐츠 삭제(이용자 신고는 48시간)
  - 국가안보 위협 콘텐츠 즉시 차단
  - 요청 시 위반 이용자 정보 제공
  - 연간 보고
- 이 내용은 23조에 있다는 보도가 있다. (출처: [빈프억성 안내](https://binhphuoc.gov.vn/vi/news/tin-tuc-su-kien-421/quy-dinh-ve-cung-cap-thong-tin-xuyen-bien-gioi-39428.html) · 검색요약 · 2026-09-25)
- CROSSFATE 적용: D1이 베트남 밖에 있고 초기 방문이 10만 회 미만이면 강화 의무 대상이 아니다. 베트남 월평균 방문을 측정해 두고 문턱에 가까워지면 통지를 준비한다. D1 아시아태평양 위치 힌트가 실제로 어느 나라에 데이터를 두는지는 확인하지 못했다(5장 VN-5).
- 147/2024는 정보통신부 시절에 만들어졌다. 2025년 정부 부처 개편 뒤 담당 부처가 바뀌었을 수 있어 통지 창구를 확인해야 한다(5장 VN-5).

**사이버보안법 2025**

- 「사이버보안법」(Law on Cybersecurity No. 116/2025/QH15)은 2025-12-10 통과, 2026-07-01 시행이고 사이버보안법 2018과 네트워크정보보안법 2015를 통합했다. (출처: [Allen & Gledhill](https://www.allenandgledhill.com/vn/publication/articles/32083/s-new-cybersecurity-law-to-come-into-effect-1-july-2026) · 2차 · 2026-09-25)
- 베트남에서 개인정보·이용자 생성 데이터를 수집·분석·처리하는 통신·인터넷·부가서비스 제공 기업은 데이터를 베트남에 저장해야 하고 국외 기업은 지점이나 대표사무소를 둬야 한다. 세부 대상은 정부 시행령에 맡겼다. (출처: 위 Allen & Gledhill · 2차 · 2026-09-25)
- 2018년 법 체계에서는 현지 저장·지점 설치 의무가 명시된 특정 업종에만 적용됐다. (출처: [검색 결과 요약, Allen & Gledhill 외](https://www.allenandgledhill.com/vn/publication/articles/32083/s-new-cybersecurity-law-to-come-into-effect-1-july-2026) · 검색요약 · 2026-09-25)
- CROSSFATE 적용: 시행령이 나왔는지, 운세 웹서비스가 대상 업종에 드는지 확인하지 못했다(5장 VN-6). 대상이면 D1 아시아태평양 저장 구조를 바꿔야 할 수 있다. 베트남판 유료화 전에 반드시 확인한다.

#### 2.2.3 전자상거래 — 가장 큰 장벽

**법과 시행령**

- 「전자상거래법」(Law on E-commerce No. 122/2025/QH15)은 2025-12-10 통과, 2026-07-01 시행이고 베트남 시장을 겨냥한 국내외 조직·개인에게 모두 적용된다. (출처: [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/02/vietnam-electronic-commerce-law-targeting-cross-border-platforms) · 2차 · 2026-09-25, [ANT Lawyers](https://antlawyers.vn/update/vietnam-e-commerce-law-2025-compliance.html) · 2차 · 2026-09-25)
- 플랫폼 유형은 직접 판매형, 중개형, 전자상거래 기능 SNS, 통합형 네 가지다. 직접 판매형은 운영자가 직접 상품·서비스를 파는 곳이고 디지털 콘텐츠 제공자도 여기에 든다. (출처: 위 Baker McKenzie · 2차 · 2026-09-25)
- 시행령 「전자상거래법 세부 규정 법령」(Decree No. 248/2026/NĐ-CP)은 2026-06-30 공포, 2026-07-01 시행이다. (출처: [hethongphapluat.com](https://hethongphapluat.com/nghi-dinh-248-2026-nd-cp-huong-dan-luat-thuong-mai-dien-tu.html) · 준1차 · 2026-09-25) 기존 52/2013/NĐ-CP와 85/2021/NĐ-CP를 대체한다는 보도가 있다. (출처: 검색 결과 요약 · 검색요약 · 2026-09-25)

**국외 직접 판매형 플랫폼의 의무**

- 248/2026 31조 1항: 온라인 주문 기능이 있는 국외 직접 판매형 플랫폼은 산업통상부에 등록한다. 베트남어 선택 기능이 있거나 .vn 도메인을 쓰면 베트남에서 운영하기 전에 등록 확인을 받아야 한다. 베트남 구매자와의 거래가 1년에 10만 건 이상이 되면 그때부터 60일 안에 등록한다. (출처: [luatvietnam.vn 법령 페이지](https://luatvietnam.vn/thuong-mai/nghi-dinh-248-2026-nd-cp-quy-dinh-chi-tiet-luat-thuong-mai-dien-tu-2026-439480-d1.html) · 준1차 · 2026-09-25)
- 33조 1항: 등록 서류는 정보 양식(서식 02), 사업 허가 사본, 베트남 내 수권 법인 지정 문서다. (출처: 위 luatvietnam.vn · 준1차 · 2026-09-25)
- 34조 2항: 수권 주체는 베트남 거주 개인이나 베트남 법에 따라 설립된 법인이다. 200억 동 이상 은행 예치 의무는 온라인 주문 기능이 있는 중개형·통합형 플랫폼에 걸리고 직접 판매형은 대상이 아니다. (출처: 위 luatvietnam.vn · 준1차 · 2026-09-25)
- 산업통상부 관련 매체도 수권 대표만 둔 국외 플랫폼에 200억 동 예치를 요구한다고 설명한다. 이 설명은 플랫폼 유형을 나누지 않았다. (출처: [산업통상부 공상잡지 Q&A 2026-07-09](https://tapchicongthuong.vn/q-a-ve-luat-thuong-mai-dien-tu-va-nghi-dinh-248--nen-tang-thuong-mai-dien-tu-nuoc-ngoai-muon-kinh-doanh-tai-viet-nam-phai-dap-ung-nhung-dieu-kien-va-nghia-vu-gi-532142.htm) · 1차 성격 매체 · 2026-09-25) 두 출처의 차이 때문에 예치 의무 범위는 원문 대조가 필요하다(5장 VN-1).
- 기존에 등록 확인을 받은 플랫폼은 2027-06-30까지 계속 운영할 수 있다. (출처: 위 Baker McKenzie · 2차 · 2026-09-25, [Mondaq](https://www.mondaq.com/it-and-internet/1815370/vietnam-issues-new-requirements-for-e-commerce-platforms) · 2차 · 2026-09-25)

**CROSSFATE 적용**

- 베트남어판 + 유료 리포트 결제는 "온라인 주문 기능이 있는 국외 직접 판매형 플랫폼"에 해당한다. 운영 전에 등록 확인을 받고 수권 법인을 지정해야 한다.
- 서류에 사업 허가 사본이 들어가므로 한국 사업자 등록이 먼저다.
- 결제가 없는 무료판은 "온라인 주문 기능"이 없어 31조 대상이 아닐 수 있다. 이 해석은 확인하지 못했다(5장 VN-2).
- 등록 없이 유료판을 열면 전자상거래법 위반이 되고 처벌 시행령 적용 대상이 된다. 처벌 수위는 조사하지 못했다(5장 VN-18).

#### 2.2.4 광고

- 광고법 개정법(Law No. 75/2025/QH15)이 2025-06-16 통과, 2026-01-01 시행됐다. 2012년 광고법의 "미적이지 않거나 전통·미풍양속에 어긋나는 광고" 금지 조항을 삭제했다는 해설이 있다. 허위·과장 광고 금지는 그대로다. (출처: [luatvietnam.vn 해설](https://luatvietnam.vn/linh-vuc-khac/luat-quang-cao-sua-doi-2025-tac-dong-toi-doanh-nghiep-883-109598-article.html) · 검색요약 · 2026-09-25)
- 87/2026/NĐ-CP 3장이 광고 위반 벌금을 정한다. 위반 유형에 따라 최대 1억~2억 동이다. (출처: 2.2.1절 luatvietnam.vn 법령 페이지 · 준1차 · 2026-09-25)
- CROSSFATE 적용: 베트남 대상 유료 광고를 돌리면 효과 보장 문구를 쓰지 않는다. 2.2.1절의 미신 조장 처벌과 겹치므로 광고 문안은 결과 문구와 같은 가드레일을 따른다.

#### 2.2.5 소비자보호

- 「소비자권익보호법」(Law on Protection of Consumer Rights No. 19/2023/QH15)은 2023-06-20 통과, 2024-07-01 시행이다. 시행령은 55/2024/NĐ-CP(2024-07-01 시행)다. (출처: [luatvietnam.vn 영문](https://english.luatvietnam.vn/thuong-mai/law-on-protection-of-consumer-rights-no-19-2023-qh15-259732-d1.html) · 검색요약 · 2026-09-25)
- 37조 1항: 원격거래 사업자는 소비자에게 다음을 정확하고 완전하게 알린다. 사업자(또는 베트남 내 대리인)의 이름·주소·전화·연락 방법, 사업자등록번호나 세금번호, 상품·서비스 정보, 가격, 결제 방법, 소비자 권리 등이다. (출처: [위키문헌 소비자권익보호법 3장 원문](https://vi.wikisource.org/wiki/Lu%E1%BA%ADt_B%E1%BA%A3o_v%E1%BB%87_quy%E1%BB%81n_l%E1%BB%A3i_ng%C6%B0%E1%BB%9Di_ti%C3%AAu_d%C3%B9ng_n%C6%B0%E1%BB%9Bc_C%E1%BB%99ng_h%C3%B2a_x%C3%A3_h%E1%BB%99i_ch%E1%BB%A7_ngh%C4%A9a_Vi%E1%BB%87t_Nam_2023/Ch%C6%B0%C6%A1ng_III) · 준1차 · 2026-09-25)
- 38조 1항: 사업자는 세 가지 도구를 갖춘다. 계약 전에 계약 전문을 보여 준다. 소비자가 내용을 묻고 확인한 뒤 동의하게 한다. 체결 뒤 계약을 다시 보고 내려받게 한다. 2항: 계약에는 37조 1항 정보, 소비자 연락처, 양측 권리·의무가 들어간다. (출처: 위 위키문헌 · 준1차 · 2026-09-25)
- 38조 3·4항: 사업자가 37조 1항 정보를 부정확하거나 불완전하게 제공했으면 소비자는 계약일부터 30일 안에 일방적으로 계약을 끝낼 수 있다. 이때 사업자는 미사용분 대금을 30일 안에 돌려준다. (출처: 위 위키문헌 · 준1차 · 2026-09-25)
  - 즉 원격거래 일반에 이유를 묻지 않는 청약철회 기간은 없다. 37조 정보를 빠짐없이 주는 것이 환불 분쟁을 막는 수단이다.
- 39조: 자체 정보시스템이나 디지털 플랫폼으로 사이버공간에서 영업하는 사업자도 37·38조를 따른다. (출처: [검색 결과 요약](https://ai-hay.vn/dieu-37-38-luat-bao-ve-nguoi-tieu-dung-2023-pN1UmIz4Udu) · 검색요약 · 2026-09-25)
- 계약 언어: 소비자와 맺는 계약의 언어는 베트남어다. 당사자가 다른 언어를 함께 쓰기로 합의할 수 있고 내용이 다르면 소비자에게 유리한 쪽을 따른다. (출처: [위키문헌 2장](https://vi.wikisource.org/wiki/Lu%E1%BA%ADt_B%E1%BA%A3o_v%E1%BB%87_quy%E1%BB%81n_l%E1%BB%A3i_ng%C6%B0%E1%BB%9Di_ti%C3%AAu_d%C3%B9ng_n%C6%B0%E1%BB%9Bc_C%E1%BB%99ng_h%C3%B2a_x%C3%A3_h%E1%BB%99i_ch%E1%BB%A7_ngh%C4%A9a_Vi%E1%BB%87t_Nam_2023/Ch%C6%B0%C6%A1ng_II) · 준1차 · 2026-09-25, 검색요약 보강) 조항 번호(23조 2항)는 요약 모델 추출값이라 대조가 필요하다(5장 VN-15).
- 28조 1항: 총리가 정한 목록의 상품·서비스는 표준계약을 쓰기 전에 등록한다. (출처: 위 위키문헌 2장 · 준1차 · 2026-09-25) 운세 서비스가 목록에 드는지는 확인하지 못했다(5장 VN-16).

#### 2.2.6 개인정보 — PDPL

**법령**

- 「개인정보보호법」(Law on Personal Data Protection No. 91/2025/QH15)은 2025-06-26 통과, 2026-01-01 시행이다. 시행령 356/2025/NĐ-CP는 2025-12-31 공포, 2026-01-01 시행이고 13/2023/NĐ-CP를 대체했다. (출처: [Tilleke & Gibbins](https://www.tilleke.com/insights/vietnams-new-personal-data-protection-law-a-closer-look/) · 2차 · 2026-09-25)

**역외 적용**

- 베트남 국민(그리고 신분증명을 가진 국적 미확정 베트남계 거주자)의 개인정보 처리에 직접 관여하거나 관련된 국외 조직에 적용된다(1조 2항 c호). (출처: [VNETWORK 해설](https://www.vnetwork.vn/en-US/news/luat-so-91-2025-qh15/) · 2차 · 2026-09-25, 위 Tilleke · 2차)
- CROSSFATE 적용: 베트남 이용자의 생년월일 등을 받으므로 무료판도 적용된다.

**동의**

- 침묵이나 무응답은 동의가 아니다(9조 4항). 목적마다 따로 동의받는다. (출처: 위 VNETWORK · 2차 · 2026-09-25)
- 356/2025는 기본값 동의, 미리 체크된 상자, 동의와 거부의 구분을 흐리는 화면 설계를 금지한다. (출처: [Vietnam Briefing](https://www.vietnam-briefing.com/news/vietnam-personal-data-protection-regulation-decree-356.html/) · 2차 · 2026-09-25)

**민감정보**

- 356/2025는 민감정보 목록을 넓혔다. 정확한 위치, 온라인 서비스 이용 행태 추적 데이터, 금융·생체 정보, 계정 자격증명이 포함된다. 생년월일·출생지·성별은 민감정보로 적혀 있지 않다. (출처: 위 Vietnam Briefing · 2차 · 2026-09-25) 신념에 관한 견해가 민감정보에 추가됐다는 해설도 있다. (출처: [Lexology 해설](https://www.lexology.com/library/detail.aspx?g=b9d672a3-f4a4-4c09-85bc-e82fd909ed33) · 검색요약 · 2026-09-25)
- CROSSFATE 적용: 이용 행태를 추적하는 분석 도구를 붙이면 민감정보 처리로 분류될 수 있다. 그러면 아래 소규모 예외를 잃는다. 분석은 집계형·비식별 도구로 한정한다.

**영향평가**

- 처리 영향평가(DPIA)는 처리 시작 후 60일 안에 원본 1부를 관할 당국에 제출한다. (출처: [검색 결과 요약, Vietnam Briefing 외](https://www.vietnam-briefing.com/news/vietnam-personal-data-protection-regulation-decree-356.html/) · 검색요약 · 2026-09-25)
- 국외 이전 영향평가(TIA)는 이전 시작 후 60일 안에 공안부 포털로 제출하고 당국은 15일 안에 검토한다. (출처: 위 Vietnam Briefing · 2차 · 2026-09-25)
- 국외 이전에 해당하는 경우는 세 가지다. 베트남에 저장된 데이터를 국외 시스템으로 옮기는 경우, 국외 조직에 넘기는 경우, 베트남에서 수집한 데이터를 국외 플랫폼으로 처리하는 경우다. 면제는 국가기관 이전, 직원 정보의 클라우드 저장, 본인 이전, 정부가 정한 경우다(20조 6항). (출처: 위 VNETWORK · 2차 · 2026-09-25)
- CROSSFATE 적용: 한국 운영자가 베트남 밖 Cloudflare D1에서 베트남 이용자 정보를 처리하므로 세 번째 경우에 해당할 가능성이 높다. TIA 제출을 기본 가정으로 둔다.

**소규모 사업자 예외**

- 가계사업자·초소기업은 DPIA와 DPO 지정이 면제되고 소기업·스타트업은 2026-01-01부터 5년 유예된다. 개인정보 처리 서비스를 제공하거나 민감정보를 직접 처리하거나 정보주체 10만 명 이상을 처리하면 예외가 없다. (출처: 위 VNETWORK · 2차, 위 Tilleke · 2차 · 2026-09-25)
- TIA도 면제·유예되는지는 해설이 엇갈린다. Tilleke는 DPIA와 TIA를 함께 다뤘고 VNETWORK는 DPIA와 DPO만 적었다. (출처: 위 두 해설 · 2차 · 2026-09-25)
- 한국 법인이 베트남 법상 초소기업·소기업으로 분류될 수 있는지도 확인하지 못했다(5장 VN-7).

**아동**

- 아동 정보 처리는 부모 동의가 원칙이다. 아동의 사생활·비밀에 관한 정보는 7세 이상 아동 본인과 부모 양쪽 동의가 필요하다. (출처: 위 Tilleke · 2차 · 2026-09-25)
- 베트남 법상 아동의 상한 나이(16세 미만으로 알려져 있음)는 이번에 조문으로 확인하지 못했다(5장 VN-13).

**유출과 벌칙**

- 유출 시 72시간 안에 당국에 통지한다. (출처: 위 Vietnam Briefing · 2차 · 2026-09-25)
- 불법 개인정보 거래는 부당 수익의 10배, 국외 이전 위반은 전년 매출의 5%, 그 밖의 위반은 최대 30억 동이다. (출처: 위 Tilleke · 2차 · 2026-09-25, [Allen & Gledhill](https://www.allenandgledhill.com/vn/publication/articles/31075/upcoming-changes-to-vietnam-s-personal-data-protection-regime) · 2차 · 2026-09-25)

**현지화**

- PDPL 자체는 데이터 현지화를 명시하지 않는다. (출처: 위 Tilleke · 2차 · 2026-09-25) 현지화 문제는 2.2.2절의 사이버보안법 2025 쪽에서 판단한다.

#### 2.2.7 미성년자 결제

- 민법 2015(Civil Code No. 91/2015/QH13): 만 18세에 성년이 된다. 21조는 나이별로 나눈다. 6세 미만의 거래는 법정대리인이 한다. 6세 이상 15세 미만은 법정대리인 동의를 받아야 하지만 나이에 맞는 일상생활 거래는 예외다. 15세 이상 18세 미만은 부동산·등록 동산 등 법률이 동의를 요구하는 거래를 빼면 혼자 할 수 있다. (출처: [위키문헌 민법 2015 목차](https://vi.wikisource.org/wiki/B%E1%BB%99_lu%E1%BA%ADt_D%C3%A2n_s%E1%BB%B1_n%C6%B0%E1%BB%9Bc_C%E1%BB%99ng_h%C3%B2a_x%C3%A3_h%E1%BB%99i_ch%E1%BB%A7_ngh%C4%A9a_Vi%E1%BB%87t_Nam_2015) · 준1차 · 2026-09-25) 목차에서 21조 제목만 확인했고 조문 내용은 원문 대조가 필요하다(5장 VN-12).
- CROSSFATE 적용: 1,000원 상당 소액 거래는 15세 이상이면 혼자 할 수 있는 범위다. 6~15세는 "나이에 맞는 일상 거래"로 볼지 판단이 필요하다. 약관에 "15세 미만은 법정대리인 동의를 받고 결제한다"를 넣는다.

---

## 3. 약관·개인정보처리방침에 넣을 조항 목록

### 3.1 두 나라 공통

- 오락 목적 고지: 과학적 근거가 없는 오락 콘텐츠이고 의료·법률·재무·투자 결정의 근거가 아니다.
- 효과 보장 없음. 액막이·의식·부적·물품을 팔지 않는다.
- 운영자 정보: 상호, 사업자등록번호, 주소, 전화·이메일, 대표자.
- 가격: 현지 통화 표시, 세금 포함 여부, 결제 수단, 결제 즉시 제공된다는 사실.
- 환불: 나라별 법정 기준(3.2·3.4절)과 회사 자체 정책.
- 공유 링크: 링크를 가진 누구나 결과를 볼 수 있다는 사실, 검색엔진 제외 설정, 결과 삭제 요청 방법, 보존 기간.
- 타인 정보 입력: 궁합 등으로 다른 사람의 생년월일을 넣을 때 그 사람의 동의를 받았음을 확인받는 문구. 두 나라 개인정보법 모두 입력자가 아닌 정보주체의 권리를 보호한다.
- 금지 행위: 닉네임 등 입력란에 위법 표현을 넣지 않는다. 신고 창구와 삭제 절차.
- 준거법·분쟁 해결: 한국법을 준거법으로 정하더라도 현지 소비자보호 강행 규정을 배제하는 효력은 제한될 수 있다(5장 공통-1).
- 약관 변경 고지 방법과 시행일.

### 3.2 태국 약관

- 태국어판을 정본으로 둔다. 영어·한국어는 참고본.
- 직접판매법 31조 항목: 결제 방법, 제공 방법, 해지 방법, 반품(디지털 콘텐츠는 물리 반품이 없다는 설명), 보증. 해지권 문구는 다른 문구보다 눈에 띄게 둔다.
- 7일 해지와 15일 안 전액 환불.
- 20세 미만은 보호자 동의를 받고 결제한다.
- 왕실·정치·종교 관련 입력과 생성 금지.
- VAT 등록 뒤에는 VAT 포함 가격 표시.

### 3.3 태국 개인정보처리방침 (PDPA 23조 기준)

- 목적별 처리 근거: 운세 계산·리포트 제공·결과 링크 보관은 계약 이행, 마케팅은 동의.
- 필수·선택 항목 구분과 미제공 시 결과(생년월일이 없으면 결과를 만들 수 없다).
- 수집 항목: 생년월일, 태어난 시간, 성별, 닉네임, 출생지(나라·도시), 결제 관련 정보, 접속 기록.
- 보유 기간: 결과 링크 보존 기간, 결제 기록 보존 기간.
- 제공받는 자의 범주: 클라우드(Cloudflare), 결제대행사.
- 국외 이전: 한국, Cloudflare 저장 지역, 적용한 보호조치(SCC 등).
- 연락처: 컨트롤러, 태국 대리인(지정 시), DPO(지정 시).
- 정보주체 권리: 열람, 정정, 삭제, 처리 정지, 이동, 반대, 동의 철회, 감독기관 민원.
- 미성년자: 10세 미만은 친권자 동의.
- 유출 통지 방침.
- 쿠키·분석 도구 사용 내역.

### 3.4 베트남 약관

- 베트남어판을 정본으로 둔다(소비자 계약 언어).
- 소비자권익보호법 37조 1항 정보 전부. 전자상거래 등록 뒤에는 베트남 내 수권 법인 정보도 적는다.
- 38조 흐름을 화면에 구현: 결제 전 약관 전문 표시, 동의 확인, 체결 뒤 약관·영수증 내려받기.
- 환불: 법정 사유(37조 정보가 부정확·불완전하면 30일 안 일방 해지, 30일 안 환불)와 회사 자체 정책.
- 불만 처리 창구와 처리 기한.
- 15세 미만은 법정대리인 동의를 받고 결제한다.
- 콘텐츠 원칙: 미신 조장, 신앙의 영리적 이용을 하지 않는다.

### 3.5 베트남 개인정보처리방침과 동의 화면

- 목적별 분리 동의. 미리 체크된 상자와 기본값 동의 금지. 동의·거부 버튼을 같은 무게로 보여 준다.
- 처리 고지 항목: 목적, 항목, 처리 방법, 관련 조직·개인, 원하지 않는 결과·피해 가능성, 처리 시작·종료 시점. 이 목록은 폐지된 13/2023 13조를 기준으로 한 권장안이다. PDPL과 356/2025 조문으로 다시 맞춰야 한다(5장 VN-17).
- 국외 이전 사실: 한국 운영자, Cloudflare 저장 지역.
- 아동 정보: 부모 동의, 7세 이상 아동은 본인 동의도.
- 권리 행사 방법과 응답 기한.
- 유출 시 72시간 안 통지.
- 분석 도구 사용 내역(행태 추적을 하지 않는다면 그 사실).

---

## 4. 세금·결제

### 4.1 태국 전자서비스 VAT

- 대상: 태국에 고정사업장이 없는 국외 사업자가 VAT 미등록 태국 고객(주로 개인)에게 제공하는 전자 서비스. (출처: [BDO 2021 해설](https://www.bdo.global/en-gb/microsites/tax-newsletters/indirect-tax-news/issue-3-2021/thailand-foreign-providers-of-digital-services-covered-by-vat-and-7-vat-rate-extended) · 검색요약 · 2026-09-25)
- 전자 서비스: 인터넷 등 전자 네트워크로 제공되고 본질적으로 자동화된 무형 재산 포함 서비스. (출처: [BDO 태국 FAQ](https://www.bdo.th/en-gb/services/tax-and-legal/e-services-tax/faqs) · 2차 · 2026-09-25)
- 등록 문턱: 회계연도 매출 180만 바트 초과. 초과한 날부터 30일 안에 국세청 VES 포털(https://eservice.rd.go.th/rd-ves-web/landing)에서 등록한다. 문턱 아래도 자발 등록할 수 있다. (출처: [검색 결과 요약, 국세청 VES 안내·Stripe 해설 외](https://stripe.com/resources/more/value-added-tax-vat-in-thailand) · 검색요약 · 2026-09-25)
- 세율: 7%(국세 6.3% + 지방세). 7% 인하 세율은 2026-09-30까지였고 2026-07-27 내각이 2027-09-30까지 연장하는 칙령안을 승인했다는 국세청 발표(뉴스 18/2026)가 보도됐다. (출처: [Nishimura & Asahi](https://www.nishimura.com/en/knowledge/publications/20251022-116401) · 검색요약 · 2026-09-25) 연장 칙령이 관보에 실렸는지는 확인하지 못했다(5장 TH-7).
- 신고·납부: 매월, 다음 달 23일까지. 세금계산서 발행 의무는 없다. (출처: 위 BDO FAQ · 2차 · 2026-09-25)
- 고객 위치 판정: 결제 정보(카드·계좌), 거주 정보(주소·청구지), 접속 정보(IP, 이동통신 국가코드)를 모은다. (출처: 위 BDO FAQ · 2차 · 2026-09-25)
- 벌칙: 민사 가산세 최대 세액의 두 배 등, 형사 벌금 5천~20만 바트와 징역 가능. (출처: 위 BDO FAQ · 2차 · 2026-09-25)
- 규모 감: 1바트를 약 40원으로 가정하면 180만 바트는 약 7,200만 원이고 1,000원 리포트로 약 7만 2천 건이다. 환율은 가정값이다.
- CROSSFATE 할 일: 결제 시점에 카드 발급국과 IP 국가를 저장해 태국 매출을 따로 집계한다. 누적 매출을 매월 확인한다.

### 4.2 베트남 국외 공급자 세무

- 대상: 베트남에 고정사업장이 없는 국외 공급자가 베트남 개인에게 전자상거래·디지털 서비스를 제공하는 경우. 매출 문턱 없이 과세 활동을 시작하는 즉시 등록한다. (출처: [Fonoa](https://www.fonoa.com/countries/vietnam/tax-on-digital-services) · 2차 · 2026-09-25)
- 등록: 국세청(General Department of Taxation) 국외 공급자 포털(https://etaxvn.gdt.gov.vn/nccnn/Request)에서 전자 등록한다. 베트남 세무대리인에게 맡길 수도 있다. (출처: 위 Fonoa · 2차, [Acclime](https://vietnam.acclime.com/news-insights/guidelines-on-taxation-of-e-commerce-and-digital-based-businesses-under-circular-80/) · 2차 · 2026-09-25) 포털 주소는 직접 열어 보지 않았다.
- 세율: 서비스는 서비스 종류에 따라 간주 부가세(VAT) 5% 또는 10%, 간주 법인세(CIT) 5% 또는 10%다. (출처: [PwC 세무 요약, 2026-09-23 검토](https://taxsummaries.pwc.com/vietnam/corporate/withholding-taxes) · 2차 · 2026-09-25) 거래 유형이 불명확하면 VAT 5%와 CIT 5%를 기본으로 적용한다는 해설이 있다. (출처: 검색 결과 요약 · 검색요약 · 2026-09-25) 운세 리포트가 어느 분류인지는 확인하지 못했다(5장 VN-10).
- 신고 주기: 분기별에서 2026-07-01부터 월별로 바뀌었다. (출처: 위 PwC · 2차 · 2026-09-25) 근거 시행령은 252/2026/NĐ-CP(2026-06-30 공포, 2026-07-01 시행)다. 정기 활동은 월별, 비정기 활동은 건별로 신고하고 결제 계좌 정보(은행 계좌, 전자지갑 등)를 등록한다. (출처: [EY](https://www.ey.com/en_gl/technical/tax-alerts/vietnam-updates-digital-tax-regulatory-framework-with-new-guidance) · 2차 · 2026-09-25)
- 납부 통화: 자유태환 외화. (출처: 위 Acclime · 2차 · 2026-09-25)
- 미등록 시: 베트남 은행·결제 중개기관이 원천징수해 납부한다. (출처: 위 Acclime(2024-10-23 게시) · 2차 · 2026-09-25) 252/2026 이후에도 유지되는지 확인하지 못했다(5장 VN-11).
- CROSSFATE 할 일: 베트남 유료판을 여는 날 이전에 등록을 끝낸다. 무료판만 운영하는 동안은 매출이 없어 신고할 것이 없다.

### 4.3 결제

- Stripe 가입 가능 국가(2026-09-25 기준): 아시아태평양에서 호주, 홍콩, 인도(프리뷰), 인도네시아(프리뷰), 일본, 말레이시아, 뉴질랜드, 싱가포르, 태국. 한국과 베트남은 없다. (출처: [Stripe 지원 국가](https://stripe.com/global) · 1차 · 2026-09-25)
- 뜻: 한국 사업자는 Stripe에 직접 가입할 수 없다. 지원 국가에 법인을 두거나 다른 결제 구조를 골라야 한다.
- 대안 후보(모두 확인 필요): 한국 결제대행사의 해외 카드 결제, 판매대행(Merchant of Record) 서비스. 판매대행을 쓰면 법적 판매자가 바뀌어 태국 VAT 등록 주체, 베트남 세무·전자상거래 등록 주체가 달라질 수 있다(5장 공통-2).
- 가격 표시: 현지 통화(THB, VND)로 보여 준다. 베트남은 소비자권익보호법 37조에 따라 가격 정보를 정확히 준다.

---

## 5. 확인 필요 목록

### 5.1 태국

| 번호 | 확인할 것 | 왜 불확실한가 |
|---|---|---|
| TH-1 | 점술·운세 제공 자체를 규제하는 법령이 정말 없는지 | 반증 검색을 충분히 못 했다 |
| TH-2 | 직접판매법 27조 등록 의무가 태국에 거점 없는 국외 사업자에게 미치는지, 미치면 어떻게 등록하는지 | 등록 요건이 태국 법인 자본금을 전제로 한다. 집행 사례를 찾지 못했다 |
| TH-3 | 디지털 콘텐츠를 7일 해지권 예외로 두는 칙령이 있는지 | 33조가 칙령 예외를 두지만 칙령 목록을 열지 못했다 |
| TH-4 | PDPA 38조 "대량" 기준이 고시로 확정됐는지, DPO 고시 10만 명 기준을 원용할 수 있는지 | 조문은 PDPC 기준에 위임하고 해설이 이 점을 명확히 다루지 않는다 |
| TH-5 | 국외 사업자가 태국 이용자에게서 직접 수집하는 것이 28·29조 국외 이전인지 | 해설마다 다르다 |
| TH-6 | 처리방침을 태국어로 써야 하는 조문이 있는지 | 찾지 못했다 |
| TH-7 | 7% VAT 2027-09-30 연장 칙령이 관보에 실렸는지 | 내각 승인까지만 확인했다(검색요약) |
| TH-8 | 전자서비스 VAT 근거 법률의 정식 명칭·번호·시행일 | 국세청 원문 페이지가 열리지 않았다 |
| TH-9 | 소비자보호법 개정안의 최종 내용과 시행 시점 | 2026-10-10까지 의견 수렴 중 |
| TH-10 | 직접판매법 부령의 SME 예외와 PDPA 처리 기록 SME 예외가 한국 사업자에게 적용되는지 | 태국 중소기업진흥법상 지위가 전제다 |
| TH-11 | 형법 112조 점술가 사건(2015)의 사실관계 | 검색요약 수준이다 |
| TH-12 | 디지털 플랫폼 서비스 칙령의 "자사 상품만 파는 사이트 제외" 원문 | 로펌 해설만 봤다 |
| TH-13 | 민상법 19·21·24조 원문 | 검색요약 수준이다 |

### 5.2 베트남

| 번호 | 확인할 것 | 왜 불확실한가 |
|---|---|---|
| VN-1 | 248/2026 31·33·34조 원문, 특히 200억 동 예치가 직접 판매형에도 걸리는지 | 법령 데이터베이스 본문을 요약 모델로 읽었고 산업통상부 매체 설명과 범위가 다르다 |
| VN-2 | 결제 없는 무료 베트남어판이 31조 대상이 아닌지 | "온라인 주문 기능" 해석이 필요하다 |
| VN-3 | 87/2026 20조 8항(축제 조항)이 온라인 운세에도 적용되는지 | 조항 위치가 축제 장이다 |
| VN-4 | 174/2026 93조 금액이 조직 기준인지 개인 기준인지, 운세 웹사이트가 "미신 조장 선전"에 해당하는 기준 | 해설 기사 수준이다 |
| VN-5 | 147/2024 통지 창구(2025 부처 개편 뒤 담당 부처), Cloudflare D1 아시아태평양 저장 국가 | 부처 개편 반영 여부와 D1 실제 위치를 확인하지 못했다 |
| VN-6 | 사이버보안법 2025 시행령이 나왔는지, 운세 웹서비스가 데이터 현지화·지점 설치 대상인지 | 시행령 공포 여부를 확인하지 못했다 |
| VN-7 | PDPL 소규모 예외가 국외 법인과 TIA에도 적용되는지 | 해설이 엇갈린다 |
| VN-8 | DPIA·TIA 제출 포털 주소, 양식, 제출 언어 | 이번 조사 범위를 넘었다 |
| VN-9 | 356/2025에서 "신념에 관한 견해"가 민감정보라면 운세 선호가 이에 해당하는지 | 낮은 가능성이지만 확인하지 않았다 |
| VN-10 | 운세 리포트의 국외 공급자 세무 분류(VAT·CIT 5% 또는 10%) | 분류표를 보지 못했다 |
| VN-11 | 미등록 국외 공급자에 대한 은행 원천징수가 252/2026 뒤에도 유지되는지 | 2024년 해설만 봤다 |
| VN-12 | 민법 2015 21조 원문 | 목차만 확인했다 |
| VN-13 | 아동 상한 나이(아동법) | 조문을 보지 못했다 |
| VN-14 | 광고법 2025 개정의 "미풍양속" 금지 조항 삭제 원문 | 검색요약 수준이다 |
| VN-15 | 소비자 계약 언어 조항 번호 | 요약 모델 추출값이다 |
| VN-16 | 표준계약 등록 목록(총리 결정)에 운세·디지털 콘텐츠가 드는지 | 목록을 보지 못했다 |
| VN-17 | PDPL·356/2025의 처리 고지 필수 항목 | 13/2023 기준 권장안으로 대신했다 |
| VN-18 | 전자상거래 등록 없이 유료판을 열었을 때 처벌 수위 | 처벌 시행령을 조사하지 못했다 |

### 5.3 공통

| 번호 | 확인할 것 | 왜 불확실한가 |
|---|---|---|
| 공통-1 | 한국법 준거법 조항이 두 나라 소비자 강행 규정 앞에서 어디까지 효력이 있는지 | 조사하지 않았다 |
| 공통-2 | 판매대행(MoR) 결제 구조를 쓸 때 태국 VAT, 베트남 세무·전자상거래 등록 의무 주체 | 조사하지 않았다 |

---

## 6. 현지 전문가 검토 지점

### 6.1 태국 (태국 변호사, 세무사)

1. 직접판매법 적용 여부: 국외 사업자 등록 의무, 디지털 콘텐츠 해지권 예외(TH-2, TH-3).
2. PDPA: 현지 대리인 지정 필요 여부(TH-4), 국외 이전 판단과 SCC·태국 부속서(TH-5), 태국어 처리방침·동의 화면 검토.
3. 문구 검토: 광고 문안, 결과 문구 샘플, 상품 설명을 광고위원회 고시와 형법 112조 기준으로 본다.
4. VAT: 등록 시점 관리 방법, 고객 위치 판정 로직, 결제 구조를 바꿀 때의 의무 주체(공통-2).

### 6.2 베트남 (베트남 변호사, 세무사)

1. 전자상거래 등록 전략: 무료판 범위(VN-2), 수권 법인 선정과 계약 조건, 등록 서류, 예치 의무 범위(VN-1), 한국 사업자 등록 전후 일정.
2. 미신 규정 관점의 상품 설계 검토: 유료 리포트 이름과 설명, 무료→유료 유도 화면이 관영 매체가 지적한 모델로 읽히지 않는지(VN-3, VN-4).
3. PDPL: DPIA·TIA 필요 여부와 작성·제출(VN-7, VN-8), 베트남어 동의 화면, 분석 도구 선택.
4. 사이버보안법 2025: 데이터 현지화·지점 설치 대상 여부(VN-6). 대상이면 저장 구조를 다시 설계한다.
5. 세무: 국외 공급자 등록, 세율 분류, 월별 신고 대행(VN-10, VN-11).
6. 번역: 베트남어 약관·처리방침의 법률 용어 검토.

---

## 부록. 출처 목록 (확인일 모두 2026-09-25)

### 태국

| 출처 | 등급 | 다룬 내용 |
|---|---|---|
| [Tilleke & Gibbins — 광고 문구 고시](https://www.tilleke.com/insights/thailand-issues-regulation-on-language-and-other-content-in-advertisements/) | 2차 | 광고 태국어·미신적 주장 금지 |
| [위키문헌 — 컴퓨터범죄법 2017 번역](https://en.wikisource.org/wiki/Translation:Computer_Crimes_Act_(No._2)_2017) | 준1차 | 14·15·20조 |
| [ThaiLawOnline — 112조](https://www.thailawonline.com/lese-majeste-in-thailand/) | 검색요약 | 왕실모독죄 |
| [Fox News — 2015 사건](https://www.foxnews.com/world/3-arrested-in-thailand-for-allegedly-violating-law-that-protects-monarchy) | 검색요약 | 점술가 112조 사건 |
| [Norton Rose Fulbright — 디지털 플랫폼 칙령](https://www.nortonrosefulbright.com/en/knowledge/publications/66b1e9fc/thailand-the-impact-of-digital-platform-services-law) | 2차 | 적용 범위·자사 상품 제외 |
| [Baker McKenzie — 소비자보호법 개정안](https://www.bakermckenzie.com/en/insight/publications/2026/09/thailand-proposed-amendments-to-thailands-consumer-protection-act) | 검색요약 | 의견 수렴 일정 |
| [ThailandLawOnline — 직접판매법 번역](https://www.thailandlawonline.com/translations/law-translation-direct-sales-and-marketing-act-thailand) | 준1차 | 3·27·30·31·33·36조 |
| [Tilleke & Gibbins — 직접판매법 개정](https://www.tilleke.com/insights/thailand-amendments-direct-sales-and-direct-marketing-act/2/) | 2차 | 등록 요건 |
| [LawPlus — 2018 부령](https://www.lawplusltd.com/2018/12/new-rules-direct-sales-direct-marketing/) | 2차 | 전자상거래 예외·보증금 |
| [OCPB — 직접판매법 No. 3 PDF](https://www.ocpb.go.th/images/article/article_20250715151212.pdf) | 1차 | 주소만 확인 |
| [DLA Piper — 태국](https://www.dlapiperdataprotection.com/index.html?t=law&c=TH) | 2차 | PDPA 시행일·유출 통지·벌칙 |
| [Formichella & Sritawat — 국외 이전](https://fosrlaw.com/2026/thailand-pdpa-cross-border-data-transfers/) | 2차 | 5조·37조 5호·28·29조·동의 |
| [Formichella & Sritawat — 집행](https://fosrlaw.com/2025/thailand-pdpa-compliance-enforcement-cross-border-transfers/) | 검색요약 | 과징금 누계 |
| [PDPA 20조](https://pdpathailand.com/pdpa/content_eng/article20_eng.php) · [23조](https://pdpathailand.com/pdpa/content_eng/article23_eng.php) · [26조](https://pdpathailand.com/pdpa/content_eng/article26_eng.php) | 준1차 | 조문 |
| [PDPA 38조](https://pdpathailand.com/pdpa/content_eng/article38_eng.php) | 검색요약 | 대리인 예외 |
| [Tilleke & Gibbins — DPO 고시](https://www.tilleke.com/insights/thailand-releases-notification-on-data-protection-officer-appointment/) | 검색요약 | 10만 명 기준 |
| [Linklaters — 국외 이전 고시](https://www.linklaters.com/en/insights/blogs/digilinks/2024/january/thailand---new-rules-for-transborder-dataflow) | 검색요약 | 고시 시행일·SCC |
| [Gentle Law IBL — 국외 SME](https://www.gentlelawibl.com/post/thailand-pdpa-2026-for-foreign-smes-lawful-bases-dpo-cross-border-transfers-sme-exemptions-and) | 2차 | 처리 기록 예외·클라우드 |
| [Siam Legal — 민상법 자연인](https://library.siam-legal.com/thai-law/civil-and-commercial-code-natural-persons-sections-15-36/) | 검색요약 | 성년·24조 |
| [BDO — 전자서비스 VAT FAQ](https://www.bdo.th/en-gb/services/tax-and-legal/e-services-tax/faqs) | 2차 | 정의·신고·위치 판정 |
| [BDO — 2021 뉴스레터](https://www.bdo.global/en-gb/microsites/tax-newsletters/indirect-tax-news/issue-3-2021/thailand-foreign-providers-of-digital-services-covered-by-vat-and-7-vat-rate-extended) | 검색요약 | 대상 |
| [Stripe — 태국 VAT](https://stripe.com/resources/more/value-added-tax-vat-in-thailand) | 검색요약 | 문턱·30일 |
| [Nishimura & Asahi — 7% 연장](https://www.nishimura.com/en/knowledge/publications/20251022-116401) | 검색요약 | 세율 연장 |

### 베트남

| 출처 | 등급 | 다룬 내용 |
|---|---|---|
| [lsvn.vn — 미신 행위와 제재](https://lsvn.vn/hanh-nghe-me-tin-di-doan-va-cac-che-tai-xu-ly-a174659.html) | 2차 | 형법 320조·87/2026 |
| [luatvietnam.vn — 87/2026](https://luatvietnam.vn/vi-pham-hanh-chinh/nghi-dinh-87-2026-nd-cp-xu-phat-vi-pham-hanh-chinh-trong-van-hoa-va-quang-cao-431418-d1.html) | 준1차 | 공포·시행일·20조·광고 벌금 |
| [안장성 공안 — 87/2026 안내](https://congan.angiang.gov.vn/nghi-dinh-quy-dinh-xu-phat-vi-pham-hanh-chinh-trong-linh-vuc-van-hoa-va-quang-cao-co-hieu-luc-thi-hanh-ke-tu-ngay-1552026) | 검색요약 | 시행일·대체 |
| [Tien Phong — SNS 미신 콘텐츠](https://hoahoctro.tienphong.vn/dang-noi-dung-mang-mau-sac-me-tin-di-doan-len-mang-xa-hoi-co-the-bi-xu-phat-ra-sao-post1848342.tpo) | 2차 | 15/2020 101조 |
| [khome.asia — 174/2026 요약](https://khome.asia/nghi-dinh-174-2026-nd-cp-tom-tat-noi-dung-va-nhung-dieu-can-chu-y) | 2차 | 공포·시행일 |
| [lsvn.vn — 웹사이트 벌금 상향](https://lsvn.vn/tang-muc-xu-phat-tien-doi-voi-cac-vi-pham-ve-trang-thong-tin-dien-tu-a177134.html) | 2차 | 174/2026 93조 |
| [Nhan Dan — 174/2026](https://nhandan.vn/tu-172026-tung-tin-gia-sai-su-that-tren-mang-co-the-bi-phat-den-50-trieu-dong-post972356.html) | 검색요약 | 조직·개인 금액 |
| [vietnam.vn — 연초 점술 주의](https://www.vietnam.vn/en/boi-toan-dau-nam-can-than-tien-mat-tat-mang) | 1차(관영) | 당국 시각·신앙종교법 |
| [baochinhphu.vn — 147/2024 새 내용](https://baochinhphu.vn/nhung-diem-moi-trong-quan-ly-cung-cap-su-dung-dich-vu-internet-thong-tin-tren-mang-102241128112139376.htm) | 1차 | 국경 간 제공 의무 |
| [Tilleke & Gibbins — 147/2024](https://www.tilleke.com/insights/a-closer-look-at-vietnams-decree-147-on-internet-services-and-online-information/) | 2차 | 정의·문턱 |
| [빈프억성 — 국경 간 정보 제공](https://binhphuoc.gov.vn/vi/news/tin-tuc-su-kien-421/quy-dinh-ve-cung-cap-thong-tin-xuyen-bien-gioi-39428.html) | 검색요약 | 23조 |
| [Allen & Gledhill — 사이버보안법 2025](https://www.allenandgledhill.com/vn/publication/articles/32083/s-new-cybersecurity-law-to-come-into-effect-1-july-2026) | 2차 | 현지화·지점 |
| [Baker McKenzie — 전자상거래법](https://www.bakermckenzie.com/en/insight/publications/2026/02/vietnam-electronic-commerce-law-targeting-cross-border-platforms) | 2차 | 유형·유예 |
| [ANT Lawyers — 전자상거래법](https://antlawyers.vn/update/vietnam-e-commerce-law-2025-compliance.html) | 2차 | 직접 판매 사이트 포함 |
| [hethongphapluat.com — 248/2026](https://hethongphapluat.com/nghi-dinh-248-2026-nd-cp-huong-dan-luat-thuong-mai-dien-tu.html) | 준1차 | 공포·시행일 |
| [luatvietnam.vn — 248/2026](https://luatvietnam.vn/thuong-mai/nghi-dinh-248-2026-nd-cp-quy-dinh-chi-tiet-luat-thuong-mai-dien-tu-2026-439480-d1.html) | 준1차 | 31·33·34조 |
| [공상잡지 — 248/2026 Q&A](https://tapchicongthuong.vn/q-a-ve-luat-thuong-mai-dien-tu-va-nghi-dinh-248--nen-tang-thuong-mai-dien-tu-nuoc-ngoai-muon-kinh-doanh-tai-viet-nam-phai-dap-ung-nhung-dieu-kien-va-nghia-vu-gi-532142.htm) | 1차 성격 | 국외 플랫폼 의무·예치 |
| [Mondaq — 248/2026](https://www.mondaq.com/it-and-internet/1815370/vietnam-issues-new-requirements-for-e-commerce-platforms) | 2차 | 등록 대상 유형 |
| [luatvietnam.vn — 광고법 2025 해설](https://luatvietnam.vn/linh-vuc-khac/luat-quang-cao-sua-doi-2025-tac-dong-toi-doanh-nghiep-883-109598-article.html) | 검색요약 | 미풍양속 조항 삭제 |
| [luatvietnam.vn — 소비자권익보호법 영문](https://english.luatvietnam.vn/thuong-mai/law-on-protection-of-consumer-rights-no-19-2023-qh15-259732-d1.html) | 검색요약 | 통과·시행일 |
| [위키문헌 — 소비자권익보호법 2장](https://vi.wikisource.org/wiki/Lu%E1%BA%ADt_B%E1%BA%A3o_v%E1%BB%87_quy%E1%BB%81n_l%E1%BB%A3i_ng%C6%B0%E1%BB%9Di_ti%C3%AAu_d%C3%B9ng_n%C6%B0%E1%BB%9Bc_C%E1%BB%99ng_h%C3%B2a_x%C3%A3_h%E1%BB%99i_ch%E1%BB%A7_ngh%C4%A9a_Vi%E1%BB%87t_Nam_2023/Ch%C6%B0%C6%A1ng_II) · [3장](https://vi.wikisource.org/wiki/Lu%E1%BA%ADt_B%E1%BA%A3o_v%E1%BB%87_quy%E1%BB%81n_l%E1%BB%A3i_ng%C6%B0%E1%BB%9Di_ti%C3%AAu_d%C3%B9ng_n%C6%B0%E1%BB%9Bc_C%E1%BB%99ng_h%C3%B2a_x%C3%A3_h%E1%BB%99i_ch%E1%BB%A7_ngh%C4%A9a_Vi%E1%BB%87t_Nam_2023/Ch%C6%B0%C6%A1ng_III) | 준1차 | 23·28·37·38조 |
| [Tilleke & Gibbins — PDPL](https://www.tilleke.com/insights/vietnams-new-personal-data-protection-law-a-closer-look/) | 2차 | 범위·예외·아동·벌칙·356 |
| [VNETWORK — PDPL](https://www.vnetwork.vn/en-US/news/luat-so-91-2025-qh15/) | 2차 | 1·9·20조·예외 |
| [Vietnam Briefing — 356/2025](https://www.vietnam-briefing.com/news/vietnam-personal-data-protection-regulation-decree-356.html/) | 2차 | 민감정보·TIA·동의 설계·72시간 |
| [Lexology — 356/2025](https://www.lexology.com/library/detail.aspx?g=b9d672a3-f4a4-4c09-85bc-e82fd909ed33) | 검색요약 | 신념 견해 추가 |
| [Allen & Gledhill — PDPL](https://www.allenandgledhill.com/vn/publication/articles/31075/upcoming-changes-to-vietnam-s-personal-data-protection-regime) | 2차 | 벌칙·국외 이전 |
| [위키문헌 — 민법 2015 목차](https://vi.wikisource.org/wiki/B%E1%BB%99_lu%E1%BA%ADt_D%C3%A2n_s%E1%BB%B1_n%C6%B0%E1%BB%9Bc_C%E1%BB%99ng_h%C3%B2a_x%C3%A3_h%E1%BB%99i_ch%E1%BB%A7_ngh%C4%A9a_Vi%E1%BB%87t_Nam_2015) | 준1차 | 21조 제목 |
| [Fonoa — 베트남 디지털 서비스 세금](https://www.fonoa.com/countries/vietnam/tax-on-digital-services) | 2차 | 문턱 없음·포털·주기 |
| [PwC — 베트남 원천세](https://taxsummaries.pwc.com/vietnam/corporate/withholding-taxes) | 2차 | 세율·월별 신고 |
| [EY — 252/2026](https://www.ey.com/en_gl/technical/tax-alerts/vietnam-updates-digital-tax-regulatory-framework-with-new-guidance) | 2차 | 신고 주기·결제 계좌 등록 |
| [Acclime — 통지 80/2021](https://vietnam.acclime.com/news-insights/guidelines-on-taxation-of-e-commerce-and-digital-based-businesses-under-circular-80/) | 2차 | 등록·대리·통화·원천징수 |

### 공통

| 출처 | 등급 | 다룬 내용 |
|---|---|---|
| [Stripe — 지원 국가](https://stripe.com/global) | 1차 | 한국·베트남 미지원, 태국 지원 |
