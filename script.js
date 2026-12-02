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

/* Formulário */
function montaForm() {
  $("#modelo").innerHTML = SERVICOS.map((s, i) => `<option value="${i}">${esc(s.nome)}</option>`).join("");
  $("#tamanho").innerHTML = TAMANHOS.map((t, i) => `<option value="${i}">${esc(t)}</option>`).join("");
  $("#extras").innerHTML = EXTRAS.map((x, i) => `<label><input type="checkbox" value="${i}"> ${esc(x)}</label>`).join("");
}

let canal = "whatsapp";
document.querySelectorAll("#form button[type=submit]").forEach(b => b.onclick = () => canal = b.dataset.canal);
$("#form").onsubmit = e => {
  e.preventDefault();
  const ex = [...document.querySelectorAll("#extras input:checked")].map(c => EXTRAS[c.value]);
  const txt = `Olá! Meu nome é ${$("#nome").value}.\nModelo: ${SERVICOS[$("#modelo").value].nome}\nTamanho: ${TAMANHOS[$("#tamanho").value]}\n` +
    (ex.length ? `Extras: ${ex.join(", ")}\n` : "") +
    ($("#obs").value ? `Obs: ${$("#obs").value}` : "") + "\nGostaria de saber o valor e os horários disponíveis.";
  if (canal === "whatsapp") window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`, "_blank");
  else location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Orçamento de tranças")}&body=${encodeURIComponent(txt)}`;
};

/* Rodapé e botão flutuante */
$("#endereco").textContent = CONFIG.endereco;
$("#horario").textContent = CONFIG.horario;
$("#zap").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo site e quero saber mais sobre as tranças.")}`;

filtros(); galeria(); montaForm(); observar();
