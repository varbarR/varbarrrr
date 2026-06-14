/**
 * Модуль интерактивного тестирования по темам курса.
 */

import { saveTestResult, markTopicAsRead } from "./progress.js";

export function renderTopicTest(containerId, topic, onCompleteCallback) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const questions = topic.test;
  if (!questions || questions.length === 0) {
    container.innerHTML = "<p class='no-content'>Тест для этой темы временно отсутствует.</p>";
    return;
  }

  let html = `
    <div class="test-card" id="test-wrapper">
      <div class="test-header">
        <h3>Интерактивное тестирование по теме: ${topic.title}</h3>
        <p class="test-meta">Тест содержит ${questions.length} вопроса(ов). Для зачета необходимо ответить правильно минимум на 2 вопроса.</p>
      </div>
      <form id="topic-test-form">
  `;

  questions.forEach((q, qIndex) => {
    html += `
      <div class="test-question" id="q-block-${qIndex}">
        <p class="q-text"><strong>Вопрос ${qIndex + 1}:</strong> ${q.question}</p>
        <div class="q-options">
    `;

    q.options.forEach((opt, optIndex) => {
      html += `
        <label class="q-option-label" id="label-q${qIndex}-opt${optIndex}">
          <input type="radio" name="question_${qIndex}" value="${optIndex}" required>
          <span class="q-option-text">${escapeHtml(opt)}</span>
        </label>
      `;
    });

    html += `
        </div>
        <div class="q-feedback hidden" id="feedback-${qIndex}">
          <div class="feedback-icon"></div>
          <p class="feedback-text"></p>
          <p class="feedback-explanation"><strong>Объяснение:</strong> ${escapeHtml(q.explanation)}</p>
        </div>
      </div>
    `;
  });

  html += `
      <div class="test-actions">
        <button type="submit" class="btn btn-primary" id="btn-submit-test">
          <i class="fas fa-check"></i> Проверить ответы
        </button>
        <button type="button" class="btn btn-secondary hidden" id="btn-reset-test">
          <i class="fas fa-redo"></i> Пройти заново
        </button>
      </div>
      </form>
      <div class="test-summary-result hidden" id="test-summary-box">
        <div class="result-circle">
          <span class="result-score" id="result-score-text">0/0</span>
        </div>
        <div class="result-info">
          <h4 id="result-title">Результат тестирования</h4>
          <p id="result-message">Пройдите тест для проверки знаний.</p>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  const form = document.getElementById("topic-test-form");
  const btnSubmit = document.getElementById("btn-submit-test");
  const btnReset = document.getElementById("btn-reset-test");
  const summaryBox = document.getElementById("test-summary-box");
  const scoreText = document.getElementById("result-score-text");
  const resultTitle = document.getElementById("result-title");
  const resultMessage = document.getElementById("result-message");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    let correctCount = 0;
    const inputs = form.querySelectorAll('input[type="radio"]:checked');
    
    if (inputs.length < questions.length) {
      alert("Пожалуйста, ответьте на все вопросы теста перед проверкой.");
      return;
    }

    // Блокируем ввод
    form.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.disabled = true;
    });
    btnSubmit.classList.add("hidden");
    btnReset.classList.remove("hidden");

    // Сверяем ответы
    questions.forEach((q, qIndex) => {
      const selectedRadio = form.querySelector(`input[name="question_${qIndex}"]:checked`);
      const selectedIndex = parseInt(selectedRadio.value);
      const isCorrect = selectedIndex === q.answerIndex;
      
      const qBlock = document.getElementById(`q-block-${qIndex}`);
      const feedback = document.getElementById(`feedback-${qIndex}`);
      const selectedLabel = document.getElementById(`label-q${qIndex}-opt${selectedIndex}`);
      const correctLabel = document.getElementById(`label-q${qIndex}-opt${q.answerIndex}`);

      feedback.classList.remove("hidden");
      
      if (isCorrect) {
        correctCount++;
        qBlock.classList.add("correct-block");
        selectedLabel.classList.add("opt-correct");
        feedback.querySelector(".feedback-icon").innerHTML = '<i class="fas fa-check-circle"></i>';
        feedback.querySelector(".feedback-text").innerHTML = "<strong class='text-success'>Верно!</strong>";
      } else {
        qBlock.classList.add("incorrect-block");
        selectedLabel.classList.add("opt-incorrect");
        correctLabel.classList.add("opt-correct-highlight");
        feedback.querySelector(".feedback-icon").innerHTML = '<i class="fas fa-times-circle"></i>';
        feedback.querySelector(".feedback-text").innerHTML = "<strong class='text-error'>Неверно!</strong> Правильный ответ подсвечен зеленым.";
      }
    });

    // Расчет результатов
    const total = questions.length;
    const scorePercent = Math.round((correctCount / total) * 100);
    
    scoreText.innerText = `${correctCount}/${total}`;
    summaryBox.classList.remove("hidden");

    let title = "";
    let message = "";
    let passed = false;

    if (scorePercent === 100) {
      title = "Великолепный результат! 🎉";
      message = "Вы ответили правильно на все вопросы теста. Вы отлично усвоили теоретический материал!";
      passed = true;
    } else if (scorePercent >= 60) {
      title = "Тест успешно пройден! 👍";
      message = "Хороший уровень знаний. Вы успешно преодолели зачетный порог этой темы.";
      passed = true;
    } else {
      title = "Тест не пройден 😟";
      message = "К сожалению, вы совершили много ошибок. Рекомендуем перечитать теорию и попробовать снова.";
      passed = false;
    }

    resultTitle.innerText = title;
    resultMessage.innerText = message;
    summaryBox.className = `test-summary-result ${passed ? 'passed' : 'failed'}`;

    // Сохраняем результаты в LocalStorage
    saveTestResult(topic.id, correctCount, total);
    
    // Если тест пройден успешно, также отмечаем тему как прочитанную/изученную
    if (passed) {
      markTopicAsRead(topic.id);
    }

    if (onCompleteCallback) {
      onCompleteCallback(correctCount, total, passed);
    }
  });

  btnReset.addEventListener("click", () => {
    // Рекурсивно перерендериваем тест, чтобы сбросить все классы и состояния
    renderTopicTest(containerId, topic, onCompleteCallback);
  });
}

function escapeHtml(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
