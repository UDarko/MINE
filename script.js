// Create background particles
function createParticles() {
  const container = document.getElementById('particles');
  const particleCount = 50;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    
    // Random size
    const size = Math.random() * 10 + 2;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    
    // Random position
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    
    // Random animation duration and delay
    const duration = Math.random() * 20 + 10;
    const delay = Math.random() * 5;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    
    // Random color
    const colors = ['#ff8c00', '#ffd700', '#ff6b6b', '#4ecdc4', '#1a535c'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    particle.style.backgroundColor = color;
    
    container.appendChild(particle);
  }
}

// COLLAPSIBLE
function togglePanel(id){ 
  const panel = document.getElementById(id);
  if (panel.classList.contains('closed')) {
    panel.classList.remove('closed');
    // For achievements, update the list when opened
    if (id === 'achievements') {
      updateAchievements();
    }
  } else {
    panel.classList.add('closed');
  }
}

// AUDIO SYSTEM
let audioContext;
let bgMusicOscillators = [];
let soundEnabled = true;
let musicEnabled = true;
let soundVolume = 0.5;
let musicVolume = 0.5;

function initAudio() {
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    // Start the audio context on user interaction
    document.addEventListener('click', function() {
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
    }, { once: true });
  } catch (e) {
    console.warn("Web Audio API not supported in this browser");
    soundEnabled = false;
    musicEnabled = false;
  }
}

function playSound(frequency, duration, type = "square", volume = 0.1) {
  if (!soundEnabled || !audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  
  gainNode.gain.setValueAtTime(volume * soundVolume, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
}

function playBackgroundMusic() {
  if (!musicEnabled || !audioContext) return;
  
  // Stop existing music if running
  stopBackgroundMusic();
  
  // Create a simple background melody inspired by JackSmith Weapons and Warriors
  const tempo = 100; // BPM
  const beatDuration = 60 / tempo; // seconds per beat
  
  // Create multiple oscillators for harmony
  const notes = [
    { freq: 220, duration: beatDuration, type: "sine" }, // A3
    { freq: 294, duration: beatDuration, type: "sine" }, // D4
    { freq: 330, duration: beatDuration, type: "sine" }, // F#4
    { freq: 262, duration: beatDuration * 2, type: "sine" }, // C4
    { freq: 220, duration: beatDuration, type: "sine" }, // A3
    { freq: 294, duration: beatDuration, type: "sine" }, // D4
    { freq: 330, duration: beatDuration, type: "sine" }, // F#4
    { freq: 294, duration: beatDuration * 2, type: "sine" } // D4
  ];
  
  let startTime = audioContext.currentTime;
  
  // Create bass line
  const bassNotes = [
    { freq: 110, duration: beatDuration * 2 }, // A2
    { freq: 147, duration: beatDuration * 2 }, // D3
    { freq: 165, duration: beatDuration * 2 }, // F#3
    { freq: 131, duration: beatDuration * 2 } // C3
  ];
  
  // Create percussion sounds
  const percNotes = [
    { freq: 1000, duration: 0.05, type: "triangle" },
    { freq: 800, duration: 0.05, type: "triangle" },
    { freq: 600, duration: 0.05, type: "triangle" },
    { freq: 400, duration: 0.05, type: "triangle" }
  ];
  
  // Play main melody
  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = note.freq;
    oscillator.type = note.type;
    
    gainNode.gain.setValueAtTime(0.05 * musicVolume, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + note.duration);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + note.duration);
    
    startTime += note.duration;
  }
  
  // Play bass line
  let bassTime = audioContext.currentTime;
  for (let i = 0; i < bassNotes.length; i++) {
    const note = bassNotes[i];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = note.freq;
    oscillator.type = "sawtooth";
    
    gainNode.gain.setValueAtTime(0.03 * musicVolume, bassTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, bassTime + note.duration);
    
    oscillator.start(bassTime);
    oscillator.stop(bassTime + note.duration);
    
    bassTime += note.duration;
  }
  
  // Play percussion
  let percTime = audioContext.currentTime;
  for (let i = 0; i < percNotes.length; i++) {
    const note = percNotes[i];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = note.freq;
    oscillator.type = note.type;
    
    gainNode.gain.setValueAtTime(0.08 * musicVolume, percTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, percTime + note.duration);
    
    oscillator.start(percTime);
    oscillator.stop(percTime + note.duration);
    
    percTime += note.duration;
  }
  
  // Schedule next loop
  setTimeout(playBackgroundMusic, startTime * 1000 - audioContext.currentTime * 1000);
}

