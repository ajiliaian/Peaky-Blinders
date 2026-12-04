const buttons = document.querySelectorAll('.currency-btn');

function change_currency(clicked) {
  // köhnə <i> silinir, yerinə yeni span qoyulur
  const oldIcon = document.getElementById('header_change_icon');

  const newSymbol = document.createElement('span');
  newSymbol.id = 'header_change_icon';     
  newSymbol.innerHTML = clicked.innerHTML; 
newSymbol.style.fontSize = "22px";
newSymbol.style.position = "relative";
newSymbol.style.bottom = "8px";
  oldIcon.replaceWith(newSymbol);
  buttons.forEach(btn => {
    btn.classList.remove('border-b-2', 'border-white');
    btn.classList.add('hover:opacity-70');
  });
  clicked.classList.add('border-b-2', 'border-white');
  clicked.classList.remove('hover:opacity-70');
}