import data from "../data/products.json" with { type: "json" };

const products = data.products;
const basketItems = document.getElementById("basket_items");
const subtotalElement = document.getElementById("subtotal");

function getBasket() {
  return JSON.parse(localStorage.getItem("basket") || "[]");
}

function showBasket() {
  const basket = getBasket();
  let subtotal = 0;

  basketItems.innerHTML = basket
    .map(function (basketItem) {
      const product = products.find(function (item) {
        return item.id === basketItem.id;
      });

      if (!product) {
        return "";
      }

      subtotal += product.price * basketItem.quantity;

      return `
        <article class="grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-gray-200 py-5 sm:grid-cols-[140px_minmax(0,1fr)_112px] sm:gap-6 sm:py-7">
          <img
            src="${product.image}"
            alt="${product.name}"
            class="h-[120px] w-full object-contain sm:h-[150px]"
          />

          <div class="min-w-0 self-start">
            <h2 class="font-mono text-base font-bold leading-6 sm:text-lg">
              ${product.name}
            </h2>
            <p class="mt-2 font-mono text-sm sm:text-base">
              ${product.category}
            </p>
            <p class="mt-3 font-mono">
              £${Number(product.price).toFixed(2)}
            </p>
          </div>

          <div class="col-start-2 flex items-center gap-4 sm:col-start-3 sm:row-start-1 sm:flex-col sm:items-start">
            <label class="font-mono text-sm">
              <span class="sr-only">Quantity</span>
              <select
                class="quantity_select h-11 w-20 border border-gray-300 bg-white px-3"
                data-id="${product.id}"
              >
                ${Array.from({ length: 10 }, function (_, index) {
                  const quantity = index + 1;

                  return `
                    <option
                      value="${quantity}"
                      ${quantity === basketItem.quantity ? "selected" : ""}
                    >
                      ${quantity}
                    </option>
                  `;
                }).join("")}
              </select>
            </label>

            <button
              type="button"
              class="remove_item font-mono text-sm text-[#253646] underline"
              data-id="${product.id}"
            >
              Remove
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  if (basket.length === 0) {
    basketItems.innerHTML = `
      <p class="border-b border-gray-200 py-6 font-mono">
        Your bag is empty.
      </p>
    `;
  }

  subtotalElement.textContent = `£${subtotal.toFixed(2)}`;

  document.querySelectorAll(".quantity_select").forEach(function (select) {
    select.addEventListener("change", function () {
      updateQuantity(select.dataset.id, Number(select.value));
    });
  });

  document.querySelectorAll(".remove_item").forEach(function (button) {
    button.addEventListener("click", function () {
      removeItem(button.dataset.id);
    });
  });

  showCartCount();
}

function updateQuantity(id, quantity) {
  const basket = getBasket();

  const item = basket.find(function (basketItem) {
    return basketItem.id === id;
  });

  if (item) {
    item.quantity = quantity;
  }

  localStorage.setItem("basket", JSON.stringify(basket));
  showBasket();
}

function removeItem(id) {
  const basket = getBasket().filter(function (item) {
    return item.id !== id;
  });

  localStorage.setItem("basket", JSON.stringify(basket));
  showBasket();
}

function showCartCount() {
  const basket = getBasket();
  const count = basket.reduce(function (sum, item) {
    return sum + item.quantity;
  }, 0);

  document.querySelectorAll("#cart_count").forEach(function (badge) {
    badge.textContent = count;
  });
}

showBasket();