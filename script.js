'use strict';

/* ══════════════════════════════════════════════════════
   교실 탈출 프로젝트 — 겨울방학을 기다리며
   script.js

   ★ 이미지 문제로 바꾸는 방법:
     1) type: 'text'  →  type: 'image'
     2) src 필드에 이미지 경로나 base64 데이터 추가
        예) src: 'q1.png'  또는  src: `data:image/png;base64,iVBOR...`
     3) answer 필드에 실제 정답 입력

   ★ 텍스트 문제:
     content 필드에 HTML 직접 작성

   ★ 정답이 여러 개일 때:
     answer: ['정답1', '정답2']  처럼 배열로 적으면 둘 다 정답 처리
     (입력값의 띄어쓰기는 자동으로 무시합니다)

   ★ note(힌트 박스) 사용법:
     note: '힌트 내용'  →  문제 위에 하이라이트 박스로 표시
     힌트 없으면 note: ''
   ══════════════════════════════════════════════════════ */

/* ── 문제 데이터 ─────────────────────────────────── */
const problems = [
  {
    id: 1,
    title: '1번 문제',
    answer: ['이미쪄서', '이미쪘으니까', '이미쪘기때문에', '이미쪘잖아', '벌써쪄서', '이미찐거라서'],
    type: 'text',
    content: `<p>만두를 먹으면<br>살이 찌지 않는 이유는?</p>`,
    note: '',
  },
  {
    id: 2,
    title: '2번 문제',
    answer: '아마도',
    type: 'text',
    content: `<p>있을 수도 있고<br>없을 수도 있는 섬은?</p>`,
    note: '',
  },
  {
    id: 3,
    title: '3번 문제',
    answer: '콘테스트',
    type: 'text',
    content: `<p>옥수수가 보는<br>시험은?</p>`,
    note: '',
  },
  {
    id: 4,
    title: '4번 문제',
    answer: '사무실',
    type: 'text',
    content: `<p>무 4개가 모여 있는<br>방 이름은?</p>`,
    note: '',
  },
  {
    id: 5,
    title: '5번 문제',
    answer: '우편함',
    type: 'text',
    content: `<p>소가 편하게<br>쉴 수 있는 곳은?</p>`,
    note: '',
  },
  {
    id: 6,
    title: '6번 문제',
    answer: '콩나물',
    type: 'text',
    content: `<p>팥이 콩에게<br>물을 달라고 할 때 하는 말은?</p>`,
    note: '',
  },
  {
    id: 7,
    title: '7번 문제',
    answer: ['돈가스', '돈까스'],
    type: 'text',
    content: `<p>"방귀 좀 뀌지 마!"를<br>영어로 하면?</p>`,
    note: '정답은 한글로 입력하세요.',
  },
];

/* ── 상수 ─────────────────────────────────────────── */
const TOTAL     = problems.length;
const MAX_LIVES = 15;

/* ── 상태 ─────────────────────────────────────────── */
let cur   = 0;
let lives = MAX_LIVES;
let busy  = false;

/* ── DOM 참조 ─────────────────────────────────────── */
const $ = id => document.getElementById(id);

const startPanel    = $('startPanel');
const gamePanel     = $('gamePanel');
const startBtn      = $('startBtn');
const resetTopBtn   = $('resetTop');
const qrBtn         = $('qrBtn');
const qrOverlay     = $('qrOverlay');
const qrCloseBtn    = $('qrCloseBtn');
const answerInput   = $('answerInput');
const submitBtn     = $('submitBtn');
const feedbackEl    = $('feedback');
const progressEl    = $('progress');
const iceBarEl      = $('iceBar');
const lifeText      = $('lifeText');
const heartsEl      = $('hearts');
const problemTitle  = $('problemTitle');
const problemNote   = $('problemNote');
const problemMedia  = $('problemMedia');
const problemNo     = $('problemNo');
const successOverlay= $('successOverlay');

