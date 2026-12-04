import data from "../data/products.json" with { type: "json" };

const products = data.products;
const byId = new Map(products.map((p) => [p.id, p]));

// ---------- Görünüşlər (views) ----------
const views = {
  home: document.getElementById("home_main"),
  collection: document.getElementById("collection_main"),
  basket: document.getElementById("basket_main"),
};
const searchPage = document.getElementById("search_page");

function showView(name) {
  Object.entries(views).forEach(([key, el]) => el.classList.toggle("hidden", key !== name));
  searchPage?.classList.add("hidden");
  document.getElementById("mobile_menu")?.classList.add("hidden");
  window.scrollTo(0, 0);
}

// ---------- Ümumi köməkçilər ----------
const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const money = (n) => `£${Number(n).toFixed(2)}`;

// ---------- Səbət (localStorage) ----------
// Format: [{ id, quantity }]
const MAX_QTY = 10;

function getBasket() {
  let raw = [];
  try {
    raw = JSON.parse(localStorage.getItem("basket") || "[]");
  } catch {
    raw = [];
  }

  // eyni məhsul bir neçə dəfə varsa (köhnə format) birləşdirilir
  const basket = [];
  raw.forEach((item) => {
    const existing = basket.find((b) => b.id === item.id);
    const qty = item.quantity || 1;
    if (existing) existing.quantity = Math.min(existing.quantity + qty, MAX_QTY);
    else basket.push({ id: item.id, quantity: Math.min(qty, MAX_QTY) });
  });
  return basket;
}

function saveBasket(basket) {
  localStorage.setItem("basket", JSON.stringify(basket));
}

function updateCartCount() {
  const count = getBasket().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("#cart_count").forEach((el) => (el.textContent = count));
}

function addToBasket(id) {
  const basket = getBasket();
  const item = basket.find((b) => b.id === id);

  if (item) item.quantity = Math.min(item.quantity + 1, MAX_QTY);
  else basket.push({ id, quantity: 1 });

  saveBasket(basket);
  updateCartCount();
}

// =====================================================
//  KOLLEKSİYALAR
// =====================================================
const collectionMain = views.collection;
const womenRegex = /grace|polly|take over/i;

const HERO_DEFAULT =
  "https://images.podos.io/u3tmk3hhtnqcdgz8g0ckjju50cmwglv71gigigetpxs44vbo.png.webp?w=1920&h=768&v=2";

const collections = {
  men: {
    heading: "Peaky Blinders Men's Clothing",
    intro:
      "Dress like a Shelby. Sharp graphics, heavyweight cotton and designs inspired by Tommy, Arthur and the Garrison regulars.",
    long: "Step into the smoky streets of 1920s Birmingham with our range of Peaky Blinders menswear. From classic t-shirts to warm hoodies and sweatshirts, every piece is made to carry the attitude of Small Heath into your everyday wardrobe.",
    image: HERO_DEFAULT,
    test: (p) => !womenRegex.test(p.name) && p.category !== "Accessories",
  },
  women: {
    heading: "Peaky Blinders Women's Clothing",
    intro:
      "Bring the grit and glamour of Small Heath to your wardrobe. Our women's collection features premium t-shirts inspired by Polly Gray and Grace Shelby.",
    long: "Step into the smoky streets of 1920s Birmingham with our exclusive range of Peaky Blinders women's clothing. This collection is designed for fans who love the strength, style and swagger of the women who run Small Heath, in soft fabrics and a flattering fit.",
    image:
      "https://images.podos.io/pawws9nprrlzhvo14hsqb0vhyrej7vdqs67brzw75ysgylct.jpeg.webp?w=480&h=492&z=1.1&fx=0.49717031408255&fy=0.49028357138326&v=2",
    test: (p) => womenRegex.test(p.name),
  },
  tshirts: {
    heading: "Peaky Blinders T-Shirts",
    intro: "Official Peaky Blinders t-shirts in classic and oversized fits.",
    long: "From the Garrison to Shelby Company Ltd, our t-shirts bring the look of the series to every day. Soft organic cotton, bold prints and sizes for everyone.",
    image: HERO_DEFAULT,
    test: (p) => p.category === "T-shirts",
  },
  sweatshirts: {
    heading: "Peaky Blinders Sweatshirts & Hoodies",
    intro: "Warm, heavyweight hoodies and sweatshirts straight from the Garrison Tailors.",
    long: "Built for cold Birmingham nights. Our hoodies and sweatshirts feature the series' most iconic emblems, quotes and characters.",
    image: HERO_DEFAULT,
    test: (p) => p.category === "Hoodies & Sweatshirts",
  },
  oversized: {
    heading: "Peaky Blinders Oversized Collection",
    intro: "A relaxed, boxy fit with the same Peaky Blinders attitude.",
    long: "Our oversized collection is cut roomy through the body and shoulders for a modern streetwear look with a 1920s edge.",
    image: HERO_DEFAULT,
    test: (p) => /oversize/i.test(p.name),
  },
  accessories: {
    heading: "Peaky Blinders Accessories",
    intro: "Tote bags, enamel mugs and more for the true fan.",
    long: "Finish the look with official Peaky Blinders accessories, from everyday tote bags to enamel mugs worthy of the Garrison bar.",
    image: HERO_DEFAULT,
    test: (p) => p.category === "Accessories",
  },
};

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL", "XXXXXL", "3XL", "4XL", "5XL"];

