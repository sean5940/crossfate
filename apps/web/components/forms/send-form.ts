import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";

import type { FormState } from "@/app/actions";

type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>;

/**
 * 폼을 서버로 보낸다. 연결이 끊겼거나 서버가 실패하면 던지지 않고 `failed` 를 오류로 돌려준다.
 * 던지면 화면 전체가 오류 화면으로 바뀌고 넣은 값이 사라진다. 그 자리에 알리면 다시 누를 수 있다.
 */
export async function sendForm(run: FormAction, prev: FormState, formData: FormData, failed: string): Promise<FormState> {
  try {
    return await run(prev, formData);
  } catch (error) {
    // 결과 화면으로 넘어가라는 신호도 던져서 온다. Next 가 받아야 화면이 바뀐다.
    unstable_rethrow(error);
    // 새 판을 배포해 이 화면의 제출 주소가 없어졌다. 몇 번을 눌러도 되지 않아 화면을 새로 연다.
    if (unstable_isUnrecognizedActionError(error)) location.reload();
    return { error: failed };
  }
}