const intro1Panel     = $('intro1Panel');
const intro1NextBtn   = $('intro1NextBtn');
const intro2Panel     = $('intro2Panel');
const dialogueText    = $('introDialogueText');
const dialogCursor    = $('dialogueCursor');
const dialogueDots    = $('dialogueDots');
const introNextBtn    = $('introNextBtn');
const silhouetteWrap  = $('silhouetteWrap');

const endingOverlay     = $('endingOverlay');
const endingTextEl      = $('endingText');
const endingCursorEl    = $('endingCursor');
const endingDotsEl      = $('endingDots');
const endingNextBtn     = $('endingNextBtn');
const endingDialogueBox = $('endingDialogueBox');

/* ── 인트로 대화 ──────────────────────────────────── */
const DIALOGUES = [
  '12월, 창밖에 첫눈이 내렸다. 겨울방학까지 이제 조금만 더 기다리면 된다!',
  '그때, 눈 덮인 운동장 저편에서 누군가 교실을 올려다보고 있었다...',
  '그런데 이상하다. 교실 달력이 꽁꽁 얼어붙어 날짜가 넘어가지 않는다!',
  '이대로면 겨울방학이 영영 오지 않는다... 얼음 속 달력 뒤에는 쪽지 7장이 붙어 있었다.',
  '문제를 하나 풀 때마다 얼음이 녹는다고 한다. 달력을 녹이고 겨울방학을 되찾자!',
];

/* ── 엔딩 대화 (카피바라 대사) ──────────────────── */
const ENDING_PHASE1_TEXT = '마지막 얼음이 녹자 멈춰 있던 달력이 다시 넘어가기 시작했다! 그때 창문 밖에서 김이 모락모락 나는 누군가가 다가온다...';
const ENDING_DIALOGUES = [
  '얘들아, 오랜만이다바라! 여름방학 때 바닷가에서 만난 나, 기억하냐바라?',
  '운동장에서 지켜보던 것도 나였다바라. 달력이 얼어서 걱정했는데, 너희 힘으로 다 녹였구나바라!',
  '나도 따끈한 온천에 몸 담그고 겨울방학만 손꼽아 기다리는 중이다바라~',
  '방학까지 남은 날도 감기 조심하고, 친구들이랑 사이좋게 지내야 한다바라.',
  '그럼 조금만 더 힘내자바라. 겨울방학에 또 만나자바라, 뿅~',
];

/* ══════════════════════════════════════════════════════
   눈 내리기 (인트로·엔딩 배경)
   ══════════════════════════════════════════════════════ */
function makeSnow(container, count) {
  if (!container || container.childElementCount) return;
  for (let i = 0; i < count; i++) {
    const f    = document.createElement('span');
    const size = 2 + Math.random() * 4;
    f.className = 'flake';
    f.style.left              = `${Math.random() * 100}%`;
    f.style.width             = `${size}px`;
    f.style.height            = `${size}px`;
    f.style.opacity           = (0.45 + Math.random() * 0.5).toFixed(2);
    f.style.animationDuration = `${7 + Math.random() * 9}s`;
    f.style.animationDelay    = `${-Math.random() * 16}s`;
    f.style.setProperty('--drift', `${-30 + Math.random() * 60}px`);
    container.appendChild(f);
  }
}
makeSnow($('intro1Snow'), 70);

/* ══════════════════════════════════════════════════════
   인트로 1 — 타이틀 화면
   ══════════════════════════════════════════════════════ */
$('intro1QrBtn').addEventListener('click', () => qrOverlay.classList.add('show'));

intro1NextBtn.addEventListener('click', () => {
  intro1Panel.classList.remove('active');
  intro2Panel.classList.add('active');
  makeSnow($('intro2Snow'), 55);
  runDialogue(0);
});

/* ══════════════════════════════════════════════════════
   인트로 2 — 눈 내리는 운동장 + 타이핑 대화
   ══════════════════════════════════════════════════════ */
let dlgIdx    = 0;
let typeTimer = null;

