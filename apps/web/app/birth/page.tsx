import type { Metadata } from "next";

import { createReading } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";

export const metadata: Metadata = {
  title: "생년월일 입력 - 교차운세",
  description: "생년월일과 태어난 시간을 넣으면 네 체계가 각자 판정합니다.",
};

export default function BirthPage() {
  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:max-w-xl sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        STEP 1
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">생년월일을 넣어주세요</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-muted)]">
        입력한 생년월일은 결과 주소에 담기지 않습니다. 링크를 받은 사람이
        주소만으로 생일을 알아낼 수 없습니다.
      </p>

      <BirthForm action={createReading} submitLabel="네 체계로 보기" />
    </main>
  );
}
