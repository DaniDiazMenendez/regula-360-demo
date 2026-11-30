const views = {
  resumen: 'Resumen del corte',
  variaciones: 'Análisis de variaciones',
  cartera: 'Comparación de cartera',
  controles: 'Controles y cuadratura',
  advertencias: 'Advertencias',
  informe: 'Armar mi informe',
  arquitectura: 'Arquitectura de referencia'
};

const cases = [
  { id: 'ADV-01', rule: 'Signo distinto al patrón esperado', credit: '43 · Cupos', amount: '$ 1.398', action: 'Confirmar clasificación', evidence: 'El signo del registro difiere del patrón esperado por la regla de ejemplo. Revisá la clasificación y el origen antes de aceptar el tratamiento.', source: 'Validación de signo · Detalle del corte' },
  { id: 'ADV-02', rule: 'Regla funcional pendiente', credit: '01 · Comercial', amount: '$ 85.240', action: 'Validar definición', evidence: 'El caso requiere una definición funcional para confirmar su tratamiento. Contrastá el registro con el criterio acordado por el equipo normativo.', source: 'Validación funcional · Detalle del corte' }
];
const reviewed = new Set();
const opened = new Set();
let reportUrl = null;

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

document.querySelectorAll('[data-architecture]').forEach(button => button.addEventListener('click', () => {
  const selected = button.dataset.architecture;
  document.querySelectorAll('[data-architecture]').forEach(option => {
    const active = option.dataset.architecture === selected;
    option.classList.toggle('active', active);
    option.setAttribute('aria-pressed', String(active));
    document.getElementById(`arch-${option.dataset.architecture}`).hidden = !active;
  });
}));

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
  renderReport();
}
renderCases();

const answers = {
  variacion: { question: '¿Qué explica la variación neta?', answer: 'Los nuevos créditos aportan + $ 96.500 MM; las amortizaciones restan $ 64.200 MM y los eventos judiciales $ 42.900 MM. Con los demás flujos, el neto es + $ 6.500 MM.', source: 'Análisis de variaciones', view: 'variaciones' },
  advertencias: { question: '¿Qué debo revisar primero?', answer: 'Hay 2 casos de ejemplo: un signo distinto al patrón esperado y una regla funcional pendiente. Revisá la evidencia y confirmá el tratamiento con el equipo normativo.', source: 'Advertencias', view: 'advertencias' },
  cuadratura: { question: '¿Cómo está la cuadratura?', answer: 'El detalle y el RDC20 simulado muestran + $ 6.500 MM cada uno: la diferencia es $ 0. Esto no reemplaza la revisión de las 2 advertencias.', source: 'Controles y cuadratura', view: 'controles' },
  cartera: { answer: 'En la comparación de cartera, comerciales sube $ 4.800 MM, consumo $ 1.400 MM y vivienda $ 1.200 MM. Tarjetas baja $ 800 MM y cupos $ 100 MM. La demo no informa las causas por cartera.', source: 'Comparación de cartera', view: 'cartera' },
  tarjetas: { answer: 'En la cartera de tarjetas, el stock base es $ 198.500 MM y el actual $ 197.700 MM: una disminución de $ 800 MM. La demo no informa la causa de esa variación.', source: 'Comparación de cartera', view: 'cartera' },
  comerciales: { answer: 'En créditos comerciales, el stock base es $ 420.000 MM y el actual $ 424.800 MM, con un aumento de $ 4.800 MM. Es el mayor incremento entre las carteras mostradas.', source: 'Comparación de cartera', view: 'cartera' },
  consumo: { answer: 'En créditos de consumo, el stock base es $ 285.000 MM y el actual $ 286.400 MM: un aumento de $ 1.400 MM. La demo no informa la causa de esa variación.', source: 'Comparación de cartera', view: 'cartera' },
  vivienda: { answer: 'En créditos de vivienda, el stock base es $ 640.000 MM y el actual $ 641.200 MM: un aumento de $ 1.200 MM. La demo no informa la causa de esa variación.', source: 'Comparación de cartera', view: 'cartera' },
  cupos: { answer: 'En cupos, el stock base es $ 76.000 MM y el actual $ 75.900 MM: una disminución de $ 100 MM. También hay un caso de advertencia de signo en esta categoría.', source: 'Comparación de cartera', view: 'cartera' },
  excluidos: { answer: 'Los controles de ejemplo muestran 145 registros no reportables, excluidos con carácter informativo. No se muestran sus datos individuales en esta demo.', source: 'Controles y cuadratura', view: 'controles' },
  controles: { answer: 'La demo muestra cuadratura sin diferencias, 0 duplicados, 2 advertencias funcionales y 145 registros no reportables. Los resultados son ilustrativos y requieren revisión humana.', source: 'Controles y cuadratura', view: 'controles' },
  eventos: { answer: 'La demo muestra 8 eventos de prescripción o liquidación, 3 ventas de cartera y 1 compra de cartera. Los eventos judiciales del análisis de flujos representan una disminución de $ 42.900 MM.', source: 'Comparación de cartera', view: 'cartera' },
  actividad: { answer: 'Nuevos créditos, amortización y eventos judiciales representan en conjunto el 83,3% de la actividad de ejemplo, calculada sobre aumentos y disminuciones por $ 244.300 MM.', source: 'Análisis de variaciones', view: 'variaciones' },
  informe: { answer: 'Podés elegir las secciones, editar la lectura y agregar observaciones en «Armar mi informe». La vista previa se actualiza y podés imprimirla o guardarla como PDF.', source: 'Armar mi informe', view: 'informe' }
};

