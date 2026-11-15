// 32가지 유형 목록 페이지(/type). TASK-2 가 한국어 화면과 메타데이터를 채운다. 그 전까지는 모든 언어에서 404 다.
import { notFound } from "next/navigation";

export default async function TypeIndexPage(props: { params: Promise<{ locale: string }> }) {
  void props;
  notFound();
}
