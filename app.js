const STORAGE_KEY = "imoveis_ja_listings_v1";

const seedListings = [
  {
    id: crypto.randomUUID(),
    dealType: "aluguel",
    title: "Apartamento mobiliado perto do metrô",
    price: 2800,
    location: "São Paulo / Vila Mariana",
    bedrooms: 2,
    bathrooms: 1,
    area: 65,
    description: "Imóvel com varanda, vaga de garagem e condomínio com academia."
  },
  {
    id: crypto.randomUUID(),
    dealType: "venda",
    title: "Casa com piscina em condomínio",
    price: 780000,
    location: "Campinas / Barão Geraldo",
    bedrooms: 3,
    bathrooms: 3,
    area: 220,
    description: "Casa ampla com quintal, churrasqueira e escritório."
  }
];

const listingForm = document.querySelector("#listing-form");
const listingsContainer = document.querySelector("#listings");
const listingTemplate = document.querySelector("#listing-template");
const listingCount = document.querySelector("#listing-count");

const filterType = document.querySelector("#filter-type");
const filterMinPrice = document.querySelector("#filter-min-price");
const filterMaxPrice = document.querySelector("#filter-max-price");
const filterQuery = document.querySelector("#filter-query");
const clearFiltersBtn = document.querySelector("#clear-filters");

let listings = loadListings();

function loadListings() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedListings));
    return [...seedListings];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seedListings];
  } catch {
    return [...seedListings];
  }
}

function saveListings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  }).format(value);
}

function getActiveFilters() {
  return {
    type: filterType.value,
    minPrice: filterMinPrice.value ? Number(filterMinPrice.value) : null,
    maxPrice: filterMaxPrice.value ? Number(filterMaxPrice.value) : null,
    query: filterQuery.value.trim().toLowerCase()
  };
}

function applyFilters(items, filters) {
  return items.filter((item) => {
    const byType = filters.type === "todos" || item.dealType === filters.type;
    const byMin = filters.minPrice === null || item.price >= filters.minPrice;
    const byMax = filters.maxPrice === null || item.price <= filters.maxPrice;
    const searchable = `${item.title} ${item.location} ${item.description}`.toLowerCase();
    const byQuery = !filters.query || searchable.includes(filters.query);
    return byType && byMin && byMax && byQuery;
  });
}

function renderListings() {
  const filters = getActiveFilters();
  const filtered = applyFilters(listings, filters);
  listingsContainer.innerHTML = "";

  if (!filtered.length) {
    listingsContainer.innerHTML = "<p>Nenhum anúncio encontrado com os filtros atuais.</p>";
    listingCount.textContent = "0 resultados";
    return;
  }

  filtered.forEach((listing) => {
    const node = listingTemplate.content.cloneNode(true);
    node.querySelector(".badge").textContent = listing.dealType;
    node.querySelector(".badge").classList.toggle("venda", listing.dealType === "venda");
    node.querySelector(".title").textContent = listing.title;
    node.querySelector(".price").textContent = formatCurrency(listing.price);
    node.querySelector(".meta").textContent =
      `${listing.location} • ${listing.bedrooms} quarto(s) • ${listing.bathrooms} banheiro(s) • ${listing.area}m²`;
    node.querySelector(".description").textContent = listing.description;
    node.querySelector(".remove-btn").addEventListener("click", () => {
      listings = listings.filter((current) => current.id !== listing.id);
      saveListings();
      renderListings();
    });
    listingsContainer.appendChild(node);
  });

  listingCount.textContent = `${filtered.length} resultado(s)`;
}

function parseFormData(form) {
  const data = new FormData(form);
  return {
    id: crypto.randomUUID(),
    dealType: String(data.get("dealType")),
    title: String(data.get("title")).trim(),
    price: Number(data.get("price")),
    location: String(data.get("location")).trim(),
    bedrooms: Number(data.get("bedrooms")),
    bathrooms: Number(data.get("bathrooms")),
    area: Number(data.get("area")),
    description: String(data.get("description")).trim()
  };
}

listingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newListing = parseFormData(listingForm);
  listings.unshift(newListing);
  saveListings();
  listingForm.reset();
  renderListings();
});

[filterType, filterMinPrice, filterMaxPrice, filterQuery].forEach((input) => {
  input.addEventListener("input", renderListings);
});

clearFiltersBtn.addEventListener("click", () => {
  filterType.value = "todos";
  filterMinPrice.value = "";
  filterMaxPrice.value = "";
  filterQuery.value = "";
  renderListings();
});

renderListings();
