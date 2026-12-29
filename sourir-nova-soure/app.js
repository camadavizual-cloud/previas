'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const whatsapp = message => 'https://wa.me/5575999373755?text=' + encodeURIComponent(message);

function navigation() {
  const menu = $('#menu');
  const toggle = $('.toggle');
  function expand(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  toggle.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    expand(open);
    if (open) menu.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) expand(false);
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      expand(false);
      toggle.focus();
    }
  });
  document.documentElement.classList.add('ready');

  const anchors = $$('#menu a, .book');
  const sections = anchors.map(link => $(link.hash)).sort((a,b) => a.offsetTop - b.offsetTop);
  let last;
  function highlight() {
    const cutoff = $('.header').offsetHeight + innerHeight * .25;
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const visible = bottom ? $('#contato') : sections.filter(el => el.getBoundingClientRect().top <= cutoff).pop();
    if (!visible || last === visible) return;
    last = visible;
    anchors.forEach(a => {
      if (a.hash === '#' + visible.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  highlight();
}

function openingDay() {
  const day = new Intl.DateTimeFormat('pt-BR', {weekday:'long', timeZone:'America/Bahia'});
  const badge = $('.today');
  function update() {
    const sunday = day.format(new Date()) === 'domingo';
    badge.textContent = sunday ? 'Fechado aos domingos' : 'Aberto hoje';
    badge.classList.toggle('closed', sunday);
    badge.hidden = false;
  }
  update();
  setInterval(update, 60000);
  document.addEventListener('visibilitychange', update);
}

function selectOne(selector, handle) {
  const options = $$(selector);
  options.forEach((button, index) => {
    if (!button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => {
      options.forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      handle(button, index);
    });
  });
}

const guide = {
  dor: ['Consulta ou emergência', 'O dentista avalia a origem da dor. Se você precisa de atendimento de emergência, avise a equipe ao entrar em contato.', 'Estou com dor de dente. Como posso ser atendido?'],
  gengiva: ['Avaliação da gengiva', 'Uma consulta ajuda a entender o sangramento e a verificar se é preciso fazer uma limpeza ou terapia periodontal.', 'Minha gengiva está sangrando. Gostaria de agendar uma avaliação.'],
  ausencia: ['Próteses e implantes', 'O dentista pode avaliar o espaço deixado pelo dente e conversar com você sobre próteses e implantes.', 'Perdi um dente e gostaria de avaliar as opções de prótese ou implante.'],
  cor: ['Consulta e avaliação estética', 'Antes de considerar um clareamento, o dentista precisa investigar por que o dente escureceu.', 'Notei um dente escuro e gostaria de agendar uma avaliação.'],
  posicao: ['Avaliação ortodôntica', 'O dentista examina o alinhamento dos dentes e a mordida para avaliar se o aparelho pode ajudar.', 'Gostaria de avaliar o alinhamento dos meus dentes e saber mais sobre o aparelho ortodôntico.'],
  infantil: ['Consulta infantil', 'Na consulta, o dentista examina os dentes da criança e orienta a família sobre os cuidados em casa.', 'Gostaria de marcar uma consulta odontológica para uma criança.']
};

function setupGuide() {
  const answer = $('.answer');
  selectOne('.choices button', button => {
    const [title, description, message] = guide[button.dataset.issue];
    answer.hidden = false;
    $('.answer h3').textContent = title;
    $('.answer p').textContent = description;
    $('.answer a').href = whatsapp('Olá, Clínica Sourir! ' + message);
    if (answer.getBoundingClientRect().bottom > innerHeight - 30) {
      answer.scrollIntoView({block:'center'});
    }
  });

  selectOne('.filters button', (button, index) => {
    $$('.cards article').forEach(card => {
      card.hidden = index !== 0 && !card.dataset.group.split(' ').includes(button.textContent);
    });
  });
}

function booking() {
  const form = $('#agenda');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#nome').value.trim();
    const service = $('#servico').value;
    const day = $('#dia').value.toLocaleLowerCase('pt-BR');
    const period = form.elements.periodo.value;
    const message = `Olá, Clínica Sourir! Meu nome é ${name}.\nGostaria de agendar um atendimento.\nServiço: ${service}.\nMinha preferência é ${day}, no período da ${period}.\nHá disponibilidade?`;
    window.open(whatsapp(message), '_blank', 'noopener,noreferrer');
  });
  form.querySelector('button').disabled = false;
}

function reveal() {
  if (motion.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const observer = new IntersectionObserver(items => {
    items.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (!motion.matches) target.animate([
        {opacity:.25, transform:'translateY(16px)'},
        {opacity:1, transform:'translateY(0)'}
      ], {duration:540, easing:'cubic-bezier(.2,.75,.3,1)'});
    });
  }, {threshold:.08});
  $$('.choices, .explore-copy, .explanations, .cards article, .team-inner, .appointment').forEach(el => observer.observe(el));
}

