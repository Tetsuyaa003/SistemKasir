/* auth.js - Login dan logout kasir */
// Ganti username dan password di sini
const AKUN = {
    kasir: {
        pass: "kasir123", role: "kasir"
    }, admin: {
        pass: "admin123", role: "admin"
    }
};
function kunci(k) {
    $("lov").classList.toggle("show", k);
    document.querySelectorAll("header,main").forEach(el => el.inert = k);
    $(k?"lu": "q").focus()
}
function sesi(v) {
    document.body.dataset.role = v || "";
    try {
        v?sessionStorage.setItem("kasir-login", v): sessionStorage.removeItem("kasir-login")
    } catch (e) {}
}
$("lf").onsubmit = e => {
    e.preventDefault();
    const u = $("lu").value.trim(), ak = Object.hasOwn(AKUN, u)?AKUN[u]: null;
    if (!ak || $("lp").value !== ak.pass) {
        $("lms").textContent = "Username atau password salah.";
        $("lp").value = "";
        $("lp").focus();
        return
    }
    sesi(ak.role);
    $("lf").reset();
    $("lp").type = "password";
    $("lms").textContent = "";
    kunci(false);
    renderGrid()
};
$("lsee").onchange = e => {
    $("lp").type = e.target.checked?"text": "password"
};
$("logout").onclick = () => {
    sesi(false);
    $("clr").click();
    if ($("mem").checked)$("mem").click();
    kunci(true)
};
let masuk = "";
try {
    masuk = sessionStorage.getItem("kasir-login")
} catch (e) {}
if (masuk !== "admin" && masuk !== "kasir")masuk = "";
document.body.dataset.role = masuk;
kunci(!masuk);
