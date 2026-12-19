// sample sessions for when the page first loads using some of my old data
const sampleSessions = [
  { wins: 6, losses: 4, rank: 1250, date: "2026-12-02" },
  { wins: 7, losses: 3, rank: 1310, date: "2026-12-04" },
  { wins: 5, losses: 5, rank: 1290, date: "2026-12-06" },
  { wins: 8, losses: 2, rank: 1380, date: "2026-12-08" }
];
let sessions = [...sampleSessions];

// get the elements used by the tracker
const form = document.getElementById("session-form");
const statusText = document.getElementById("status");
const recordText = document.getElementById("record");
const history = document.getElementById("session-history");

// setting the chart colors and check for reduced motion for simplier showcase/design
const winColor = "#ed2848";
const lossColor = "#e5dce0";
const lineColor = "#ff6272";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
Chart.defaults.color = "#ded0d4";
Chart.defaults.font.family = "Arial, sans-serif";
Chart.defaults.font.size = 13;

// show total wins and losses in the doughnut chart
const recordChart = new Chart(document.getElementById("record-chart"), {
  type: "doughnut",
  data: {
    labels: ["Wins", "Losses"],
    datasets: [{
      data: [],
      backgroundColor: [winColor, lossColor],
      borderWidth: 0,
      hoverOffset: 5
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    animation: reducedMotion ? false : { duration: 400 },
    plugins: { legend: { position: "bottom", onClick: () => {} } }
  }
});

// put wins and losses side by side for each session
const resultsChart = new Chart(document.getElementById("results-chart"), {
  type: "bar",
  data: {
    labels: [],
    datasets: [
      { label: "Wins", data: [], backgroundColor: winColor, borderRadius: 3 },
      { label: "Losses", data: [], backgroundColor: lossColor, borderRadius: 3 }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: reducedMotion ? false : { duration: 400 },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#46343a" } },
      x: { grid: { display: false } }
    },
    plugins: { legend: { position: "bottom", onClick: () => {} } }
  }
});

// show how rank points change between sessions
const rankChart = new Chart(document.getElementById("rank-chart"), {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "Current rank points",
      data: [],
      borderColor: lineColor,
      backgroundColor: lineColor,
      pointRadius: 4
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: reducedMotion ? false : { duration: 400 },
    scales: {
      y: { ticks: { precision: 0 }, grid: { color: "#46343a" } },
      x: { grid: { display: false } }
    },
    plugins: { legend: { display: false } }
  }
});

function updateCharts() {
  // make labels starting at S1 and get the wins and losses for each session
  const labels = sessions.map((session, index) => "S" + (index + 1));
  const wins = sessions.map(session => session.wins);
  const losses = sessions.map(session => session.losses);

  // add up the wins and losses and calculate the win rate
  const totalWins = wins.reduce((total, value) => total + value, 0);
  const totalLosses = losses.reduce((total, value) => total + value, 0);
  const winRate = 100 * totalWins / (totalWins + totalLosses);

  recordText.textContent = totalWins + " wins / " + totalLosses + " losses / " +
    winRate.toFixed(1) + "% win rate";

  // give each chart its new values and redraw said charts
  recordChart.data.datasets[0].data = [totalWins, totalLosses];
  recordChart.update();
  resultsChart.data.labels = labels;
  resultsChart.data.datasets[0].data = wins;
  resultsChart.data.datasets[1].data = losses;
  resultsChart.update();

  // sort the rank chart by date and show the labels as month/day
  const rankSessions = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
  rankChart.data.labels = rankSessions.map(session => {
    const [, month, day] = session.date.split("-");
    return Number(month) + "/" + Number(day);
  });
  rankChart.data.datasets[0].data = rankSessions.map(session => session.rank);
  rankChart.update();

  // rebuild the table using the current sessions
  history.replaceChildren();
  sessions.forEach((session, index) => {
    const row = history.insertRow();
    const values = [index + 1, session.wins, session.losses, session.rank];
    values.forEach(value => {
      row.insertCell().textContent = value;
    });
  });
}
form.addEventListener("submit", event => {
  // stop the page from reloading and read the stats and date
  event.preventDefault();
  const wins = form.elements.wins.valueAsNumber;
  const losses = form.elements.losses.valueAsNumber;
  const rank = form.elements.rank.valueAsNumber;
  const date = form.elements.sessionDate.value;
  // check for whole numbers and at least one match
  if (![wins, losses, rank].every(value => Number.isSafeInteger(value) && value >= 0)) {
    statusText.textContent = "Enter nonnegative whole numbers for wins, losses, and current rank points.";
    return;
  }
  if (wins + losses === 0) {
    statusText.textContent = "Enter at least one match to add a session.";
    return;
  }
  // add the session, update the charts and clear the form
  sessions.push({ wins, losses, rank, date });
  updateCharts();
  form.reset();
  statusText.textContent = "Session " + sessions.length + " added.";
});
// go back to the sample data when reset is clicked
document.getElementById("reset-sessions").addEventListener("click", () => {
  sessions = [...sampleSessions];
  form.reset();
  updateCharts();
  statusText.textContent = "Showing four SAMPLE sessions in sample history.";
});
// draw the charts and fill the table on page load
updateCharts();