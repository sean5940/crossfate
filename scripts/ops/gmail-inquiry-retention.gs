/**
 * 문의 메일 보관 기간 지키기 (Google Apps Script)
 *
 * 처리방침은 문의 메일을 "답변을 마친 날부터 1년 동안 보관하고 그 뒤 메일함에서
 * 지운다"고 약속한다. contact@crossfate.app 은 Cloudflare Email Routing 을 거쳐
 * 운영자 Gmail 로 오므로 그 Gmail 계정에서 이 스크립트를 매일 돌린다.
 *
 * 설치
 * 1. 문의 메일을 받는 Gmail 계정으로 https://script.google.com 에서 새 프로젝트를 만든다.
 * 2. 이 파일 내용을 Code.gs 에 붙여 넣고 저장한다.
 * 3. 함수 목록에서 setup 을 골라 한 번 실행하고 Gmail 권한을 허락한다.
 *    매일 새벽 4시쯤 purgeInquiries 가 돌도록 트리거가 생긴다.
 *
 * 답변을 마친 날은 스레드의 마지막 메일 날짜로 본다. 문의한 사람이 다시 쓰면
 * 그날부터 1년을 다시 센다. 지운 메일은 Gmail 휴지통에 30일 남았다가 사라진다.
 */

const INQUIRY_ADDRESS = "contact@crossfate.app";
const KEEP_DAYS = 365;
const PAGE = 100;

function purgeInquiries() {
  const cutoff = new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000);
  // older_than 은 스레드 안에 1년 넘은 메일이 하나라도 있으면 걸리므로
  // 마지막 메일 날짜로 한 번 더 거른다.
  const query = `to:${INQUIRY_ADDRESS} older_than:1y`;
  const expired = [];
  for (let start = 0; ; start += PAGE) {
    const page = GmailApp.search(query, start, PAGE);
    expired.push(...page.filter((thread) => thread.getLastMessageDate() < cutoff));
    if (page.length < PAGE) break;
  }
  for (let i = 0; i < expired.length; i += PAGE) {
    GmailApp.moveThreadsToTrash(expired.slice(i, i + PAGE));
  }
  console.log(`문의 스레드 ${expired.length}개를 지웠다`);
}

function setup() {
  for (const trigger of ScriptApp.getProjectTriggers()) {
    if (trigger.getHandlerFunction() === "purgeInquiries") ScriptApp.deleteTrigger(trigger);
  }
  ScriptApp.newTrigger("purgeInquiries").timeBased().everyDays(1).atHour(4).create();
}
