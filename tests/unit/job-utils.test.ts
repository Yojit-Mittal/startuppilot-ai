import { describe, expect, it } from "vitest";
import { formatJobDateTime } from "@/lib/jobs/utils";

describe("job date formatting", () => {
  it("uses a fixed locale and timezone for matching server and browser output", () => {
    expect(formatJobDateTime("2026-10-06T17:49:46.000Z")).toBe("Oct 6, 2026, 5:49:46 PM UTC");
  });
});
