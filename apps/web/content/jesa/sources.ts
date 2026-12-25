/** 두 쪽이 기댄 자료다. 원문을 연 날이 `JESA_CHECKED` 이고 글을 고치면 함께 고친다. */
export const JESA_CHECKED = "2026-12-25";

export const JESA_SOURCES = {
  ency_table: { name: "한국민족문화대백과사전 「제사상차림」", url: "https://encykorea.aks.ac.kr/Article/E0080037" },
  ency_rite: { name: "한국민족문화대백과사전 「제사」", url: "https://encykorea.aks.ac.kr/Article/E0051293" },
  ency_gije: { name: "한국민족문화대백과사전 「기제」", url: "https://encykorea.aks.ac.kr/Article/E0008429" },
  ency_charye: { name: "한국민족문화대백과사전 「차례」", url: "https://encykorea.aks.ac.kr/Article/E0055140" },
  ency_charye_table: { name: "한국민족문화대백과사전 「차례상차림」", url: "https://encykorea.aks.ac.kr/Article/E0080038" },
  folk_gije: { name: "한국일생의례사전 「기제사」", url: "https://folkency.nfm.go.kr/topic/detail/72" },
  gov_1992: { name: "국정신문 1992년 9월 3일, 밥과 국의 자리", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148743438" },
  sisul: { name: "서울시설공단 「제례」", url: "https://www.sisul.or.kr/open_content/memorial/tip/funeral_rites.jsp" },
  sgk_1993: { name: "서울신문 1993년 1월 22일, 성균관이 안내한 차례상", url: "https://www.seoul.co.kr/news/1993/01/22/19930122014001" },
  sgk_2022: { name: "경향신문 2022년 9월 5일, 성균관의 간소한 추석 차례상", url: "https://www.khan.co.kr/article/202209051611001" },
  sgk_2022_water: { name: "뉴시스 2022년 9월 8일, 성균관 인터뷰", url: "https://www.newsis.com/view/NISX20220908_0002008425" },
  sgk_2023_01: { name: "세계일보 2023년 1월 19일, 성균관의 설 차례 안내", url: "https://www.segye.com/newsView/20230119510264" },
  sgk_2023_11: { name: "서울신문 2023년 11월 2일, 성균관의 제사 권고안", url: "https://www.seoul.co.kr/news/life/2023/11/02/20231102500133" },
  sgk_2023_11_table: { name: "한국일보 2023년 11월 2일, 성균관의 제사상", url: "https://www.hankookilbo.com/News/Read/A2023110217230004896" },
  sgk_2023_11_who: { name: "한국경제 2023년 11월 2일, 제사를 맡는 사람", url: "https://plus.hankyung.com/apps/newsinside.view?aid=202311027693Y&category=&sns=y" },
  kim_jangsaeng: { name: "한국고전종합DB 『사계전서』 41권, 김장생의 답", url: "https://db.itkc.or.kr/dir/node?dataId=ITKC_BT_0238B_0420_020_0010&viewSync=OT" },
  jang_hyeongwang: { name: "한국고전종합DB 『여헌집』 5권, 장현광의 편지", url: "https://db.itkc.or.kr/dir/node?dataId=ITKC_BT_0252A_0050_010_0050&viewSync=OT" },
  avoid_2026: { name: "쿡앤셰프 2026년 9월 24일, 차례상에 피하는 음식", url: "https://cooknchefnews.com/news/view/1065611567148667" },
  rule_2021: { name: "국가법령정보센터 「건전가정의례준칙」(2021년 1월 5일 시행) 22조", url: "https://www.law.go.kr/법령/건전가정의례준칙" },
  andong_2024: { name: "매일신문 2024년 2월 5일, 안동 종가 40곳 조사", url: "https://www.imaeil.com/page/view/2024020510140151011" },
} as const;

export type JesaSourceKey = keyof typeof JESA_SOURCES;
