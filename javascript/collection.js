import data from "../data/products.json" with { type: "json" };

const products = data.products;

const homeMain = document.getElementById("home_main");
const collectionMain = document.getElementById("collection_main");
const footer = document.getElementById("footer");
const searchPage = document.getElementById("search_page");

// ---------- Kolleksiya təyinatları ----------
const womenRegex = /grace|polly|take over/i;

// image: hero şəkli. Öz şəkillərinlə əvəz edə bilərsən.
const HERO_DEFAULT =
  "https://images.podos.io/u3tmk3hhtnqcdgz8g0ckjju50cmwglv71gigigetpxs44vbo.png.webp?w=1920&h=768&v=2";

const collections = {
  men: {
    title: "Men",
    heading: "Peaky Blinders Men's Clothing",
    intro:
      "Dress like a Shelby. Sharp graphics, heavyweight cotton and designs inspired by Tommy, Arthur and the Garrison regulars.",
    long: "Step into the smoky streets of 1920s Birmingham with our range of Peaky Blinders menswear. From classic t-shirts to warm hoodies and sweatshirts, every piece is made to carry the attitude of Small Heath into your everyday wardrobe.",
    image: HERO_DEFAULT,
    test: (p) => !womenRegex.test(p.name) && p.category !== "Accessories",
  },
  women: {
    title: "Women",
    heading: "Peaky Blinders Women's Clothing",
    intro:
      "Bring the grit and glamour of Small Heath to your wardrobe. Our women's collection features premium t-shirts inspired by Polly Gray and Grace Shelby.",
    long: "Step into the smoky streets of 1920s Birmingham with our exclusive range of Peaky Blinders women's clothing. This collection is designed for fans who love the strength, style and swagger of the women who run Small Heath, in soft fabrics and a flattering fit.",
    image:
      "https://images.podos.io/pawws9nprrlzhvo14hsqb0vhyrej7vdqs67brzw75ysgylct.jpeg.webp?w=480&h=492&z=1.1&fx=0.49717031408255&fy=0.49028357138326&v=2",
    test: (p) => womenRegex.test(p.name),
  },
  tshirts: {
    title: "T-Shirts",
    heading: "Peaky Blinders T-Shirts",
    intro: "Official Peaky Blinders t-shirts in classic and oversized fits.",
    long: "From the Garrison to Shelby Company Ltd, our t-shirts bring the look of the series to every day. Soft organic cotton, bold prints and sizes for everyone.",
    image: HERO_DEFAULT,
    test: (p) => p.category === "T-shirts",
  },
  sweatshirts: {
    title: "Sweatshirts & Hoodies",
    heading: "Peaky Blinders Sweatshirts & Hoodies",
    intro: "Warm, heavyweight hoodies and sweatshirts straight from the Garrison Tailors.",
    long: "Built for cold Birmingham nights. Our hoodies and sweatshirts feature the series' most iconic emblems, quotes and characters.",
    image: HERO_DEFAULT,
    test: (p) => p.category === "Hoodies & Sweatshirts",
  },
  oversized: {
    title: "Oversized",
    heading: "Peaky Blinders Oversized Collection",
    intro: "A relaxed, boxy fit with the same Peaky Blinders attitude.",
    long: "Our oversized collection is cut roomy through the body and shoulders for a modern streetwear look with a 1920s edge.",
    image: HERO_DEFAULT,
    test: (p) => /oversize/i.test(p.name),
  },
  accessories: {
    title: "Accessories",
    heading: "Peaky Blinders Accessories",
    intro: "Tote bags, enamel mugs and more for the true fan.",
    long: "Finish the look with official Peaky Blinders accessories, from everyday tote bags to enamel mugs worthy of the Garrison bar.",
    image: HERO_DEFAULT,
    test: (p) => p.category === "Accessories",
  },
};

// ---------- Köməkçi funksiyalar ----------
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL", "XXXXXL", "3XL", "4XL", "5XL"];

function sizeRank(size) {
  const i = SIZE_ORDER.indexOf(size);
  if (i >= 0) return i;
  const n = parseFloat(size);
  if (!Number.isNaN(n)) return 100 + n;
  return 200;
}

