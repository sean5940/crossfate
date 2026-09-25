import type { Metadata } from "next";

import { createReading } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";

export const metadata: Metadata = {
  title: "생년월일 입력 - 교차운세",
  description:
    "생년월일과 태어난 시간을 넣으면 사주, 태국 점성술, 서양 점성술, 수비학 네 가지로 함께 봅니다.",
};

export default function BirthPage() {
  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:max-w-xl sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        STEP 1
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">
        생년월일을 넣어주세요
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-muted)]">
        네 가지 전통 체계로 한 번에 계산합니다. 회원가입은 필요 없어요.
      </p>

      {/* 넣을수록 무엇이 더 나오는지 미리 밝힌다. 선택 항목을 왜 받는지
          모르면 사람들은 그냥 건너뛴다. */}
      <ul className="mt-6 space-y-2">
        <li className="flex gap-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
          <p className="text-[13px] leading-relaxed">
            <span className="font-semibold">생년월일</span>만 넣어도 결과가
            나옵니다.
          </p>
        </li>
        <li className="flex gap-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
          <p className="text-[13px] leading-relaxed">
            <span className="font-semibold">태어난 시간</span>을 알면 사주의
            시주와 서양 점성술의 상승궁까지 봅니다.
          </p>
        </li>
        <li className="flex gap-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
          <p className="text-[13px] leading-relaxed">
            <span className="font-semibold">성별</span>을 밝히면 열 해 단위로
            바뀌는 운의 흐름이 나옵니다.
          </p>
        </li>
      </ul>

      <p className="mt-5 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
        입력한 생년월일은 결과 주소에 담기지 않습니다. 링크를 받은 사람이
        주소만으로 생일을 알아낼 수 없어요.
      </p>

      <BirthForm action={createReading} submitLabel="네 체계로 보기" />
    </main>
  );
}
