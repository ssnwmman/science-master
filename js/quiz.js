// 퀴즈 엔진: "문제은행 + 랜덤 출제" + "계산형 자동 생성 문제"를 함께 지원합니다.
//
// 문제 풀(pool) 배열의 각 항목은 다음 둘 중 하나입니다.
//  1) 고정 문제 객체:
//     {
//       q: "질문",
//       options: [
//         { text: "보기1", correct: true,  why: "이 보기가 정답인 이유" },
//         { text: "보기2", correct: false, why: "이 보기를 고르면 안 되는 이유(무엇을 착각한 것인지)" },
//         ...
//       ]
//     }
//     각 보기마다 "왜 맞았는지 / 왜 틀렸는지"를 담은 why를 반드시 채워야 합니다.
//     학생이 어떤 보기를 클릭하든 그 보기에 대한 맞춤 해설이 뜹니다.
//  2) 생성 함수(generator): () => {...} 위와 같은 형태의 객체를 반환하는 함수.
//     호출할 때마다 숫자 등을 랜덤으로 바꿔 매번 다른 문제를 만들어낼 수 있습니다.
//
// 풀 전체를 화면에 다 보여주지 않고, 매번 랜덤으로 일부만 뽑아서(count) 보기 순서까지 섞어 출제합니다.
// "다른 문제로 다시 풀기" 버튼으로 같은 풀에서 새로운 조합을 계속 뽑을 수 있습니다.

// 문제 작성을 짧게 쓰기 위한 헬퍼.
// mkQ("질문", [["보기1", true/false, "이 보기가 정답/오답인 이유"], ...])
function mkQ(q, opts) {
  return { q, options: opts.map((o) => ({ text: o[0], correct: o[1], why: o[2] })) };
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 보기(options) 순서를 섞습니다. 정답 여부(correct)가 각 보기에 붙어있으므로 순서만 섞으면 됩니다.
function shuffleOptions(question) {
  return Object.assign({}, question, { options: shuffleArray(question.options) });
}

// pool에서 count개를 뽑되, 직전 회차에 나온 문제(recentKeys)는 가능하면 피합니다.
// 고정 문제는 텍스트(q)로 식별하고, 생성 함수는 매번 새로 호출해 항상 새 문제로 취급합니다.
function drawQuestions(pool, count, recentKeys) {
  const staticItems = [];
  const generatedItems = [];

  pool.forEach((item) => {
    if (typeof item === "function") {
      generatedItems.push(item());
    } else {
      staticItems.push(item);
    }
  });

  // 고정 문제 중 직전에 안 나온 것 우선 사용, 부족하면 전체에서 채움
  const fresh = staticItems.filter((q) => !recentKeys.has(q.q));
  const pickPool = fresh.length >= Math.max(0, count - generatedItems.length) ? fresh : staticItems;
  const pickedStatic = shuffleArray(pickPool).slice(0, Math.max(0, count - generatedItems.length));

  const combined = shuffleArray(pickedStatic.concat(generatedItems)).slice(0, count > 0 ? count : undefined);
  return combined.map(shuffleOptions);
}

// 난이도 탭(기본/심화)이 있는 문제풀이 화면을 렌더링합니다.
// tabs = [{ key, label, subId, pool, count }]
function renderQuizTabs(mountId, tabs) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  const tabBar = document.createElement("div");
  tabBar.className = "quiz-tabbar";

  const content = document.createElement("div");
  content.id = mountId + "-content";

  function showTab(tab, btn) {
    tabBar.querySelectorAll(".quiz-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    content.innerHTML = "";
    renderQuizSession(content.id, `${tab.subId}__${tab.key}`, tab.pool, tab.count);
  }

  tabs.forEach((tab, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-tab" + (idx === 0 ? " active" : "");
    if (tab.key) btn.dataset.level = tab.key;
    btn.textContent = tab.label;
    btn.addEventListener("click", () => showTab(tab, btn));
    tabBar.appendChild(btn);
  });

  mount.appendChild(tabBar);
  mount.appendChild(content);

  // 첫 번째 탭 기본 표시
  renderQuizSession(content.id, `${tabs[0].subId}__${tabs[0].key}`, tabs[0].pool, tabs[0].count);
}

// 탭 없이 단일 풀만 쓸 때 사용
function renderQuiz(mountId, subId, pool, count) {
  renderQuizSession(mountId, subId, pool, count);
}

// 하나의 "회차"를 뽑아서 렌더링하고, 완료되면 "다른 문제로 다시 풀기" 버튼을 붙입니다.
function renderQuizSession(mountId, subId, pool, count, recentKeys) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  recentKeys = recentKeys || new Set();

  if (!pool || pool.length === 0) {
    mount.innerHTML = `<div class="todo-note">📝 이 소단원의 확인 문제는 준비 중입니다.</div>`;
    return;
  }

  const defaultCount = Math.min(count || 8, pool.length || 8);
  const questions = drawQuestions(pool, defaultCount, recentKeys);
  const nextRecentKeys = new Set(questions.map((q) => q.q));

  mount.innerHTML = "";

  let correctCount = 0;
  let answeredCount = 0;

  const summary = document.createElement("div");
  summary.className = "quiz-summary";
  summary.textContent = `0 / ${questions.length} 완료`;

  questions.forEach((item, qIdx) => {
    const box = document.createElement("div");
    box.className = "quiz-item";

    const qEl = document.createElement("div");
    qEl.className = "quiz-q";
    qEl.textContent = `${qIdx + 1}. ${item.q}`;
    box.appendChild(qEl);

    const choicesEl = document.createElement("div");
    choicesEl.className = "quiz-choices";

    const explainEl = document.createElement("div");
    explainEl.className = "quiz-explain";

    const correctOpt = item.options.find((o) => o.correct);

    item.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-choice";
      btn.textContent = opt.text;
      btn.addEventListener("click", () => {
        const buttons = choicesEl.querySelectorAll(".quiz-choice");
        buttons.forEach((b) => (b.disabled = true));

        if (opt.correct) {
          btn.classList.add("correct");
          correctCount += 1;
          explainEl.innerHTML = `<div class="why-line why-correct">✅ 정답인 이유 — ${opt.why}</div>`;
        } else {
          btn.classList.add("wrong");
          // 정답 보기도 함께 강조
          const correctBtn = Array.from(buttons).find((b) => b.textContent === correctOpt.text);
          if (correctBtn) correctBtn.classList.add("correct");
          explainEl.innerHTML =
            `<div class="why-line why-wrong">❌ 이 선택지가 틀린 이유 — ${opt.why}</div>` +
            `<div class="why-line why-correct">✅ 정답(${correctOpt.text})인 이유 — ${correctOpt.why}</div>`;
        }
        explainEl.classList.add("show");
        answeredCount += 1;
        summary.textContent = `${answeredCount} / ${questions.length} 완료 · 정답 ${correctCount}개`;

        if (answeredCount === questions.length) {
          if (subId) saveQuizScore(subId, correctCount, questions.length);
          mount.appendChild(retryBar);
        }
      });
      choicesEl.appendChild(btn);
    });

    box.appendChild(choicesEl);
    box.appendChild(explainEl);
    mount.appendChild(box);
  });

  mount.appendChild(summary);

  const retryBar = document.createElement("button");
  retryBar.type = "button";
  retryBar.className = "quiz-retry-btn";
  retryBar.textContent = "🔄 다른 문제로 다시 풀기";
  retryBar.addEventListener("click", () => {
    renderQuizSession(mountId, subId, pool, count, nextRecentKeys);
  });
}
