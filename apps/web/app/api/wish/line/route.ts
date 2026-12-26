/** 같이 비는 소원지 줄이다. 접힌 종이에는 글이 없고 어느 종이에도 열쇠가 없다. */
import { handleReadLine } from "@/server/wish/room";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  return handleReadLine();
}
