
(() => {
  'use strict';

  const stage = document.getElementById('portraitStage');
  const eyes = [...document.querySelectorAll('.eye')];
  const noteButton = document.getElementById('noteButton');
  const noteModal = document.getElementById('noteModal');
  const closeNote = document.getElementById('closeNote');
  const musicButton = document.getElementById('musicButton');

  if (!stage || eyes.length !== 2) return;

  const clamp = (value, min, max) =>
    Math.min(max, Math.max(min, value));

  // Make her eyes follow the mouse or finger
  function moveEyes(clientX, clientY) {
    const rect = stage.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const horizontal = clamp(
      (clientX - (rect.left + rect.width / 2)) /
      (rect.width / 2), -1, 1
    );

    const vertical = clamp(
      (clientY - (rect.top + rect.height / 2)) /
      (rect.height / 2), -1, 1
    );

    const dx = horizontal * 5.5;
    const dy = vertical * 3.1;

    eyes.forEach((eye) => {
      const iris = eye.querySelector('.iris');

      iris.style.left =
        `calc(var(--iris-x, 62%) + ${dx}px)`;

      iris.style.top =
        `calc(50% + ${dy}px)`;
    });
  }

  // Reset eyes when cursor leaves
  function resetEyes() {
    eyes.forEach((eye) => {
      const iris = eye.querySelector('.iris');

      iris.style.left = '';
      iris.style.top = '';
    });
  }

  // PC and mobile touch support
  stage.addEventListener('pointermove', (event) => {
    moveEyes(event.clientX, event.clientY);
  });

  stage.addEventListener('pointerleave', resetEyes);
  stage.addEventListener('pointercancel', resetEyes);

  // Automatic blinking animation
  function blink() {
    stage.classList.add('blinking');

    window.setTimeout(() => {
      stage.classList.remove('blinking');
    }, 170);

    window.setTimeout(
      blink,
      2200 + Math.random() * 2600
    );
  }

  window.setTimeout(blink, 1800);

  // Love letter popup
  function openNote() {
    noteModal.hidden = false;
    closeNote.focus();
  }

  function hideNote() {
    noteModal.hidden = true;
    noteButton.focus();
  }

  noteButton.addEventListener('click', openNote);
  closeNote.addEventListener('click', hideNote);

  noteModal.addEventListener('click', (event) => {
    if (event.target === noteModal) {
      hideNote();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !noteModal.hidden) {
      hideNote();
    }
  });

  // Original retro chiptune music
  let audioContext = null;
  let musicTimer = null;
  let noteIndex = 0;

  const melody = [
    659.25, 783.99, 880, 783.99,
    659.25, 587.33, 523.25, 587.33
  ];

  function playNote(frequency) {
    if (!audioContext) return;

    const now = audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'square';

    oscillator.frequency.setValueAtTime(
      frequency, now
    );

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
      0.035, now + 0.018
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001, now + 0.22
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.24);
  }

  // Music ON/OFF button
  async function toggleMusic() {

    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;

      musicButton.textContent = '♫ Music: OFF';
      musicButton.setAttribute('aria-pressed', 'false');

      return;
    }

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      musicButton.textContent = '♫ Audio unavailable';
      return;
    }

    try {
      audioContext =
        audioContext || new AudioContextClass();

      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      playNote(melody[noteIndex % melody.length]);
      noteIndex++;

      musicTimer = window.setInterval(() => {
        playNote(melody[noteIndex % melody.length]);
        noteIndex++;
      }, 270);

      musicButton.textContent = '♫ Music: ON';

      musicButton.setAttribute('aria-pressed', 'true');

    } catch (error) {
      console.error(
        'Could not start the optional chiptune:',
        error
      );

      musicButton.textContent = '♫ Try music again';
    }
  }

  musicButton.addEventListener('click', toggleMusic);

})();


