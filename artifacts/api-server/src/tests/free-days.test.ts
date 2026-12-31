import { describe, expect, it } from "vitest";
import { containerFreeDays, freeDayClock, freeDaysChangeError, parseFreeDays } from "../lib/free-days.js";

const NOW = new Date("2026-09-10T10:00:00Z"); // 10 Sept, Lagos

describe("parseFreeDays", () => {
  it("empty means not set", () => { expect(parseFreeDays("")).toBeNull(); expect(parseFreeDays(null)).toBeNull(); expect(parseFreeDays(undefined)).toBeNull(); });
  it("whole numbers 0-365", () => { expect(parseFreeDays("7")).toBe(7); expect(parseFreeDays(0)).toBe(0); expect(parseFreeDays(365)).toBe(365); });
  it("refuses bad numbers", () => { for (const v of ["-1", "2.5", "abc", 366]) expect(parseFreeDays(v)).toBeUndefined(); });
});

describe("freeDayClock", () => {
  it("not set or no start date gives no clock", () => {
    expect(freeDayClock(null, "2026-09-01", null, NOW)).toBeNull();
    expect(freeDayClock(7, null, null, NOW)).toBeNull();
  });
  it("counts the start day as free day 1", () => {
    const c = freeDayClock(7, "2026-09-05T08:00:00Z", null, NOW)!;
    expect(c.lastFreeDay).toBe("2026-09-11");
    expect(c.daysLeft).toBe(1);
    expect(c.status).toBe("urgent");
  });
  it("colours: more than 7 ok, 4-7 soon, 3 or fewer urgent", () => {
    expect(freeDayClock(20, "2026-09-10", null, NOW)!.status).toBe("ok");      // 19 left
    expect(freeDayClock(6, "2026-09-10", null, NOW)!.status).toBe("soon");     // 5 left
    expect(freeDayClock(4, "2026-09-10", null, NOW)!.status).toBe("urgent");   // 3 left
    expect(freeDayClock(1, "2026-09-10", null, NOW)!.daysLeft).toBe(0);        // today is the last free day
  });
  it("days over after the last free day", () => {
    const c = freeDayClock(3, "2026-09-01", null, NOW)!; // last free day 3 Sept
    expect(c.status).toBe("over"); expect(c.daysOver).toBe(7); expect(c.daysLeft).toBe(0);
  });
  it("stops when the box is returned / gated out", () => {
    const inTime = freeDayClock(7, "2026-09-01", "2026-09-06", NOW)!;
    expect(inTime.stopped).toBe(true); expect(inTime.daysOver).toBe(0); expect(inTime.daysLeft).toBeNull();
    expect(freeDayClock(3, "2026-09-01", "2026-09-06", NOW)!.daysOver).toBe(3);
  });
  it("uses Lagos days (23:30 UTC is the next day in Lagos)", () => {
    expect(freeDayClock(1, "2026-09-09T23:30:00Z", null, NOW)!.lastFreeDay).toBe("2026-09-10");
  });
});

describe("containerFreeDays", () => {
  it("shipping starts at berthing, else ETA; terminal at gate-in", () => {
    const r = containerFreeDays({ shippingFreeDays: 10, terminalFreeDays: 3, eta: "2026-09-01", berthingConfirmedAt: "2026-09-04", gateInDate: "2026-09-08" }, NOW);
    expect(r.shippingStartsFrom).toBe("berthing"); expect(r.shipping!.lastFreeDay).toBe("2026-09-13");
    expect(r.terminal!.lastFreeDay).toBe("2026-09-10"); expect(r.terminal!.daysLeft).toBe(0);
    expect(containerFreeDays({ shippingFreeDays: 10, eta: "2026-09-01" }, NOW).shippingStartsFrom).toBe("eta");
    expect(containerFreeDays({ eta: "2026-09-01" }, NOW).shipping).toBeNull();
  });
});

describe("freeDaysChangeError (owner rule)", () => {
  it("anyone may fill an empty box", () => expect(freeDaysChangeError(null, 7, false)).toBeNull());
  it("only an Admin may change a number already set", () => {
    expect(freeDaysChangeError(7, 10, false)?.status).toBe(403);
    expect(freeDaysChangeError(7, "", false)?.status).toBe(403);
    expect(freeDaysChangeError(7, 10, true)).toBeNull();
    expect(freeDaysChangeError(7, null, true)).toBeNull();
  });
  it("sending the same number is not a change", () => expect(freeDaysChangeError(7, "7", false)).toBeNull());
  it("bad numbers are refused for everyone", () => expect(freeDaysChangeError(null, "-2", true)?.status).toBe(400));
});
