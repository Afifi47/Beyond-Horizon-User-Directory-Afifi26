const API_URL = "https://jsonplaceholder.typicode.com/users";
const FAVORITES_KEY = "beyond-horizon-favorites";
const THEME_KEY = "beyond-horizon-theme";

const elements = {
  grid: document.querySelector("#userGrid"),
  template: document.querySelector("#userCardTemplate"),
  search: document.querySelector("#searchInput"),
  cityFilter: document.querySelector("#cityFilter"),
  sort: document.querySelector("#sortSelect"),
  favoritesOnly: document.querySelector("#favoritesOnly"),
  reset: document.querySelector("#resetButton"),
  resultCount: document.querySelector("#resultCount"),
  totalUsers: document.querySelector("#totalUsers"),
  cityCount: document.querySelector("#cityCount"),
  savedCount: document.querySelector("#savedCount"),
  emptyState: document.querySelector("#emptyState"),
  dialog: document.querySelector("#profileDialog"),
  dialogClose: document.querySelector("#dialogClose"),
  dialogAvatar: document.querySelector("#dialogAvatar"),
  dialogName: document.querySelector("#dialogName"),
  dialogMeta: document.querySelector("#dialogMeta"),
  dialogEmail: document.querySelector("#dialogEmail"),
  dialogPhone: document.querySelector("#dialogPhone"),
  dialogWebsite: document.querySelector("#dialogWebsite"),
  dialogCity: document.querySelector("#dialogCity"),
  dialogAddress: document.querySelector("#dialogAddress"),
  dialogCompanyFocus: document.querySelector("#dialogCompanyFocus"),
  themeToggle: document.querySelector("#themeToggle"),
};

const state = {
  users: [],
  searchTerm: "",
  city: "all",
  sortBy: "name-asc",
  favoritesOnly: false,
  favoriteIds: readSavedFavorites(),
};

function readSavedFavorites() {
  // A user can edit localStorage manually, so this keeps bad saved data from breaking the page.
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...state.favoriteIds]));
}

function getInitials(name) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function getSearchText(user) {
  // Keep search broad enough that one input can cover the useful contact fields.
  return [
    user.name,
    user.username,
    user.email,
    user.phone,
    user.website,
    user.address.city,
    user.company.name,
    user.company.catchPhrase,
  ]
    .join(" ")
    .toLowerCase();
}