function runDialogue(idx) {
  dlgIdx = idx;
  syncDots(idx);

  /* ── 실루엣: 2번째 대사(idx=1)에서 등장, 다른 대사에서 퇴장 ── */
  if (idx === 1) {
    silhouetteWrap.classList.remove('sil-hide');
    void silhouetteWrap.offsetWidth;
    silhouetteWrap.classList.add('sil-show');
  } else if (silhouetteWrap.classList.contains('sil-show')) {
    silhouetteWrap.classList.remove('sil-show');
    silhouetteWrap.classList.add('sil-hide');
  }

  typeWriter(DIALOGUES[idx]);
}

function typeWriter(text) {
  dialogueText.textContent = '';
  dialogCursor.classList.remove('hidden');
  introNextBtn.style.display = 'none';
  let i = 0;
  clearInterval(typeTimer);
  typeTimer = setInterval(() => {
    dialogueText.textContent += text[i++];
    if (i >= text.length) {
      clearInterval(typeTimer);
      dialogCursor.classList.add('hidden');
      const isLast = (dlgIdx === DIALOGUES.length - 1);
      introNextBtn.textContent   = isLast ? '탈출 준비 ▶' : '다음 ▶';
      introNextBtn.style.display = 'inline-block';
    }
  }, 50);
}

function syncDots(idx) {
  dialogueDots.querySelectorAll('span').forEach((s, i) => {
    s.classList.toggle('active', i === idx);
  });
}

introNextBtn.addEventListener('click', () => {
  clearInterval(typeTimer);
  if (dlgIdx < DIALOGUES.length - 1) {
    runDialogue(dlgIdx + 1);
  } else {
    intro2Panel.classList.remove('active');
    startPanel.classList.add('active');
  }
});

/* ══════════════════════════════════════════════════════
   시작 패널
   ══════════════════════════════════════════════════════ */
startBtn.addEventListener('click', () => {
  startPanel.classList.remove('active');
  gamePanel.classList.add('active');
  qrBtn.style.display = 'none';
  initGame();
});

resetTopBtn.addEventListener('click', () => {
  if (confirm('처음으로 돌아가시겠습니까?')) location.reload();
});

qrBtn.addEventListener('click',      () => qrOverlay.classList.add('show'));
qrCloseBtn.addEventListener('click', () => qrOverlay.classList.remove('show'));
qrOverlay.addEventListener('click',  e => { if (e.target === qrOverlay) qrOverlay.classList.remove('show'); });

/* ══════════════════════════════════════════════════════
   게임 로직
   ══════════════════════════════════════════════════════ */
function initGame() {
  cur   = 0;
  lives = MAX_LIVES;
  iceBarEl.innerHTML = problems.map(() => '<span></span>').join('');
  renderHearts();
  loadProblem();
}

/* 하트 렌더링 */
function renderHearts() {
  heartsEl.innerHTML = '';
  for (let i = 0; i < MAX_LIVES; i++) {
    const span = document.createElement('span');
    span.className   = 'heart' + (i >= lives ? ' off' : '');
    span.textContent = '♥';
    heartsEl.appendChild(span);
  }
  lifeText.textContent = `정답 도전 횟수 ${lives} / ${MAX_LIVES}`;
}

/* 얼음 녹이기 진행 표시 */
function renderIce() {
  iceBarEl.querySelectorAll('span').forEach((s, i) => {
    s.classList.toggle('melted', i < cur);
  });
}

/* 문제 불러오기 */
function loadProblem() {
  const p = problems[cur];

  progressEl.textContent   = `문제 ${cur + 1} / ${TOTAL}`;
  problemTitle.textContent = p.title;
  problemNo.textContent    = `문제 번호 ${p.id}`;
  answerInput.value        = '';
  clearFeedback();
  renderIce();

  /* 노트(힌트 박스) */
  if (p.note) {
    problemNote.textContent   = p.note;
    problemNote.style.display = 'block';
  } else {
    problemNote.style.display = 'none';
  }

  /* 미디어 영역 */
  problemMedia.innerHTML = '';

  if (p.type === 'image') {
    const img = document.createElement('img');
    img.src = p.src;
    img.alt = p.title;
    problemMedia.appendChild(img);

  } else if (p.type === 'text') {
    const box = document.createElement('div');
    box.className = 'quiz-box';
    box.innerHTML = p.content;
    problemMedia.appendChild(box);

  } else {
    /* ── 이미지 준비 중 (placeholder) ── */
    const box = document.createElement('div');
    box.className = 'quiz-box';
    box.innerHTML = `
      <p style="color:var(--muted);">
        이미지 준비 중<br>
        <span style="font-size:13px; opacity:0.55;">${p.title}</span>
      </p>`;
    problemMedia.appendChild(box);
  }

  answerInput.focus();
}