function stopBackgroundMusic() {
  bgMusicOscillators.forEach(osc => {
    if (osc && osc.stop) {
      osc.stop();
    }
  });
  bgMusicOscillators = [];
}

function toggleSound() {
  soundEnabled = document.getElementById('enable-sound').checked;
}

function toggleMusic() {
  musicEnabled = document.getElementById('enable-music').checked;
  
  if (musicEnabled) {
    playBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }
}

function updateSoundVolume() {
  soundVolume = document.getElementById('sound-volume').value / 100;
  document.getElementById('sound-volume-value').textContent = Math.round(soundVolume * 100);
}

function updateMusicVolume() {
  musicVolume = document.getElementById('music-volume').value / 100;
  document.getElementById('music-volume-value').textContent = Math.round(musicVolume * 100);
}

// GAME DATA
const ores = {
  "Stone Ore":{icon:"🪨",value:1}, "Coal Ore":{icon:"⬛",value:2}, "Copper Ore":{icon:"🟠",value:4}, "Tin Ore":{icon:"🔩",value:6},
  "Iron Ore":{icon:"⛓️",value:10}, "Lead Ore":{icon:"⚫",value:18}, "Zinc Ore":{icon:"⚙️",value:30}, "Silver Ore":{icon:"🥈",value:60},
  "Gold Ore":{icon:"🥇",value:120}, "Platinum Ore":{icon:"⚪",value:250}, "Mythril Ore":{icon:"💎",value:500}, "Adamantite Ore":{icon:"⚔️",value:1000},
  "Cobalt Ore":{icon:"🔵",value:2000}, "Orichalcum Ore":{icon:"🟣",value:5000}, "Titanium Ore":{icon:"🛡️",value:10000}, "Void Ore":{icon:"🕳️",value:25000},
  "Celestium Ore":{icon:"🌌",value:50000}, "Ethereal Ore":{icon:"👻",value:100000}, "Astralite Ore":{icon:"✨",value:250000}, "Worldcore Ore":{icon:"🌍",value:1000000}
};
const rarityOrder = Object.keys(ores);
const inventory = {};
let coins = 0, onCooldown = false, autoMineInterval = null, totalMined = 0;
let equippedPickaxe = null;
let activePotions = {};

// Track time played
let startTime = Date.now();
let timePlayed = 0;

const pickaxeBoosts = [
  {name:"Stone Pickaxe",cooldown:1300,luck:1.25},
  {name:"Copper Pickaxe",cooldown:1100,luck:2},
  {name:"Iron Pickaxe",cooldown:900,luck:3.5},
  {name:"Silver Pickaxe",cooldown:700,luck:5},
  {name:"Mythril Pickaxe",cooldown:500,luck:10}
];

const shopItems = [
  {name:"Common Wood Planks",price:50},{name:"Oak Wood Planks",price:250},{name:"Birch Wood Planks",price:1000},
  {name:"Mahogany Wood Planks",price:3000},{name:"Ebony Wood Planks",price:8000}
];

const wizardItems = [
  {name:"Small Luck Potion",type:"luck",value:0.5,cost:50,duration:300000},
  {name:"Medium Luck Potion",type:"luck",value:1.5,cost:150,duration:600000},
  {name:"Big Luck Potion",type:"luck",value:2.5,cost:300,duration:1200000},
  {name:"Small Speed Potion",type:"speed",value:0.05,cost:50,duration:300000},
  {name:"Medium Speed Potion",type:"speed",value:0.10,cost:150,duration:600000},
  {name:"Big Speed Potion",type:"speed",value:0.15,cost:300,duration:1200000}
];

const blacksmithItems = [
  {name:"Stone Pickaxe",recipe:{"Stone Ore":20,"Copper Ore":10,"Tin Ore":5,"Common Wood Planks":2}},
  {name:"Copper Pickaxe",recipe:{"Tin Ore":25,"Iron Ore":10,"Silver Ore":3,"Oak Wood Planks":2}},
  {name:"Iron Pickaxe",recipe:{"Zinc Ore":15,"Silver Ore":10,"Gold Ore":2,"Birch Wood Planks":3}},
  {name:"Silver Pickaxe",recipe:{"Gold Ore":8,"Platinum Ore":4,"Mythril Ore":2,"Adamantite Ore":1,"Mahogany Wood Planks":3}},
  {name:"Mythril Pickaxe",recipe:{"Adamantite Ore":6,"Cobalt Ore":3,"Orichalcum Ore":2,"Titanium Ore":1,"Ebony Wood Planks":4}}
];

