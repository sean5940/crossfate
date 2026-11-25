/**
 * 공유 이미지에 싣는 유형 그림 jpg 의 data URI 를 만든다(Product ADR-0051 6절). 서버에서만 부른다.
 *
 * Satori 가 웹피를 못 읽어 jpg 를 쓴다. 지금은 스텁이라 빈 글로 풀린다. 바이트를 얻는 길은 TASK-1 이 정한다.
 */
import type { TypeKey } from "@crossfate/axes";

export async function typeArtDataUri(typeKey: TypeKey): Promise<string> {
  void typeKey;
  return "";
}
