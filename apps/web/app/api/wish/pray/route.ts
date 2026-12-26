/** 소원지 한 장에 같이 빈다. 본문에 번호나 열쇠를 받는다. */
import { handlePray } from "@/server/wish/room";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handlePray(request);
}
