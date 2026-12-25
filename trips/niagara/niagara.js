// Set the departure date (YYYY-MM-DD) once it's booked. The countdown and the
// day labels switch over by themselves. Preview with ?start=2027-05-17
const START_DATE = "";

const SPRING = new Date("2027-03-20T16:25:00-04:00");
const OPENED_KEY = "niagara-opened";
const DAY = 86400000;
const $ = (selector) => document.querySelector(selector);

const asked = new URLSearchParams(location.search).get("start") || START_DATE;
const start = /^\d{4}-\d{2}-\d{2}$/.test(asked) ? new Date(`${asked}T00:00:00`) : null;

/* Dates */
function addDays(date, count) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + count);
  return copy;
}

if (start) {
  const format = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
  document.querySelectorAll("[data-day]").forEach((label) => {
    label.textContent = format.format(addDays(start, Number(label.dataset.day)));
  });
}

function updateCount() {
  const now = new Date();
  const left = Math.ceil(((start || SPRING) - now) / DAY);
  const number = $("#countNumber");
  const label = $("#countLabel");
  if (left > 0) {
    number.textContent = left;
    label.textContent = `${left === 1 ? "day" : "days"} until ${start ? "we leave" : "spring"}`;
  } else if (!start) {
    number.textContent = "It’s spring.";
    label.textContent = "Find your poncho.";
  } else if (now < addDays(start, 5)) {
    number.textContent = `Day ${Math.floor((now - start) / DAY) + 1}`;
    label.textContent = "of five. We’re here!";
  } else {
    number.textContent = "We did it.";
    label.textContent = "Ponchos may still be damp.";
  }
}
updateCount();
setInterval(updateCount, 60000);

/* Gift wrap. Storage can be blocked in private browsing, so failures are ignored. */
const cover = $("#cover");
let opened = null;
try { opened = localStorage.getItem(OPENED_KEY); } catch { /* show the wrapping */ }
if (!opened) cover.showModal();
$("#coverForm").addEventListener("submit", () => {
  try { localStorage.setItem(OPENED_KEY, "yes"); } catch { /* not saved */ }
  window.scrollTo(0, 0);
});
$("#rewrap").addEventListener("click", () => cover.showModal());

/* Falls scene */
const NS = "http://www.w3.org/2000/svg";
function draw(parent, tag, attributes) {
  const element = document.createElementNS(NS, tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  parent.append(element);
}
// Draws falling water from points along a crest; bottomFor gives where each line lands.
function drawStreaks(parent, crest, count, bottomFor) {
  const length = crest.getTotalLength();
  for (let i = 0; i <= count; i += 1) {
    const top = crest.getPointAtLength((length * i) / count);
    const bottom = bottomFor(i / count, top);
    draw(parent, "path", {
      d: `M${top.x} ${top.y}L${bottom.x} ${bottom.y}`,
      "stroke-width": 1.5 + Math.random() * 3,
      opacity: 0.15 + Math.random() * 0.4,
      style: `animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:-${Math.random() * 3}s`
    });
  }
}
const base = $("#base");
const baseLength = base.getTotalLength();
drawStreaks($("#streaks"), $("#crest"), 90, (part) => base.getPointAtLength(baseLength * part));
drawStreaks($("#hotelStreaks"), $("#hotelCrest"), 70, (part, top) => ({ x: top.x - part * 30, y: top.y + 170 }));
for (let i = 0; i < 70; i += 1) {
  draw($("#stars"), "circle", { cx: Math.random() * 1200, cy: Math.random() * 300, r: 0.5 + Math.random() * 1.1, opacity: 0.25 + Math.random() * 0.6 });
}
for (let i = 0; i < 13; i += 1) {
  const x = i * 100;
  draw($("#mist"), "ellipse", {
    cx: x, cy: 600 + ((x - 600) / 600) ** 2 * 95, rx: 130, ry: 52 + Math.random() * 35,
    fill: "url(#puff)", style: `animation-delay:-${Math.random() * 7}s`
  });
}

const lights = document.querySelectorAll("[data-light]");
lights.forEach((button) => button.addEventListener("click", () => {
  $("#scene").style.setProperty("--lit", button.dataset.light);
  lights.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
}));
