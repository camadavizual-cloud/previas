'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const units = {
  nova: {city:'Nova Soure', address:'Rua Antônio Moreira dos Reis, 19, Centro', phone:'(75) 99839-7080', offer:'Todas as especialidades e laboratório.'},
  olindina: {city:'Olindina', address:'Av. Otávio Mangabeira, 204, Centro', phone:'(75) 99831-1448', offer:'Odontologia e nutrição.'},
};
let unit = units.nova;
const wa = text => 'https://wa.me/55' + unit.phone.replace(/\D/g,'') + '?text=' + encodeURIComponent(text.replace('{cidade}', unit.city));
const external = a => { a.target = '_blank'; a.rel = 'noopener'; };

const photo = id => document.getElementById('foto-' + id)?.src || 'assets/equipe/' + id + '.webp';
const people = [
  ['ana-paula','Dra. Ana Paula de Assis','Ortodontista','Odontologia'],
  ['marcus','Dr. Marcus Sarmento','Ortodontista','Odontologia'],
  ['paulo-victor','Dr. Paulo Victor','Implantodontista','Odontologia'],
  ['luan','Dr. Luan Lima','Cirurgião-dentista','Odontologia'],
  ['riviane','Dra. Riviane Ribeiro','Odontopediatra','Odontologia'],
  ['cyntia','Dra. Cyntia Macario','Enfermeira esteta','Estética'],
  ['taline','Dra. Taline Cerqueira','Fisioterapia dermatofuncional','Fisioterapia'],
  ['renato','Dr. Renato Júlio','Fisioterapeuta','Fisioterapia'],
  ['ana-catarina','Dra. Ana Catarina','Fisioterapeuta','Fisioterapia'],
  ['mario','Dr. Mário Filho','Nutricionista','Nutrição'],
  ['adriel','Dr. Adriel Gama','Nutricionista','Nutrição'],
  ['adriele','Adriele Carvalho','Psicóloga','Psicologia'],
  ['renata','Renata Moro','Massoterapeuta','Massoterapia'],
].map(([id,name,role,area]) => ({id,name,role,area}));

const needs = [
  ['Alinhar os dentes','Odontologia','Aparelho e ortodontia','Metálico, estético, autoligado ou alinhador: a avaliação mostra o que combina com você.',['ana-paula','marcus']],
  ['Perdi um dente','Odontologia','Implante dentário','Converse com o implantodontista sobre a reposição do dente.',['paulo-victor']],
  ['Meu filho precisa de dentista','Odontologia','Odontopediatria','Atendimento pensado para crianças, no tempo delas.',['riviane']],
  ['Dor ou incômodo no dente','Odontologia','Cirurgião-dentista','Chame pelo WhatsApp e conte o que está sentindo.',['luan']],
  ['Dor no corpo','Fisioterapia','Fisioterapia e massoterapia','Avaliação para entender a dor e montar o acompanhamento.',['renato','ana-catarina','renata']],
  ['Cuidar da alimentação','Nutrição','Nutrição','Um plano que cabe na sua rotina.',['mario','adriel']],
  ['Conversar com alguém','Psicologia','Psicologia','Um espaço reservado para falar e ser ouvido.',['adriele']],
  ['Cuidar da pele','Estética','Estética facial e corporal','Procedimentos com avaliação antes.',['cyntia','taline']],
  ['Fazer exames','Laboratório','Laboratório','Na clínica das 7h às 10h ou coleta em casa a partir das 6h30.',[]],
  ['Cuidar do coração','Cardiologia','Cardiologia','Pergunte pelos próximos dias de atendimento.',[]],
];

const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const dialog = $('dialog');
function openPerson(p) {
  const img = $('#d-photo'); img.src = photo(p.id); img.alt = p.name;
  $('#d-area').textContent = p.area; $('#d-name').textContent = p.name; $('#d-role').textContent = p.role;
  const link = $('#d-wa'); link.href = wa('Olá! Gostaria de agendar com ' + p.name + ' na COASA de {cidade}.'); external(link);
  dialog.showModal();
}
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

