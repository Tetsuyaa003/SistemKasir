/* main.js - Titik masuk: jam dan render awal semua bagian */
setInterval(() => $("clock").textContent = now(), 1000);
$("clock").textContent = now();
renderCats();
renderGrid();
renderCart();
showHist();
renderKs();
