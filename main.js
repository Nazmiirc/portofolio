import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  // --- Theme Switching ---
  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all
      themeBtns.forEach(b => b.classList.remove('active'));
      // Add active to clicked
      btn.classList.add('active');
      
      // Update body theme class
      const theme = btn.getAttribute('data-theme');
      document.body.className = theme;
    });
  });

  // --- View Navigation ---
  const navBtns = document.querySelectorAll('.nav-btn');
  const views = document.querySelectorAll('.view');
  
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      
      // Update nav buttons
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update views
      views.forEach(v => v.classList.remove('active'));
      document.getElementById(targetId).classList.add('active');
    });
  });

  // --- Task Gamification ---
  const bentoGrid = document.querySelector('.bento-grid');
  const healthFill = document.querySelector('.health-fill');
  let currentHealth = 70; // Start at 70%
  let activeTasks = document.querySelectorAll('.bento-tile[id^="task-"]').length;
  let taskIdCounter = activeTasks + 1;

  bentoGrid.addEventListener('click', (e) => {
    if (e.target.classList.contains('complete-btn')) {
      e.stopPropagation(); // Prevent tile click if any
      const btn = e.target;
      const tile = btn.closest('.bento-tile');
      
      // Squish animation
      btn.style.transform = 'scale(0.8)';
      setTimeout(() => {
        // Remove tile
        tile.style.opacity = '0';
        tile.style.transform = 'scale(0.8) translateY(20px)';
        
        setTimeout(() => {
          tile.remove();
          activeTasks--;
          
          // Update Boss Health
          currentHealth = Math.max(0, currentHealth - 25);
          healthFill.style.width = `${currentHealth}%`;
          
          // Check for Empty State
          if (activeTasks === 0) {
            showEmptyState();
          }
        }, 400);
      }, 150);
    }
  });

  function showEmptyState() {
    views.forEach(v => v.classList.remove('active'));
    document.getElementById('view-empty').classList.add('active');
    
    // Update nav to clear active states
    navBtns.forEach(b => b.classList.remove('active'));
  }

  // --- Timeline Initialization ---
  const timelineStream = document.querySelector('.timeline-stream');
  const mockTimelineData = [
    { time: '09:00 AM', title: 'Deep Work Block', desc: 'Focusing on Q3 Budget Report.' },
    { time: '10:00 AM', title: 'Team Sync', desc: 'Discuss Q4 goals and marketing.' },
    { time: '12:30 PM', title: 'Lunch Break', desc: 'Walk and podcast.' },
    { time: '02:00 PM', title: 'Client Call', desc: 'Review new design mockups with Alpha Corp.' },
    { time: '04:00 PM', title: 'Inbox Zero', desc: 'Clear out emails and prep for tomorrow.' }
  ];

  mockTimelineData.forEach(item => {
    const el = document.createElement('div');
    el.className = 'timeline-item';
    el.innerHTML = `
      <div class="timeline-time">${item.time}</div>
      <div class="timeline-content">
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </div>
    `;
    timelineStream.appendChild(el);
  });

  // --- Zenith (Focus Mode) ---
  const startFocusBtn = document.getElementById('btn-start-focus');
  const exitFocusBtn = document.getElementById('btn-exit-focus');
  const timerDisplay = document.getElementById('timer-display');
  const hapticPulsar = document.querySelector('.haptic-pulsar');
  
  let timerInterval;
  let timeLeft = 25 * 60; // 25 minutes
  let isFocusing = false;
  
  // Audio Context for Brown Noise
  let audioCtx;
  let noiseNode;
  
  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function startBrownNoise() {
    initAudio();
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Compensate for gain
    }
    
    noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;
    
    // Lowpass filter for deeper "brown" sound
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    
    // Gain to keep it subtle
    const gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.1;
    
    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    noiseNode.start();
  }

  function stopBrownNoise() {
    if (noiseNode) {
      noiseNode.stop();
      noiseNode.disconnect();
    }
  }

  function updateTimerDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  startFocusBtn.addEventListener('click', () => {
    if (!isFocusing) {
      isFocusing = true;
      startFocusBtn.textContent = 'Pause Deep Work';
      hapticPulsar.classList.add('active');
      startBrownNoise();
      
      timerInterval = setInterval(() => {
        if (timeLeft > 0) {
          timeLeft--;
          updateTimerDisplay();
        } else {
          // Timer finished
          clearInterval(timerInterval);
          stopFocusing();
        }
      }, 1000);
    } else {
      // Pause
      isFocusing = false;
      startFocusBtn.textContent = 'Resume Deep Work';
      hapticPulsar.classList.remove('active');
      stopBrownNoise();
      clearInterval(timerInterval);
    }
  });

  function stopFocusing() {
    isFocusing = false;
    startFocusBtn.textContent = 'Start Deep Work';
    hapticPulsar.classList.remove('active');
    stopBrownNoise();
    clearInterval(timerInterval);
  }

  exitFocusBtn.addEventListener('click', () => {
    stopFocusing();
    // Go back to dashboard
    document.querySelector('.nav-btn[data-target="view-pulse"]').click();
  });

  // --- Zero-Click Input Mock ---
  const nlSubmit = document.getElementById('nl-submit');
  const nlInput = document.getElementById('nl-input');
  
  nlSubmit.addEventListener('click', () => {
    const taskText = nlInput.value.trim();
    if (taskText !== '') {
      nlSubmit.textContent = 'Processing...';
      
      setTimeout(() => {
        // Create new bento tile
        const newTile = document.createElement('div');
        newTile.className = 'bento-tile tactile-btn';
        newTile.id = `task-${taskIdCounter++}`;
        newTile.innerHTML = `
          <div class="tile-content">
            <h3>${taskText}</h3>
            <p class="summary">Generated by AI Game Master</p>
            <button class="complete-btn">Complete</button>
          </div>
        `;
        
        // Insert before the input tile
        const inputTile = document.querySelector('.zero-click-input');
        bentoGrid.insertBefore(newTile, inputTile);
        activeTasks++;
        
        nlInput.value = '';
        nlSubmit.textContent = '✨ Generate Task';
        
        // Increase boss health slightly for new tasks to keep game balanced
        currentHealth = Math.min(100, currentHealth + 10);
        healthFill.style.width = `${currentHealth}%`;
      }, 1000);
    }
  });
  
  // --- Kinetic Typography Interactivity ---
  const kineticText = document.querySelector('.kinetic-text');
  kineticText.addEventListener('click', () => {
    // Make text dance on click
    kineticText.style.animation = 'none';
    kineticText.style.transform = `rotate(${Math.random() * 20 - 10}deg) scale(1.2)`;
    setTimeout(() => {
      kineticText.style.transform = 'none';
      kineticText.style.animation = 'floatText 3s infinite ease-in-out';
    }, 200);
  });
});
