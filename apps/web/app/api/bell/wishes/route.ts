/** 모두의 소원줄을 읽고 한 장 건다. */
import { handleHangWish, handleReadWishes } from "@/server/bell/wish-room";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  return handleReadWishes();
}

export async function POST(request: Request): Promise<Response> {
  return handleHangWish(request);
}
