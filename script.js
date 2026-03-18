let alarms = [];
let currentAnswer;
let currentDifficulty;
let startTime = 0;
let attempts = 0;
let questions = [];
let questionIndex = 0;
let streak = 0;
let totalAnswered = 0;

// ===== WEEKLY STATS STORAGE (FIXED) =====
function getWeekKey(){
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), 0, 1);
  const pastDays = Math.floor((now - firstDay) / (24*60*60*1000));
  const week = Math.ceil((pastDays + firstDay.getDay() + 1)/7);
  return `${now.getFullYear()}-W${week}`;
}

function loadStats(){
  const saved = localStorage.getItem("stats_" + getWeekKey());
  return saved ? JSON.parse(saved) : {
    easy: [],
    medium: [],
    hard: [],
    extreme: []
  };
}

function saveStats(){
  localStorage.setItem("stats_" + getWeekKey(), JSON.stringify(stats));
}

// initialize stats
let stats = loadStats();


// Question bank
const questionBank = {
  easy:[
    {q:"2 + 3 = ?", a:5, choices:[3,5,7,9]},
    {q:"Sky color on a sunny day?", a:"Blue", choices:["Red","Blue","Green","Yellow"]},
    {q:"2 + 5 = ?", a:7, choices:[6,7,8,9]}
  ],
  medium:[
    {q:"5*2 = ?", a:10, choices:[8,10,12,15]},
    {q:"First letter of 'apple'?", a:"A", choices:["B","A","C","D"]},
    {q:"10-4 = ?", a:6, choices:[5,6,7,8]},
    {q:"Capital of France?", a:"Paris", choices:["Paris","London","Rome","Berlin"]}
  ],
  hard:[
    {q:"12+30 = ?", a:42, choices:[42,40,35,45]},
    {q:"Spell 'cat' backwards.", a:"TAC", choices:["TAC","CAT","ACT","CTA"]},
    {q:"7*6 = ?", a:42, choices:[40,42,44,46]},
    {q:"15/3 = ?", a:5, choices:[3,4,5,6]},
    {q:"Largest ocean?", a:"Pacific", choices:["Atlantic","Pacific","Indian","Arctic"]}
  ],
  extreme:[
    {q:"25*4 = ?", a:100, choices:[90,100,110,120]},
    {q:"3rd letter of 'banana'?", a:"N", choices:["B","N","A","C"]},
    {q:"13+37 = ?", a:50, choices:[50,49,51,55]},
    {q:"Spell 'challenge' backwards.", a:"EGNELLAHC", choices:["EGNELLAHC","CHALLENGE","EGNALLEHC","HCALELENG"]},
    {q:"50/2 = ?", a:25, choices:[20,25,30,35]},
    {q:"Capital of Japan?", a:"Tokyo", choices:["Kyoto","Tokyo","Osaka","Hokkaido"]}
  ]
};

// Add alarm
function addAlarm(){
  let time = document.getElementById("alarmTime").value;
  let diff = document.getElementById("difficulty").value;
  if(!time) return alert("Set time first!");
  alarms.push({time, difficulty: diff, triggered:false});
  renderAlarms();
}

// Render alarms
function renderAlarms(){
  let list = document.getElementById("alarmList");
  list.innerHTML = "";
  alarms.forEach((a,i)=>{
    list.innerHTML += `<div class="alarm-item">${a.time} (${a.difficulty}) 
      <button onclick="deleteAlarm(${i})">❌</button>
    </div>`;
  });
}

// Delete alarm
function deleteAlarm(i){
  alarms.splice(i,1);
  renderAlarms();
}

// Time check every second
setInterval(()=>{
  let now = new Date();
  let current = String(now.getHours()).padStart(2,'0')+":"+String(now.getMinutes()).padStart(2,'0');
  alarms.forEach(a=>{
    if(a.time===current && !a.triggered){
      a.triggered = true;
      startAlarm(a.difficulty);
    }
  });
},1000);

// Start alarm
function startAlarm(diff){
  currentDifficulty = diff;
  document.getElementById("mainPage").style.display="none";
  document.getElementById("alarmScreen").style.display="flex";

  let video = document.getElementById("alarmVideo");
  let sound = document.getElementById("alarmSound");
  video.muted=false; video.play().catch(()=>{});
  sound.play().catch(()=>{});

  startTime = Date.now();
  attempts = 0;

  let numQ = diff=="easy"?2: diff=="medium"?3: diff=="hard"?4:5;
  questions = getRandomQuestions(diff, numQ);
  questionIndex=0;

  document.getElementById("questionBox").style.display="block";
  document.getElementById("resultBox").style.display="none";

  showQuestion();
}

