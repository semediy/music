(() => {
  const notes = [
    ['Do', 0], ['Do♯ / Re♭', 1], ['Re', 2], ['Re♯ / Mi♭', 3], ['Mi', 4], ['Fa', 5],
    ['Fa♯ / Sol♭', 6], ['Sol', 7], ['Sol♯ / La♭', 8], ['La', 9], ['La♯ / Si♭', 10], ['Si', 11]
  ];
  const select = document.querySelector('#noteSelect');
  const display = document.querySelector('#noteDisplay');
  const octave = document.querySelector('#octaveRange');
  const statusText = document.querySelector('#statusText');
  const statusPill = document.querySelector('#status');
  const enableButton = document.querySelector('#shakeButton');
  const audioContext = window.AudioContext || window.webkitAudioContext;
  let context;
  let listening = false;
  let lastShake = 0;
  let previousMagnitude = 0;
  let toastTimer;

  for (const [label, semitone] of notes) {
    const option = document.createElement('option');
    option.value = semitone;
    option.textContent = label;
    option.selected = semitone === 9;
    select.append(option);
  }

  function noteName() {
    const [label] = notes[Number(select.value)];
    return `${label.split(' / ')[0]}${'₀₁₂₃₄₅₆₇₈₉'[Number(octave.value)]}`;
  }
  function updateNote() { display.textContent = noteName(); }
  select.addEventListener('change', updateNote);
  octave.addEventListener('input', updateNote);

  async function ensureAudio() {
    if (!audioContext) { showToast('Tento prehliadač nepodporuje prehrávanie zvuku.'); return false; }
    context ||= new audioContext();
    if (context.state === 'suspended') await context.resume();
    return true;
  }

  async function ring() {
    if (!await ensureAudio()) return;
    const midi = 12 * (Number(octave.value) + 1) + Number(select.value);
    const fundamental = 440 * Math.pow(2, (midi - 69) / 12);
    const now = context.currentTime;
    // Three inharmonic partials create a short, bell-like timbre.
    [1, 2.76, 5.4].forEach((ratio, i) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = fundamental * ratio;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime([0.24, 0.1, 0.045][i], now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + [1.35, 0.9, 0.55][i]);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 1.4);
    });
    if (navigator.vibrate) navigator.vibrate(45);
    statusText.textContent = `Zvoní tón ${noteName()}`;
    statusPill.classList.add('active');
    window.setTimeout(() => {
      if (listening) statusText.textContent = `Zatrasenie zapnuté · ${noteName()}`;
      else { statusText.textContent = 'Pripravený zazvoniť'; statusPill.classList.remove('active'); }
    }, 1400);
  }

  function motionHandler(event) {
    const a = event.accelerationIncludingGravity || event.acceleration;
    if (!a) return;
    const magnitude = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    const delta = Math.abs(magnitude - previousMagnitude);
    previousMagnitude = magnitude;
    const now = Date.now();
    if (delta > 13 && now - lastShake > 1100) { lastShake = now; ring(); }
  }

  async function enableMotion() {
    if (listening) {
      window.removeEventListener('devicemotion', motionHandler);
      listening = false;
      enableButton.classList.remove('enabled');
      enableButton.querySelector('strong').textContent = 'Zapnúť zvonenie zatrasením';
      enableButton.querySelector('small').textContent = 'Vyžaduje povolenie na pohyb telefónu';
      statusText.textContent = 'Pripravený zazvoniť';
      statusPill.classList.remove('active');
      return;
    }
    await ensureAudio();
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const permission = await DeviceMotionEvent.requestPermission();
        if (permission !== 'granted') throw new Error('Povolenie nebolo udelené');
      }
      if (!('DeviceMotionEvent' in window)) throw new Error('Snímač pohybu nie je dostupný');
      window.addEventListener('devicemotion', motionHandler);
      listening = true;
      enableButton.classList.add('enabled');
      enableButton.querySelector('strong').textContent = 'Zvonenie zatrasením je zapnuté';
      enableButton.querySelector('small').textContent = 'Teraz zatras telefónom';
      statusText.textContent = `Zatrasenie zapnuté · ${noteName()}`;
      statusPill.classList.add('active');
      showToast('Zatrias telefónom a začuješ zvonček.');
    } catch (error) {
      showToast(error.message === 'Povolenie nebolo udelené' ? 'Povoľ prístup k snímaču pohybu.' : 'Snímač pohybu nie je dostupný. Použi tlačidlo zvončeka.');
    }
  }

  function showToast(message) {
    const toast = document.querySelector('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  enableButton.addEventListener('click', enableMotion);
  document.querySelector('#testButton').addEventListener('click', ring);
  document.querySelector('#bellButton').addEventListener('click', ring);
  document.querySelector('#soundToggle').addEventListener('click', async (event) => {
    if (context && context.state === 'running') {
      await context.suspend(); event.currentTarget.textContent = '🔇'; showToast('Zvuk je vypnutý.');
    } else {
      if (await ensureAudio()) { event.currentTarget.textContent = '🔊'; await ring(); }
    }
  });
  updateNote();
})();
