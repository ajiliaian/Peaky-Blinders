//here I applied my knowledge from jquery that Vahid teacher taught us and also i learnt how to change css codes in js
function change_slide() {
  const first = document.getElementById("carousel_first_part");
  const second = document.getElementById("carousel_second_part");
  first.classList.toggle("hidden");
  first.classList.toggle("flex");
  second.classList.toggle("hidden");
  second.classList.toggle("flex");
}