function getSecureWebsiteUrl(website) {
  const cleanWebsite = String(website).trim().replace(/^https?:\/\//i, "");
  return `https://${cleanWebsite}`;
}

function sortUsers(a, b) {
  const sortMap = {
    "name-asc": a.name.localeCompare(b.name),
    "name-desc": b.name.localeCompare(a.name),
    "city-asc": a.address.city.localeCompare(b.address.city),
    "company-asc": a.company.name.localeCompare(b.company.name),
  };

  return sortMap[state.sortBy] || 0;
}

function getVisibleUsers() {
  const searchTerm = state.searchTerm.trim().toLowerCase();

  return state.users
    .filter((user) => !searchTerm || getSearchText(user).includes(searchTerm))
    .filter((user) => state.city === "all" || user.address.city === state.city)
    .filter((user) => !state.favoritesOnly || state.favoriteIds.has(user.id))
    .sort(sortUsers);
}

function getCities() {
  const cities = state.users.map((user) => user.address.city);
  return [...new Set(cities)].sort((a, b) => a.localeCompare(b));
}

function renderCityFilter() {
  // City options come from the API data, so the filter stays correct if the data changes.
  const options = [
    new Option("All cities", "all"),
    ...getCities().map((city) => new Option(city, city)),
  ];

  elements.cityFilter.replaceChildren(...options);
  elements.cityFilter.value = state.city;
}

function renderSummary() {
  elements.totalUsers.textContent = state.users.length;
  elements.cityCount.textContent = getCities().length;
  elements.savedCount.textContent = state.favoriteIds.size;
}

function renderUsers() {
  const visibleUsers = getVisibleUsers();
  const cards = visibleUsers.map((user) => createUserCard(user));

  elements.grid.replaceChildren(...cards);
  elements.resultCount.textContent = `${visibleUsers.length} of ${state.users.length} users shown`;
  elements.emptyState.classList.toggle("hidden", visibleUsers.length > 0);
  renderSummary();
}

function createUserCard(user) {
  const card = elements.template.content.firstElementChild.cloneNode(true);
  const isFavorite = state.favoriteIds.has(user.id);

  // API values are written as text, not HTML, so profile data cannot inject markup.
  card.querySelector(".avatar").textContent = getInitials(user.name);
  card.querySelector("h3").textContent = user.name;
  card.querySelector(".username").textContent = `@${user.username}`;
  card.querySelector(".email").textContent = user.email.toLowerCase();
  card.querySelector(".city").textContent = user.address.city;
  card.querySelector(".company").textContent = user.company.name;

  const favoriteButton = card.querySelector(".favorite-button");
  favoriteButton.textContent = isFavorite ? "Saved" : "Save";
  favoriteButton.classList.toggle("is-active", isFavorite);
  favoriteButton.setAttribute("aria-label", `${isFavorite ? "Remove" : "Save"} ${user.name}`);
  favoriteButton.addEventListener("click", () => toggleFavorite(user.id));

  card.querySelector(".details-button").addEventListener("click", () => openProfile(user));

  return card;
}

function toggleFavorite(userId) {
  if (state.favoriteIds.has(userId)) {
    state.favoriteIds.delete(userId);
  } else {
    state.favoriteIds.add(userId);
  }

  saveFavorites();
  renderUsers();
}

function openProfile(user) {
  const websiteUrl = getSecureWebsiteUrl(user.website);

  // The dialog is part of the HTML already; this only fills in the selected user.
  elements.dialogAvatar.textContent = getInitials(user.name);
  elements.dialogName.textContent = user.name;
  elements.dialogMeta.textContent = `@${user.username} at ${user.company.name}`;
  elements.dialogEmail.textContent = user.email.toLowerCase();
  elements.dialogPhone.textContent = user.phone;
  elements.dialogWebsite.textContent = user.website;
  elements.dialogWebsite.href = websiteUrl;
  elements.dialogCity.textContent = user.address.city;
  elements.dialogAddress.textContent = `${user.address.suite}, ${user.address.street}`;
  elements.dialogCompanyFocus.textContent = user.company.catchPhrase;
  elements.dialog.showModal();
}

function createLoadingCard() {
  const card = document.createElement("article");
  card.className = "user-card loading-card";
  card.setAttribute("aria-hidden", "true");

  const lines = ["", "", "", ""].map(() => {
    const line = document.createElement("span");
    line.className = "loading-line";
    return line;
  });

  card.replaceChildren(...lines);
  return card;
}

function showLoadingState() {
  elements.resultCount.textContent = "Loading users...";
  elements.grid.replaceChildren(...Array.from({ length: 6 }, createLoadingCard));
}

function showLoadError(message) {
  elements.grid.replaceChildren();
  elements.emptyState.classList.remove("hidden");
  elements.emptyState.querySelector("h2").textContent = "Could not load users";
  elements.emptyState.querySelector("p").textContent = "Please check your connection and refresh the page.";
  elements.resultCount.textContent = message;
}

async function loadUsers() {
  showLoadingState();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Unable to load users.");

    state.users = await response.json();
    renderCityFilter();
    renderUsers();
  } catch (error) {
    showLoadError(error.message);
  }
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const theme = savedTheme || systemTheme;

  document.documentElement.dataset.theme = theme;
  elements.themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

function toggleTheme() {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";

  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem(THEME_KEY, nextTheme);
  elements.themeToggle.textContent = nextTheme === "dark" ? "Light mode" : "Dark mode";
}

elements.search.addEventListener("input", (event) => {
  state.searchTerm = event.target.value;
  renderUsers();
});

elements.cityFilter.addEventListener("change", (event) => {
  state.city = event.target.value;
  renderUsers();
});

elements.sort.addEventListener("change", (event) => {
  state.sortBy = event.target.value;
  renderUsers();
});

elements.favoritesOnly.addEventListener("click", () => {
  state.favoritesOnly = !state.favoritesOnly;
  elements.favoritesOnly.setAttribute("aria-pressed", String(state.favoritesOnly));
  elements.favoritesOnly.textContent = state.favoritesOnly ? "Showing saved" : "Saved only";
  renderUsers();
});

elements.reset.addEventListener("click", () => {
  state.searchTerm = "";
  state.city = "all";
  state.sortBy = "name-asc";
  state.favoritesOnly = false;

  elements.search.value = "";
  elements.cityFilter.value = state.city;
  elements.sort.value = state.sortBy;
  elements.favoritesOnly.textContent = "Saved only";
  elements.favoritesOnly.setAttribute("aria-pressed", "false");
  renderUsers();
});

elements.dialogClose.addEventListener("click", () => elements.dialog.close());
elements.dialog.addEventListener("click", (event) => {
  if (event.target === elements.dialog) elements.dialog.close();
});
elements.themeToggle.addEventListener("click", toggleTheme);

applySavedTheme();
loadUsers();
