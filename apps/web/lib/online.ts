/** 연결이 되는지만 묻는 정적 파일이다. Worker 를 거치지 않는다. */
const ONLINE_CHECK_PATH = "/online.txt";

/**
 * 지금 우리 서버에 닿는지 묻는다. 브라우저에서만 부른다.
 * 끊긴 채로 화면을 새로 읽으면 Next 가 문서를 통째로 다시 열어 브라우저의 오류 쪽으로 바뀐다. 새로 읽기 전에 이것부터 본다.
 */
export async function isOnline(): Promise<boolean> {
  try {
    return (await fetch(ONLINE_CHECK_PATH, { method: "HEAD", cache: "no-store" })).ok;
  } catch {
    return false;
  }
}