/* 정답 비교 (띄어쓰기 무시, 정답 여러 개 허용) */
const normalize = s => String(s).replace(/\s+/g, '').toLowerCase();
function isCorrect(val, answer) {
  const list = Array.isArray(answer) ? answer : [answer];
  return list.some(a => normalize(a) === normalize(val));
}

/* 정답 제출 */
function checkAnswer() {
  if (busy) return;
  const val = answerInput.value.trim();
  if (!val) return;

  if (isCorrect(val, problems[cur].answer)) {
    busy = true;
    const left = TOTAL - cur - 1;
    sfxCorrect();
    showFeedback('ok', left > 0
      ? `정답입니다! 달력의 얼음이 조금 녹았어요. (남은 얼음 ${left}개)`
      : '정답입니다! 마지막 얼음이 녹고 있어요...');
    cur++;
    renderIce();
    setTimeout(() => {
      busy = false;
      if (cur >= TOTAL) {
        showEnding();
      } else {
        loadProblem();
      }
    }, 1200);
  } else {
    lives--;
    renderHearts();
    if (lives <= 0) {
      busy = true;
      sfxWrong();
      showFeedback('reset', '도전 횟수를 모두 소진했습니다. 처음부터 다시 시작합니다...');
      setTimeout(() => location.reload(), 2000);
    } else {
      sfxWrong();
      showFeedback('bad', `틀렸습니다. 남은 도전 횟수: ${lives}회`);
    }
  }
}

submitBtn.addEventListener('click', checkAnswer);
answerInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing) checkAnswer();
});

/* 피드백 표시 */
function showFeedback(type, msg) {
  feedbackEl.className   = `feedback show ${type}`;
  feedbackEl.textContent = msg;
}
function clearFeedback() {
  feedbackEl.className   = 'feedback';
  feedbackEl.textContent = '';
}

/* ══════════════════════════════════════════════════════
   엔딩 시퀀스 — 김 나는 카피바라 공개
   ══════════════════════════════════════════════════════ */
let endingIdx      = 0;
let endingTimer    = null;
let endingRevealed = false;

function showEnding() {
  stopBGM();
  startEndingMusic();
  endingRevealed = false;
  endingOverlay.classList.add('show');
  makeSnow($('endingSnow'), 45);

  /* 실루엣 보이기, 카피바라 숨기기 */
  const sil  = $('endingSilhouette');
  const capy = $('endingCapybara');
  sil.style.display = '';
  sil.classList.remove('sil-exit');
  capy.classList.remove('revealed');
  endingDialogueBox.classList.remove('capybara-speaking');

  /* 점 인디케이터 — 카피바라 대사 수만큼 */
  endingDotsEl.innerHTML = ENDING_DIALOGUES.map(() => '<span></span>').join('');

  /* 배지 초기화 */
  $('endingBadge').textContent = 'COUNTDOWN';

  /* Phase 1: 나레이션 타이핑 */
  endingTextEl.textContent = '';
  endingCursorEl.classList.remove('hidden');
  endingNextBtn.style.display = 'none';
  let i = 0;
  clearInterval(endingTimer);
  endingTimer = setInterval(() => {
    endingTextEl.textContent += ENDING_PHASE1_TEXT[i++];
    if (i >= ENDING_PHASE1_TEXT.length) {
      clearInterval(endingTimer);
      endingCursorEl.classList.add('hidden');
      endingNextBtn.textContent   = '정체 공개 ▶';
      endingNextBtn.style.display = 'inline-block';
    }
  }, 55);
}

