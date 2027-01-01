/* eslint-env jest */
jest.mock("../../../../../../models/systemSettings", () => ({
  SystemSettings: {
    isMultiUserMode: jest.fn().mockResolvedValue(false),
    getValueOrFallback: jest
      .fn()
      .mockResolvedValue('{"deploymentId":"deployment","apiKey":"key"}'),
  },
}));
jest.mock("../../../../../../utils/http", () => ({
  safeJsonParse: (text) => JSON.parse(text),
}));

const {
  googleCalendarAgent,
} = require("../../../../../../utils/agents/aibitat/plugins/google-calendar");

// The user's Google Calendar, as the AnythingLLM Apps Script deployment serves
// it: every date is an instant in UTC, and an all-day event starts at midnight
// in the user's own time zone.
let calendar;
global.fetch = jest.fn(async (_url, { body }) => {
  const { action, startDate, endDate } = JSON.parse(body);
  const [event] = calendar.events;
  const inRange = calendar.events.filter(
    (e) =>
      new Date(e.startTime ?? e.startDate) < new Date(endDate) &&
      new Date(e.endTime ?? e.endDate) > new Date(startDate)
  );
  const data = {
    get_calendar: { timeZone: calendar.timeZone },
    get_events: {
      totalEvents: inRange.length,
      returnedEvents: inRange.length,
      events: inRange,
    },
    get_events_for_day: {
      eventCount: calendar.events.length,
      events: calendar.events,
    },
    get_event: event,
    quick_add: { event },
    update_event: { event },
    create_event: calendar.series
      ? { eventSeries: calendar.series }
      : { event },
  }[action];
  const response =
    action === "get_calendar" && calendar.unreadable
      ? { status: "error", error: "Calendar not found" }
      : { status: "ok", data };
  return { ok: true, json: async () => response };
});

/** Runs a Google Calendar tool the way the agent does and returns its reply. */
function callTool(name, args) {
  let tool;
  const aibitat = {
    introspect: jest.fn(),
    addCitation: jest.fn(),
    handlerProps: { log: jest.fn() },
    function: (definition) => (tool = definition),
  };
  googleCalendarAgent.plugin
    .find((plugin) => plugin.name === name)
    .plugin()
    .setup(aibitat);
  return tool.handler(args);
}

const timed = (title, startTime, endTime) => ({
  eventId: title,
  calendarId: "primary",
  title,
  isAllDayEvent: false,
  startTime,
  endTime,
  dateCreated: "2027-01-01T20:00:00.000Z",
  lastUpdated: "2027-01-01T20:00:00.000Z",
});
const allDay = (title, startDate, endDate) => ({
  eventId: title,
  calendarId: "primary",
  title,
  isAllDayEvent: true,
  startDate,
  endDate,
});

beforeEach(() => jest.useFakeTimers({ doNotFake: ["nextTick"] }));
afterEach(() => jest.useRealTimers());

describe("gcal-get-upcoming-events reads the period in the calendar's time zone", () => {
  test("today, when the user is a day ahead of UTC", async () => {
    // 06:30 on January 5 in Jakarta, still January 4 in UTC.
    jest.setSystemTime(new Date("2027-01-04T23:30:00Z"));
    calendar = {
      timeZone: "Asia/Jakarta",
      events: [
        timed("Yesterday", "2027-01-04T02:00:00Z", "2027-01-04T03:00:00Z"),
        timed("Standup", "2027-01-05T02:00:00Z", "2027-01-05T02:30:00Z"),
        timed("Dinner", "2027-01-05T12:00:00Z", "2027-01-05T13:00:00Z"),
      ],
    };

    const reply = await callTool("gcal-get-upcoming-events", {
      period: "today",
    });
    expect(reply).toContain("Events for today (2 total)");
    expect(reply).toContain(
      `"Standup"\n   1/5/2027 09:00 AM GMT+7 - 09:30 AM GMT+7`
    );
    expect(reply).toContain(
      `"Dinner"\n   1/5/2027 07:00 PM GMT+7 - 08:00 PM GMT+7`
    );
  });

  test("today and tomorrow, when the user is a day behind UTC", async () => {
    // 17:30 on January 5 in Los Angeles, already January 6 in UTC.
    jest.setSystemTime(new Date("2027-01-06T01:30:00Z"));
    calendar = {
      timeZone: "America/Los_Angeles",
      events: [
        timed("Breakfast", "2027-01-05T16:00:00Z", "2027-01-05T17:00:00Z"),
        timed("Standup", "2027-01-06T17:00:00Z", "2027-01-06T17:30:00Z"),
      ],
    };

    const today = await callTool("gcal-get-upcoming-events", {
      period: "today",
    });
    expect(today).toContain(
      `"Breakfast"\n   1/5/2027 08:00 AM PST - 09:00 AM PST`
    );
    expect(today).not.toContain("Standup");

    const tomorrow = await callTool("gcal-get-upcoming-events", {
      period: "tomorrow",
    });
    expect(tomorrow).toContain(
      `"Standup"\n   1/6/2027 09:00 AM PST - 09:30 AM PST`
    );
    expect(tomorrow).not.toContain("Breakfast");
  });

  test.each([
    // The clocks go forward at 02:00 in New York and back at 03:00 in Auckland.
    [
      "America/New_York",
      "2027-03-14T16:00:00Z",
      "2027-03-14T05:00:00.000Z",
      "2027-03-15T03:59:59.999Z",
    ],
    [
      "Pacific/Auckland",
      "2027-04-04T00:00:00Z",
      "2027-04-03T11:00:00.000Z",
      "2027-04-04T11:59:59.999Z",
    ],
  ])(
    "the whole day in %s when the clocks change",
    async (timeZone, now, startDate, endDate) => {
      jest.setSystemTime(new Date(now));
      calendar = { timeZone, events: [] };
      await callTool("gcal-get-upcoming-events", { period: "today" });
      expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({
        action: "get_events",
        startDate,
        endDate,
      });
    }
  );
});