function sizeRank(size) {
  const i = SIZE_ORDER.indexOf(size);
  if (i >= 0) return i;
  const n = parseFloat(size);
  if (!Number.isNaN(n)) return 100 + n;
  return 200;
}

const normColour = (name) => (name === "Navy" ? "Navy Blue" : name);
const getSizes = (p) => p.variants.flatMap((v) => v.sizes.map((s) => s.size));
const getColours = (p) => p.variants.map((v) => normColour(v.color));

let currentList = [];
const filters = { type: "", size: "", colour: "", sort: "recommended" };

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

function buildCollectionShell(collection, list) {
  const types = [...new Set(list.map((p) => p.category))];
  const sizes = [...new Set(list.flatMap(getSizes))].sort((a, b) => sizeRank(a) - sizeRank(b));
  const colours = [...new Set(list.flatMap(getColours))].sort();

  collectionMain.innerHTML = `
    <nav class="mb-4 text-sm text-gray-500">
      <a href="#" data-view="home" class="hover:underline">Peaky Blinders | Official Merchandise</a>
      <span class="mx-2">&gt;</span>
      <span>${esc(collection.heading)}</span>
    </nav>

    <section class="relative h-[260px] overflow-hidden rounded-2xl sm:h-[450px]">
      <img src="${collection.image}" alt="${esc(collection.heading)}" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-black/40"></div>
      <div class="absolute bottom-6 left-6 right-6 text-white sm:bottom-10 sm:left-16 sm:right-16">
        <h1 class="mb-3 text-3xl font-bold sm:text-5xl">${esc(collection.heading)}</h1>
        <p class="max-w-[1100px] text-sm font-bold leading-7 sm:text-lg sm:leading-8">${esc(collection.intro)}</p>
      </div>
    </section>

    <div class="mt-3 flex items-center gap-2 px-1 text-base">
      <p id="desc_text" class="min-w-0 flex-1 truncate">${esc(collection.long)}</p>
      <button type="button" id="desc_toggle" aria-label="Toggle description" class="cursor-pointer">
        <i id="desc_icon" class="fa-solid fa-caret-down transition-transform"></i>
      </button>
    </div>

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
      const price = item.originalPrice
        ? `<span class="font-bold text-red-700">${money(item.price)}</span>
           <span class="ml-2 text-gray-500 line-through">${money(item.originalPrice)}</span>`
        : `<span>${money(item.price)}</span>`;

      return `
        <div>
          <div class="relative">
            <img src="${item.image}" alt="${esc(item.name)}" class="block w-full" loading="lazy" />
            <button
              type="button"
              data-add="${esc(item.id)}"
              aria-label="Add to bag"
              class="absolute bottom-3 right-3 h-10 w-10 cursor-pointer rounded-full bg-white shadow-lg"
            >+</button>
          </div>
          <h2 class="mt-2 text-base font-bold">${esc(item.name)}</h2>
          <p class="mt-1">${price}</p>
        </div>`;
    })
    .join("");
}

function showCollection(key) {
  const collection = collections[key];
  if (!collection) return showHome();

  currentList = products.filter(collection.test);
  filters.type = "";
  filters.size = "";
  filters.colour = "";
  filters.sort = "recommended";

  buildCollectionShell(collection, currentList);
  renderGrid();
  showView("collection");
}

collectionMain.addEventListener("click", (e) => {
  if (e.target.closest("#desc_toggle")) {
    document.getElementById("desc_text").classList.toggle("truncate");
    document.getElementById("desc_icon").classList.toggle("rotate-180");
  }
});

collectionMain.addEventListener("change", (e) => {
  const select = e.target.closest("select[data-filter]");
  if (!select) return;
  filters[select.dataset.filter] = select.value;
  renderGrid();
});

// =====================================================
//  SƏBƏT SƏHİFƏSİ
// =====================================================
const basketMain = views.basket;

function renderBasket() {
  const basket = getBasket();
  let subtotal = 0;
  let visibleCount = 0;

  const itemsHTML = basket
    .map((line, index) => {
      const product = byId.get(line.id);
      if (!product) return "";

      visibleCount++;
      const unit = product.price;
      subtotal += unit * line.quantity;

      const variantText = esc(product.category);

      const options = Array.from({ length: MAX_QTY }, (_, i) => i + 1)
        .map((q) => `<option value="${q}" ${q === line.quantity ? "selected" : ""}>${q}</option>`)
        .join("");

      return `
        <article class="grid grid-cols-[96px_minmax(0,1fr)] gap-x-4 gap-y-3 py-5 sm:grid-cols-[170px_minmax(0,1fr)_150px] sm:gap-x-6 sm:py-6">
          <img src="${product.image}" alt="${esc(product.name)}" class="h-[130px] w-full object-contain sm:h-[170px]" />

          <div class="min-w-0 self-start pt-2">
            <h2 class="text-base font-bold leading-6 sm:text-lg">${esc(product.name)}</h2>
            <p class="mt-3 text-sm sm:text-base">${variantText}</p>
            <p class="mt-3 flex items-center gap-3">
              <i class="fa-solid fa-tag -scale-x-100"></i>
              <span>${money(unit)}</span>
            </p>
          </div>

          <div class="col-start-2 flex items-center gap-5 sm:col-start-3 sm:row-start-1 sm:flex-col sm:items-start sm:gap-4">
            <label class="relative block w-[112px]">
              <span class="absolute -top-2.5 left-3 bg-white px-1 text-xs text-gray-500">Quantity</span>
              <select data-qty="${index}" class="h-[76px] w-full cursor-pointer appearance-none border border-gray-200 bg-white px-4 text-lg outline-none">
                ${options}
              </select>
              <i class="fa-solid fa-caret-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"></i>
            </label>

            <button type="button" data-remove="${index}" class="flex cursor-pointer items-center gap-2 text-base">
              <i class="fa-regular fa-trash-can"></i> Remove
            </button>
          </div>
        </article>`;
    })
    .join("");

  basketMain.innerHTML = `
    <div class="grid w-full grid-cols-1 items-start font-mono text-black lg:grid-cols-[minmax(0,2fr)_minmax(320px,0.9fr)]">
      <section class="px-5 py-8 sm:px-8 lg:px-[118px]">
        <h1 class="mb-6 text-3xl font-bold">Bag</h1>
        ${
          visibleCount
            ? itemsHTML
            : `<p class="py-6">Your bag is empty. <a href="#" data-collection="men" class="underline">Continue shopping</a></p>`
        }
      </section>

      <aside class="min-h-[calc(100vh-120px)] bg-[#f2f2f2] px-5 py-8 sm:px-8 lg:px-6 xl:px-8">
        <h2 class="mb-10 text-3xl font-bold">Checkout</h2>

        <button type="button" id="coupon_toggle" class="flex w-full cursor-pointer items-center justify-between text-lg font-bold">
          <span>Add a coupon code</span>
          <i id="coupon_icon" class="fa-solid fa-chevron-up"></i>
        </button>
        <div id="coupon_body" class="mt-4">
          <div class="flex gap-3">
            <input id="coupon_input" type="text" placeholder="Gift card or coupon code"
              class="h-[72px] min-w-0 flex-1 border border-gray-200 bg-white px-5 text-lg outline-none" />
            <button type="button" id="coupon_apply"
              class="h-[72px] cursor-pointer border border-black bg-white px-6 text-lg font-bold">Apply</button>
          </div>
          <p id="coupon_msg" class="mt-2 text-sm text-red-700"></p>
        </div>

        <div class="mt-8 flex justify-between gap-4 text-2xl font-bold">
          <span>Subtotal</span>
          <span id="subtotal">${money(subtotal)}</span>
        </div>

        <button type="button" class="mt-8 flex h-[72px] w-full cursor-pointer items-center justify-center bg-gray-200 text-3xl font-extrabold italic">
          <span class="text-[#003087]">Pay</span><span class="text-[#009cde]">Pal</span>
        </button>

        <div class="my-6 flex items-center gap-4">
          <span class="h-px flex-1 bg-gray-300"></span><span class="text-lg">or</span><span class="h-px flex-1 bg-gray-300"></span>
        </div>

        <button type="button" class="h-[72px] w-full cursor-pointer bg-[#253646] text-lg font-bold text-white">Pay by Card</button>

        <h3 class="mb-6 mt-16 text-2xl font-bold">Quick help</h3>
        <ul class="space-y-5 text-lg font-bold">
          <li class="flex items-center gap-5"><i class="fa-regular fa-circle-info"></i> Easy returns &amp; exchanges</li>
          <li class="flex items-center gap-5"><i class="fa-regular fa-circle-info"></i> Free UK shipping over £50</li>
          <li class="flex items-center gap-5"><i class="fa-regular fa-circle-info"></i> Worldwide shipping available</li>
        </ul>
      </aside>
    </div>`;

  updateCartCount();
}

function showBasket() {
  renderBasket();
  showView("basket");
}

basketMain.addEventListener("change", (e) => {
  const select = e.target.closest("select[data-qty]");
  if (!select) return;

  const basket = getBasket();
  const line = basket[Number(select.dataset.qty)];
  if (line) line.quantity = Number(select.value);
  saveBasket(basket);
  renderBasket();
});

basketMain.addEventListener("click", (e) => {
  const removeBtn = e.target.closest("button[data-remove]");
  if (removeBtn) {
    const basket = getBasket();
    basket.splice(Number(removeBtn.dataset.remove), 1);
    saveBasket(basket);
    renderBasket();
    return;
  }

  if (e.target.closest("#coupon_toggle")) {
    document.getElementById("coupon_body").classList.toggle("hidden");
    document.getElementById("coupon_icon").classList.toggle("rotate-180");
    return;
  }

  if (e.target.closest("#coupon_apply")) {
    const code = document.getElementById("coupon_input").value.trim();
    document.getElementById("coupon_msg").textContent = code ? "This code is not valid." : "Please enter a code.";
  }
});

// =====================================================
//  YÖNLƏNDİRMƏ (hash ilə: #women, #basket ...)
// =====================================================
function showHome() {
  showView("home");
}

function route() {
  const key = location.hash.slice(1);
  if (key === "basket") showBasket();
  else if (collections[key]) showCollection(key);
  else showHome();
}

function navigate(key) {
  const target = key === "home" ? "" : key;

  if (location.hash.slice(1) === target) {
    route();
    return;
  }

  if (target === "") {
    history.pushState(null, "", location.pathname + location.search); // hashchange işə düşmür
    route();
  } else {
    location.hash = target;
  }
}

window.addEventListener("hashchange", route);

document.addEventListener("click", (e) => {
  // Kartdakı "+" düyməsi: məhsulu birbaşa səbətə atır
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    addToBasket(addBtn.dataset.add);
    return;
  }

  // Naviqasiya linkləri / düymələri
  const nav = e.target.closest("[data-collection],[data-view]");
  if (nav) {
    e.preventDefault();
    navigate(nav.dataset.collection || nav.dataset.view);
  }
}, true); // capture: başqa skriptlər stopPropagation etsə belə işləsin

document.getElementById("header_logo").addEventListener("click", () => navigate("home"));

updateCartCount();
route();
