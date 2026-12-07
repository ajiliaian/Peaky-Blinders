const sliderContainer = document.getElementById("slider_container");
const leftBtn = document.getElementById("left");
const rightBtn = document.getElementById("right");

function getPerPage() {
  if (window.innerWidth < 640) return 2;
  if (window.innerWidth < 1024) return 3;
  return 4;
}

let page = 0;
let perPage = getPerPage();

function renderPage() {
  perPage = getPerPage();

  const totalPages = Math.ceil(products.length / perPage);
  if (page >= totalPages) page = totalPages - 1;
  if (page < 0) page = 0;

  const start = page * perPage;
  const items = products.slice(start, start + perPage);

  sliderContainer.innerHTML = items
    .map(
      (item) => `
        <div class="box-border min-w-0 shrink-0 px-1 text-center sm:px-2"
             style="width: ${100 / perPage}%">
          <a href="${item.productUrl}" target="_blank">
            <img
              class="aspect-[2/3] w-full object-cover"
              src="${item.image}"
              alt="${item.name}"
            />
            <p class="mt-2 font-mono text-sm sm:text-base">
              <b>${item.name}</b>
            </p>
            <p class="mt-1 text-sm text-[#253646]">£${item.price}</p>
          </a>
        </div>
      `
    )
    .join("");

  leftBtn.style.display = page === 0 ? "none" : "flex";
  rightBtn.style.display = page >= totalPages - 1 ? "none" : "flex";
}

rightBtn.addEventListener("click", () => {
  const totalPages = Math.ceil(products.length / getPerPage());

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

window.addEventListener("resize", () => {
  const newPerPage = getPerPage();

  if (newPerPage !== perPage) {
    perPage = newPerPage;
    page = 0;
    renderPage();
  }
});

renderPage();