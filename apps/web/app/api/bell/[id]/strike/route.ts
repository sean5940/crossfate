/** 종을 한 번 친다. */
import { handleStrikeBell } from "@/server/bell/bell-room";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return handleStrikeBell(request, (await params).id);
}