function revealCapybara() {
  const sil  = $('endingSilhouette');
  const capy = $('endingCapybara');

  endingNextBtn.style.display = 'none';
  endingTextEl.textContent    = '';
  endingCursorEl.classList.add('hidden');

  /* 실루엣 퇴장 */
  sil.classList.add('sil-exit');

  setTimeout(() => {
    sil.style.display = 'none';
    capy.classList.add('revealed');
    $('endingBadge').textContent = '겨울 방학 메이트 : 카피바라';
    endingDialogueBox.classList.add('capybara-speaking');
  }, 460);

  /* 카피바라 대사 시작 */
  setTimeout(() => {
    runEndingDialogue(0);
  }, 1100);
}

function runEndingDialogue(idx) {
  endingIdx = idx;
  endingDotsEl.querySelectorAll('span').forEach((s, i) => {
    s.classList.toggle('active', i === idx);
  });
  endingTypeWriter(ENDING_DIALOGUES[idx]);
}

function endingTypeWriter(text) {
  endingTextEl.textContent = '';
  endingCursorEl.classList.remove('hidden');
  endingNextBtn.style.display = 'none';
  let i = 0;
  clearInterval(endingTimer);
  endingTimer = setInterval(() => {
    endingTextEl.textContent += text[i++];
    if (i >= text.length) {
      clearInterval(endingTimer);
      endingCursorEl.classList.add('hidden');
      const isLast = (endingIdx === ENDING_DIALOGUES.length - 1);
      endingNextBtn.textContent   = isLast ? '완료' : '다음 ▶';
      endingNextBtn.style.display = 'inline-block';
    }
  }, 55);
}

endingNextBtn.addEventListener('click', () => {
  clearInterval(endingTimer);
  if (!endingRevealed) {
    endingRevealed = true;
    revealCapybara();
  } else if (endingIdx < ENDING_DIALOGUES.length - 1) {
    runEndingDialogue(endingIdx + 1);
  } else {
    endingOverlay.classList.remove('show');
    showSuccess();
  }
});

/* ══════════════════════════════════════════════════════
   성공 오버레이
   ══════════════════════════════════════════════════════ */
function showSuccess() {
  successOverlay.classList.add('show');
  launchFireworks();
}

/* ══════════════════════════════════════════════════════
   축하 효과 (눈꽃 스파클 파티클)
   ══════════════════════════════════════════════════════ */
function launchFireworks() {
  const canvas = $('fireworks');
  const ctx    = canvas.getContext('2d');
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const COLORS    = ['#ffffff', '#d7e5f0', '#e7b75f', '#b9473a', '#9fc3e0'];
  const particles = [];

  function burst(x, y) {
    for (let i = 0; i < 40; i++) {
      const a = (Math.PI * 2 * i) / 40;
      const s = 1.2 + Math.random() * 3.2;
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        r: 1.2 + Math.random() * 2,
      });
    }
  }

  let frame = 0;
  (function tick() {
    ctx.fillStyle = 'rgba(27,40,64,0.16)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (frame % 34 === 0) {
      burst(
        canvas.width  * (0.15 + Math.random() * 0.7),
        canvas.height * (0.05 + Math.random() * 0.55),
      );
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x    += p.vx;
      p.y    += p.vy;
      p.vx   *= 0.985;
      p.vy    = p.vy * 0.985 + 0.04;
      p.life -= 0.014;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle   = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    frame++;
    if (frame < 320) requestAnimationFrame(tick);
  })();
}

/* ══════════════════════════════════════════════════════
   소리 — Web Audio API
   · 배경음: 으스스한 캐롤 ('Carol of the Bells', Leontovych 1914 동기)
   · 엔딩 음악: 같은 멜로디를 밝은 장조로
   · 효과음: 정답(얼음 깨지는 소리) / 오답(낮은 쿵)
   모든 소리는 out(출력 게인) 하나를 거치므로 소리 버튼으로 한 번에 끄고 켬
   ══════════════════════════════════════════════════════ */
let audioCtx = null;
let audioOut = null;
let muted    = false;

function getAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioOut = audioCtx.createGain();
    audioOut.gain.value = muted ? 0 : 1;
    audioOut.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/* ── 소리 켜기/끄기 버튼 ── */