function answerQuestion(message, answer) {
  const log = document.getElementById('chat-log');
  const question = document.createElement('div');
  question.className = 'chat-question';
  question.textContent = message;
  const response = document.createElement('div');
  response.className = 'chat-answer';
  const text = document.createElement('p');
  text.textContent = answer ? answer.answer : 'No puedo responder esa pregunta con esta simulación. Probá consultar por variaciones, cartera, advertencias, controles, cuadratura o el informe.';
  response.append(text);
  if (answer) {
    const source = document.createElement('button');
    source.className = 'text-btn';
    source.textContent = `Ver fuente: ${answer.source} →`;
    source.addEventListener('click', () => showView(answer.view));
    response.append(source);
  }
  log.append(question, response);
  response.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function findAnswer(message) {
  const text = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const topics = [
    ['informe', /\b(informe|reporte|pdf|imprimir)\b/],
    ['excluidos', /\b(excluid\w*|no reportables?|no reportar)\b/],
    ['advertencias', /\b(advertencia\w*|alerta\w*|excepcion\w*|revisar|revision|adv-0[12])\b/],
    ['cuadratura', /\b(cuadratura|cuadra\w*|diferencia\w*)\b/],
    ['controles', /\b(control\w*|duplicad\w*|bloqueante\w*|validacion\w*)\b/],
    ['tarjetas', /\btarjetas?\b/],
    ['comerciales', /\bcomercial(es)?\b/],
    ['consumo', /\bconsumo\b/],
    ['vivienda', /\bvivienda\b/],
    ['cupos', /\bcupos?\b/],
    ['eventos', /\b(eventos? especiales?|prescripcion|liquidacion|ventas? de cartera|compra de cartera)\b/],
    ['cartera', /\b(cartera|stock|concentracion|credito comercial)\b/],
    ['actividad', /\b(actividad|porcentaje|participacion|concentracion de flujos)\b/],
    ['variacion', /\b(variacion\w*|net[oa]|flujo\w*|amortizacion\w*|judicial\w*|aument\w*|disminuc\w*|credito\w*)\b/]
  ];
  const match = topics.find(([, pattern]) => pattern.test(text));
  return match ? answers[match[0]] : null;
}

document.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => {
  const answer = answers[button.dataset.question];
  answerQuestion(answer.question, answer);
}));
document.getElementById('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (!message) return;
  answerQuestion(message, findAnswer(message));
  input.value = '';
});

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

