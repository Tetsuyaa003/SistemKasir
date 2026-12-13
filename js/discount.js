/* discount.js - Menu diskon: diskon member dan diskon per barang */
function saveDsk() {
    try {
        localStorage.setItem("kasir-diskon", JSON.stringify({
            b: dsk, m: memP
        }))
    } catch (e) {
        note("Diskon tidak tersimpan permanen")
    }
}
const persen = v => Math.min(90, Math.max(0, Math.round(Number(v) || 0)));
function renderDsk() {
    $("dlist").innerHTML = cari("dq").sort((a, b) => (dsk[b.k] || 0)-(dsk[a.k] || 0)).map(p => `<label class="mrow"><span>${p.n}<small>${rp(p.h)}${dsk[p.k]?" menjadi "+rp(harga(p)): ""}</small></span><input type="number" min="0" max="90" data-d="${p.k}" value="${dsk[p.k] || ""}" placeholder="%"></label>`).join("") || "Barang tidak ditemukan."
}
function terapkan(m) {
    saveDsk();
    $("mpl").textContent = memP;
    renderGrid();
    renderCart();
    $("dms").textContent = m
}
$("dsb").onclick = () => {
    $("dq").value = "";
    $("dms").textContent = "";
    $("dmem").value = memP;
    renderDsk();
    $("dov").classList.add("show")
};
$("dq").oninput = renderDsk;
$("dmem").onchange = e => {
    memP = persen(e.target.value);
    e.target.value = memP;
    terapkan("Diskon member sekarang "+memP+"%.")
};
$("dlist").onchange = e => {
    const k = e.target.dataset.d;
    if (!k)return;
    const v = persen(e.target.value);
    v?dsk[k] = v: delete dsk[k];
    renderDsk();
    terapkan("Diskon disimpan.")
};
$("dx").onclick = () => $("dov").classList.remove("show");
$("mpl").textContent = memP;
