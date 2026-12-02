import { auth, db, configurado } from "./firebase-init.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, getDocs, addDoc, setDoc, deleteDoc, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
let lista = [], fotoNova = null;

if (!configurado) $("#aviso").hidden = false;

onAuthStateChanged(auth, u => {
  $("#login").hidden = !!u;
  $("#painel").hidden = !u;
  if (u) carrega();
});

$("#fLogin").onsubmit = async e => {
  e.preventDefault();
  $("#erroLogin").textContent = "";
  try { await signInWithEmailAndPassword(auth, $("#email").value, $("#senha").value); }
  catch (err) { $("#erroLogin").textContent = "E-mail ou senha incorretos."; }
};
$("#sair").onclick = () => signOut(auth);

async function carrega() {
  const s = await getDocs(collection(db, "trancas"));
  lista = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  $("#lista").innerHTML = lista.length ? lista.map(t => `
    <li>${t.foto ? `<img src="${esc(t.foto)}" alt="">` : `<div class="ph"></div>`}
      <span><strong>${esc(t.nome)}</strong><br>${brl(t.preco)}</span>
      <button data-a="edita" data-id="${esc(t.id)}">Editar</button>
      <button data-a="apaga" data-id="${esc(t.id)}">Apagar</button></li>`).join("")
    : "<li>Nenhuma trança cadastrada. O site está mostrando as tranças padrão.</li>";
  const c = await getDoc(doc(db, "config", "site"));
  if (c.exists()) for (const k of ["whatsapp", "email", "endereco", "horario"]) $("#c_" + k).value = c.data()[k] || "";
}

$("#lista").onclick = async e => {
  const b = e.target.closest("button"); if (!b) return;
  const t = lista.find(x => x.id === b.dataset.id); if (!t) return;
  if (b.dataset.a === "apaga") {
    if (confirm(`Apagar "${t.nome}"?`)) { await deleteDoc(doc(db, "trancas", t.id)); carrega(); }
  } else {
    $("#tid").value = t.id; $("#tnome").value = t.nome; $("#tpreco").value = t.preco;
    $("#ttipo").value = t.tipo || ""; $("#tdesc").value = t.desc || "";
    $("#tituloForm").textContent = "Editar trança"; fotoNova = null;
    $("#tnome").scrollIntoView({ behavior: "smooth", block: "center" });
  }
};

function reduz(file) {
  return new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, 800 / img.width), c = document.createElement("canvas");
      c.width = img.width * r; c.height = img.height * r;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      ok(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = falha;
    img.src = URL.createObjectURL(file);
  });
}
$("#tfoto").onchange = async e => { if (e.target.files[0]) fotoNova = await reduz(e.target.files[0]); };

function limpa() { $("#fTranca").reset(); $("#tid").value = ""; fotoNova = null; $("#tituloForm").textContent = "Adicionar trança"; }
$("#cancela").onclick = limpa;

$("#fTranca").onsubmit = async e => {
  e.preventDefault();
  const id = $("#tid").value, ant = lista.find(t => t.id === id);
  const d = {
    nome: $("#tnome").value.trim(), preco: Number($("#tpreco").value),
    tipo: $("#ttipo").value.trim() || "Outras", desc: $("#tdesc").value.trim(),
    foto: fotoNova ?? ant?.foto ?? "", ordem: ant?.ordem ?? Date.now()
  };
  try {
    if (id) await setDoc(doc(db, "trancas", id), d); else await addDoc(collection(db, "trancas"), d);
    limpa(); await carrega(); $("#msgTranca").textContent = "Trança salva. O site já está atualizado.";
  } catch (err) { $("#msgTranca").textContent = "Não foi possível salvar. Confira as regras do Firestore."; }
};

$("#fConfig").onsubmit = async e => {
  e.preventDefault();
  const d = {}; for (const k of ["whatsapp", "email", "endereco", "horario"]) d[k] = $("#c_" + k).value.trim();
  try { await setDoc(doc(db, "config", "site"), d); $("#msgConfig").textContent = "Contato salvo."; }
  catch (err) { $("#msgConfig").textContent = "Não foi possível salvar."; }
};
