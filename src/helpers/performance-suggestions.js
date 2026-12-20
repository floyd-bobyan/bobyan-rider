// lib/riderMessage.js
import { messages } from "../utils/performance-messages";

const EASY_PER_DAY = 10; // below this, show only the target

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

  const calc = (goal) => {
    const expected = Math.floor((goal * day) / daysInMonth);
    const pending = Math.max(goal - total, 0);
    return {
      expected,
      pending,
      behind: Math.max(expected - total, 0),
      perDay: daysLeft > 0 ? Math.ceil(pending / daysLeft) : 0,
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
    message = `\nThe month is over. You completed ${orders(total)}.\nMinimum: ${min}\nTarget: ${target}`;
  } else if (status === "aboveTarget") {
    message = `${intro}\n\nYour orders: ${total}`;
  } else {
    const aimMin = status === "belowMin" && goal.perDay >= EASY_PER_DAY;
    const next = aimMin ? minimum : goal;
    const name = aimMin ? "minimum" : "target";

    const goalLine = aimMin
      ? `Your target is ${target}. If not the target, at least reach a minimum of ${min}.`
      : `Your target is ${target}.`;

    const pace =
      next.behind > 0
        ? `Right now you are ${orders(next.behind)} behind for your ${name} orders.`
        : `You are on track for your ${name}. Well done!`;

    const pending = `You need ${orders(next.pending)} more to reach your ${name} orders.`;

    const minLine = aimMin
      ? `Minimum: ${minimum.perDay} orders/day\n`
      : status === "aboveMin"
        ? "Minimum: Done ✅\n"
        : "";

    message = `${intro}\n\n${goalLine}\n\n${pace}${" "}${pending}\n\n${minLine}Target: ${goal.perDay} orders/day`;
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