const soundBtn = $('soundBtn');
function syncSoundBtn() {
  soundBtn.textContent = muted ? '소리 켜기' : '소리 끄기';
  soundBtn.setAttribute('aria-pressed', String(muted));
}
soundBtn.addEventListener('click', e => {
  e.stopPropagation();
  muted = !muted;
  getAudio();
  audioOut.gain.setTargetAtTime(muted ? 0 : 1, audioCtx.currentTime, 0.05);
  if (!muted && !bgm && !endingMusic) startBGM();
  syncSoundBtn();
});
syncSoundBtn();

const NOTE = {
  D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.0, C3: 130.81, D3: 146.83,
  G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99,
};

/* 곡 설정 두 가지 */
const SPOOKY = {
  beat: 0.62,                                          // 한 박 길이(초) — 클수록 느림
  ostinato: [[0, 'Bb4'], [1, 'A4'], [1.5, 'Bb4'], [2, 'G4']],   // 시♭-라-시♭-솔
  bass: ['G2', 'F2', 'Eb2', 'D2'],                     // 내려가는 베이스
  high: ['G5', 'F5', 'Eb5', 'D5'],
  highEvery: 2,                                        // 두 번째 프레이즈마다 높은 종
  detune: 9,                                           // 어긋난 쌍둥이 음 → 으스스한 떨림
  echo: 0.42,
  boxLen: 1.8,
  wind: true,
  ghost: true,
  volume: 0.55,
};
const WARM = {
  beat: 0.4,
  ostinato: [[0, 'B4'], [1, 'A4'], [1.5, 'B4'], [2, 'G4']],     // 시-라-시-솔 (장조)
  bass: ['G2', 'C3', 'D3', 'G2'],
  high: ['D5', 'E5', 'Fs5', 'G5'],
  highEvery: 1,
  detune: 0,
  echo: 0.22,
  boxLen: 1.3,
  wind: false,
  ghost: false,
  volume: 0.5,
};

