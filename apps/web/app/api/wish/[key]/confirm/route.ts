/** 소원지의 결제를 포트원에 물어 확인하고 건다. */
import { handleConfirmWish } from "@/server/wish/start";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }): Promise<Response> {
  return handleConfirmWish(request, (await params).key);
}
