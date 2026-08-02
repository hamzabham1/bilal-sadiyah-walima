let guests = [];

function normaliseName(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

async function loadGuests() {
  if (guests.length > 0) return guests;

  const response = await fetch("guests.json");

  if (!response.ok) {
    throw new Error("Could not load guests.json");
  }

  guests = await response.json();
  return guests;
}

async function findTable() {
  const result = document.getElementById("result");
  const input = normaliseName(document.getElementById("guestName").value);

  if (!input) {
    result.innerHTML = "Please enter your name.";
    return;
  }

  try {
    const guestList = await loadGuests();

    const matches = guestList.filter(g => normaliseName(g.name) === input);

    if (matches.length === 1) {
  result.innerHTML = `
    <div class="result-card">
      <div class="result-name">
        Welcome, ${matches[0].name}
      </div>

      <div style="margin-top:15px;">
        You are seated at
      </div>

      <div class="result-table">
        Table ${matches[0].table}
      </div>

      <div style="margin-top:15px;font-size:16px;color:#666;">
        We look forward to celebrating with you.
      </div>
    </div>
  `;
  return;
}

    if (matches.length > 1) {
      result.innerHTML = `
        <div class="result-card">
          <div class="result-name">We found more than one ${matches[0].name}</div>
          <div class="result-table">${matches.map(g => `Table ${g.table}`).join(" or ")}</div>
          <div class="result-note">Please check with the welcome desk if unsure.</div>
        </div>
      `;
      return;
    }

    const partialMatches = guestList.filter(g => normaliseName(g.name).includes(input));

    if (partialMatches.length > 0 && partialMatches.length <= 5) {
      result.innerHTML = `
        <div class="result-card">
          <div class="result-name">Did you mean?</div>
          ${partialMatches.map(g => `<div class="suggestion">${g.name} - Table ${g.table}</div>`).join("")}
        </div>
      `;
      return;
    }

    result.innerHTML = "Sorry, we couldn't find that name. Please check the spelling.";
  } catch (error) {
    result.innerHTML = "Sorry, the guest list could not be loaded. Please check again.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("guestName");

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      findTable();
    }
  });

  loadGuests().catch(() => {
    document.getElementById("result").innerHTML = "Guest list not loaded. Please check again.";
  });
});