// "Do que você precisa?"
let need = 0;
function showNeed(i) {
  need = i;
  const [, area, title, text, ids] = needs[i];
  $$('.chips button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  $('#ans-area').textContent = area; $('#ans-title').textContent = title;
  const only = unit === units.olindina && !['Odontologia','Nutrição'].includes(area);
  $('#ans-text').textContent = only ? 'Este atendimento é na unidade de Nova Soure. ' + text : text;
  const link = $('#ans-wa');
  link.href = wa('Olá! Vim pelo site. Quero saber sobre ' + title.toLowerCase() + (only ? ' em Nova Soure.' : ' na COASA de {cidade}.'));
  if (only) link.href = link.href.replace(/wa\.me\/\d+/, 'wa.me/55' + units.nova.phone.replace(/\D/g,''));
  external(link);
  const faces = $('.faces'); faces.replaceChildren();
  const list = ids.length ? ids.map(id => people.find(p => p.id === id)) : [];
  list.forEach((p, n) => {
    const b = make('button', {type:'button'}); b.style.setProperty('--i', n);
    b.append(make('img', {src:photo(p.id), alt:''}), p.name); b.onclick = () => openPerson(p); faces.append(b);
  });
  if (!list.length) faces.append(make('p', {textContent:'A equipe informa o profissional pelo WhatsApp.'}));
}
needs.forEach(([label], i) => {
  const b = make('button', {type:'button', textContent:label}); b.onclick = () => showNeed(i); $('.chips').append(b);
});

// equipe com filtro animado
const cards = people.map(p => {
  const li = make('li'); li.style.setProperty('--vt', 'p-' + p.id);
  const b = make('button', {type:'button', className:'card'});
  const ph = make('span', {className:'ph'});
  ph.append(make('img', {src:photo(p.id), alt:p.name, loading:'lazy'}));
  b.append(ph, make('strong', {textContent:p.name}), make('small', {textContent:p.role}));
  b.onclick = () => openPerson(p); li.append(b); $('.people').append(li);
  return {li, p};
});
['Todos', ...new Set(people.map(p => p.area))].forEach((area, i) => {
  const b = make('button', {type:'button', textContent:area});
  b.setAttribute('aria-pressed', !i);
  b.onclick = () => {
    const apply = () => {
      $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
      cards.forEach(c => c.li.hidden = area !== 'Todos' && c.p.area !== area);
    };
    document.startViewTransition && !calm ? document.startViewTransition(apply) : apply();
  };
  $('.filters').append(b);
});

// unidade
function setUnit(key) {
  unit = units[key];
  $$('.unit button').forEach(b => b.setAttribute('aria-pressed', b.dataset.unit === key));
  $$('[data-city]').forEach(e => e.textContent = unit.city);
  $('#address').textContent = unit.address + ', ' + unit.city + ', BA';
  $('#phone').textContent = unit.phone; $('#offer').textContent = unit.offer;
  $('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(unit.address + ', ' + unit.city + ', BA');
  $('#front').hidden = key !== 'nova'; $('#front2').hidden = key === 'nova';
  $('#front2').alt = 'Fachada da unidade de Olindina';
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); external(a); });
  showNeed(need);
}
$$('.unit button').forEach(b => b.onclick = () => setUnit(b.dataset.unit));
setUnit('nova');

