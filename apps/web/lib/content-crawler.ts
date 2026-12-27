/**
 * 주소에 적힌 화면을 그대로 읽어야 하는 검색·미리보기·AI 로봇이다. 착지 기록용 목록보다 좁다.
 * 사람 흐름을 시험하는 `HeadlessChrome` 과 이름에 `bot` 이 든 휴대폰(CUBOT)이 걸리지 않게 한다.
 */
export const CONTENT_CRAWLER_UA_PATTERN =
  /bot\/|Googlebot|Google-InspectionTool|Yeti|Daumoa|Baiduspider|facebookexternalhit|kakaotalk-scrap|crawler|spider/i;