// O PNG é exibido desde a primeira pintura, inclusive sem JavaScript ou WebGL.
const hero = $('.hero-model');
const detail = $('.detail-model');
const view = $('.view');
const pause = $('.pause');
const tools = $('.model-tools');
const angles = [[.31,.35,.17], [.04,-.27,-.15], [.96,.47,-.28], [-.35,-.44,.09]];
const state = {paused:motion.matches, step:0, x:0, y:0, hoverX:0, hoverY:0, dragging:false};
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
let refreshHero = () => {};
let refreshView = () => {};

function explorer() {
  const pages = $$('.explanations article');
  function show(index) {
    state.step = index;
    view.dataset.step = index;
    pages.forEach((page, i) => { page.hidden = i !== index; });
    refreshView();
  }
  selectOne('.treatments button', (_, index) => show(index));
  show(0);
}

function setupMovement() {
  function setPaused(paused) {
    state.paused = paused;
    pause.setAttribute('aria-label', paused ? 'Retomar movimento' : 'Pausar movimento');
    pause.querySelector('path').setAttribute('d', paused ? 'M8 5l10 7-10 7Z' : 'M9 6v12m6-12v12');
    refreshHero();
  }
  setPaused(motion.matches);
  motion.addEventListener('change', e => { setPaused(e.matches); refreshView(); });
  pause.addEventListener('click', () => setPaused(!state.paused));

  const art = $('.art');
  let start;
  art.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || tools.contains(e.target)) return;
    art.setPointerCapture(e.pointerId);
    start = {x:e.clientX, y:e.clientY, pitch:state.x, yaw:state.y};
    state.dragging = true;
    refreshHero();
  });
  art.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    const rect = art.getBoundingClientRect();
    if (state.dragging) {
      state.y = start.y + (e.clientX - start.x) * 6 / rect.width;
      state.x = clamp(start.pitch + (e.clientY - start.y) * 3 / rect.height, -1.4, 1.35);
    } else if (e.pointerType === 'mouse' && !state.paused) {
      state.hoverX = ((e.clientY - rect.top) / rect.height - .5) * .35;
      state.hoverY = ((e.clientX - rect.left) / rect.width - .5) * .65;
    }
    refreshHero();
  });
  art.addEventListener('lostpointercapture', () => { state.dragging = false; refreshHero(); });
  art.addEventListener('pointerleave', () => { state.hoverX = state.hoverY = 0; refreshHero(); });
  art.addEventListener('keydown', e => {
    if (e.target !== art) return;
    switch (e.key) {
      case 'ArrowLeft': state.y -= .3; break;
      case 'ArrowRight': state.y += .3; break;
      case 'ArrowUp': state.x = Math.max(-1.4, state.x - .22); break;
      case 'ArrowDown': state.x = Math.min(1.35, state.x + .22); break;
      case 'Home': state.x = state.y = 0; break;
      default: return;
    }
    e.preventDefault();
    refreshHero();
  });
}

function enableArt(is3D) {
  const art = $('.art');
  art.tabIndex = 0;
  art.setAttribute('role','group');
  art.setAttribute('aria-label', 'Dente interativo. Use as setas para mover e a tecla Início para voltar à posição inicial.');
  tools.hidden = false;
  tools.querySelector('span').lastChild.textContent = is3D ? 'Arraste para girar' : 'Arraste para inclinar';
  art.classList.add('interactive');
}

// A prévia continua interativa mesmo sem WebGL ou acesso ao CDN.
function usePreview() {
  hero.querySelector('img').hidden = false;
  const tooth = hero.querySelector('img');
  enableArt(false);
  refreshHero = () => {
    const angle = clamp(state.y * 13 + state.hoverY * 18, -38, 38);
    tooth.style.setProperty('--angle', (13 + angle) + 'deg');
    tooth.style.setProperty('--pitch', (state.x * 24 + state.hoverX * 32) + 'deg');
    tooth.style.animationPlayState = state.paused || state.dragging ? 'paused' : 'running';
  };
  tooth.classList.add('preview');
  refreshHero();
}

