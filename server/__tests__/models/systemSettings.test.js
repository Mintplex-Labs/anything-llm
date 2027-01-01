const { SystemSettings } = require("../../models/systemSettings");

function makePolicy({ chats = {}, eventLogs = {} } = {}) {
  return {
    chats: { enabled: true, days: 30, mode: "truncate", ...chats },
    eventLogs: { enabled: true, days: 7, ...eventLogs },
  };
}

describe("SystemSettings retention policy", () => {
  describe("retention expiry validation", () => {
    it.each([[1], ["1"], [7], [30], [365], [36500]])(
      "accepts %p days",
      (days) => {
        expect(SystemSettings.validations.retention_chats_days(days)).toBe(
          Number(days)
        );
        expect(SystemSettings.validations.retention_event_logs_days(days)).toBe(
          Number(days)
        );
      }
    );

    it.each([
      [0],
      ["0"],
      [-1],
      [0.5],
      [1.5],
      [36501],
      [""],
      ["abc"],
      [null],
      [undefined],
      [true],
      [[5]],
      [NaN],
      [Infinity],
    ])("rejects %p days", (days) => {
      expect(() =>
        SystemSettings.validations.retention_chats_days(days)
      ).toThrow(/whole number of days/);
      expect(() =>
        SystemSettings.validations.retention_event_logs_days(days)
      ).toThrow(/whole number of days/);
    });
  });

  describe("retention behavior validation", () => {
    it.each([["truncate"], ["delete"]])("accepts %p", (mode) => {
      expect(SystemSettings.validations.retention_chats_mode(mode)).toBe(mode);
    });

    it.each([["purge"], ["DELETE"], [""], [null], [undefined]])(
      "rejects %p",
      (mode) => {
        expect(() =>
          SystemSettings.validations.retention_chats_mode(mode)
        ).toThrow(/Retention behavior/);
      }
    );
  });

  describe("retentionSettingsFrom", () => {
    it("stores the toggles as true/false strings under unprefixed labels", () => {
      expect(
        SystemSettings.retentionSettingsFrom(
          makePolicy({ eventLogs: { enabled: false } })
        )
      ).toEqual({
        retention_chats_enabled: "true",
        retention_chats_days: 30,
        retention_chats_mode: "truncate",
        retention_event_logs_enabled: "false",
        retention_event_logs_days: 7,
      });
    });

    it("gives the same settings when its output is validated again on save", () => {
      const settings = SystemSettings.retentionSettingsFrom(makePolicy());
      const validatedAgain = Object.fromEntries(
        Object.entries(settings).map(([label, value]) => [
          label,
          SystemSettings.validations[label](value),
        ])
      );

      expect(validatedAgain).toEqual(settings);
    });

    it("only enables a section on an explicit true", () => {
      const settings = SystemSettings.retentionSettingsFrom(
        makePolicy({ chats: { enabled: "yes" }, eventLogs: { enabled: 1 } })
      );

      expect(settings.retention_chats_enabled).toBe("false");
      expect(settings.retention_event_logs_enabled).toBe("false");
    });

    it("rejects the whole policy when a disabled section has an invalid expiry", () => {
      expect(() =>
        SystemSettings.retentionSettingsFrom(
          makePolicy({ eventLogs: { enabled: false, days: 0 } })
        )
      ).toThrow(/whole number of days/);
    });

    it.each([[undefined], [null], [{}], ["policy"]])(
      "rejects a body without a policy (%p)",
      (body) => {
        expect(() => SystemSettings.retentionSettingsFrom(body)).toThrow();
      }
    );
  });

  describe("retentionPolicyFrom", () => {
    it("reads settings that were never saved as a disabled policy with the defaults", () => {
      expect(SystemSettings.retentionPolicyFrom({})).toEqual({
        chats: { enabled: false, days: 90, mode: "truncate" },
        eventLogs: { enabled: false, days: 90 },
      });
    });

    it("reads back what retentionSettingsFrom stored, as real booleans and numbers", () => {
      const policy = makePolicy({ chats: { mode: "delete" } });
      const stored = Object.fromEntries(
        Object.entries(SystemSettings.retentionSettingsFrom(policy)).map(
          ([label, value]) => [label, String(value)]
        )
      );

      expect(SystemSettings.retentionPolicyFrom(stored)).toEqual(policy);
    });
  });
});
