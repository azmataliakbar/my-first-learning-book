/* ============================================================
   My First Learning Book — logic
   Pure vanilla JS. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  /* ---------------- Data ---------------- */
  const PALETTES = [
    { bg1: "#ffe3e3", bg2: "#ffd0d0", accent: "#e53935" }, // A Apple
    { bg1: "#fff6d6", bg2: "#ffedb0", accent: "#f9a825" }, // B Banana
    { bg1: "#ffe8d9", bg2: "#ffd3b0", accent: "#ef6c00" }, // C Cat
    { bg1: "#f5e6d3", bg2: "#ecd5bb", accent: "#8d6e63" }, // D Dog
    { bg1: "#fff8ee", bg2: "#ffefd6", accent: "#f57c00" }, // E Egg
    { bg1: "#dff1ff", bg2: "#c3e4ff", accent: "#0288d1" }, // F Fish
    { bg1: "#eceff1", bg2: "#dbe4ea", accent: "#546e7a" }, // G Goat
    { bg1: "#f0e3d3", bg2: "#e6d3bc", accent: "#795548" }, // H Horse
    { bg1: "#ffe4ec", bg2: "#ffcdd7", accent: "#ec407a" }, // I Ice-cream
    { bg1: "#dff6f0", bg2: "#c2ece1", accent: "#00897b" }, // J Jar
  ];

  const WORDS = ["Apple", "Banana", "Cat", "Dog", "Egg", "Fish", "Goat", "Horse", "Ice-cream", "Jar"];

  // A–G use cleaned transparent PNGs; H/I/J use the downloaded files as-is.
  const ALPHABET_IMAGES = [
    "apple.png", "banana.png", "cat.png", "dog.png", "egg.png",
    "fish.png", "goat.png", "horse2.png", "ice-cream2.png", "jar2.png",
  ];

  const ALPHABETS = WORDS.map((word, i) => ({
    letter: String.fromCharCode(65 + i), // A..J
    word: word,
    img: "assets/images/" + ALPHABET_IMAGES[i],
    palette: PALETTES[i],
  }));

  const NUMBER_WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  const NUMBERS = NUMBER_WORDS.map((word, i) => {
    const n = i + 1;
    const fruit = n % 2 === 1 ? "Apple" : "Banana";
    return {
      number: n,
      word: word,
      fruit: fruit,
      count: n,
      img: "assets/images/" + fruit.toLowerCase() + ".png",
      palette: PALETTES[i],
      phrase: word + " " + fruit + (n > 1 ? "s" : ""),
    };
  });

  /* ---------------- State ---------------- */
  const state = {
    mode: "alphabet", // "alphabet" | "number"
    index: 0,
    playing: false,
    soundOn: true,
    voiceGender: "woman",
  };

  function loadPrefs() {
    try {
      const v = localStorage.getItem("mlb_voice");
      if (v === "man" || v === "woman") state.voiceGender = v;
      const s = localStorage.getItem("mlb_sound");
      if (s === "0") state.soundOn = false;
    } catch (e) { /* storage unavailable — use defaults */ }
  }
  function saveVoice() { try { localStorage.setItem("mlb_voice", state.voiceGender); } catch (e) {} }
  function saveSound() { try { localStorage.setItem("mlb_sound", state.soundOn ? "1" : "0"); } catch (e) {} }

  /* ---------------- DOM refs ---------------- */
  const welcomeScreen = $("screen-welcome");
  const learnScreen = $("screen-learn");
  const completeScreen = $("screen-complete");

  const btnAlphabets = $("btn-alphabets");
  const btnNumbers = $("btn-numbers");
  const btnWoman = $("btn-woman");
  const btnMan = $("btn-man");
  const btnSound = $("btn-sound");

  const btnHome = $("btn-home");
  const btnModeAlpha = $("btn-mode-alpha");
  const btnModeNum = $("btn-mode-num");
  const btnSoundTop = $("btn-sound-top");
  const learnStage = $("learn-stage");
  const pageTitle = $("page-title");
  const alphaLayout = $("alpha-layout");
  const targetLetter = $("target-letter");
  const letterBig = $("letter-big");
  const letterSmall = $("letter-small");
  const targetObject = $("target-object");
  const objectImg = $("object-img");
  const objectName = $("object-name");
  const numLayout = $("num-layout");
  const targetNumber = $("target-number");
  const targetFruits = $("target-fruits");
  const fruitGrid = $("fruit-grid");
  const arrowEl = $("arrow");

  const btnPrev = $("btn-prev");
  const btnPlay = $("btn-play");
  const btnPause = $("btn-pause");
  const btnRepeat = $("btn-repeat");
  const btnNext = $("btn-next");
  const btnWomanLearn = $("btn-woman-learn");
  const btnManLearn = $("btn-man-learn");

  const confetti = $("confetti");
  const completeEmoji = $("complete-emoji");
  const completeTitle = $("complete-title");
  const completeSub = $("complete-sub");
  const btnAgain = $("btn-again");
  const btnCompleteHome = $("btn-complete-home");

  const screens = [welcomeScreen, learnScreen, completeScreen];

  /* ---------------- Voice system ---------------- */
  let voices = [];
  let voicesReadyPromise = null;
  function loadVoices() {
    if ("speechSynthesis" in window) {
      voices = window.speechSynthesis.getVoices();
    }
    return voices;
  }
  function waitForVoices() {
    loadVoices();
    if (voices.length || !("speechSynthesis" in window)) return Promise.resolve(voices);
    if (!voicesReadyPromise) {
      voicesReadyPromise = new Promise((resolve) => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          window.speechSynthesis.removeEventListener("voiceschanged", onChanged);
          loadVoices();
          resolve(voices);
        };
        const onChanged = () => {
          loadVoices();
          if (voices.length) finish();
        };
        const timer = setTimeout(finish, 1800);
        window.speechSynthesis.addEventListener("voiceschanged", onChanged);
        onChanged();
      }).finally(() => { voicesReadyPromise = null; });
    }
    return voicesReadyPromise;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }
  loadVoices();

  const MALE_HINTS = /\b(male|david|daniel|james|mark|george|alex|ryan|thomas|fred|matthew|matt|oliver|guy|eric|harry|william|paul|peter)\b/i;
  const FEMALE_HINTS = /\b(female|samantha|victoria|karen|zira|susan|serena|kate|joanna|emma|ava|olivia|sonia|tessa|allison|hazel|michelle|linda|mary|emily)\b/i;

  function pickVoice(gender) {
    const en = voices.filter((v) => v.lang && v.lang.toLowerCase().indexOf("en") === 0);
    const pool = en.length ? en : voices;
    if (!pool.length) return { voice: null, matched: false };
    const re = gender === "man" ? MALE_HINTS : FEMALE_HINTS;
    const matched = pool.find((v) => re.test(v.name));
    if (matched) return { voice: matched, matched: true };
    if (gender === "man") {
      const notClearlyFemale = pool.find((v) => !FEMALE_HINTS.test(v.name));
      if (notClearlyFemale) return { voice: notClearlyFemale, matched: false };
    }
    return { voice: pool[0], matched: false };
  }

  function estimateMs(text) {
    return Math.max(900, text.length * 115);
  }

  let activeSpeakResolve = null;
  let activeAudio = null;

  function voiceClipPath(text) {
    const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return "assets/sounds/voices/man/" + slug + ".wav";
  }

  function speakWithBrowser(text, finish) {
    if (!("speechSynthesis" in window)) {
      setTimeout(finish, estimateMs(text));
      return;
    }
    (async function () {
      await waitForVoices();
      const u = new SpeechSynthesisUtterance(text);
      const selection = pickVoice(state.voiceGender);
      if (selection.voice) u.voice = selection.voice;
      u.rate = 0.8;
      u.pitch = 1;
      u.volume = 1;

      let done = false;
      const once = () => { if (!done) { done = true; finish(); } };
      u.onend = once;
      u.onerror = once;

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      setTimeout(once, estimateMs(text) + 2000);
    })();
  }

  function speak(text) {
    return new Promise((resolve) => {
      const finish = () => {
        if (activeSpeakResolve === finish) activeSpeakResolve = null;
        resolve();
      };
      activeSpeakResolve = finish;

      if (!state.soundOn) {
        setTimeout(finish, 850);
        return;
      }
      if (state.voiceGender === "man") {
        const audio = new Audio(voiceClipPath(text));
        activeAudio = audio;
        let done = false;
        const finishClip = () => {
          if (done) return;
          done = true;
          if (activeAudio === audio) activeAudio = null;
          finish();
        };
        const fallback = () => {
          if (done) return;
          done = true;
          if (activeAudio === audio) activeAudio = null;
          speakWithBrowser(text, finish);
        };
        audio.onended = finishClip;
        audio.onerror = fallback;
        audio.play().catch(fallback);
        return;
      }
      speakWithBrowser(text, finish);
    });
  }

  function stopSpeech() {
    if (activeSpeakResolve) {
      activeSpeakResolve();
      activeSpeakResolve = null;
    }
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  /* ---------------- Sound effects (Web Audio) ---------------- */
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        audioCtx = null;
      }
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
  }
  function chime(kind) {
    if (!state.soundOn) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const base = kind === "land" ? 740 : 520;
    o.type = "sine";
    o.frequency.setValueAtTime(base, now);
    o.frequency.exponentialRampToValueAtTime(base * 1.5, now + 0.14);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    o.connect(g).connect(audioCtx.destination);
    o.start(now);
    o.stop(now + 0.4);
  }

  /* ---------------- Arrow ---------------- */
  let currentHighlight = null;

  function positionArrow(target) {
    const stageRect = learnStage.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const aw = arrowEl.offsetWidth || 60;
    const ah = arrowEl.offsetHeight || 60;
    const x = tRect.left - stageRect.left + tRect.width / 2 - aw / 2;
    const y = tRect.top - stageRect.top - ah + 6;
    arrowEl.style.transform = "translate(" + x + "px, " + y + "px)";
  }

  function snapArrow(target) {
    arrowEl.style.transition = "none";
    positionArrow(target);
    void arrowEl.offsetHeight; // force reflow so the next move glides
    arrowEl.style.transition = "";
  }

  function highlight(target) {
    if (currentHighlight === target) return;
    if (currentHighlight) currentHighlight.classList.remove("pointed");
    target.classList.add("pointed");
    currentHighlight = target;
  }
  function clearHighlight() {
    if (currentHighlight) currentHighlight.classList.remove("pointed");
    currentHighlight = null;
  }

  /* ---------------- Rendering ---------------- */
  function showScreen(el) {
    screens.forEach(function (s) { s.hidden = (s !== el); });
  }

  function renderFruits(d) {
    fruitGrid.innerHTML = "";
    for (let i = 0; i < d.count; i++) {
      const img = document.createElement("img");
      img.src = d.img;
      img.alt = d.fruit;
      img.draggable = false;
      fruitGrid.appendChild(img);
    }
  }

  function renderLearnPage() {
    const isAlpha = state.mode === "alphabet";
    const data = isAlpha ? ALPHABETS[state.index] : NUMBERS[state.index];
    const p = data.palette;

    learnScreen.style.setProperty("--bg1", p.bg1);
    learnScreen.style.setProperty("--bg2", p.bg2);
    learnScreen.style.setProperty("--accent", p.accent);

    alphaLayout.hidden = !isAlpha;
    numLayout.hidden = isAlpha;

    if (isAlpha) {
      pageTitle.textContent = "Letter " + data.letter + "  ·  " + (state.index + 1) + " of 10";
      letterBig.textContent = data.letter;
      letterSmall.textContent = data.letter.toLowerCase();
      objectImg.src = data.img;
      objectImg.alt = data.word;
      objectName.textContent = data.word.toUpperCase();
    } else {
      pageTitle.textContent = "Number " + data.number + "  ·  " + (state.index + 1) + " of 10";
      targetNumber.textContent = data.number;
      renderFruits(data);
    }
  }

  /* ---------------- Sequence orchestration ---------------- */
  let seqToken = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function pointAndSpeak(target, text, token) {
    if (token !== seqToken) return;
    positionArrow(target);
    highlight(target);
    chime("land");
    await speak(text);
  }

  async function runSequence() {
    seqToken++;
    const token = seqToken;
    state.playing = true;
    updatePlayUI();
    arrowEl.classList.add("visible");
    arrowEl.classList.remove("paused");

    const firstTarget = state.mode === "alphabet" ? targetLetter : targetNumber;
    snapArrow(firstTarget);

    while (state.playing && token === seqToken) {
      if (state.mode === "alphabet") {
        const d = ALPHABETS[state.index];
        await pointAndSpeak(targetLetter, d.letter, token);
        await pointAndSpeak(targetObject, d.word, token);
        await speak(d.letter + " for " + d.word, token);
      } else {
        const d = NUMBERS[state.index];
        await pointAndSpeak(targetNumber, d.word, token);
        await pointAndSpeak(targetFruits, d.phrase, token);
      }
      await sleep(650);
    }
  }

  function startSequence() {
    clearHighlight();
    runSequence();
  }

  function pauseSequence() {
    state.playing = false;
    seqToken++;
    stopSpeech();
    arrowEl.classList.add("paused");
    updatePlayUI();
  }

  function stopAll() {
    state.playing = false;
    seqToken++;
    stopSpeech();
    arrowEl.classList.remove("visible");
    arrowEl.classList.add("paused");
    clearHighlight();
    updatePlayUI();
  }

  /* ---------------- Navigation ---------------- */
  function goMode(mode) {
    state.mode = mode;
    state.index = 0;
    stopAll();
    updateModeUI();
    showScreen(learnScreen);
    renderLearnPage();
    startSequence();
  }

  function goHome() {
    stopAll();
    showScreen(welcomeScreen);
  }

  function goPage() {
    stopAll();
    renderLearnPage();
    startSequence();
  }

  function nextPage() {
    const list = state.mode === "alphabet" ? ALPHABETS : NUMBERS;
    if (state.index >= list.length - 1) {
      stopAll();
      showCompletion();
      return;
    }
    state.index++;
    goPage();
  }

  function prevPage() {
    if (state.index > 0) {
      state.index--;
      goPage();
    }
  }

  function showCompletion() {
    completeEmoji.textContent = "🎉";
    completeTitle.textContent = state.mode === "alphabet" ? "You know your letters!" : "You can count!";
    completeSub.textContent = state.mode === "alphabet" ? "A to J — all done!" : "1 to 10 — all done!";
    showScreen(completeScreen);
    launchConfetti();
  }

  function launchConfetti() {
    const colors = ["#ef4444", "#f97316", "#f59e0b", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
    confetti.innerHTML = "";
    for (let i = 0; i < 60; i++) {
      const s = document.createElement("span");
      s.style.left = Math.random() * 100 + "%";
      s.style.background = colors[Math.floor(Math.random() * colors.length)];
      s.style.animationDuration = (Math.random() * 2 + 2) + "s";
      s.style.animationDelay = (Math.random() * 2) + "s";
      s.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      confetti.appendChild(s);
    }
  }

  /* ---------------- UI updates ---------------- */
  function updatePlayUI() {
    btnPlay.classList.toggle("is-active", state.playing);
    btnPause.classList.toggle("is-active", !state.playing);
  }

  function updateVoiceUI() {
    const man = state.voiceGender === "man";
    btnMan.classList.toggle("is-active", man);
    btnManLearn.classList.toggle("is-active", man);
    btnWoman.classList.toggle("is-active", !man);
    btnWomanLearn.classList.toggle("is-active", !man);
  }

  function updateSoundUI() {
    btnSound.textContent = state.soundOn ? "SOUND ON" : "SOUND OFF";
    btnSound.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
    btnSound.classList.toggle("is-active", state.soundOn);
    btnSoundTop.textContent = state.soundOn ? "🔊" : "🔇";
    btnSoundTop.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
  }

  function updateModeUI() {
    const alpha = state.mode === "alphabet";
    btnModeAlpha.classList.toggle("is-active", alpha);
    btnModeNum.classList.toggle("is-active", !alpha);
  }

  function setVoice(g) {
    state.voiceGender = g;
    saveVoice();
    updateVoiceUI();
    chime("tap");
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    saveSound();
    if (!state.soundOn) stopSpeech();
    updateSoundUI();
    if (state.soundOn) chime("tap");
  }

  /* ---------------- Wiring ---------------- */
  function bind() {
    btnAlphabets.addEventListener("click", function () { goMode("alphabet"); });
    btnNumbers.addEventListener("click", function () { goMode("number"); });
    btnModeAlpha.addEventListener("click", function () { if (state.mode !== "alphabet") goMode("alphabet"); });
    btnModeNum.addEventListener("click", function () { if (state.mode !== "number") goMode("number"); });

    btnHome.addEventListener("click", goHome);
    btnCompleteHome.addEventListener("click", goHome);
    btnAgain.addEventListener("click", function () { goMode(state.mode); });

    btnPrev.addEventListener("click", prevPage);
    btnNext.addEventListener("click", nextPage);
    btnPlay.addEventListener("click", startSequence);
    btnPause.addEventListener("click", pauseSequence);
    btnRepeat.addEventListener("click", startSequence);

    btnMan.addEventListener("click", function () { setVoice("man"); });
    btnWoman.addEventListener("click", function () { setVoice("woman"); });
    btnManLearn.addEventListener("click", function () { setVoice("man"); });
    btnWomanLearn.addEventListener("click", function () { setVoice("woman"); });

    btnSound.addEventListener("click", toggleSound);
    btnSoundTop.addEventListener("click", toggleSound);
  }

  /* ---------------- Init ---------------- */
  function init() {
    loadPrefs();
    updateVoiceUI();
    updateSoundUI();
    updateModeUI();
    updatePlayUI();
    showScreen(welcomeScreen);
    bind();

    // Prime audio on the first real interaction (browser autoplay policy).
    window.addEventListener("pointerdown", function prime() {
      ensureAudio();
      loadVoices();
      window.removeEventListener("pointerdown", prime);
    });
  }

  init();
})();