// "Navy" və "Navy Blue" eyni rəng sayılsın
function normColour(name) {
  return name === "Navy" ? "Navy Blue" : name;
}

function getSizes(p) {
  return p.variants.flatMap((v) => v.sizes.map((s) => s.size));
}

function getColours(p) {
  return p.variants.map((v) => normColour(v.color));
}

// ---------- State ----------
let currentKey = null;
let currentList = [];
const filters = { type: "", size: "", colour: "", sort: "recommended" };

// ---------- Render ----------
function selectBox(label, name, options) {
  return `
    <label class="relative block">
      <span class="absolute -top-2.5 left-3 bg-white px-1 text-xs text-gray-500">${label}</span>
      <select
        data-filter="${name}"
        class="h-[64px] w-full cursor-pointer appearance-none border border-gray-200 bg-white px-5 pr-12 text-base text-gray-600 outline-none sm:h-[76px] sm:text-lg"
      >
        ${options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}
      </select>
      <i class="fa-solid fa-caret-down pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-black"></i>
    </label>`;
}

function buildShell(collection, list) {
  const types = [...new Set(list.map((p) => p.category))];
  const sizes = [...new Set(list.flatMap(getSizes))].sort((a, b) => sizeRank(a) - sizeRank(b));
  const colours = [...new Set(list.flatMap(getColours))].sort();

  collectionMain.innerHTML = `
    <nav class="mb-4 text-sm text-gray-500">
      <a href="#" id="crumb_home" class="hover:underline">Peaky Blinders | Official Merchandise</a>
      <span class="mx-2">&gt;</span>
      <span>${esc(collection.heading)}</span>
    </nav>

    <!-- Hero -->
    <section class="relative h-[260px] overflow-hidden rounded-2xl sm:h-[450px]">
      <img src="${collection.image}" alt="${esc(collection.heading)}" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-black/40"></div>
      <div class="absolute bottom-6 left-6 right-6 text-white sm:bottom-10 sm:left-16 sm:right-16">
        <h1 class="mb-3 text-3xl font-bold sm:text-5xl">${esc(collection.heading)}</h1>
        <p class="max-w-[1100px] text-sm font-bold leading-7 sm:text-lg sm:leading-8">${esc(collection.intro)}</p>
      </div>
    </section>

    <!-- Uzun təsvir (açılıb-bağlanan) -->
    <div class="mt-3 flex items-center gap-2 px-1 text-base">
      <p id="desc_text" class="min-w-0 flex-1 truncate">${esc(collection.long)}</p>
      <button type="button" id="desc_toggle" aria-label="Toggle description" class="cursor-pointer">
        <i id="desc_icon" class="fa-solid fa-caret-down transition-transform"></i>
      </button>
    </div>

    <!-- Filters -->
    <section class="mt-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
      <div class="flex shrink-0 items-center gap-4 text-xl font-bold lg:pr-2">
        <i class="fa-solid fa-sliders text-2xl"></i>
        <span>Filters</span>
      </div>
      <div class="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        ${selectBox("Types", "type", [["", "All types"], ...types.map((t) => [t, t])])}
        ${selectBox("Sizes", "size", [["", "All sizes"], ...sizes.map((s) => [s, s])])}
        ${selectBox("Colours", "colour", [["", "All colours"], ...colours.map((c) => [c, c])])}
        ${selectBox("Sort By", "sort", [
          ["recommended", "Recommended"],
          ["price-asc", "Price: low to high"],
          ["price-desc", "Price: high to low"],
          ["name", "Name: A to Z"],
        ])}
      </div>
    </section>

    <p id="result_count" class="mt-6 text-sm text-gray-500"></p>
    <div id="collection_grid" class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4"></div>
  `;
}