// Achievement system - all unlocked from start
const achievements = [
  { id: 'first_mine', name: 'First Steps', desc: 'Mine your first ore', goal: 1, reward: 10 },
  { id: 'coal_miner', name: 'Coal Miner', desc: 'Mine 10 Coal Ores', goal: 10, ore: 'Coal Ore' },
  { id: 'gold_digger', name: 'Gold Digger', desc: 'Mine 5 Gold Ores', goal: 5, ore: 'Gold Ore' },
  { id: 'mythril_master', name: 'Mythril Master', desc: 'Mine 3 Mythril Ores', goal: 3, ore: 'Mythril Ore' },
  { id: 'worldcore_found', name: 'Cosmic Discovery', desc: 'Find a Worldcore Ore', goal: 1, ore: 'Worldcore Ore' },
  { id: 'miner_100', name: 'Centurion Miner', desc: 'Mine 100 ores', goal: 100 },
  { id: 'miner_1000', name: 'Thousand Mines', desc: 'Mine 1000 ores', goal: 1000 },
  { id: 'rich', name: 'Rich Miner', desc: 'Earn 10,000 coins', goal: 10000, coins: true },
  { id: 'prestige_1', name: 'First Prestige', desc: 'Ascend once', goal: 1, prestige: true },
  { id: 'prestige_5', name: 'Ascension Expert', desc: 'Ascend 5 times', goal: 5, prestige: true }
];

// All achievements unlocked from start
let unlockedAchievements = achievements.map(a => a.id);

// Challenge system - balanced challenges with reasonable rewards
const challengeTypes = [
  { type: 'ores', goal: 250, reward: 15000, text: 'Mine %d ores' },
  { type: 'coins', goal: 50000, reward: 25000, text: 'Earn %d coins' },
  { type: 'specific_ore', goal: 10, ore: 'Gold Ore', reward: 15000, text: 'Mine %d %s' },
  { type: 'specific_ore', goal: 3, ore: 'Mythril Ore', reward: 30000, text: 'Mine %d %s' },
  { type: 'total_mined', goal: 500, reward: 25000, text: 'Mine a total of %d ores' }
];

let currentChallenge = {
  type: 'ores',
  goal: 250,
  progress: 0,
  reward: 15000,
  claimed: false,
  text: 'Mine 250 ores'
};

// Prestige system
let prestigeLevel = 0;
let totalPrestigeCoins = 0;

// PICKAXE + POTIONS BOOST
function getPickaxeBoost(){
  let base = {cooldown:1500,luck:1};
  if(equippedPickaxe) base = {...equippedPickaxe};
  let totalLuck = 0, totalSpeed = 0;
  const now = Date.now();
  for(let p in activePotions){
    if(activePotions[p].endTime > now){
      if(activePotions[p].type==="luck") totalLuck += activePotions[p].value;
      if(activePotions[p].type==="speed") totalSpeed += activePotions[p].value;
    }
  }
  
  // Apply prestige bonuses
  totalLuck += prestigeLevel * 0.1; // 0.1% luck per prestige
  totalSpeed += prestigeLevel * 0.01; // 0.01s speed per prestige
  
  return { 
    cooldown: Math.max(100, base.cooldown - totalSpeed*1000),
    luck: base.luck + totalLuck,
    baseLuck: base.luck,
    potionLuck: totalLuck,
    baseSpeed: base.cooldown/1000,
    potionSpeed: totalSpeed
  };
}

