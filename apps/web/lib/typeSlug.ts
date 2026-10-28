/** 유형 이름을 주소에 넣을 수 있는 형태로 바꾼다. */
export function toSlug(name: string): string {
  return encodeURIComponent(name.replace(/\s+/g, "-"));
}

export function fromSlug(slug: string): string {
  return decodeURIComponent(slug).replace(/-/g, " ");
}