function applyFilters() {
  let list = currentList.filter((p) => {
    if (filters.type && p.category !== filters.type) return false;
    if (filters.size && !getSizes(p).includes(filters.size)) return false;
    if (filters.colour && !getColours(p).includes(filters.colour)) return false;
    return true;
  });

  if (filters.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  else if (filters.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  else if (filters.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));

  return list;
}

function renderGrid() {
  const list = applyFilters();
  const grid = document.getElementById("collection_grid");
  const count = document.getElementById("result_count");

  count.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;

  if (list.length === 0) {
    grid.innerHTML = `<p class="col-span-full py-10 text-center text-gray-500">No products match these filters.</p>`;
    return;
  }

  grid.innerHTML = list
    .map((item) => {
      const dots = [...new Map(item.variants.map((v) => [normColour(v.color), v.colorHex])).entries()]
        .map(
          ([name, hex]) =>
            `<span title="${esc(name)}" class="inline-block h-4 w-4 rounded-full border border-gray-300" style="background:${esc(hex)}"></span>`
        )
        .join("");

      const price = item.originalPrice
        ? `<span class="font-bold text-red-700">£${Number(item.price).toFixed(2)}</span>
           <span class="ml-2 text-gray-500 line-through">£${Number(item.originalPrice).toFixed(2)}</span>`
        : `<span>£${Number(item.price).toFixed(2)}</span>`;

      return `
        <div>
          <div class="relative">
            <img src="${item.image}" alt="${esc(item.name)}" class="block w-full" loading="lazy" />
            <button
              type="button"
              data-id="${esc(item.id)}"
              aria-label="Add to bag"
              class="absolute bottom-3 right-3 h-10 w-10 cursor-pointer rounded-full bg-white shadow-lg"
            >+</button>
          </div>
          <h2 class="mt-2 text-base font-bold">${esc(item.name)}</h2>
          <p class="mt-1">${price}</p>
          <div class="mt-2 flex flex-wrap gap-1.5">${dots}</div>
        </div>`;
    })
    .join("");
}

// ---------- Naviqasiya ----------
function showHome() {
  collectionMain.classList.add("hidden");
  homeMain.classList.remove("hidden");
  footer.classList.remove("hidden");
  window.scrollTo(0, 0);
}

function showCollection(key) {
  const collection = collections[key];
  if (!collection) return;

  currentKey = key;
  currentList = products.filter(collection.test);
  filters.type = "";
  filters.size = "";
  filters.colour = "";
  filters.sort = "recommended";

  buildShell(collection, currentList);
  renderGrid();

  homeMain.classList.add("hidden");
  searchPage?.classList.add("hidden");
  collectionMain.classList.remove("hidden");
  footer.classList.add("hidden"); // footer gizlənir
  document.getElementById("mobile_menu")?.classList.add("hidden");
  window.scrollTo(0, 0);
}

// ---------- Səbət ----------
function add(id) {
  const basket = JSON.parse(localStorage.getItem("basket") || "[]");
  const item = basket.find((b) => b.id === id);

  if (item) {
    item.quantity = Math.min(item.quantity + 1, 10); // basket-də select 1-10
  } else {
    basket.push({ id, quantity: 1 });
  }

  localStorage.setItem("basket", JSON.stringify(basket));

  const count = basket.reduce((sum, b) => sum + b.quantity, 0);
  document.querySelectorAll("#cart_count").forEach((el) => (el.textContent = count));
}

// ---------- Event-lər ----------
collectionMain.addEventListener("click", (e) => {
  const addBtn = e.target.closest("button[data-id]");
  if (addBtn) {
    add(addBtn.dataset.id);
    return;
  }

  if (e.target.closest("#desc_toggle")) {
    const text = document.getElementById("desc_text");
    const icon = document.getElementById("desc_icon");
    text.classList.toggle("truncate");
    icon.classList.toggle("rotate-180");
    return;
  }

  if (e.target.closest("#crumb_home")) {
    e.preventDefault();
    showHome();
  }
});

collectionMain.addEventListener("change", (e) => {
  const select = e.target.closest("select[data-filter]");
  if (!select) return;
  filters[select.dataset.filter] = select.value;
  renderGrid();
});

document.querySelectorAll("[data-collection]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showCollection(link.dataset.collection);
  });
});

document.getElementById("header_logo").addEventListener("click", showHome);
