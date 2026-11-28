const chatMessages = document.getElementById("chatMessages");
const choicesContainer = document.getElementById("choicesContainer");
const destinationsContainer = document.getElementById("destinationsContainer");
const budgetContainer = document.getElementById("budgetContainer");
const itineraryContainer = document.getElementById("itineraryContainer");

let busy = false;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function appendMessage(text, sender) {
  chatMessages.appendChild(el("div", `msg ${sender}`, text));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function emptyNote(container, text) {
  container.replaceChildren(el("p", "budget-notes", text));
}

function renderDestinations(destinations) {
  if (!destinations || destinations.length === 0) {
    return emptyNote(destinationsContainer, "Posez la question « destinations » pour voir des suggestions.");
  }
  destinationsContainer.replaceChildren(
    ...destinations.map((d) => {
      const card = el("article", "dest-card");
      const header = el("div", "dest-header");
      header.append(el("span", "dest-city", d.city), el("span", "badge", `${d.recommended_days} j`));
      const list = el("ul", "highlights");
      d.highlights.forEach((h) => list.appendChild(el("li", null, h)));
      card.append(header, el("div", "dest-country", d.country), list);
      return card;
    })
  );
}

function renderBudget(budget) {
  if (!budget) {
    return emptyNote(budgetContainer, "Posez la question « budget » pour voir une estimation.");
  }
  budgetContainer.replaceChildren(
    el("div", "budget-amount", `${budget.min_amount} – ${budget.max_amount} ${budget.currency}`),
    el("p", "budget-notes", budget.notes)
  );
}

function renderItinerary(days) {
  if (!days || days.length === 0) {
    return emptyNote(itineraryContainer, "Posez la question « itinéraire » pour voir le programme.");
  }
  itineraryContainer.replaceChildren(
    ...days.map((d) => {
      const box = el("div", "day-box");
      box.appendChild(el("div", "day-title", `Jour ${d.day} — ${d.title}`));
      const list = el("ul", "day-activities");
      d.activities.forEach((a) => list.appendChild(el("li", null, a)));
      box.appendChild(list);
      return box;
    })
  );
}

function setButtonsDisabled(disabled) {
  choicesContainer.querySelectorAll("button").forEach((b) => (b.disabled = disabled));
}

async function askQuestion(question) {
  if (busy) return;
  busy = true;
  setButtonsDisabled(true);
  appendMessage(question.label, "user");
  const loading = el("div", "msg bot", "…");
  chatMessages.appendChild(loading);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question_id: question.id }),
    });
    if (!res.ok) throw new Error(`Erreur serveur (${res.status})`);
    const data = await res.json();

    loading.textContent = data.reply;
    // On ne remplace que la section correspondant à la question posée.
    if (question.id === "destinations") renderDestinations(data.destinations);
    if (question.id === "budget") renderBudget(data.estimated_budget);
    if (question.id === "itinerary") renderItinerary(data.itinerary);
  } catch (err) {
    loading.textContent = "Une erreur s'est produite lors de la connexion au serveur.";
    console.error(err);
  } finally {
    busy = false;
    setButtonsDisabled(false);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

async function init() {
  renderDestinations([]);
  renderBudget(null);
  renderItinerary([]);
  appendMessage("Bonjour ! Choisissez une question ci-dessous et je vous réponds.", "bot");

  try {
    const res = await fetch("/api/questions");
    const questions = await res.json();
    questions.forEach((q) => {
      const btn = el("button", "step-btn", q.label);
      btn.type = "button";
      btn.addEventListener("click", () => askQuestion(q));
      choicesContainer.appendChild(btn);
    });
  } catch (err) {
    appendMessage("Impossible de charger les questions. Le serveur est-il lancé ?", "bot");
    console.error(err);
  }
}

init();
