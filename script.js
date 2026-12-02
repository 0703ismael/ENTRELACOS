/* ===== CONFIGURAÇÃO: edite aqui ===== */
const CONFIG = {
  whatsapp: "5599999999999", // DDI + DDD + número, sem espaços
  email: "estilosentrelacados@gmail.com",
  endereco: "Endereço do estúdio, Açailândia - MA",
  horario: "Seg a Sáb, 8h às 18h"
};
// foto: caminho da imagem na pasta fotos (ex: "fotos/box-braids.jpg"). Deixe "" para usar o placeholder.
const SERVICOS = [
  { nome: "Box Braids", preco: 140, tipo: "Box", desc: "Clássicas, versáteis e duráveis.", foto: "" },
  { nome: "Knotless", preco: 170, tipo: "Box", desc: "Sem nó na raiz, mais leves e naturais.", foto: "" },
  { nome: "Nagô", preco: 90, tipo: "Rente ao couro", desc: "Rente ao couro cabeludo, com desenhos.", foto: "" },
  { nome: "Fulani Braids", preco: 160, tipo: "Rente ao couro", desc: "Mistura de nagô com tranças soltas e adornos.", foto: "" }
];
const TAMANHOS = [
  { nome: "Curto (ombro)", extra: 0 },
  { nome: "Médio (meio das costas)", extra: 30 },
  { nome: "Longo (cintura)", extra: 60 }
];
const EXTRAS = [
  { nome: "Pedrarias / acessórios", extra: 20 },
  { nome: "Cabelo incluso", extra: 40 }
];
/* ===================================== */

const $ = s => document.querySelector(s);
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Tema (lembra a escolha) */
function tema(dia) {
  document.body.classList.toggle("dia", dia);
  $("#btnTema").textContent = dia ? "☀️" : "🌙";
  try { localStorage.setItem("tema", dia ? "dia" : "noite"); } catch (e) {}
}
let salvo = null;
try { salvo = localStorage.getItem("tema"); } catch (e) {}
tema(salvo === "dia");
$("#btnTema").onclick = () => tema(!document.body.classList.contains("dia"));

/* Menu mobile */
const menu = $("#menu"), mb = $("#menuBtn");
mb.onclick = () => { const a = menu.classList.toggle("aberto"); mb.setAttribute("aria-expanded", a); };
menu.querySelectorAll("a").forEach(a => a.onclick = () => { menu.classList.remove("aberto"); mb.setAttribute("aria-expanded", false); });

/* Galeria + filtros */
let filtro = "Todas";
function filtros() {
  const tipos = ["Todas", ...new Set(SERVICOS.map(s => s.tipo))];
  $("#filtros").innerHTML = tipos.map(t => `<button class="${t === filtro ? "on" : ""}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
  $("#filtros").querySelectorAll("button").forEach(b => b.onclick = () => { filtro = b.dataset.t; filtros(); galeria(); });
}
function galeria() {
  const lista = SERVICOS.filter(s => filtro === "Todas" || s.tipo === filtro);
  $("#grade").innerHTML = lista.map((s, i) => `
    <article class="item revela">
      <button class="foto" data-i="${SERVICOS.indexOf(s)}" aria-label="Ampliar foto de ${esc(s.nome)}">
        ${s.foto ? `<img src="${esc(s.foto)}" alt="${esc(s.nome)}" loading="lazy">` : esc(s.nome[0])}
      </button>
      <div class="info"><h3>${esc(s.nome)}</h3><p>${esc(s.desc)}</p>
      <span class="preco">a partir de ${brl(s.preco)}</span></div>
    </article>`).join("");
  document.querySelectorAll(".foto").forEach(b => b.onclick = () => abrirLb(SERVICOS[b.dataset.i]));
  observar();
}

/* Zoom */
function abrirLb(s) {
  const img = $("#lbImg");
  if (s.foto) { img.src = s.foto; img.alt = s.nome; img.hidden = false; } else img.hidden = true;
  $("#lbLegenda").textContent = s.nome + " — " + brl(s.preco);
  $("#lightbox").hidden = false;
}
const fecha = () => $("#lightbox").hidden = true;
$("#fechaLb").onclick = fecha;
$("#lightbox").onclick = e => { if (e.target.id === "lightbox") fecha(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") fecha(); });

/* Animação ao rolar */
function observar() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll(".revela:not(.vis)").forEach(el => io.observe(el));
}

/* Calculadora */
function montaForm() {
  $("#modelo").innerHTML = SERVICOS.map((s, i) => `<option value="${i}">${esc(s.nome)}</option>`).join("");
  $("#tamanho").innerHTML = TAMANHOS.map((t, i) => `<option value="${i}">${esc(t.nome)}</option>`).join("");
  $("#extras").innerHTML = EXTRAS.map((x, i) => `<label><input type="checkbox" value="${i}"> ${esc(x.nome)} (+${brl(x.extra)})</label>`).join("");
  ["#modelo", "#tamanho", "#extras"].forEach(s => $(s).addEventListener("change", calcula));
  calcula();
}
function calcula() {
  let v = SERVICOS[$("#modelo").value].preco + TAMANHOS[$("#tamanho").value].extra;
  const ex = [...document.querySelectorAll("#extras input:checked")].map(c => EXTRAS[c.value]);
  ex.forEach(x => v += x.extra);
  $("#total").textContent = brl(v);
  return { v, ex };
}

/* Envio */
let canal = "whatsapp";
document.querySelectorAll("#form button[type=submit]").forEach(b => b.onclick = () => canal = b.dataset.canal);
$("#form").onsubmit = e => {
  e.preventDefault();
  const { v, ex } = calcula();
  const txt = `Olá! Meu nome é ${$("#nome").value}.\nModelo: ${SERVICOS[$("#modelo").value].nome}\nTamanho: ${TAMANHOS[$("#tamanho").value].nome}\n` +
    (ex.length ? `Extras: ${ex.map(x => x.nome).join(", ")}\n` : "") +
    `Valor estimado: ${brl(v)}\n` + ($("#obs").value ? `Obs: ${$("#obs").value}` : "");
  if (canal === "whatsapp") window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`, "_blank");
  else location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Orçamento de tranças")}&body=${encodeURIComponent(txt)}`;
};

/* Rodapé e botão flutuante */
$("#endereco").textContent = CONFIG.endereco;
$("#horario").textContent = CONFIG.horario;
$("#zap").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo site e quero saber mais sobre as tranças.")}`;

filtros(); galeria(); montaForm(); observar();