// Random selection
function getRandomQuestions(diff,count){
  let pool = [...questionBank[diff]];
  let selected = [];
  while(selected.length<count && pool.length>0){
    let idx = Math.floor(Math.random()*pool.length);
    selected.push(pool.splice(idx,1)[0]);
  }
  return selected;
}

// Shuffle array
function shuffleArray(arr){
  for(let i=arr.length-1;i>0;i--){
    let j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

// Show question
function showQuestion(){
  if(questionIndex>=questions.length){
    stopAlarm();
    return;
  }
  const q = questions[questionIndex];
  currentAnswer = q.a;

  document.getElementById("question").innerText = q.q;
  document.getElementById("questionProgress").innerText = `Question ${questionIndex+1} of ${questions.length}`;

  const choicesDiv = document.getElementById("choices");
  choicesDiv.innerHTML = "";
  let shuffled = shuffleArray([...q.choices]);
  shuffled.forEach(choice=>{
    let btn = document.createElement("button");
    btn.innerText = choice;
    btn.onclick = ()=>checkAnswer(choice);
    btn.classList.add(currentDifficulty);
    choicesDiv.appendChild(btn);
  });
}

// Check answer
function checkAnswer(user){
  attempts++;
  let correct = currentAnswer;
  if(typeof correct==="string"){ user=user.toString().toLowerCase(); correct=correct.toString().toLowerCase(); }
  if(user===correct){
    questionIndex++;
    showQuestion();
  }else alert("Incorrect! Try again 😈");
}

// Snooze challenge
function snoozeChallenge(){
  alert("Snooze Challenge! Harder question incoming 😈");
  questions = getRandomQuestions("hard",2);
  questionIndex=0;
  startTime=Date.now();
  showQuestion();
}

// Stop alarm
function stopAlarm(){
  let video = document.getElementById("alarmVideo");
  let sound = document.getElementById("alarmSound");
  video.pause(); video.currentTime=0;
  sound.pause(); sound.currentTime=0;

  let timeTaken = ((Date.now()-startTime)/1000).toFixed(2);

  // ✅ SAVE STATS WEEKLY
  stats[currentDifficulty].push(Number(timeTaken));
  saveStats();

  totalAnswered++;
  if(timeTaken<30) streak++; else streak=0;

  document.getElementById("questionBox").style.display="none";
  document.getElementById("resultBox").style.display="block";
  document.getElementById("timeTaken").innerText="Time: "+timeTaken+"s";
  document.getElementById("attemptsResult").innerText="Attempts: "+attempts;
  document.getElementById("lastTime").innerText="Last Alarm Time: "+timeTaken+"s";

  updateStats();
}

// Close alarm
function closeAlarm(){
  document.getElementById("alarmScreen").style.display="none";
  document.getElementById("mainPage").style.display="block";
}

// Update stats & chart
function updateStats(){
  const box=document.getElementById("statsBox");
  box.style.display="block";

  let fastest=Math.min(...(stats[currentDifficulty].length?stats[currentDifficulty]:[0]));
  let average = stats[currentDifficulty].length? (stats[currentDifficulty].reduce((a,b)=>a+b,0)/stats[currentDifficulty].length).toFixed(2):0;

  document.getElementById("fastest").innerText="Fastest ("+currentDifficulty+"): "+fastest+"s";
  document.getElementById("average").innerText="Average ("+currentDifficulty+"): "+average+"s";
  document.getElementById("attempts").innerText="Total Runs ("+currentDifficulty+"): "+stats[currentDifficulty].length;
  document.getElementById("lastTime").innerText="Last Alarm Time: "+(stats[currentDifficulty].slice(-1)[0]||0)+"s";
  document.getElementById("streak").innerText="Current Streak (<30s): "+streak;
  document.getElementById("totalAnswered").innerText="Total Alarms Answered: "+totalAnswered;

  drawChart();
}

// Draw Chart.js
function drawChart(){
  const ctx=document.getElementById("statsChart").getContext('2d');
  new Chart(ctx,{
    type:'bar',
    data:{
      labels:['Easy','Medium','Hard','Extreme'],
      datasets:[{
        label:'Average Time (s)',
        data:[
          getAverage(stats.easy),
          getAverage(stats.medium),
          getAverage(stats.hard),
          getAverage(stats.extreme)
        ],
        backgroundColor:['#4caf50','#2196f3','#ff9800','#f44336']
      }]
    },
    options:{ responsive:true, plugins:{ legend:{display:false} } }
  });
}

function getAverage(arr){ return arr.length? (arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(2):0; }

// Toggle stats
function toggleStats(){
  let box=document.getElementById("statsBox");
  box.style.display=box.style.display==="block"?"none":"block";
}