describe("dates and times are written in the calendar's time zone", () => {
  const meeting = timed(
    "Meeting",
    "2027-01-04T23:00:00Z",
    "2027-01-05T00:30:00Z"
  );
  const holiday = allDay(
    "Holiday",
    "2027-01-04T17:00:00Z",
    "2027-01-05T17:00:00Z"
  );
  const range = { startDate: "2027-01-01", endDate: "2027-02-01" };
  const meetingTime = "1/5/2027, 6:00:00 AM GMT+7 - 1/5/2027, 7:30:00 AM GMT+7";

  test.each([
    [
      "gcal-get-events",
      range,
      "1/5/2027 06:00 AM GMT+7 - 07:30 AM GMT+7",
      "All day (1/5/2027)",
    ],
    [
      "gcal-get-events-for-day",
      { date: "2027-01-05" },
      "(06:00 AM GMT+7 - 07:30 AM GMT+7)",
      "(All day)",
    ],
    [
      "gcal-get-event",
      { eventId: "1" },
      `Time: ${meetingTime}`,
      "All-day event: 1/5/2027",
    ],
    [
      "gcal-quick-add",
      { description: "Meeting" },
      meetingTime,
      "All-day event on 1/5/2027",
    ],
    [
      "gcal-update-event",
      { eventId: "1", title: "Meeting" },
      meetingTime,
      "All-day event on 1/5/2027",
    ],
  ])("%s", async (name, args, timedText, allDayText) => {
    calendar = { timeZone: "Asia/Jakarta", events: [meeting] };
    expect(await callTool(name, args)).toContain(timedText);
    calendar = { timeZone: "Asia/Jakarta", events: [holiday] };
    expect(await callTool(name, args)).toContain(allDayText);
  });

  test("gcal-create-event", async () => {
    calendar = { timeZone: "Asia/Jakarta", events: [meeting] };
    const args = {
      title: "Meeting",
      startTime: "2027-01-05T06:00:00",
      endTime: "2027-01-05T07:30:00",
    };
    expect(await callTool("gcal-create-event", args)).toContain(meetingTime);

    // A series comes back without times, so the requested ones are shown.
    calendar.series = { title: "Meeting", eventSeriesId: "1" };
    expect(
      await callTool("gcal-create-event", {
        ...args,
        recurrence: { frequency: "weekly" },
      })
    ).toContain("2027-01-05T06:00:00 - 2027-01-05T07:30:00");
  });

  test.each([
    ["cannot be read", { unreadable: true }],
    ["is not one this server knows", { timeZone: "Mars/Olympus_Mons" }],
  ])("the server's zone is used when the calendar's %s", async (_, zone) => {
    calendar = { ...zone, events: [meeting] };
    const reply = await callTool("gcal-get-event", { eventId: "1" });
    expect(reply).toContain(
      `Time: ${new Date(meeting.startTime).toLocaleString([], { timeZoneName: "short" })}`
    );
  });
});
