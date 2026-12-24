export type Faqs = string[][];
export const DOORS: Record<"en" | "es", Record<"reading" | "writing" | "math", { title: string; listTitle: string; intro: string; faq: Faqs }>>;
export const ABOUT: Faqs;
export const BANDS: Record<"en" | "es", Record<string, Faqs>>;