// destaque da abertura
const stars = ['marcus','ana-paula','riviane','luan','cyntia','mario'].map(id => people.find(p => p.id === id));
const star = $('#star'), tag = $('#star-tag');
let current = 0, timer;
function showStar(i) {
  current = i;
  const p = stars[i];
  star.classList.remove('in'); void star.offsetWidth; star.classList.add('in');
  star.src = photo(p.id); star.alt = p.name + ', ' + p.role;
  tag.querySelector('strong').textContent = p.name; tag.querySelector('small').textContent = p.role;
  $$('.thumbs button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
}
const cycle = () => { clearInterval(timer); if (!calm) timer = setInterval(() => { if (!document.hidden && !dialog.open) showStar((current + 1) % stars.length); }, 3800); };
stars.forEach((p, i) => {
  const b = make('button', {type:'button'}); b.setAttribute('aria-label', p.name);
  b.append(make('img', {src:photo(p.id), alt:''})); b.onclick = () => { showStar(i); cycle(); }; $('.thumbs').append(b);
});
tag.onclick = () => openPerson(stars[current]);
showStar(0); cycle();

// especialidades em cartões
[['Odontologia','Ortodontia, implante, odontopediatria, prótese e clínico geral.'],
 ['Fisioterapia','Inclui fisioterapia dermatofuncional.'],
 ['Nutrição','Um plano alimentar que cabe na rotina.'],
 ['Psicologia','Espaço reservado para falar e ser ouvido.'],
 ['Estética','Cuidados faciais e corporais, com avaliação antes.'],
 ['Massoterapia','Massagem terapêutica para aliviar a rotina.'],
 ['Cardiologia','Consulte os próximos dias de atendimento.'],
 ['Laboratório','Exames na clínica ou coleta em casa.'],
].forEach(([name, text], i) => {
  const has = people.some(p => p.area === name);
  const li = make('li'), b = make('button', {type:'button'});
  b.append(make('strong', {textContent:name}), make('span', {textContent:text}), make('em', {textContent: has ? 'Ver quem atende →' : name === 'Laboratório' ? 'Agendar coleta →' : 'Perguntar no WhatsApp →'}), make('b', {textContent:'0' + (i + 1), ariaHidden:'true'}));
  b.onclick = () => {
    if (has) { $$('.filters button').find(x => x.textContent === name).click(); $('#equipe').scrollIntoView(); }
    else if (name === 'Laboratório') $('#exames').scrollIntoView();
    else window.open(wa('Olá! Quero saber sobre cardiologia na COASA de {cidade}.'), '_blank', 'noopener');
  };
  li.append(b); $('.cards').append(li);
});
const cardsEl = $('.cards'), track = $('.track i');
const onCards = () => track.style.transform = 'scaleX(' + Math.max(.15, (cardsEl.scrollLeft + cardsEl.clientWidth) / cardsEl.scrollWidth) + ')';
cardsEl.addEventListener('scroll', onCards, {passive:true}); addEventListener('resize', onCards); onCards();
$$('[data-go]').forEach(b => b.onclick = () => cardsEl.scrollBy({left: b.dataset.go * cardsEl.querySelector('li').offsetWidth, behavior: calm ? 'auto' : 'smooth'}));

// coleta
const form = $('#coleta'), dia = form.elements.dia;
const now = new Date(); dia.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
dia.oninput = () => dia.setCustomValidity([0, 6].includes(dia.valueAsDate?.getUTCDay()) ? 'Escolha um dia de segunda a sexta.' : '');
form.onsubmit = e => {
  e.preventDefault();
  const text = 'Olá, COASA! Meu nome é ' + form.elements.nome.value.trim() + '. Quero agendar a coleta de exames em casa para ' + dia.value.split('-').reverse().join('/') + '.';
  window.open('https://wa.me/55' + units.nova.phone.replace(/\D/g,'') + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
};

// menu
const menu = $('#menu'), toggle = $('.menu-btn');
const setMenu = open => { menu.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); };
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', e => { if (!toggle.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// movimento
document.documentElement.classList.add('js');
const bar = $('.scrollbar');
const onScroll = () => {
  bar.style.transform = 'scaleX(' + scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) + ')';
  if (scrollY > 80) document.body.classList.add('scrolled'); else if (scrollY < 10) document.body.classList.remove('scrolled');
};
addEventListener('scroll', onScroll, {passive:true}); onScroll();
const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), {threshold:.12});
$$('.reveal').forEach(e => seen.observe(e));
const counting = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  counting.unobserve(e.target);
  const end = +e.target.dataset.count, start = performance.now();
  if (calm) return;
  const step = t => { const k = Math.min(1, (t - start) / 1200); e.target.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}));
$$('[data-count]').forEach(e => counting.observe(e));
if (!calm) {
  const stage = $('[data-tilt]');
  addEventListener('pointermove', e => {
    stage.style.setProperty('--x', (e.clientX / innerWidth - .5).toFixed(3));
    stage.style.setProperty('--y', (e.clientY / innerHeight - .5).toFixed(3));
  });
  addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    stage.style.setProperty('--x', Math.max(-.5, Math.min(.5, e.gamma / 60)).toFixed(3));
  });
}

// arrastar a galeria no computador
const reel = $('.reel'); let from = null;
reel.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { from = e.clientX + reel.scrollLeft; reel.classList.add('drag'); } });
addEventListener('pointermove', e => { if (from !== null) reel.scrollLeft = from - e.clientX; });
addEventListener('pointerup', () => { from = null; reel.classList.remove('drag'); });
