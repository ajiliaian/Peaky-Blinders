import data from "../data/products.json" with { type: "json" };

const products = data.products;
const container = document.getElementById("products_container");
const search = document.getElementById("search_input");
const categoryFilter = document.getElementById("category_filter");
const cartCount = document.getElementById("cart_count");

const womenNames = [
  "take over t-shirt",
  "peaky blinders stables t-shirt",
  "the streets belong to us t-shirt",
  "peaky blinders grace t-shirt",
];
function showCartCount() {
  const basket = JSON.parse(localStorage.getItem("basket") || "[]");
  const count = basket.reduce(function (sum, item) {
    return sum + item.quantity;
  }, 0);

  document.querySelectorAll("#cart_count").forEach(function (badge) {
    badge.textContent = count;
  });
}
const womenProducts = products.filter(function (item) {
  return womenNames.includes(item.name.toLowerCase());
});

const categories = [...new Set(womenProducts.map(function (item) {
  return item.category;
}))];

categories.forEach(function (category) {
  categoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
});

function showCartCount() {
  const basket = JSON.parse(localStorage.getItem("basket") || "[]");

  if (cartCount) {
    cartCount.textContent = basket.reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }
}

function showProducts(list) {
  container.innerHTML = list
    .map(function (item) {
      return `
        <div class="relative">
          <img
            src="${item.image}"
            alt="${item.name}"
            class="aspect-[3/4] w-full object-cover"
          />

          <button
            type="button"
            data-id="${item.id}"
            aria-label="Səbətə əlavə et"
            class="add_to_basket absolute bottom-3 right-3 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-3xl text-black shadow"
          >+</button>

          <h2 class="mt-2 font-bold">${item.name}</h2>
          <p class="mt-1">£${item.price}</p>
        </div>
      `;
    })
    .join("");

  document.querySelectorAll(".add_to_basket").forEach(function (button) {
    button.addEventListener("click", function () {
      addToBasket(button.dataset.id);
    });
  });
}

function addToBasket(id) {
  const basket = JSON.parse(localStorage.getItem("basket") || "[]");
  localStorage.setItem("basket", JSON.stringify(basket));
  showCartCount();
  const foundItem = basket.find(function (item) {
    return item.id === id;
  });

  if (foundItem) {
    foundItem.quantity += 1;
  } else {
    basket.push({ id: id, quantity: 1 });
  }

  localStorage.setItem("basket", JSON.stringify(basket));
  showCartCount();
}

function filterProducts() {
  const word = search.value.toLowerCase().trim();
  const category = categoryFilter.value;

  const filtered = womenProducts.filter(function (item) {
    const matchesName = item.name.toLowerCase().includes(word);
    const matchesCategory = category === "" || item.category === category;

    return matchesName && matchesCategory;
  });

  showProducts(filtered);
}

search.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);

showProducts(womenProducts);
showCartCount();
