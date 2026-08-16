import { describe, expect, it } from "vitest";
import { PAIR_COPY } from "@/lib/pair-copy";
import { PAIR_IDS } from "@/types/conversion";

describe("pair supporting copy", () => {
  it("has unique explanation, example, limitation, and metadata for every pair", () => {
    expect(Object.keys(PAIR_COPY).sort()).toEqual([...PAIR_IDS].sort());

    const fields = ["metaDescription", "lede", "example", "limitation"] as const;
    for (const field of fields) {
      const values = PAIR_IDS.map((id) => PAIR_COPY[id][field]);
      expect(new Set(values).size, field).toBe(PAIR_IDS.length);
    }

    const questions = PAIR_IDS.flatMap((id) => PAIR_COPY[id].faq.map((item) => item.question));
    const answers = PAIR_IDS.flatMap((id) => PAIR_COPY[id].faq.map((item) => item.answer));
    expect(new Set(questions).size).toBe(questions.length);
    expect(new Set(answers).size).toBe(answers.length);
  });
});
