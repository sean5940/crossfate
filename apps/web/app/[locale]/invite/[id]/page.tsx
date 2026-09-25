import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { withJosa } from "@crossfate/narrate";

import { createMatch } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { InviteLink } from "@/components/InviteLink";
import { getReading } from "@/lib/store";

export const metadata: Metadata = {
  title: "궁합 보기 - 교차운세",
  robots: { index: false, follow: false },
};

/**
 * 초대 화면.
 *
 * 초대한 사람은 여기서 링크를 복사해 보내고, 초대받은 사람은 같은 주소에서
 * 자기 생일만 넣으면 된다. 가입은 어느 쪽도 필요 없다.
 */
export default async function InvitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const inviter = await getReading(id);
  if (!inviter) notFound();

  const who = inviter.nickname ? `${inviter.nickname}님` : "상대";

  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:max-w-xl sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        교차 궁합
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">
        {/* 닉네임이 없으면 "상대"라 "상대과의"가 되지 않게 받침을 본다. */}
        {withJosa(who, "과")}의 궁합을 봅니다
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-muted)]">
        생년월일만 넣으면 궁합이 나와요. 점수와 풀이는 1,000원이고, 한 사람이
        열면 둘 다 볼 수 있어요. 회원가입은 필요 없어요.
      </p>

      {/* 궁합 판단의 기준을 미리 밝혀둔다. 이걸 모르면 결과가 자의적으로
          보인다. */}
      <div className="mt-6 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
        <p className="text-[14px] font-semibold">궁합을 이렇게 봅니다</p>
        <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--color-text)]/85">
          <li>
            <span className="font-semibold text-[var(--color-gold-soft)]">
              기질은 달라야 좋습니다.
            </span>{" "}
            둘 다 앞에 나서면 부딪히고, 둘 다 물러서면 판이 안 굴러갑니다.
          </li>
          <li>
            <span className="font-semibold text-[var(--color-gold-soft)]">
              가치관은 같아야 좋습니다.
            </span>{" "}
            돈을 대하는 태도나 생활 리듬이 어긋나면 매번 부딪힙니다.
          </li>
        </ul>
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
          이 둘을 구분하지 않고 &ldquo;반대라서 잘 맞는다&rdquo;고 하면 판단이
          통째로 어긋납니다. 축마다 어느 기준으로 봤는지 결과에 함께 적어요.
        </p>
      </div>

      <InviteLink readingId={id} />

      <div className="thin-rule my-8" />

      <h2 className="font-display text-xl font-bold">상대방 생년월일</h2>
      <p className="mt-2 text-[13px] text-[var(--color-muted)]">
        초대를 받으셨다면 여기에 본인 생년월일을 넣어주세요.
      </p>

      <BirthForm
        action={createMatch}
        submitLabel="궁합 보기"
        inviterId={id}
        nicknameLabel="상대 닉네임"
      />
    </main>
  );
}