// MINE
function mine(){
  if(onCooldown) return;
  const boost = getPickaxeBoost();
  onCooldown = true;
  document.getElementById("mineBtn").disabled = true;
  
  // Play mining sound
  playSound(220, 0.1, "square", 0.1);
  
  // Animate progress bar
  const progressBar = document.getElementById('progress-bar');
  progressBar.style.transition = `width ${boost.cooldown/1000}s linear`;
  progressBar.style.width = '100%';
  
  let roll=Math.random()/boost.luck;
  let ore="Stone Ore";
  if(roll<1/1000000) ore="Worldcore Ore";
  else if(roll<1/250000) ore="Astralite Ore";
  else if(roll<1/100000) ore="Ethereal Ore";
  else if(roll<1/50000) ore="Celestium Ore";
  else if(roll<1/25000) ore="Void Ore";
  else if(roll<1/10000) ore="Titanium Ore";
  else if(roll<1/5000) ore="Orichalcum Ore";
  else if(roll<1/2000) ore="Cobalt Ore";
  else if(roll<1/1000) ore="Adamantite Ore";
  else if(roll<1/500) ore="Mythril Ore";
  else if(roll<1/250) ore="Platinum Ore";
  else if(roll<1/120) ore="Gold Ore";
  else if(roll<1/60) ore="Silver Ore";
  else if(roll<1/30) ore="Zinc Ore";
  else if(roll<1/18) ore="Lead Ore";
  else if(roll<1/10) ore="Iron Ore";
  else if(roll<1/6) ore="Tin Ore";
  else if(roll<1/4) ore="Copper Ore";
  else if(roll<1/2) ore="Coal Ore";

  inventory[ore] = (inventory[ore]||0)+1;
  totalMined++;
  document.getElementById("ore").textContent = `You mined: ${ores[ore].icon} ${ore}`;
  document.getElementById("ore").style.transform = 'scale(1.1)';
  setTimeout(() => {
    document.getElementById("ore").style.transform = 'scale(1)';
  }, 300);

  // Add to mining log
  addLogEntry(`Mined: ${ores[ore].icon} ${ore}`);
  
  // Update challenge progress
  updateChallengeProgress(ore);
  
  // Check achievements
  checkAchievements(ore);
  
  setTimeout(()=>{
    onCooldown=false; 
    document.getElementById("mineBtn").disabled=false; 
    // Instantly reset progress bar
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    // Force reflow to reset transition
    void progressBar.offsetWidth;
    progressBar.style.transition = `width ${boost.cooldown/1000}s linear`;
  }, boost.cooldown);
  refreshAll();
}

// Add entry to mining log
function addLogEntry(text) {
  const logEntries = document.getElementById('log-entries');
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.textContent = text;
  
  // Add timestamp
  const now = new Date();
  const timeString = now.toLocaleTimeString();
  entry.innerHTML = `<span class="log-time">[${timeString}]</span> <span class="log-text">${text}</span>`;
  
  logEntries.insertBefore(entry, logEntries.firstChild);
  
  // Limit to 20 entries
  if (logEntries.children.length > 20) {
    logEntries.removeChild(logEntries.lastChild);
  }
}

// Update challenge progress
function updateChallengeProgress(minedOre) {
  switch(currentChallenge.type) {
    case 'ores':
      currentChallenge.progress++;
      break;
    case 'specific_ore':
      if (minedOre === currentChallenge.ore) {
        currentChallenge.progress++;
      }
      break;
    case 'total_mined':
      currentChallenge.progress++;
      break;
    case 'coins':
      // Coins are tracked separately
      break;
  }
  
  updateChallenges();
}

// Track coin changes for the coin challenge
function trackCoins(newCoins) {
  const coinDiff = newCoins - coins;
  
  if (currentChallenge.type === 'coins' && coinDiff > 0) {
    currentChallenge.progress = Math.min(currentChallenge.goal, currentChallenge.progress + coinDiff);
  }
  
  coins = newCoins;
  updateChallenges();
}

// Check achievements
function checkAchievements(minedOre) {
  achievements.forEach(ach => {
    if (unlockedAchievements.includes(ach.id)) return;
    
    let isComplete = false;
    
    if (ach.ore && minedOre === ach.ore) {
      // Count specific ore
      const count = inventory[ach.ore] || 0;
      isComplete = count >= ach.goal;
    } 
    else if (ach.coins) {
      // Check coins
      isComplete = coins >= ach.goal;
    }
    else if (ach.prestige) {
      // Check prestige level
      isComplete = prestigeLevel >= ach.goal;
    }
    else if (ach.id === 'first_mine') {
      // First mine achievement
      isComplete = totalMined >= ach.goal;
    }
    else if (ach.id === 'miner_100' || ach.id === 'miner_1000') {
      // Total mined achievements
      isComplete = totalMined >= ach.goal;
    }
    
    if (isComplete) {
      unlockedAchievements.push(ach.id);
      trackCoins(coins + (ach.reward || 0)); // Add achievement reward
      
      // Play achievement sound
      playSound(523.25, 0.3, "sine", 0.2); // C5
      playSound(659.25, 0.3, "sine", 0.2); // E5
      playSound(783.99, 0.3, "sine", 0.2); // G5
      
      // Show achievement notification
      showAchievementNotification(ach.name, ach.desc);
      
      // Refresh UI
      refreshAll();
    }
  });
}

