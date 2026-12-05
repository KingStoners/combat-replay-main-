
let fights = [];
let category = "all";

const list = document.getElementById("fight-list");
const search = document.getElementById("search");

async function loadFights() {
  try {
    const response = await fetch("data/fights.json");

    if (!response.ok) throw new Error("Loading failed");

    fights = await response.json();
    renderFights();

  } catch (error) {
    list.textContent = "Unable to load fights.";
  }
}

function renderFights() {
  const query = search.value.toLowerCase();

  const filtered = fights.filter(f => {
    const matchesCategory =
      category === "all" || f.category === category;

    const text = [
      f.title, f.event, f.promotion
    ].join(" ").toLowerCase();

    return f.approved !== false &&
      matchesCategory &&
      text.includes(query);
  });

  list.innerHTML = "";

  if (!filtered.length) {
    list.textContent = "No fights found.";
    return;
  }

  filtered.forEach(f => {
    const card = document.createElement("article");
    card.className = "fight";

    const img = document.createElement("img");
    img.src = f.thumbnail || "";
    img.alt = f.title;

    const info = document.createElement("div");
    info.className = "fight-info";

    const tag = document.createElement("div");
    tag.className = "tag";
    tag.textContent = f.category;

    const title = document.createElement("h3");
    title.textContent = f.title;

    const details = document.createElement("p");
    details.textContent =
      `${f.promotion} · ${f.event} · ${f.date}`;

    info.append(tag, title, details);
    card.append(img, info);

    card.addEventListener("click", () => playFight(f));

    list.appendChild(card);
  });
}

function playFight(f) {
  const player = document.getElementById("player");
  const video = document.getElementById("video");

  document.getElementById("player-title").textContent =
    f.title;

  const message = document.getElementById("player-message");
  const link = document.getElementById("original-link");

  video.src = "";

  if (f.embedUrl) {
    try {
      const url = new URL(f.embedUrl);

      if (url.protocol === "https:") {
        video.src = url.href;
        message.textContent = "Embedded video player";
      } else {
        message.textContent = "Use the original website.";
      }
    } catch {
      message.textContent = "Use the original website.";
    }
  } else {
    message.textContent = "Watch on the original website.";
  }

  link.href = f.url || "#";
  player.classList.remove("hidden");
  player.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("close-player")
  .addEventListener("click", () => {
    document.getElementById("video").src = "";
    document.getElementById("player")
      .classList.add("hidden");
  });

search.addEventListener("input", renderFights);

document.querySelectorAll("[data-category]")
  .forEach(button => {
    button.addEventListener("click", () => {
      category = button.dataset.category;

      document.querySelectorAll("[data-category]")
        .forEach(b => b.classList.remove("active"));

      button.classList.add("active");
      renderFights();
    });
  });

loadFights();
