/* shop-plus.js - Tahap 2: urutkan barang, tampilan kotak/daftar, jumlah per kategori, tema terang/gelap, tahan pesanan */
(function() {
    const ls = list, rcs = renderCats, R = document.documentElement;
    let sk = "", held = [];
    list = function() {
        const l = ls().slice(), f = {
            n: (a, b) => a.n.localeCompare(b.n), lo: (a, b) => harga(a)-harga(b), hi: (a, b) => harga(b)-harga(a), st: (a, b) => b.s-a.s
        }[sk];
        return f?l.sort(f): l
    };
    renderCats = function() {
        rcs();
        document.querySelectorAll("#cats .cat").forEach(b => {
            const c = b.dataset.c;
            b.insertAdjacentHTML("beforeend", "<i>"+P.filter(p => c === "Semua" || p.c === c).length+"</i>")
        })
    };
    $("srt").onchange = e => {
        sk = e.target.value;
        renderGrid()
    };
    $("vw").onclick = e => {
        const b = e.target.closest("[data-v]");
        if (!b)return;
        $("grid").classList.toggle("list", b.dataset.v === "l");
        document.querySelectorAll("#vw button").forEach(x => x.classList.toggle("on", x === b))
    };
    try {
        const t = localStorage.getItem("kasir-tema");
        if (t)R.dataset.theme = t
    } catch (e) {}
    $("tema").onclick = () => {
        const d = (R.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches?"dark": "light")) === "dark";
        R.dataset.theme = d?"light": "dark";
        try {
            localStorage.setItem("kasir-tema", R.dataset.theme)
        } catch (e) {}
    };
    function rh() {
        $("held").innerHTML = held.map((h, i) => `<button type="button" data-h="${i}">Pesanan ${i+1} &middot; ${h.n} barang</button>`).join("")
    }
    $("hold").onclick = () => {
        const n = Object.values(cart).reduce((s, q) => s+q, 0);
        if (!n) {
            note("Keranjang kosong, tidak ada yang ditahan");
            return
        }
        held.push({
            c: cart, m: member, n
        });
        cart = {};
        member = false;
        $("mem").checked = false;
        $("paid").value = "";
        renderCart();
        rh();
        note("Pesanan ditahan. Klik chip di atas keranjang untuk melanjutkan")
    };
    $("held").onclick = e => {
        const b = e.target.closest("[data-h]");
        if (!b)return;
        if (Object.keys(cart).length) {
            note("Tahan atau kosongkan keranjang saat ini dulu");
            return
        }
        const h = held.splice(+b.dataset.h, 1)[0];
        cart = h.c;
        member = h.m;
        $("mem").checked = member;
        renderCart();
        rh()
    };
    document.addEventListener("keydown", e => {
        if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !document.querySelector(".ovl.show")) {
            e.preventDefault();
            $("q").focus()
        }
    });
    renderCats();
    renderGrid();
})();
