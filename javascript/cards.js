import data from "../data/products.json" with { type: "json" };
const ids = [
  "solomons-bakery-oversized-sweatshi",
  "bleak-midwinter-oversized-jumper",
  "the-streets-belong-to-us-t-shirt",
  "peaky-blinders-women-t-shirt",
  "peaky-blinders-merch-hoodie",
  "peaky-blinders-by-order-hoodie",
  "king-of-hearts-t-shirt",
  "bleak-midwinter-t-shirt",
  "solomons-bakery-t-shirt",
  "the-final-message-t-shirt",
  "peaky-blinders-king-of-hearts-t-shirt",
  "shelby-co-ltd-t-shirt",
];

const products = ids
  .map((id) => data.products.find((p) => p.id === id))
  .filter(Boolean);

const perPage = 8;
const totalPages = Math.ceil(products.length / perPage);
let page = 0;

const sliderContainer = document.getElementById("slider_container");
const leftBtn = document.getElementById("left");
const rightBtn = document.getElementById("right");

function renderPage() {
  const start = page * perPage;
  const items = products.slice(start, start + perPage);

  sliderContainer.innerHTML = items
    .map(
      (item) => `
      <div style="text-align: center; width: 12.5%">
        <a href="${item.productUrl}" target="_blank">
          <img src="${item.image}" alt="${item.name}" />
          <p class="font-mono"><b>${item.name}</b></p>
          <p style="color: rgb(37, 54, 70)">£${item.price}</p>
        </a>
      </div>`
    )
    .join("");

  leftBtn.classList.toggle("hidden", page === 0); //burada yaxin zamanlarda kecdiyimiz toggle-dan istifade etdim
  leftBtn.style.display = page === 0 ? "none" : "flex";
  rightBtn.style.display = page === totalPages - 1 ? "none" : "flex";
}

rightBtn.addEventListener("click", () => {
  if (page < totalPages - 1) {
    page++;
    renderPage();
  }
});

leftBtn.addEventListener("click", () => {
  if (page > 0) {
    page--;
    renderPage();
  }
});

renderPage();