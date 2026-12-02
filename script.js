const TOPICS = [
  "Data Structures",
  "Algorithms",
  "Operating Systems",
  "Networks"
];

const BANK = [
{t:0,l:"Easy",q:"Which data structure follows FIFO?",o:["Stack","Queue","Tree","Graph"],a:1,e:"A queue follows First In, First Out."},
{t:0,l:"Medium",q:"Which structure manages function calls?",o:["Queue","Stack","Hash table","Graph"],a:1,e:"Function calls are managed using a call stack."},
{t:0,l:"Hard",q:"What is the average search time in a balanced BST?",o:["O(1)","O(log n)","O(n)","O(n²)"],a:1,e:"A balanced BST has logarithmic height."},
{t:1,l:"Easy",q:"Which algorithm swaps adjacent out-of-order elements?",o:["Merge sort","Bubble sort","Binary search","DFS"],a:1,e:"Bubble sort compares adjacent elements."},
{t:1,l:"Medium",q:"What is binary search time complexity?",o:["O(n)","O(log n)","O(n²)","O(1)"],a:1,e:"Binary search halves the search range."},
{t:1,l:"Hard",q:"Which algorithm finds shortest paths with non-negative weights?",o:["DFS","Dijkstra","Bubble sort","Linear search"],a:1,e:"Dijkstra finds shortest paths with non-negative weights."},
{t:2,l:"Easy",q:"What is the core component of an operating system?",o:["Kernel","Browser","Compiler","Editor"],a:0,e:"The kernel manages system resources."},
{t:2,l:"Medium",q:"What happens when processes wait for resources held by each other?",o:["Paging","Deadlock","Caching","Booting"],a:1,e:"Deadlock occurs when processes wait indefinitely for resources."},
{t:2,l:"Hard",q:"Which algorithm checks whether resource allocation keeps the system safe?",o:["Round Robin","Banker's algorithm","FIFO","LRU"],a:1,e:"Banker's algorithm checks safe states."},
{t:3,l:"Easy",q:"What does HTTP stand for?",o:["HyperText Transfer Protocol","High Text Transfer Program","Host Transfer Protocol","Hyper Tool Process"],a:0,e:"HTTP means HyperText Transfer Protocol."},
{t:3,l:"Medium",q:"Which protocol provides reliable delivery?",o:["UDP","TCP","IP","ARP"],a:1,e:"TCP provides reliable, ordered data delivery."},
{t:3,l:"Hard",q:"Which OSI layer handles logical addressing and routing?",o:["Physical","Transport","Network","Application"],a:2,e:"The Network layer handles logical addressing and routing."},
{t:0,l:"Easy",q:"Which structure stores items at indexed positions?",o:["Array","Tree","Graph","Queue"],a:0,e:"Arrays store elements at indexed positions."},
{t:0,l:"Medium",q:"Which structure removes items according to priority?",o:["Priority queue","Stack","Plain queue","Array"],a:0,e:"A priority queue removes items by priority."},
{t:0,l:"Hard",q:"What is a hash collision?",o:["Two keys map to one index","A key is deleted","The table is sorted","A value is null"],a:0,e:"A collision occurs when different keys map to the same index."},
{t:1,l:"Easy",q:"Which technique calls a function from within itself?",o:["Recursion","Hashing","Sorting","Polling"],a:0,e:"Recursion solves a problem through smaller calls to itself."},
{t:1,l:"Medium",q:"Which traversal visits the root before its children?",o:["Postorder","Preorder","Level order","Reverse"],a:1,e:"Preorder visits root before its subtrees."},
{t:1,l:"Hard",q:"Which approach stores results of overlapping subproblems?",o:["Greedy","Dynamic programming","Random search","Linear probing"],a:1,e:"Dynamic programming stores subproblem results."},
{t:2,l:"Easy",q:"What is a process?",o:["Program in execution","Storage device","Network cable","File extension"],a:0,e:"A process is a program currently executing."},
{t:2,l:"Medium",q:"Which scheduler gives each process a fixed time quantum?",o:["FCFS","Round Robin","SJF","Priority"],a:1,e:"Round Robin assigns each process a time slice."},
{t:2,l:"Hard",q:"Which page replacement policy removes the least recently used page?",o:["FIFO","LRU","Round Robin","FCFS"],a:1,e:"LRU replaces the least recently used page."},
{t:3,l:"Easy",q:"Which device connects devices within a LAN?",o:["Switch","Scanner","Monitor","Keyboard"],a:0,e:"A switch forwards network frames within a LAN."},
{t:3,l:"Medium",q:"What is DNS mainly used for?",o:["Encrypt files","Resolve domain names to IP addresses","Schedule CPU","Compress images"],a:1,e:"DNS resolves domain names to IP addresses."},
{t:3,l:"Hard",q:"Which protocol securely supports remote command-line access?",o:["Telnet","SSH","HTTP","FTP"],a:1,e:"SSH provides encrypted remote access."}
];

const $ = id => document.getElementById(id);

