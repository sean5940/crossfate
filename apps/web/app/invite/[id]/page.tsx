import type { Metadata } from "next";
import { notFound } from "next/navigation";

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
        {who}과의 궁합을 봅니다
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-muted)]">
        궁합은 여섯 축으로 봅니다. 기질은 서로 달라야 좋고 가치관은 같아야
        좋습니다. 그 둘을 구분하지 않으면 판정이 통째로 틀립니다.
      </p>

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
