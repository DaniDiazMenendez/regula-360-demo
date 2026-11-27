const views = {
  resumen: 'Resumen del corte',
  variaciones: 'Análisis de variaciones',
  cartera: 'Comparación de cartera',
  controles: 'Controles y cuadratura',
  advertencias: 'Advertencias',
  arquitectura: 'Arquitectura de referencia'
};

const cases = [
  { id: 'ADV-01', rule: 'Signo distinto al patrón esperado', credit: '43 · Cupos', amount: '$ 1.398', action: 'Confirmar clasificación', evidence: 'El signo del registro difiere del patrón esperado por la regla de ejemplo. Revisá la clasificación y el origen antes de aceptar el tratamiento.', source: 'Validación de signo · Detalle del corte' },
  { id: 'ADV-02', rule: 'Regla funcional pendiente', credit: '01 · Comercial', amount: '$ 85.240', action: 'Validar definición', evidence: 'El caso requiere una definición funcional para confirmar su tratamiento. Contrastá el registro con el criterio acordado por el equipo normativo.', source: 'Validación funcional · Detalle del corte' }
];
const reviewed = new Set();
const opened = new Set();

function showView(name) {
  if (!Object.hasOwn(views, name)) name = 'resumen';
  document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === name));
  document.querySelectorAll('.nav-link').forEach(el => {
    const active = el.dataset.view === name;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  document.getElementById('breadcrumb').textContent = views[name];
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  window.scrollTo(0, 0);
}

document.querySelectorAll('[data-view], [data-go]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view || button.dataset.go)));
window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
showView(location.hash.slice(1) || 'resumen');

function renderCases() {
  document.getElementById('cases').innerHTML = cases.map((item, index) => `
    <article class="case-card">
      <div class="case-main">
        <div class="case-index">0${index + 1}</div>
        <div class="case-info"><div class="case-meta"><span class="tag attention">ADVERTENCIA</span><span>${item.id} · ${item.credit}</span></div><h3>${item.rule}</h3><p>Acción sugerida: <strong>${item.action}</strong> <span>·</span> Monto de ejemplo: ${item.amount}</p></div>
        <div class="case-actions"><span class="case-state ${reviewed.has(item.id) ? 'ok' : ''}">${reviewed.has(item.id) ? '✓ Revisado en demo' : 'Pendiente'}</span><button class="btn btn-outline" data-case="${item.id}" aria-expanded="${opened.has(item.id)}">${opened.has(item.id) ? 'Ocultar detalle ↑' : 'Ver detalle ↓'}</button></div>
      </div>
      ${opened.has(item.id) ? `<div class="case-detail"><div><span class="overline">EVIDENCIA Y CONTEXTO</span><p>${item.evidence}</p><small>Fuente: ${item.source}</small></div><button class="btn ${reviewed.has(item.id) ? 'btn-outline' : 'btn-primary'}" data-review="${item.id}">${reviewed.has(item.id) ? 'Desmarcar revisión' : 'Marcar como revisado ✓'}</button></div>` : ''}
    </article>`).join('');
  document.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.case;
    if (opened.has(id)) opened.delete(id); else opened.add(id);
    renderCases();
  }));
  document.querySelectorAll('[data-review]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.review;
    if (reviewed.has(id)) reviewed.delete(id); else reviewed.add(id);
    renderCases();
  }));
  document.getElementById('review-count').textContent = `${reviewed.size} / ${cases.length}`;
  document.getElementById('metric-progress').textContent = `${reviewed.size} de 2 revisadas en demo`;
  document.getElementById('finish-title').textContent = reviewed.size === cases.length ? 'Recorrido de revisión completado' : 'Revisión pendiente';
  document.getElementById('finish-text').textContent = reviewed.size === cases.length ? 'Revisaste ambos ejemplos. Esto no aprueba ni modifica el archivo regulatorio.' : 'Abrí cada caso y marcá su revisión para completar el recorrido de la demo.';
}
renderCases();

const answers = {
  variacion: { question: '¿Qué explica la variación neta?', answer: 'Los nuevos créditos aportan + $ 96.500 MM; las amortizaciones restan $ 64.200 MM y los eventos judiciales $ 42.900 MM. Con los demás flujos, el neto es + $ 6.500 MM.', source: 'Análisis de variaciones', view: 'variaciones' },
  advertencias: { question: '¿Qué debo revisar primero?', answer: 'Hay 2 casos de ejemplo: un signo distinto al patrón esperado y una regla funcional pendiente. Revisá la evidencia y confirmá el tratamiento con el equipo normativo.', source: 'Advertencias', view: 'advertencias' },
  cuadratura: { question: '¿Cómo está la cuadratura?', answer: 'El detalle y el RDC20 simulado muestran + $ 6.500 MM cada uno: la diferencia es $ 0. Esto no reemplaza la revisión de las 2 advertencias.', source: 'Controles y cuadratura', view: 'controles' }
};
document.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => {
  const answer = answers[button.dataset.question];
  const log = document.getElementById('chat-log');
  log.replaceChildren();
  const question = document.createElement('div');
  question.className = 'chat-question';
  question.textContent = answer.question;
  const response = document.createElement('div');
  response.className = 'chat-answer';
  const text = document.createElement('p');
  text.textContent = answer.answer;
  const source = document.createElement('button');
  source.className = 'text-btn';
  source.textContent = `Ver fuente: ${answer.source} →`;
  source.addEventListener('click', () => showView(answer.view));
  response.append(text, source);
  log.append(question, response);
}));

document.getElementById('download-csv').addEventListener('click', () => {
  const rows = [['ID', 'Regla', 'Crédito', 'Monto de ejemplo', 'Acción sugerida', 'Revisado en demo'], ...cases.map(item => [item.id, item.rule, item.credit, item.amount, item.action, reviewed.has(item.id) ? 'Sí' : 'No'])];
  const csv = '\ufeff' + rows.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'regula360-casos-ejemplo.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.getElementById('print-report').addEventListener('click', () => {
  const area = document.getElementById('print-area');
  area.innerHTML = `<h1>Informe de revisión RDC20 · Ejemplo</h1><p>DEMO · Datos ficticios. No constituye un informe regulatorio ni una aprobación.</p>
    <h2>Resumen ejecutivo</h2><p>Aumentos: $ 125.400 MM · Disminuciones: $ 118.900 MM · Variación neta: + $ 6.500 MM.</p><p>Los nuevos créditos impulsan el crecimiento; las amortizaciones y eventos judiciales explican gran parte de las disminuciones. Narrativa de ejemplo, no generada por un modelo conectado.</p>
    <h2>Variaciones</h2>${document.querySelector('#variaciones table').outerHTML}
    <h2>Comparación de cartera</h2>${document.querySelector('#cartera table').outerHTML}
    <h2>Controles y cuadratura</h2><p>Detalle: $ 6.500 MM · RDC20: $ 6.500 MM · Diferencia: $ 0.</p>${document.querySelector('#controles table').outerHTML}
    <h2>Advertencias de ejemplo</h2><p>Marcadas como revisadas en esta sesión: ${reviewed.size} de ${cases.length}. Esta marca no modifica ni aprueba el reporte.</p><table><thead><tr><th>ID</th><th>Regla</th><th>Acción</th><th>Revisión en demo</th></tr></thead><tbody>${cases.map(item => `<tr><td>${item.id}</td><td>${item.rule}</td><td>${item.action}</td><td>${reviewed.has(item.id) ? 'Revisado' : 'Pendiente'}</td></tr>`).join('')}</tbody></table>`;
  window.print();
});
