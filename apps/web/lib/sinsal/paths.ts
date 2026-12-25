import type { CardSlug } from "./cards";

export const SINSAL_PATH = "/sinsal";

export const sinsalPath = (slug: CardSlug): string => `${SINSAL_PATH}/${slug}`;
