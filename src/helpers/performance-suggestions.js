import { messages } from "../utils/performance-messages";

const EASY_PER_DAY = 10; // below this, show only the target
const MAX_PER_DAY = 25; // this many a day or more = too hard
const LEAVE_DAYS = 1; // days kept excemption

const orders = (n) => `${n} ${n === 1 ? "order" : "orders"}`;

export function riderReport(input) {
  // Google Sheets values can arrive as text
  const min = Number(input.min);
  const target = Number(input.target);
  const total = Number(input.total);

  // yesterday in Kuwait time
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuwait",
  }).format(new Date());
  const y = new Date(`${today}T00:00:00Z`);
  y.setUTCDate(y.getUTCDate() - 1);

  const day = y.getUTCDate();
  const daysInMonth = new Date(
    Date.UTC(y.getUTCFullYear(), y.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const daysLeft = daysInMonth - day; // includes today
  const workDays = Math.max(daysLeft - LEAVE_DAYS, 1);

  const calc = (goal) => {
    const expected = Math.floor((goal * day) / daysInMonth);
    const pending = Math.max(goal - total, 0);

    return {
      expected,
      pending,
      behind: Math.max(expected - total, 0),
      perDay: daysLeft > 0 ? Math.ceil(pending / workDays) : 0,
    };
  };

  const minimum = calc(min);
  const goal = calc(target);
  const status =
    total >= target ? "aboveTarget" : total >= min ? "aboveMin" : "belowMin";

  const list = messages[status];
  const intro = list[day % list.length];

  let message;

  if (daysLeft === 0) {
    message = `The month is over. You completed ${orders(total)}.\nMinimum: ${min}\nTarget: ${target}`;
  } else if (status === "aboveTarget") {
    message = `${intro}\n\nYour orders: ${total}`;
  } else if (status === "belowMin" && minimum.perDay >= MAX_PER_DAY) {
    // even the minimum is out of reach this month
    message = `Good luck for the next month.\nYou must reach the target next month.\n\nThis month: ${orders(total)}`;
  } else {
    const targetTooHard = goal.perDay >= MAX_PER_DAY;
    const aimMin = status === "belowMin" && goal.perDay >= EASY_PER_DAY;
    const next = aimMin ? minimum : goal;
    const name = aimMin ? "minimum" : "target";

    const goalLine = aimMin
      ? `Your target is ${target}. If not the target, at least reach a minimum of ${min}.`
      : `Your target is ${target}.`;

    let pace;
    if (targetTooHard) {
      pace = aimMin
        ? "Target is too far this month. At least reach the minimum to get the basic earnings."
        : "Target is too far this month. Keep going and make as many orders as you can.";
    } else if (next.behind > 0) {
      pace = `Right now you are ${orders(next.behind)} behind for your ${name} orders.`;
    } else {
      pace = `You are on track for your ${name}. Well done!`;
    }

    // no pending line when the target is out of reach and he is past minimum
    const pending =
      targetTooHard && !aimMin
        ? ""
        : `You need ${orders(next.pending)} more to reach your ${name} orders.`;

    const rates = [];
    if (aimMin && minimum.perDay > 10)
      rates.push(`Minimum: ${minimum.perDay} orders/day`);
    if (status === "aboveMin") rates.push("Minimum: Done ✅");
    if (!targetTooHard) rates.push(`Target: ${goal.perDay} orders/day`);

    message = [intro, goalLine, `${pace} ${pending}`.trim(), rates.join("\n")]
      .filter(Boolean)
      .join("\n\n");
  }

  message += `\n\nRide safely. Orders counted up to yesterday.`;

  return {
    upTo: y.toISOString().slice(0, 10),
    daysLeft,
    average: +(total / day).toFixed(1),
    status,
    minimum,
    target: goal,
    message,
  };
}