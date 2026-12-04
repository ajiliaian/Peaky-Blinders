import data from "../data/products.json" with { type: "json" };

const products = data.products;
const container = document.getElementById("container");
const search = document.getElementById("search_input");
const searchButton = document.getElementById("search_button");
const searchPage = document.getElementById("search_page");
const main = document.querySelector("main");
const footer = document.querySelector("footer");

function goster(list) {
  container.innerHTML = list
    .map(function (item) {
      return `
        <a href="${item.productUrl}" class="block text-black">
          <img
            src="${item.image}"
            alt="${item.name}"
            class="aspect-[3/4] w-full object-cover"
          />
          <h2 class="mt-3 font-mono text-sm font-bold sm:text-base">
            ${item.name}
          </h2>
          <p class="mt-1 font-mono">£${item.price}</p>
        </a>
      `;
    })
    .join("");
}

searchButton.addEventListener("click", function () {
  const acilir = searchPage.classList.contains("hidden");

  searchPage.classList.toggle("hidden");
  main.classList.toggle("hidden", acilir);
  footer.classList.toggle("hidden", acilir);

  if (acilir) {
    search.focus();
  }
});

search.addEventListener("input", function () {
  const soz = search.value.toLowerCase().trim();

  const netice = products.filter(function (item) {
    const ad = (item.name + " " + item.category).toLowerCase();
    return ad.includes(soz);
  });

  goster(netice);
});