// Show achievement notification
function showAchievementNotification(title, desc) {
  const notif = document.createElement('div');
  notif.className = 'achievement-notification';
  notif.innerHTML = `
    <div style="font-size: 18px; margin-bottom: 5px;">🏆 Achievement Unlocked!</div>
    <div style="font-size: 14px; color: white;">${title}</div>
    <div style="font-size: 12px; color: #aaa;">${desc}</div>
  `;
  
  document.body.appendChild(notif);
  
  // Remove after animation completes
  setTimeout(() => {
    if (document.body.contains(notif)) {
      document.body.removeChild(notif);
    }
  }, 5000);
}

// Update challenges display
function updateChallenges() {
  const progress = Math.min(100, (currentChallenge.progress / currentChallenge.goal) * 100);
  document.getElementById('challenge-bar').style.width = `${progress}%`;
  
  // Format challenge text
  let formattedText = currentChallenge.text;
  if (currentChallenge.type === 'specific_ore') {
    formattedText = formattedText.replace('%d', currentChallenge.goal).replace('%s', currentChallenge.ore);
  } else {
    formattedText = formattedText.replace('%d', currentChallenge.goal);
  }
  
  document.getElementById('challenge-text').textContent = 
    `${formattedText} (${currentChallenge.progress}/${currentChallenge.goal})`;
  document.getElementById('challenge-reward').textContent = `Reward: ${currentChallenge.reward} coins`;
}

// Claim challenge reward
function claimChallenge() {
  if (currentChallenge.progress >= currentChallenge.goal && !currentChallenge.claimed) {
    trackCoins(coins + currentChallenge.reward);
    currentChallenge.claimed = true;
    addLogEntry(`Claimed challenge reward: ${currentChallenge.reward} coins!`);
    
    // Play success sound
    playSound(783.99, 0.2, "sine", 0.2); // G5
    playSound(1046.50, 0.2, "sine", 0.2); // C6
    
    // Generate a new challenge
    generateNewChallenge();
    
    refreshAll();
  }
}

// Generate a new challenge
function generateNewChallenge() {
  const randomChallenge = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
  
  currentChallenge = {
    type: randomChallenge.type,
    goal: randomChallenge.goal,
    progress: 0,
    reward: randomChallenge.reward,
    claimed: false,
    ore: randomChallenge.ore,
    text: randomChallenge.text
  };
  
  updateChallenges();
}

// Update achievements display
function updateAchievements() {
  const container = document.getElementById('achievements-list');
  container.innerHTML = '';
  
  achievements.forEach(ach => {
    const achDiv = document.createElement('div');
    achDiv.className = `achievement ${unlockedAchievements.includes(ach.id) ? '' : 'locked'}`;
    
    const icon = unlockedAchievements.includes(ach.id) ? '🏆' : '🔒';
    const title = unlockedAchievements.includes(ach.id) ? ach.name : 'Locked';
    const desc = unlockedAchievements.includes(ach.id) ? ach.desc : 'Complete this challenge to unlock';
    
    achDiv.innerHTML = `
      <div class="achievement-icon">${icon}</div>
      <div class="achievement-info">
        <div class="achievement-title">${title}</div>
        <div class="achievement-desc">${desc}</div>
      </div>
    `;
    
    container.appendChild(achDiv);
  });
}

