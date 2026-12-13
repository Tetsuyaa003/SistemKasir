/* profile.js - Profil kasir: nama, foto, penyimpanan */
let ks = {
    n: "", f: ""
};
try {
    ks = Object.assign(ks, JSON.parse(localStorage.getItem("kasir-ks") || "{}"))
} catch (e) {}
function saveKs() {
    try {
        localStorage.setItem("kasir-ks", JSON.stringify(ks))
    } catch (e) {
        note("Foto kasir tampil, tapi tidak tersimpan permanen")
    }
}
const kname = () => (ks.n || "").trim() || "Kasir 01";
function renderKs() {
    $("avi").innerHTML = `<img src="${ks.f || "assets/avatar.png"}" alt="Foto kasir">`
}
$("kn").value = ks.n || "";
$("kn").oninput = e => {
    ks.n = e.target.value;
    saveKs();
    renderKs()
};
$("kf").onchange = e => {
    const f = e.target.files[0];
    if (!f)return;
    const im = new Image(), fr = new FileReader();
    im.onload = () => {
        const c = document.createElement("canvas"), r = Math.min(1, 160/Math.max(im.width, im.height));
        c.width = Math.round(im.width*r);
        c.height = Math.round(im.height*r);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        ks.f = c.toDataURL("image/jpeg", .75);
        saveKs();
        renderKs()
    };
    fr.onload = () => {
        im.src = fr.result
    };
    fr.readAsDataURL(f)
};