function reportText(container, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  container.append(element);
}

function renderReport() {
  if (reportUrl) {
    URL.revokeObjectURL(reportUrl);
    reportUrl = null;
    document.getElementById('report-download').hidden = true;
    document.getElementById('report-download').removeAttribute('href');
    document.getElementById('report-status').textContent = 'El contenido cambió. Generá nuevamente el PDF.';
  }
  const preview = document.getElementById('report-preview');
  const selected = new Set([...document.querySelectorAll('.report-choices input:checked')].map(input => input.value));
  preview.replaceChildren();
  reportText(preview, 'h1', document.getElementById('report-title').value.trim() || 'Informe de revisión RDC20 · Ejemplo');
  reportText(preview, 'p', 'DEMO · Datos ficticios. No constituye un informe regulatorio ni una aprobación.');
  if (selected.has('resumen')) {
    reportText(preview, 'h2', 'Resumen ejecutivo');
    reportText(preview, 'p', 'Aumentos: $ 125.400 MM · Disminuciones: $ 118.900 MM · Variación neta: + $ 6.500 MM.');
    reportText(preview, 'p', document.getElementById('report-narrative').value.trim() || 'Sin lectura ejecutiva.');
  }
  for (const [id, title] of [['variaciones', 'Análisis de variaciones'], ['cartera', 'Comparación de cartera'], ['controles', 'Controles y cuadratura']]) {
    if (!selected.has(id)) continue;
    reportText(preview, 'h2', title);
    if (id === 'controles') reportText(preview, 'p', 'Detalle: $ 6.500 MM · RDC20: $ 6.500 MM · Diferencia: $ 0.');
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrap';
    wrapper.append(document.querySelector(`#${id} table`).cloneNode(true));
    preview.append(wrapper);
  }
  if (selected.has('advertencias')) {
    reportText(preview, 'h2', 'Advertencias de ejemplo');
    reportText(preview, 'p', `Marcadas como revisadas en esta sesión: ${reviewed.size} de ${cases.length}. Esta marca no modifica ni aprueba el reporte.`);
    const list = document.createElement('ul');
    for (const item of cases) reportText(list, 'li', `${item.id} · ${item.rule} · ${item.action} · ${reviewed.has(item.id) ? 'Revisado en demo' : 'Pendiente'}`);
    preview.append(list);
  }
  const notes = document.getElementById('report-notes').value.trim();
  if (notes) {
    reportText(preview, 'h2', 'Observaciones');
    reportText(preview, 'p', notes);
  }
  const exportButton = document.getElementById('export-report');
  exportButton.disabled = selected.size === 0;
  if (selected.size === 0) {
    reportText(preview, 'p', 'Seleccioná al menos una sección para preparar el informe.');
    document.getElementById('report-status').textContent = 'Seleccioná al menos una sección para generar el informe.';
  } else if (!reportUrl && document.getElementById('report-status').textContent.startsWith('Seleccioná al menos')) {
    document.getElementById('report-status').textContent = 'Seleccioná las secciones y generá tu informe.';
  }
}

document.querySelectorAll('.report-choices input, #report-title, #report-narrative, #report-notes').forEach(input => input.addEventListener('input', renderReport));
document.getElementById('print-report').addEventListener('click', () => showView('informe'));
document.getElementById('export-report').addEventListener('click', () => {
  renderReport();
  try {
    if (typeof window.createReportPdf !== 'function') throw new Error('No se pudo cargar el generador de PDF.');
    const blob = window.createReportPdf(document.getElementById('report-preview'));
    reportUrl = URL.createObjectURL(blob);
    const link = document.getElementById('report-download');
    link.href = reportUrl;
    link.hidden = false;
    document.getElementById('report-status').textContent = 'Informe generado. Descargá el PDF con el enlace siguiente.';
  } catch (error) {
    console.error('Error al generar el informe PDF:', error);
    document.getElementById('report-status').textContent = 'No se pudo generar el PDF. Volvé a cargar la página e intentá nuevamente.';
  }
});