// ASCENSION
function ascend() {
  // Calculate cost based on prestige level - starts at 10k and doubles each time
  const baseCost = 10000;
  const ascensionCost = baseCost * Math.pow(2, prestigeLevel);
  
  if (coins < ascensionCost) {
    alert(`You need ${formatNumber(ascensionCost)} coins to ascend!`);
    return;
  }
  
  if (confirm(`Are you sure you want to ascend? This will spend coins to give permanent bonuses.\n\nCost: ${formatNumber(ascensionCost)} coins\n\nCurrent prestige: ${prestigeLevel}\nNext bonus: +${(prestigeLevel + 1) * 0.1}% luck, +${(prestigeLevel + 1) * 0.01}s speed`)) {
    // Deduct cost
    trackCoins(coins - ascensionCost);
    
    // Increase prestige level
    prestigeLevel++;
    
    // Add to total prestige coins
    totalPrestigeCoins += ascensionCost;
    
    // Play prestige sound
    playSound(1046.50, 0.3, "sine", 0.3); // C6
    playSound(1318.51, 0.3, "sine", 0.3); // E6
    playSound(1567.98, 0.3, "sine", 0.3); // G6
    
    // Add log entry
    addLogEntry(`Ascended! Gained prestige level ${prestigeLevel}`);
    
    // Refresh UI
    refreshAll();
  }
}

// Format large numbers
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// REFRESH COINS
function updateCoins(){
  const boost = getPickaxeBoost();
  document.getElementById("coin-count").textContent = formatNumber(coins);
  document.getElementById("luck-count").textContent = boost.luck.toFixed(2);
  document.getElementById("speed-count").textContent = boost.baseSpeed.toFixed(2);
  document.getElementById("mined-count").textContent = totalMined;
  document.getElementById("prestige-count").textContent = prestigeLevel;
  
  // Update ascension cost
  const baseCost = 10000;
  const ascensionCost = baseCost * Math.pow(2, prestigeLevel);
  document.getElementById("ascension-cost").textContent = formatNumber(ascensionCost);
  document.getElementById("ascension-bonus").textContent = (prestigeLevel * 0.1).toFixed(1);
  
  // Update time played
  updateTimePlayed();
}

// Update time played
function updateTimePlayed() {
  const currentTime = Date.now();
  timePlayed = Math.floor((currentTime - startTime) / 1000); // Convert to seconds
  
  // Format time as HH:MM:SS
  const hours = Math.floor(timePlayed / 3600);
  const minutes = Math.floor((timePlayed % 3600) / 60);
  const seconds = timePlayed % 60;
  
  const formattedTime = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  document.getElementById("time-played").textContent = formattedTime;
}

// INVENTORY
function updateInventory(){
  let html="<h3>📦 Inventory</h3>";
  const now=Date.now();
  for(let ore of rarityOrder){
    if(inventory[ore]){
      const count=inventory[ore];
      html+=`<div class="inv-item"><span>${ores[ore].icon} ${ore}</span><span>Count: ${count}</span><span class="sell-buttons">
      <button onclick="sell('${ore}',1)">Sell 1 (${formatNumber(ores[ore].value)})</button>
      <button onclick="sell('${ore}',5)">Sell 5 (${formatNumber(ores[ore].value*Math.min(5,count))})</button>
      <button onclick="sell('${ore}','all')">Sell All (${formatNumber(ores[ore].value*count)})</button>
      </span></div>`;
    }
  }
  for(let p in activePotions){
    if(activePotions[p].endTime>now){
      const timeLeft=Math.ceil((activePotions[p].endTime-now)/1000);
      html+=`<div class="inv-item"><span>${activePotions[p].name}</span><span>Time Left: ${timeLeft}s</span></div>`;
    }
  }
  if(equippedPickaxe) html+=`<div class="inv-item"><span>⚒️ ${equippedPickaxe.name}</span><span>Equipped</span></div>`;
  document.getElementById("inventory").innerHTML=html;
}

// SELL
function sell(ore,amount){
  if(!inventory[ore]) return;
  if(amount==="all"){ 
    const sellValue = inventory[ore] * ores[ore].value;
    trackCoins(coins + sellValue);
    inventory[ore] = 0; 
    
    // Play sell sound
    playSound(440, 0.1, "sine", 0.1); // A4
  }
  else { 
    const sellAmount = Math.min(amount, inventory[ore]); 
    const sellValue = sellAmount * ores[ore].value;
    trackCoins(coins + sellValue);
    inventory[ore] -= sellAmount; 
    
    // Play sell sound
    playSound(440, 0.1, "sine", 0.1); // A4
  }
  refreshAll();
}