function playCarol(cfg) {
  const ctx = getAudio();
  const BAR = cfg.beat * 3;
  const nodes = [];
  let running = true;
  let schedTimer = null;
  let ghostTimer = null;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(cfg.volume, ctx.currentTime + 2.5);
  master.connect(audioOut);

  /* 메아리(딜레이) */
  const echoIn   = ctx.createGain();
  const delay    = ctx.createDelay(2);
  const feedback = ctx.createGain();
  const echoTone = ctx.createBiquadFilter();
  delay.delayTime.value = cfg.beat * 0.75;
  feedback.gain.value   = cfg.echo;
  echoTone.type = 'lowpass';
  echoTone.frequency.value = 1600;
  echoIn.gain.value = 0.55;
  echoIn.connect(delay); delay.connect(echoTone);
  echoTone.connect(feedback); feedback.connect(delay);
  echoTone.connect(master);

  /* 겨울바람 */
  if (cfg.wind) {
    const buf  = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 450; bp.Q.value = 2.5;
    const wg = ctx.createGain(); wg.gain.value = 0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
    const lfoG = ctx.createGain(); lfoG.gain.value = 240;
    lfo.connect(lfoG); lfoG.connect(bp.frequency);
    const sw = ctx.createOscillator(); sw.frequency.value = 0.045;
    const swG = ctx.createGain(); swG.gain.value = 0.08;
    const base = ctx.createConstantSource(); base.offset.value = 0.1;
    sw.connect(swG); swG.connect(wg.gain); base.connect(wg.gain);
    src.connect(bp); bp.connect(wg); wg.connect(master);
    [src, lfo, sw, base].forEach(n => { n.start(); nodes.push(n); });
  }

  /* 오르골 한 음 */
  function musicBox(freq, t, vol, len) {
    const voices = [[1, 0, vol], [4, 0, vol * 0.12]];
    if (cfg.detune) voices.push([1, cfg.detune, vol * 0.45]);
    voices.forEach(([mult, cents, v]) => {
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.frequency.value = freq * mult;
      osc.detune.value    = cents;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (mult > 1 ? len * 0.35 : len));
      osc.connect(g); g.connect(master); g.connect(echoIn);
      osc.start(t); osc.stop(t + len + 0.05);
    });
  }

  /* 베이스 */
  function bass(freq, t, len) {
    const osc = ctx.createOscillator();
    const lp  = ctx.createBiquadFilter();
    const g   = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    lp.type = 'lowpass'; lp.frequency.value = 320;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.25);
    g.gain.setValueAtTime(0.11, t + len - 0.3);
    g.gain.linearRampToValueAtTime(0, t + len);
    osc.connect(lp); lp.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + len + 0.05);
  }

  /* 마디 단위 스케줄러 */
  let bar = 0;
  let nextBar = ctx.currentTime + 0.4;
  function scheduleBar(n, t) {
    const phrase = Math.floor(n / 8);
    cfg.ostinato.forEach(([b, name]) => musicBox(NOTE[name], t + b * cfg.beat, 0.075, cfg.boxLen));
    if (n >= 4) bass(NOTE[cfg.bass[n % 4]], t, BAR);
    if (n >= 4 && phrase % cfg.highEvery === cfg.highEvery - 1) {
      musicBox(NOTE[cfg.high[n % 4]], t, 0.05, cfg.boxLen * 1.8);
    }
  }
  schedTimer = setInterval(() => {
    if (!running) return;
    while (nextBar < ctx.currentTime + 0.8) {
      scheduleBar(bar, nextBar);
      bar++;
      nextBar += BAR;
    }
  }, 120);

  /* 유령 소리 */
  function ghost() {
    if (!running) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 2.6);
    vib.frequency.value = 5.5; vibG.gain.value = 9;
    vib.connect(vibG); vibG.connect(osc.frequency);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.028, t + 0.8);
    g.gain.linearRampToValueAtTime(0, t + 2.8);
    osc.connect(g); g.connect(master); g.connect(echoIn);
    osc.start(t); vib.start(t); osc.stop(t + 3); vib.stop(t + 3);
    ghostTimer = setTimeout(ghost, 14000 + Math.random() * 12000);
  }
  if (cfg.ghost) ghostTimer = setTimeout(ghost, 9000);

  /* 정지: 1초 동안 서서히 줄인 뒤 연결 끊기 */
  return function stop() {
    running = false;
    clearInterval(schedTimer);
    clearTimeout(ghostTimer);
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 1);
    setTimeout(() => {
      nodes.forEach(n => { try { n.stop(); } catch (_) {} });
      master.disconnect();
      echoTone.disconnect();
    }, 1100);
  };
}

let bgm = null;
let endingMusic = null;

function startBGM() {
  if (bgm || endingMusic) return;
  bgm = playCarol(SPOOKY);
}
function stopBGM() {
  if (bgm) { bgm(); bgm = null; }
}
function startEndingMusic() {
  if (endingMusic) return;
  setTimeout(() => { if (!endingMusic) endingMusic = playCarol(WARM); }, 900);
}

/* ── 효과음 ── */
function sfxCorrect() {
  const ctx = getAudio();
  const t = ctx.currentTime;
  /* 얼음 깨지는 '쨍': 짧은 고음 노이즈 */
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 3500;
  const ng = ctx.createGain(); ng.gain.value = 0.25;
  src.connect(hp); hp.connect(ng); ng.connect(audioOut);
  src.start(t);
  /* 반짝이는 두 음: 레-솔 */
  [[1174.66, 0.03], [1567.98, 0.13]].forEach(([f, dt]) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t + dt);
    g.gain.linearRampToValueAtTime(0.12, t + dt + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.9);
    o.connect(g); g.connect(audioOut);
    o.start(t + dt); o.stop(t + dt + 1);
  });
}

function sfxWrong() {
  const ctx = getAudio();
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(60, t + 0.35);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.35, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(g); g.connect(audioOut);
  o.start(t); o.stop(t + 0.55);
}

/* 배경음은 첫 사용자 클릭 때 시작 (소리 버튼 클릭은 제외) */
document.addEventListener('click', function startOnce(e) {
  if (e.target === soundBtn) return;
  document.removeEventListener('click', startOnce);
  if (!muted) startBGM();
});
