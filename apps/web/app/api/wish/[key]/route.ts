/** 소원지 한 장의 상태와 글과 횟수다. */
import { handleReadWish } from "@/server/wish/room";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }): Promise<Response> {
  return handleReadWish(request, (await params).key);
}