// SHOP
function updateShop(){
  let html="";
  shopItems.forEach(item=>{
    const canBuy=coins>=item.price;
    html+=`<div class="shop-item"><span>${item.name} (${formatNumber(item.price)} coins)</span>
    <button onclick="buyItem('${item.name}',${item.price})" ${canBuy?"":"disabled"}>${canBuy?"Buy":"Cannot Buy"}</button></div>`;
  });
  document.getElementById("shop-content").innerHTML=html;
}
function buyItem(name,price){ 
  if(coins>=price){ 
    trackCoins(coins - price);
    inventory[name]=(inventory[name]||0)+1; 
    addLogEntry(`Bought: ${name}`);
    
    // Play purchase sound
    playSound(523.25, 0.1, "sine", 0.1); // C5
    
    refreshAll(); 
  } else alert("Not enough coins!"); 
}

// WIZARD
function updateWizard(){
  let html="";
  const now=Date.now();
  wizardItems.forEach(p=>{
    const active = activePotions[p.name] && activePotions[p.name].endTime > now;
    const canBuy = coins>=p.cost && (!active || p.name==="Small Luck Potion");
    html+=`<div class="shop-item"><span>${p.name} (${formatNumber(p.cost)} coins)</span>
    <button onclick="buyPotion('${p.name}')" ${canBuy?"":"disabled"}>${canBuy?"Buy":"Cannot Buy"}</button></div>`;
  });
  document.getElementById("wizard-content").innerHTML=html;
}

// BUY POTION
function buyPotion(name){
  const p=wizardItems.find(x=>x.name===name);
  if(!p) return;
  if(coins<p.cost){ alert("Not enough coins!"); return; }
  trackCoins(coins - p.cost);
  const now=Date.now();
  if(name==="Small Luck Potion" && activePotions[name] && activePotions[name].endTime>now) activePotions[name].endTime+=p.duration;
  else activePotions[name]={...p,endTime:now+p.duration};
  addLogEntry(`Purchased: ${name}`);
  
  // Play potion sound
  playSound(659.25, 0.1, "sine", 0.1); // E5
  
  refreshAll();
}

// BLACKSMITH
function updateBlacksmith(){
  let html="";
  blacksmithItems.forEach(item=>{
    let havePickaxe = inventory[item.name] || (equippedPickaxe && equippedPickaxe.name===item.name);
    let canCraft=true;
    for(let mat in item.recipe){ if(!inventory[mat]||inventory[mat]<item.recipe[mat]) canCraft=false; }

    let buttonLabel="", buttonAction="", buttonDisabled="";
    if(!inventory[item.name]){
      buttonLabel=canCraft?"Craft":"Cannot Craft";
      buttonAction=`craft('${item.name}')`;
      if(!canCraft) buttonDisabled="disabled";
    } else {
      if(equippedPickaxe && equippedPickaxe.name===item.name){ buttonLabel="Unequip"; buttonAction=`unequipPickaxe()`; }
      else { buttonLabel="Equip"; buttonAction=`equipPickaxe('${item.name}')`; }
    }

    let recipeStr="";
    for(let mat in item.recipe){ const have=inventory[mat]||0; recipeStr+=`${item.recipe[mat]} × ${mat} (${have}/${item.recipe[mat]})<br>`; }

    html+=`<div class="craft-item"><span><b>${item.name}</b><br>Recipe:<br>${recipeStr}</span>
    <button onclick="${buttonAction}" ${buttonDisabled}>${buttonLabel}</button></div>`;
  });
  document.getElementById("blacksmith-content").innerHTML=html;
}
function craft(name){
  const item=blacksmithItems.find(i=>i.name===name);
  if(!item) return;
  let canCraft=true; for(let mat in item.recipe) if(!inventory[mat]||inventory[mat]<item.recipe[mat]) canCraft=false;
  if(!canCraft){alert("Not enough materials!"); return;}
  for(let mat in item.recipe) inventory[mat]-=item.recipe[mat];
  inventory[name]=(inventory[name]||0)+1;
  equippedPickaxe={name:item.name,...pickaxeBoosts.find(x=>x.name===item.name)};
  addLogEntry(`Crafted and equipped: ${item.name}`);
  alert(`Crafted and equipped ${item.name}!`);
  
  // Play crafting sound
  playSound(349.23, 0.2, "square", 0.2); // F4
  playSound(440, 0.2, "square", 0.2); // A4
  
  refreshAll();
}
function equipPickaxe(name){ 
  const item=blacksmithItems.find(i=>i.name===name); 
  if(!item) return; 
  equippedPickaxe={name:item.name,...pickaxeBoosts.find(x=>x.name===item.name)}; 
  addLogEntry(`Equipped: ${name}`);
  
  // Play equip sound
  playSound(440, 0.1, "sine", 0.1); // A4
  
  refreshAll();
}
function unequipPickaxe(){ 
  equippedPickaxe=null; 
  addLogEntry(`Unequipped pickaxe`);
  
  // Play unequip sound
  playSound(349.23, 0.1, "sine", 0.1); // F4
  
  refreshAll();
}

