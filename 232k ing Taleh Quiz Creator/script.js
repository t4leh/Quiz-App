let questions = JSON.parse(localStorage.getItem("questions")) || [
  { question: "What is the capital of France?", options: { A: "Paris", B: "Rome", C: "Berlin", D: "Madrid" }, answer: "A" },
  { question: "Which planet is called the Red Planet?", options: { A: "Earth", B: "Mars", C: "Venus", D: "Jupiter" }, answer: "B" },
  { question: "What is 7 + 5?", options: { A: "10", B: "11", C: "12", D: "13" }, answer: "C" }
];

let scoreboard = JSON.parse(localStorage.getItem("scoreboard")) || [];
let currentQuestionIndex = 0;
let score = 0;
let playerName = "";
let shuffledQuestions = [];
let editingIndex = null;

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function shuffleArray(array) { return array.sort(() => Math.random() - 0.5); }

// ===== Quiz =====
function startQuiz() {
  const nameInput = document.getElementById("player-name").value.trim();
  if(!nameInput){ alert("Enter your name!"); return; }
  playerName = nameInput;
  currentQuestionIndex = 0;
  score = 0;
  shuffledQuestions = shuffleArray([...questions]);
  showScreen("quiz");
  showQuestion();
}

function showQuestion() {
  const q = shuffledQuestions[currentQuestionIndex];
  document.getElementById("question-text").textContent = q.question;
  const container = document.getElementById("options-container");
  container.innerHTML = "";
  document.getElementById("next-btn").disabled = true;

  let optionsArr = shuffleArray(Object.entries(q.options));
  optionsArr.forEach(([key,val])=>{
    const btn = document.createElement("button");
    btn.textContent = val;
    btn.dataset.key = key;
    btn.onclick = ()=>selectAnswer(btn, q.answer);
    container.appendChild(btn);
  });
  document.getElementById("progress").textContent = `Question ${currentQuestionIndex+1} of ${shuffledQuestions.length}`;
}

function selectAnswer(button, correct){
  const buttons = document.querySelectorAll("#options-container button");
  buttons.forEach(b=>b.disabled=true);
  if(button.dataset.key===correct){ button.classList.add("correct"); score++; }
  else{
    button.classList.add("incorrect");
    [...buttons].find(b=>b.dataset.key===correct).classList.add("correct");
  }
  document.getElementById("next-btn").disabled=false;
}

function nextQuestion(){
  currentQuestionIndex++;
  if(currentQuestionIndex<shuffledQuestions.length) showQuestion();
  else endQuiz();
}

function endQuiz(){
  document.getElementById("final-score").textContent=`${playerName}, you scored ${score}/${shuffledQuestions.length}! 🎉`;
  scoreboard.push({name:playerName,score});
  localStorage.setItem("scoreboard",JSON.stringify(scoreboard));
  showScreen("result");
}

// ===== Scoreboard =====
function showScoreboard(){
  showScreen("scoreboard");
  const list=document.getElementById("score-list");
  list.innerHTML="";
  if(scoreboard.length===0){ list.innerHTML="<li>No scores yet.</li>"; return; }
  [...scoreboard].sort((a,b)=>b.score-a.score).forEach(s=>{
    const li=document.createElement("li");
    li.textContent=`${s.name} — ${s.score}`;
    list.appendChild(li);
  });
}

function clearScores(){
  if(confirm("Clear all scores?")){ localStorage.removeItem("scoreboard"); scoreboard=[]; showScoreboard(); }
}

// ===== Manage Questions =====
function showManageQuestions(){ showScreen("manage-questions"); renderQuestionList(); }

function renderQuestionList(){
  const list=document.getElementById("question-list");
  list.innerHTML="";
  questions.forEach((q,i)=>{
    const li=document.createElement("li");
    li.textContent=q.question;
    const editBtn=document.createElement("button"); editBtn.textContent="Edit"; editBtn.classList.add("edit-btn");
    editBtn.onclick=()=>editQuestion(i);
    const delBtn=document.createElement("button"); delBtn.textContent="Delete"; delBtn.classList.add("delete-btn");
    delBtn.onclick=()=>deleteQuestion(i);
    li.appendChild(editBtn); li.appendChild(delBtn);
    list.appendChild(li);
  });
}

function showAddQuestion(){
  showScreen("add-question");
  document.getElementById("form-title").textContent="Add Question";
  document.getElementById("save-btn").textContent="Save";
  clearQuestionForm();
  editingIndex=null;
}

function editQuestion(i){
  showScreen("add-question");
  document.getElementById("form-title").textContent="Edit Question";
  document.getElementById("save-btn").textContent="Update";
  const q=questions[i];
  document.getElementById("new-question").value=q.question;
  document.getElementById("optA").value=q.options.A;
  document.getElementById("optB").value=q.options.B;
  document.getElementById("optC").value=q.options.C;
  document.getElementById("optD").value=q.options.D;
  document.getElementById("correct-answer").value=q.answer;
  editingIndex=i;
}

function deleteQuestion(i){
  if(confirm("Delete this question?")){ questions.splice(i,1); localStorage.setItem("questions",JSON.stringify(questions)); renderQuestionList(); }
}

function saveQuestion(){
  const qText=document.getElementById("new-question").value.trim();
  const A=document.getElementById("optA").value.trim();
  const B=document.getElementById("optB").value.trim();
  const C=document.getElementById("optC").value.trim();
  const D=document.getElementById("optD").value.trim();
  const answer=document.getElementById("correct-answer").value;
  if(!qText||!A||!B||!C||!D||!answer){ alert("Fill all fields!"); return; }
  const newQ={question:qText,options:{A,B,C,D},answer};
  if(editingIndex!==null) questions[editingIndex]=newQ; else questions.push(newQ);
  localStorage.setItem("questions",JSON.stringify(questions));
  backToManage();
}

function clearQuestionForm(){
  document.querySelectorAll("#add-question input").forEach(i=>i.value="");
  document.getElementById("correct-answer").value="";
}

function backToMenu(){ showScreen("menu"); }
function backToManage(){ showManageQuestions(); }
