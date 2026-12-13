/* shop-ui.js - Tambahan tampilan belanja: lencana jumlah di kartu, stok menipis, jumlah di keranjang, pilihan pembayaran, bar keranjang HP */
(function() {
    const rg = renderGrid, rc = renderCart;
    function decorate() {
        document.querySelectorAll("#grid .pw").forEach(w => {
            const b = w.querySelector("[data-k]");
            if (!b)return;
            const p = P.find(x => x.k === b.dataset.k);
            if (!p)return;
            w.classList.toggle("low", document.body.dataset.role === "admin" && typeof info === "function" && p.s>0 && p.s <= info(p.k).min);
            if (!w.querySelector(".qb"))w.insertAdjacentHTML("beforeend", '<span class="qb" aria-hidden="true"></span>')
        });
        mark()
    }
    function mark() {
        let n = 0;
        document.querySelectorAll("#grid .pw").forEach(w => {
            const b = w.querySelector("[data-k]");
            if (!b)return;
            const q = cart[b.dataset.k] || 0, t = w.querySelector(".qb");
            w.classList.toggle("in", q>0);
            if (t)t.textContent = q>0?q: ""
        });
        n = Object.values(cart).reduce((s, q) => s+q, 0);
        $("cc").textContent = n;
        document.querySelectorAll("#seg button").forEach(b => b.classList.toggle("on", b.dataset.v === $("met").value));
        $("mbn").textContent = n+" barang";
        $("mbt").textContent = rp(total());
        $("mbar").classList.toggle("show", n>0);
        document.body.classList.toggle("hasc", n>0)
    }
    renderGrid = function() {
        rg();
        decorate()
    };
    renderCart = function() {
        rc();
        mark()
    };
    $("seg").onclick = e => {
        const b = e.target.closest("[data-v]");
        if (!b)return;
        $("met").value = b.dataset.v;
        $("met").dispatchEvent(new Event("change"))
    };
    $("mbg").onclick = () => document.querySelector("aside").scrollIntoView({
        behavior: "smooth", block: "start"
    });
    renderGrid();
    renderCart();
})();
