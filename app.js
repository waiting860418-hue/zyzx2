
(function(){
  "use strict";

  var QUIZ_LENGTH = 20;

  var state = {
    mode: "sound",
    modeTitle: "字音挑戰",
    pool: [],
    quiz: [],
    index: 0,
    score: 0,
    locked: false,
    wrongs: []
  };

  function $(id){ return document.getElementById(id); }

  function showScreen(id){
    ["home","quiz","result"].forEach(function(name){
      $(name).classList.remove("show");
    });
    $(id).classList.add("show");
  }

  function shuffle(list){
    var a = list.slice();
    for(var i=a.length-1;i>0;i--){
      var j = Math.floor(Math.random()*(i+1));
      var temp = a[i];
      a[i] = a[j];
      a[j] = temp;
    }
    return a;
  }

  function take(list, n){
    return shuffle(list).slice(0, Math.min(n, list.length));
  }

  function startMode(mode){
    state.mode = mode;
    state.modeTitle = mode === "sound" ? "字音挑戰" : "字形挑戰";
    state.pool = mode === "sound" ? window.ZHUYIN_QUESTIONS : window.ZIXING_QUESTIONS;
    state.quiz = take(state.pool, QUIZ_LENGTH);
    state.index = 0;
    state.score = 0;
    state.locked = false;
    state.wrongs = [];
    $("modeTitle").textContent = state.modeTitle;
    showScreen("quiz");
    renderQuestion();
  }

  function startWrongPractice(){
    state.quiz = state.wrongs.slice();
    state.index = 0;
    state.score = 0;
    state.locked = false;
    state.wrongs = [];
    $("modeTitle").textContent = "錯題再練";
    showScreen("quiz");
    renderQuestion();
  }

  function buildChoices(correctAnswer){
    var allAnswers = state.pool.map(function(q){ return q.answer; });
    var uniqueWrong = [];
    allAnswers.forEach(function(a){
      if(a !== correctAnswer && uniqueWrong.indexOf(a) === -1) uniqueWrong.push(a);
    });
    return shuffle([correctAnswer].concat(take(uniqueWrong, 3)));
  }

  function renderQuestion(){
    state.locked = false;
    var q = state.quiz[state.index];
    var total = state.quiz.length;
    $("progressText").textContent = "第 " + (state.index + 1) + " / " + total + " 題";
    $("scoreText").textContent = "答對 " + state.score + " 題";
    $("progressFill").style.width = ((state.index / total) * 100) + "%";
    $("questionText").textContent = q.question;
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("nextBtn").classList.add("hidden");

    var box = $("choiceBox");
    box.innerHTML = "";
    buildChoices(q.answer).forEach(function(ans){
      var btn = document.createElement("button");
      btn.className = "choice";
      btn.textContent = ans;
      btn.onclick = function(){ choose(btn, ans, q); };
      box.appendChild(btn);
    });
  }

  function choose(btn, selected, q){
    if(state.locked) return;
    state.locked = true;

    var correct = q.answer;
    var ok = selected === correct;
    var feedback = $("feedback");

    if(ok){
      state.score++;
      btn.classList.add("correct");
      feedback.textContent = "答對了！請按下一題";
      feedback.classList.add("ok");
    }else{
      state.wrongs.push(q);
      btn.classList.add("wrong");
      feedback.textContent = "答錯了，正確答案是：" + correct;
      feedback.classList.add("no");

      Array.prototype.forEach.call($("choiceBox").children, function(child){
        if(child.textContent === correct) child.classList.add("correct");
      });
    }

    $("scoreText").textContent = "答對 " + state.score + " 題";
    $("nextBtn").classList.remove("hidden");
  }

  function goNext(){
    if(!state.locked) return;
    state.index++;
    if(state.index >= state.quiz.length){
      finish();
    }else{
      renderQuestion();
    }
  }

  function finish(){
    var total = state.quiz.length;
    var wrong = total - state.score;
    var percent = Math.round((state.score / total) * 100);
    $("progressFill").style.width = "100%";

    var message = percent === 100 ? "太棒了，全對！" :
                  percent >= 90 ? "很厲害，差一點全對！" :
                  percent >= 70 ? "表現不錯，繼續加油！" :
                  "再練一次會更熟！";

    $("resultEmoji").textContent = percent === 100 ? "🏆" : "🎉";
    $("resultDetail").innerHTML =
      message + "<br>" +
      "共 " + total + " 題<br>" +
      "答對：" + state.score + " 題<br>" +
      "答錯：" + wrong + " 題<br>" +
      "答對率：" + percent + "%";

    if(state.wrongs.length > 0){
      $("wrongAgainBtn").classList.remove("hidden");
    }else{
      $("wrongAgainBtn").classList.add("hidden");
    }

    showScreen("result");
  }

  function init(){
    $("soundCount").textContent = window.ZHUYIN_QUESTIONS.length;
    $("shapeCount").textContent = window.ZIXING_QUESTIONS.length;

    Array.prototype.forEach.call(document.querySelectorAll("[data-mode]"), function(btn){
      btn.onclick = function(){ startMode(btn.getAttribute("data-mode")); };
    });

    $("quitBtn").onclick = function(){ showScreen("home"); };
    $("homeAgainBtn").onclick = function(){ showScreen("home"); };
    $("restartBtn").onclick = function(){ startMode(state.mode); };
    $("wrongAgainBtn").onclick = startWrongPractice;
    $("nextBtn").onclick = goNext;

    if("serviceWorker" in navigator){
      window.addEventListener("load", function(){
        navigator.serviceWorker.register("./sw.js").catch(function(){});
      });
    }
  }

  init();
})();