// AUTOMINE
function toggleAutoMine(){
  const btn=document.getElementById("automineBtn");
  if(autoMineInterval){ 
    clearInterval(autoMineInterval); 
    autoMineInterval=null; 
    btn.textContent="AutoMine (1000 coins)"; 
    
    // Play stop sound
    playSound(220, 0.1, "square", 0.1); // A3
  }
  else {
    if(coins>=1000){ 
      trackCoins(coins - 1000); 
      const boost=getPickaxeBoost(); 
      autoMineInterval=setInterval(mine, boost.cooldown); 
      btn.textContent="AutoMine Active"; 
      addLogEntry(`AutoMine started`);
      
      // Play start sound
      playSound(440, 0.1, "square", 0.1); // A4
    }
    else alert("Need 1000 coins!");
  }
  updateButtons();
}
function updateButtons(){ 
  document.getElementById("automineBtn").disabled = (autoMineInterval || coins<1000);
}

// SAVE/LOAD
function saveGame() {
  const gameState = {
    coins,
    inventory,
    totalMined,
    equippedPickaxe,
    activePotions,
    unlockedAchievements,
    currentChallenge,
    prestigeLevel,
    totalPrestigeCoins,
    startTime: Date.now() - timePlayed * 1000 // Store start time
  };
  
  localStorage.setItem('miningGameState', JSON.stringify(gameState));
  alert('Game saved successfully!');
  
  // Play save sound
  playSound(523.25, 0.1, "sine", 0.1); // C5
  playSound(659.25, 0.1, "sine", 0.1); // E5
}

function loadGame() {
  const savedState = localStorage.getItem('miningGameState');
  if (savedState) {
    const state = JSON.parse(savedState);
    
    coins = state.coins || 0;
    inventory = state.inventory || {};
    totalMined = state.totalMined || 0;
    equippedPickaxe = state.equippedPickaxe || null;
    activePotions = state.activePotions || {};
    unlockedAchievements = state.unlockedAchievements || achievements.map(a => a.id);
    currentChallenge = state.currentChallenge || {
      type: 'ores',
      goal: 250,
      progress: 0,
      reward: 15000,
      claimed: false,
      text: 'Mine 250 ores'
    };
    prestigeLevel = state.prestigeLevel || 0;
    totalPrestigeCoins = state.totalPrestigeCoins || 0;
    startTime = state.startTime || Date.now();
    
    addLogEntry('Game loaded from save');
    
    // Play load sound
    playSound(659.25, 0.1, "sine", 0.1); // E5
    playSound(783.99, 0.1, "sine", 0.1); // G5
    
    refreshAll();
    alert('Game loaded successfully!');
  } else {
    alert('No saved game found!');
  }
}

// REFRESH ALL
function refreshAll(){
  updateInventory();
  updateCoins();
  updateShop();
  updateWizard();
  updateBlacksmith();
  updateButtons();
  updateChallenges();
  document.getElementById('ascension-bonus').textContent = (prestigeLevel * 0.1).toFixed(1);
}

// INIT
initAudio();
createParticles();
generateNewChallenge();
refreshAll();
setInterval(refreshAll,1000);

// Initialize challenges
updateChallenges();

// Update time played every second
setInterval(updateTimePlayed, 1000);

// Start background music after user interaction
document.addEventListener('click', function() {
  if (musicEnabled) {
    playBackgroundMusic();
  }
}, { once: true });

// Initialize audio controls
document.addEventListener('DOMContentLoaded', function() {
  // Set initial slider values
  document.getElementById('sound-volume').value = 50;
  document.getElementById('music-volume').value = 50;
  updateSoundVolume();
  updateMusicVolume();
});