let questions = [];
let idx = 0;
let level = "Medium";
let correctRun = 0;
let streak = 0;
let score = 0;
let points = 0;
let bonus = 0;
let time = 120;
let tick = null;
let startAt = 0;
let locked = false;
let answers = [];
let stats = {};
let isRemedial = false;

function screen(id) {
  ["home","quiz","result"].forEach(x =>
    $(x).classList.toggle("hide", x !== id)
  );
}

function initStats() {
  stats = {};
  TOPICS.forEach((_,i) =>
    stats[i] = {c:0,n:0}
  );
}

function shuffled(a) {
  return [...a].sort(() => Math.random() - 0.5);
}

function mainQuestions() {
  let out = [];
  let used = new Set();

  while(out.length < 10) {
    for(let t=0;t<4 && out.length<10;t++) {
      let pool = shuffled(
        BANK.filter(q => q.t===t && !used.has(q))
      );

      let q = pool.find(x => x.l==="Medium") || pool[0];

      if(q) {
        out.push(q);
        used.add(q);
      }
    }
  }

  return out;
}

function start(remedial=false) {
  clearInterval(tick);

  isRemedial = remedial;
  initStats();
  answers = [];

  score = points = bonus = streak = correctRun = idx = 0;
  level = "Medium";
  time = remedial ? 90 : 120;

  if(remedial) {
    let weak = weakTopics();

    if(!weak.length) {
      alert("No weak topics detected yet. Complete a full quiz first.");
      return;
    }

    questions = shuffled(
      BANK.filter(q => weak.includes(q.t))
    ).slice(0,5);

  } else {
    questions = mainQuestions();
  }

  screen("quiz");
  render();
  timerText();

  tick = setInterval(() => {
    time--;
    timerText();

    if(time<=0) finish();
  },1000);
}

function timerText() {
  $("timer").textContent =
    String(Math.floor(time/60)).padStart(2,"0")
    + ":" +
    String(time%60).padStart(2,"0");
}

function render() {
  if(idx>=questions.length) {
    finish();
    return;
  }

  locked = false;

  let base = questions[idx];
  let q = base;

  if(!isRemedial) {
    let options = BANK.filter(
      x => x.t===base.t && x.l===level
    );

    q = options.find(
      x => !answers.some(a => a.id===x)
    ) || options[0] || base;

    questions[idx] = q;
  }

  startAt = Date.now();

  $("count").textContent =
    `Question ${idx+1} / ${questions.length}`;

  $("progress").style.width =
    (idx/questions.length*100)+"%";

  $("topic").textContent = TOPICS[q.t].toUpperCase();
  $("question").textContent = q.q;

  $("level").textContent = level.toUpperCase();
  $("level").className = "badge "+level.toLowerCase();

  $("options").replaceChildren();
  $("feedback").textContent = "";
  $("feedback").className = "";

  q.o.forEach((v,i) => {
    let b = document.createElement("button");

    b.className = "option";
    b.textContent = String.fromCharCode(65+i)+". "+v;

    b.onclick = () => answer(i,b);

    $("options").append(b);
  });

  $("next").disabled = true;
  $("streak").textContent = "🔥 Streak: "+streak;
}

function answer(choice,button) {
  if(locked) return;

  locked = true;

  let q = questions[idx];
  let ok = choice===q.a;

  let seconds = Math.max(
    1,
    Math.round((Date.now()-startAt)/1000)
  );

  stats[q.t].n++;

  if(ok) {
    stats[q.t].c++;
    score++;
    streak++;
    correctRun++;

    let earned = 10;

    if(level==="Hard") {
      earned += 10;
      bonus += 10;
    }

    if(streak>=3) earned += 5;

    points += earned;

    $("feedback").textContent =
      `✓ Correct! +${earned} points. ${q.e}`;

    $("feedback").className = "good";

  } else {
    streak = 0;
    correctRun = 0;

    $("feedback").textContent =
      `Incorrect. Correct answer: ${q.o[q.a]}. ${q.e}`;

    $("feedback").className = "bad";
  }

  [...$("options").children].forEach((b,i) => {
    b.disabled = true;

    if(i===q.a) b.classList.add("correct");
    else if(i===choice) b.classList.add("wrong");
  });

  answers.push({
    id:q,
    question:q.q,
    topic:TOPICS[q.t],
    level,
    selected:q.o[choice],
    correct:q.o[q.a],
    ok,
    seconds,
    why:q.e
  });

  if(!isRemedial) {
    if(!ok) {
      level = level==="Hard" ? "Medium" : "Easy";
    } else if(correctRun>=2) {
      level = level==="Easy" ? "Medium" : "Hard";
    }
  }

  $("streak").textContent = "🔥 Streak: "+streak;
  $("next").disabled = false;
}

function weakTopics() {
  return TOPICS.filter((_,i) =>
    stats[i] &&
    stats[i].n>0 &&
    stats[i].c/stats[i].n<0.6
  );
}

