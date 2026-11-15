/**
 * 뽑기 발급 요청을 받는다 (ADR-0035 2.4·6절). TASK-1 이 `drawResponse(await handleDrawRequest(request))` 로
 * 바꿀 때까지 501 로 답한다.
 */

export async function POST(request: Request): Promise<Response> {
  void request;
  return new Response(null, { status: 501 });
}
