//here I applied my knowledge from jquery that Vahid teacher taught us and also i learnt how to change css codes in js
function change_slide() {
  const first = document.getElementById("carousel_first_part");
  const second = document.getElementById("carousel_second_part");
  first.classList.toggle("hidden");
  first.classList.toggle("flex");
  second.classList.toggle("hidden");
  second.classList.toggle("flex");
}
const header_inner = document.getElementById("header_inner");
const header_logo = document.getElementById("header_logo");

function shrink_header() {
  if (window.scrollY > 0) {
    // scroll aşağıdadır: kiçilt
    header_inner.style.paddingTop = "6px";
    header_inner.style.paddingBottom = "6px";
    header_logo.style.width = "130px";
    header_logo.style.height = "60px";
  } else {
    // scroll tam yuxarıdadır: normal ölçü
    header_inner.style.paddingTop = "18px";
    header_inner.style.paddingBottom = "18px";
    header_logo.style.width = "200px";
    header_logo.style.height = "40px";
  }
}

window.addEventListener("scroll", shrink_header);
shrink_header(); // səhifə yenilənəndə scroll aşağıda qalırsa, düzgün ölçü olsun