function finish() {
  if($("result").classList.contains("hide")===false) return;

  clearInterval(tick);
  tick = null;

  screen("result");

  let acc = answers.length
    ? Math.round(score/answers.length*100)
    : 0;

  $("accuracy").textContent = acc+"%";
  $("points").textContent = points;
  $("bonus").textContent = bonus;

  renderRadar();
  renderWeak();
  renderReview();

  save(acc);

  $("remedial").classList.toggle(
    "hide",
    isRemedial || !weakTopics().length
  );
}

function renderWeak() {
  $("weak").replaceChildren();

  let weak = weakTopics();

  if(!weak.length) {
    $("weak").textContent =
      "No weak topics detected. Keep practising!";
    return;
  }

  weak.forEach(t => {
    let i = TOPICS.indexOf(t);
    let d = stats[i];

    let p = Math.round(d.c/d.n*100);

    let el = document.createElement("div");

    el.className = "weakitem";

    el.textContent =
      `⚠ ${t}: ${p}% mastery (${d.c}/${d.n} correct)`;

    $("weak").append(el);
  });
}

function renderRadar() {
  let c = $("radar");
  let ctx = c.getContext("2d");

  let cx=210, cy=155, r=100, n=4;

  ctx.clearRect(0,0,c.width,c.height);

  for(let k=1;k<=4;k++) {
    ctx.beginPath();

    for(let i=0;i<n;i++) {
      let a=-Math.PI/2+i*2*Math.PI/n;
      let x=cx+Math.cos(a)*r*k/4;
      let y=cy+Math.sin(a)*r*k/4;

      i ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
    }

    ctx.closePath();
    ctx.strokeStyle="#aab6d555";
    ctx.stroke();
  }

  let vals=TOPICS.map((_,i) =>
    stats[i].n ? stats[i].c/stats[i].n : 0
  );

  ctx.beginPath();

  vals.forEach((v,i) => {
    let a=-Math.PI/2+i*2*Math.PI/n;
    let x=cx+Math.cos(a)*r*v;
    let y=cy+Math.sin(a)*r*v;

    i ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
  });

  ctx.closePath();
  ctx.fillStyle="#42e8f544";
  ctx.fill();

  ctx.strokeStyle="#42e8f5";
  ctx.lineWidth=3;
  ctx.stroke();

  TOPICS.forEach((t,i) => {
    let a=-Math.PI/2+i*2*Math.PI/n;

    ctx.fillStyle="#dce7ff";
    ctx.font="12px Arial";
    ctx.textAlign="center";

    ctx.fillText(
      t,
      cx+Math.cos(a)*(r+48),
      cy+Math.sin(a)*(r+28)
    );
  });

  $("legend").textContent = TOPICS.map((t,i) =>
    `${t}: ${stats[i].n ? Math.round(vals[i]*100)+"%" : "Not evaluated"}`
  ).join(" · ");
}

function renderReview() {
  $("review").replaceChildren();

  answers.forEach((a,i) => {
    let d=document.createElement("div");

    d.className="reviewitem";

    d.innerHTML=`
      <b>${i+1}. ${escapeText(a.question)}</b>
      <p>${escapeText(a.topic)} · ${a.level}</p>
      <p class="${a.ok?"good":"bad"}">
        ${a.ok?"✓ Correct":"✕ Incorrect"}
        · Your answer: ${escapeText(a.selected)}
      </p>
      <p>Correct answer: ${escapeText(a.correct)}</p>
      <p>Time spent: ${a.seconds} seconds</p>
      <p>Explanation: ${escapeText(a.why)}</p>
    `;

    $("review").append(d);
  });
}

function escapeText(s) {
  return String(s).replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function save(acc) {
  let h=JSON.parse(
    localStorage.getItem("qqHistory") || "[]"
  );

  h.unshift({
    acc,
    points,
    date:new Date().toLocaleString()
  });

  localStorage.setItem(
    "qqHistory",
    JSON.stringify(h.slice(0,10))
  );

  showHistory();
}

function showHistory() {
  let h=JSON.parse(
    localStorage.getItem("qqHistory") || "[]"
  );

  $("attempts").textContent=h.length;

  $("best").textContent=h.length
    ? Math.max(...h.map(x=>x.acc))+"%"
    : "—";

  $("history").replaceChildren();

  if(!h.length) {
    $("history").textContent =
      "Your attempts will appear here.";
    return;
  }

  h.slice(0,5).forEach((x,i) => {
    let d=document.createElement("div");

    d.className="historyitem";

    d.textContent=
      `Attempt ${h.length-i}: ${x.acc}% · ${x.points} points · ${x.date}`;

    $("history").append(d);
  });
}

// BUTTON EVENTS

$("start").onclick=()=>start(false);

$("next").onclick=()=>{
  if(locked) {
    idx++;
    render();
  }
};

$("exit").onclick=()=>{
  if(confirm("Exit this quiz? This attempt will not be saved.")) {
    clearInterval(tick);
    tick=null;
    screen("home");
  }
};

$("homeBtn").onclick=()=>{
  screen("home");
  showHistory();
};

$("remedial").onclick=()=>start(true);

$("print").onclick=()=>window.print();

showHistory();