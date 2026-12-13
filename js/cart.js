/* cart.js - Logika keranjang: subtotal, diskon member, total, uang bayar, tambah barang */
const harga = p => Math.round(p.h*(1-(dsk[p.k] || 0)/100));
const subt = () => Object.entries(cart).reduce((s, [k, q]) => s+harga(prod(k))*q, 0);
const disc = () => member?Math.round((subt()-Object.keys(cart).reduce((s, k) => s+(SV[k]?SV[k].h*cart[k]: 0), 0))*memP/100): 0;
const total = () => subt()-disc();
function paid() {
    return metode !== "Tunai"?total(): parseInt(($("paid").value || "").replace(/\D/g, "")) || 0
}
function add(k, n = 1) {
    const p = prod(k), c = (cart[k] || 0)+n;
    if (c>p.s) {
        note("Stok "+p.n+" hanya tersisa "+p.s);
        return
    }
    cart[k] = c;
    if (c <= 0)delete cart[k];
    renderCart()
}