// Material de esmalte com iluminação de estúdio e reflexos suaves nas bordas.
function enamel(THREE) {
  return new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      varying vec3 pos;
      void main(){
        n = normalize(normalMatrix * normal);
        pos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying vec3 pos;
      float boxLight(vec3 N, vec3 offset, vec2 size) {
        vec2 q = abs((N.xy - offset.xy) / size);
        return (1. - smoothstep(.62,1.2,pow(pow(q.x,4.)+pow(q.y,4.),.25))) * smoothstep(0.,.5,N.z);
      }
      void main(){
        vec3 N = normalize(n);
        vec3 key = normalize(vec3(-.54,.79,.66));
        float diffuse = dot(N,key);
        float rim = pow(1. - clamp(N.z,0.,1.), 2.5);
        float cavity = (1. - smoothstep(.02,.36,abs(pos.x))) * (1. - smoothstep(-.31,-.02,pos.y));
        vec3 c = mix(vec3(.42,.60,.78),vec3(.965,.982,1.),smoothstep(-1.03,1.03,diffuse));
        c += .045*smoothstep(-.2,.86,N.z) - .11*smoothstep(.63,1.,N.y);
        c -= .145*smoothstep(.55,1.,pos.y)*(1. - smoothstep(.83,.97,pos.y));
        c += vec3(.103,.095,.067)*max(0.,dot(N,normalize(vec3(.93,.25,.06))));
        c -= vec3(.17,.13,.083)*cavity;
        c += vec3(.21,.28,.32)*rim;
        c += vec3(.16,.18,.19)*boxLight(N,vec3(-.54,.19,.8),vec2(.12,.22));
        c += vec3(.16,.18,.19)*boxLight(N,vec3(.42,.21,.8),vec2(.16,.1));
        c += vec3(.1,.13,.14)*pow(max(0.,dot(N,normalize(vec3(.9,.25,.3)))),18.);
        gl_FragColor = vec4(c,1.);
      }`
  });
}

async function getModel(THREE) {
  if (location.protocol !== 'file:') {
    const {GLTFLoader} = await import('three/addons/loaders/GLTFLoader.js');
    const gltf = await new GLTFLoader().loadAsync('assets/dente.glb');
    return gltf.scene;
  }

  // Ao abrir com duplo clique, o navegador restringe a leitura de GLB local.
  // O HTML inclui a mesma malha compactada para essa apresentação.
  const {DRACOLoader} = await import('three/addons/loaders/DRACOLoader.js');
  const loader = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/');
  try {
    const binary = atob($('#malha-local').textContent);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const geometry = await new Promise((resolve,reject) => loader.parse(bytes.buffer, resolve, reject));
    return new THREE.Mesh(geometry);
  } finally {
    loader.dispose();
  }
}

async function loadTooth() {
  if (!window.WebGL2RenderingContext || !('IntersectionObserver' in window)) {
    usePreview();
    return;
  }
  const THREE = await import('three');
  const model = await getModel(THREE);
  const material = enamel(THREE);
  model.traverse(child => { if (child.isMesh) child.material = material; });

  function mount(host, isHero) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', {antialias:true, alpha:true});
    if (!context) throw new Error('WebGL indisponível');
    const renderer = new THREE.WebGLRenderer({canvas, context, alpha:true, antialias:true});
    const scene = new THREE.Scene();
    const tooth = model.clone();
    scene.add(tooth);
    const camera = new THREE.OrthographicCamera(-1.5,1.5,1.5,-1.5,.1,20);
    camera.position.z = 5;
    const img = host.querySelector('img');
    const base = isHero ? [.38,-.35,-.23] : angles[state.step];
    tooth.rotation.set(...base,'ZXY');
    let visible = false, frame = 0, time = 0, previous = 0, lost = false;
    const draw = stamp => {
      frame = 0;
      if (!visible || document.hidden || lost) return;
      const delta = previous ? Math.min(.05,(stamp - previous)/1000) : 1/60;
      previous = stamp;
      const moving = isHero && !state.paused && !state.dragging;
      if (moving) time += delta;
      const target = isHero ? [
        .38 + state.x + state.hoverX + Math.sin(time*.71)*.045,
        -.35 + state.y + state.hoverY + Math.sin(time*.58)*.58,
        -.23 + Math.sin(time*.67)*.042
      ] : angles[state.step];
      let animating = moving;
      const factor = motion.matches || (isHero && state.dragging) ? 1 : 1 - Math.exp(-delta*8);
      ['x','y','z'].forEach((axis,i) => {
        const diff = target[i] - tooth.rotation[axis];
        tooth.rotation[axis] += diff * factor;
        if (Math.abs(diff) > .0005 && factor < 1) animating = true;
      });
      tooth.position.y = isHero ? .04 * Math.sin(time*1.48) : 0;
      renderer.render(scene, camera);
      if (!img.hidden) {
        canvas.setAttribute('aria-hidden','true');
        host.append(canvas);
        img.hidden = true;
        if (isHero) enableArt(true);
      }
      if (animating) requestDraw();
    };
    function requestDraw() {
      if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const size = Math.max(1,host.clientWidth);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
      renderer.setSize(size,size,false);
      requestDraw();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) { cancelAnimationFrame(frame); frame = previous = 0; }
      else requestDraw();
    });
    observer.observe(host);
    new ResizeObserver(resize).observe(host);
    document.addEventListener('visibilitychange', requestDraw);
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      canvas.remove();
      img.hidden = false;
      if (isHero) usePreview();
    });
    resize();
    return requestDraw;
  }
  refreshHero = mount(hero,true);
  try { refreshView = mount(detail,false); } catch { /* A ilustração mantém os destaques. */ }
}

navigation();
openingDay();
setupGuide();
booking();
explorer();
reveal();
setupMovement();
loadTooth().catch(usePreview);
