const grid = document.querySelector("#brochure-grid");
const searchInput = document.querySelector("#search");
const regionFilter = document.querySelector("#region-filter");
const resultsCount = document.querySelector("#results-count");
const clearFilters = document.querySelector("#clear-filters");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#brochure-dialog");
const dialogContent = document.querySelector("#dialog-content");
const closeDialog = document.querySelector(".dialog-close");

let brochures = [];

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function renderCard(brochure) {
  const article = createElement("article", "brochure-card");
  const art = createElement("div", `card-art ${brochure.theme}`);
  const artLabel = createElement("span", "card-art-label", brochure.town);
  art.append(artLabel);

  const body = createElement("div", "card-body");
  const meta = createElement("div", "card-meta");
  meta.append(
    createElement("span", "", brochure.region),
    createElement("span", "", brochure.season)
  );
  const title = createElement("h3", "card-title", brochure.title);
  const description = createElement("p", "card-description", brochure.description);
  const tags = createElement("div", "card-tags");
  brochure.topics.forEach((topic) => tags.append(createElement("span", "tag", topic)));
  const button = createElement("button", "card-button");
  button.type = "button";
  button.append(document.createTextNode("Explore this town"));
  button.append(createElement("span", "", "→"));
  button.addEventListener("click", () => openBrochure(brochure));

  body.append(meta, title, description, tags, button);
  article.append(art, body);
  return article;
}

function renderBrochures() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const region = regionFilter.value;
  const filtered = brochures.filter((brochure) => {
    const searchable = [
      brochure.title,
      brochure.town,
      brochure.region,
      brochure.description,
      ...brochure.topics
    ].join(" ").toLocaleLowerCase();
    return (!query || searchable.includes(query)) && (!region || brochure.region === region);
  });

  grid.replaceChildren(...filtered.map(renderCard));
  resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "place" : "places"} to explore`;
  emptyState.hidden = filtered.length !== 0;
  clearFilters.hidden = !query && !region;
}

function openBrochure(brochure) {
  dialogContent.replaceChildren();

  const hero = createElement("div", `dialog-hero ${brochure.theme}`);
  const title = createElement("h2", "", brochure.title);
  title.id = "dialog-title";
  hero.append(createElement("span", "card-art-label", `${brochure.town} · ${brochure.region}`), title);

  const content = createElement("div", "dialog-content");
  content.append(createElement("p", "dialog-description", brochure.description));
  content.append(createElement("h3", "dialog-subheading", "Go straight to the local"));

  const businessList = createElement("div", "business-list");
  brochure.businesses.forEach((business) => {
    const link = createElement("a", "business-link");
    link.href = business.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const copy = document.createElement("span");
    copy.append(
      createElement("strong", "", business.name),
      createElement("small", "", business.description)
    );
    link.append(copy, createElement("span", "business-arrow", "↗"));
    businessList.append(link);
  });

  content.append(businessList);
  dialogContent.append(hero, content);
  dialog.showModal();
  closeDialog.focus();
}

function populateRegions() {
  const regions = [...new Set(brochures.map((brochure) => brochure.region))].sort();
  regions.forEach((region) => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    regionFilter.append(option);
  });
}

searchInput.addEventListener("input", renderBrochures);
regionFilter.addEventListener("change", renderBrochures);
clearFilters.addEventListener("click", () => {
  searchInput.value = "";
  regionFilter.value = "";
  renderBrochures();
  searchInput.focus();
});
closeDialog.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

async function loadBrochures() {
  try {
    const response = await fetch("./brochures.json");
    if (!response.ok) throw new Error(`Could not load brochure catalogue (${response.status}).`);
    brochures = await response.json();
    populateRegions();
    renderBrochures();
  } catch (error) {
    resultsCount.textContent = "The brochure catalogue could not be loaded.";
    console.error(error);
  }
}

loadBrochures();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => console.error("Offline support could not be enabled.", error));
  });
}
