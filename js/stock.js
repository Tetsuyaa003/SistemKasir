/* stock.js - Kelola barang: restock dan penyimpanan stok */
try {
    const s = JSON.parse(localStorage.getItem("kasir-stok") || "{}");
    P.forEach(p => {
        if (s[p.k] >= 0)p.s = s[p.k]
    })
} catch (e) {}
function saveStok() {
    try {
        localStorage.setItem("kasir-stok", JSON.stringify(Object.fromEntries(P.map(p => [p.k, p.s]))))
    } catch (e) {
        note("Stok tidak tersimpan permanen")
    }
}
const cari = id => {
    const q = $(id).value.trim().toLowerCase();
    return P.filter(p => p.n.toLowerCase().includes(q) || p.k.includes(q))
};
function renderStok() {
    $("klist").innerHTML = cari("kq").map(p => `<div class="mrow"><span>${p.n}<small class="${p.s <= 5?"low": ""}">Stok ${p.s}</small></span><input type="number" min="1" placeholder="Jumlah" aria-label="Tambah stok ${p.n}"><button class="mbtn" data-r="${p.k}">Tambah</button></div>`).join("") || "Barang tidak ditemukan."
}
$("kel").onclick = () => {
    $("kq").value = "";
    $("kms").textContent = "";
    renderStok();
    $("kov").classList.add("show")
};
$("kq").oninput = renderStok;
$("klist").onclick = e => {
    const b = e.target.closest("[data-r]");
    if (!b)return;
    const n = Number(b.previousElementSibling.value);
    if (!Number.isInteger(n) || n<1) {
        $("kms").textContent = "Isi jumlah tambahan, minimal 1.";
        return
    }
    const p = P.find(x => x.k === b.dataset.r);
    p.s += n;
    saveStok();
    renderStok();
    renderGrid();
    $("kms").textContent = p.n+" ditambah "+n+", stok sekarang "+p.s+"."
};
$("kx").onclick = () => $("kov").classList.remove("show");
