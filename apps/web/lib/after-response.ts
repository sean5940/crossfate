import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * 화면에 영향이 없는 기록을 응답 뒤에도 끝까지 마치게 맡긴다. 응답은 기록을 기다리지 않는다.
 * Worker 밖(로컬 `next dev`·시험)에는 맡길 곳이 없어 끝나기를 기다린다.
 *
 * 던지지 않는 일만 넘긴다. 응답이 나간 뒤의 오류는 아무도 받지 못한다.
 */
export async function finishAfterResponse(work: Promise<unknown>): Promise<void> {
  try {
    // `waitUntil` 만 떼어 부르면 this 를 잃어 던진다.
    getCloudflareContext().ctx.waitUntil(work);
  } catch {
    await work;
  }
}
