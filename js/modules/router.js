/**
 * Роутер (Hash-Router) одностраничного приложения (SPA).
 * Отвечает за парсинг адресной строки, рендеринг соответствующих разделов
 * и динамическое переключение контента без перезагрузки страницы.
 */

import { theoryData } from "../data/theory.js";
import { tasks } from "../data/tasks.js";
import { getProgress, getProgressStats, resetProgress, markTopicAsRead } from "./progress.js";
import { searchMaterials } from "./search.js";
import { renderTopicTest } from "./testEngine.js";
import { initSandbox } from "./sandbox.js";

const CONTENT_ID = "app-content";

export function initRouter() {
  // Слушаем изменения хеша в URL
  window.addEventListener("hashchange", handleRouting);
  
  // Вызываем роутер при первой загрузке страницы
  handleRouting();
}

function handleRouting() {
  const hash = window.location.hash || "#home";
  
  // Закрываем мобильное меню при переходе, если оно было открыто
  const sidebar = document.querySelector(".app-sidebar");
  if (sidebar) sidebar.classList.remove("mobile-open");

  // Сбрасываем активные ссылки в меню
  updateSidebarMenuHighlight(hash);

  // Глобально обновляем прогресс-бар в шапке
  updateHeaderProgressBar();

  // Разбор маршрутов
  if (hash === "#home") {
    renderHome();
  } else if (hash.startsWith("#topic/")) {
    const topicId = parseInt(hash.replace("#topic/", ""));
    renderTopicPage(topicId);
  } else if (hash.startsWith("#sandbox")) {
    // #sandbox или #sandbox/store
    const parts = hash.split("/");
    const dbId = parts[1] || "store";
    renderSandboxPage(dbId);
  } else if (hash === "#profile") {
    renderProfilePage();
  } else if (hash.startsWith("#search")) {
    const params = new URLSearchParams(hash.substring(hash.indexOf("?")));
    const query = params.get("q") || "";
    renderSearchPage(query);
  } else {
    // Редирект на главную по умолчанию
    window.location.hash = "#home";
  }
  
  // Скроллим страницу вверх при смене раздела
  window.scrollTo(0, 0);
}

/**
 * Рендерит Главную страницу (Dashboard)
 */
function renderHome() {
  const container = document.getElementById(CONTENT_ID);
  const p = getProgress();
  const stats = getProgressStats(theoryData, tasks);

  let html = `
    <div class="home-hero-card">
      <span class="badge badge-warning" style="margin-bottom: 1rem;">Самостоятельная работа студента</span>
      <h1>Интерактивный учебный курс по SQL</h1>
      <p>Добро пожаловать! Данный образовательный ресурс разработан как индивидуальный проект по производственной практике для специальности <strong>09.02.07 «Информационные системы и программирование»</strong>.</p>
      <p>Изучите основы проектирования реляционных СУБД, освойте язык запросов SQL от SELECT до подзапросов и JOIN на интерактивных тренажерах.</p>
      <div class="hero-actions-row">
        <a href="#topic/1" class="btn btn-primary"><i class="fas fa-play"></i> Начать обучение</a>
        <a href="#sandbox" class="btn btn-secondary" style="margin-left: 1rem;"><i class="fas fa-terminal"></i> Открыть песочницу</a>
      </div>
    </div>

    <!-- Блок общей статистики -->
    <div class="hero-stats-row">
      <div class="stat-card">
        <div class="stat-icon topics"><i class="fas fa-book"></i></div>
        <div class="stat-info">
          <h3>${stats.topicsCompleted}/${stats.topicsTotal}</h3>
          <p>Темы изучены (${stats.topicsPercent}%)</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon tasks"><i class="fas fa-tasks"></i></div>
        <div class="stat-info">
          <h3>${stats.tasksCompleted}/${stats.tasksTotal}</h3>
          <p>Задач решено (${stats.tasksPercent}%)</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon tests"><i class="fas fa-graduation-cap"></i></div>
        <div class="stat-info">
          <h3>${stats.avgTestScore}%</h3>
          <p>Средний балл тестов</p>
        </div>
      </div>
    </div>

    <!-- Дорожка обучения (Learning Path) -->
    <div class="learning-path-section">
      <h2 class="learning-path-title"><i class="fas fa-route text-primary"></i> Дорожка прохождения курса</h2>
      <p class="text-muted" style="margin-bottom: 1.5rem;">Курс разбит на последовательные темы. Проходите тестирование в конце каждой темы для закрепления результатов.</p>
      
      <div class="learning-path-grid">
  `;

  theoryData.forEach((topic, index) => {
    const isTopicRead = p.completedTopics.includes(topic.id);
    const testResult = p.testScores[topic.id];
    let statusHtml = "";
    
    if (testResult) {
      statusHtml = `<span class="node-status-badge completed"><i class="fas fa-check-circle"></i> Зачет (${testResult.score}/${testResult.total})</span>`;
    } else if (isTopicRead) {
      statusHtml = `<span class="node-status-badge completed"><i class="fas fa-eye"></i> Прочитано</span>`;
    } else {
      statusHtml = `<span class="node-status-badge pending"><i class="far fa-circle"></i> Не начато</span>`;
    }

    html += `
        <div class="path-node-card" onclick="window.location.hash = '#topic/${topic.id}'">
          <div class="path-node-header">
            <span class="node-number">${index + 1}</span>
            ${statusHtml}
          </div>
          <h4>${escapeHtml(topic.title)}</h4>
          <p>${escapeHtml(topic.desc)}</p>
          <div class="path-node-footer">
            <span class="text-muted" style="font-size: 0.75rem;"><i class="far fa-clock"></i> ~15 минут</span>
            <span class="text-primary" style="font-size: 0.8rem; font-weight: 600;">Изучить <i class="fas fa-arrow-right"></i></span>
          </div>
        </div>
    `;
  });

  html += `
      </div>
    </div>
  `;

  container.innerHTML = html;
}

/**
 * Рендерит Страницу Темы (Теория, примеры, самопроверка, тест)
 */
function renderTopicPage(topicId) {
  const container = document.getElementById(CONTENT_ID);
  const topic = theoryData.find(t => t.id === topicId);
  
  if (!topic) {
    container.innerHTML = "<h2>Ошибка</h2><p>Данная тема не найдена в программе курса.</p>";
    return;
  }

  const p = getProgress();
  const isCompleted = p.completedTopics.includes(topic.id);
  const testScore = p.testScores[topic.id];

  let html = `
    <div class="topic-header-block">
      <div class="topic-meta-badges">
        <span class="badge badge-primary">Тема ${topic.id} из ${theoryData.length}</span>
        ${testScore ? `<span class="badge badge-success"><i class="fas fa-check"></i> Зачет пройден (${testScore.score}/${testScore.total})</span>` : ''}
        ${isCompleted && !testScore ? `<span class="badge badge-success"><i class="fas fa-eye"></i> Прочитано</span>` : ''}
      </div>
      <h1>${escapeHtml(topic.title)}</h1>
      <p class="text-muted" style="font-size: 1.1rem; max-width: 800px;">${escapeHtml(topic.desc)}</p>
    </div>

    <!-- Навигация по вкладкам темы -->
    <div class="topic-tabs-nav">
      <button class="topic-tab-btn active" data-tab="theory">1. Теория и Примеры</button>
      <button class="topic-tab-btn" data-tab="selfcheck">2. Самопроверка</button>
      <button class="topic-tab-btn" data-tab="quiz">3. Тестирование</button>
    </div>

    <!-- Содержимое вкладок -->
    <div class="topic-tabs-content">
      
      <!-- Вкладка 1: Теория -->
      <div class="topic-tab-pane active" id="tab-pane-theory">
        <div class="panel-card">
          <div class="panel-header">
            <h4><i class="fas fa-bullseye text-primary"></i> Цели изучения этой темы</h4>
          </div>
          <div class="panel-body">
            <ul style="margin-bottom: 0;">
  `;

  topic.goals.forEach(goal => {
    html += `<li>${escapeHtml(goal)}</li>`;
  });

  html += `
            </ul>
          </div>
        </div>

        <article class="theory-article">
          ${topic.theory}
        </article>

        <!-- Примеры -->
        <h3 style="margin-top: 2.5rem; margin-bottom: 1rem;"><i class="fas fa-terminal text-primary"></i> Практические примеры SQL</h3>
  `;

  topic.examples.forEach((ex, idx) => {
    html += `
        <div class="theory-example-card">
          <div class="example-title">Пример ${idx + 1}</div>
          <pre><code>${escapeHtml(ex.sql)}</code></pre>
          <p style="margin-bottom: 0; font-size: 0.95rem; color: var(--text-secondary);">
            <strong>Разбор примера:</strong> ${escapeHtml(ex.explanation)}
          </p>
        </div>
    `;
  });

  html += `
        <!-- Выводы -->
        <div class="panel-card" style="margin-top: 2.5rem; border-color: var(--success-color);">
          <div class="panel-header" style="background-color: var(--success-light); border-bottom-color: var(--success-color);">
            <h4 class="text-success"><i class="fas fa-flag"></i> Итоги темы (Выводы)</h4>
          </div>
          <div class="panel-body">
            <p style="margin-bottom: 0; font-weight: 500; color: var(--text-secondary);">${escapeHtml(topic.summary)}</p>
          </div>
        </div>

        <div class="topic-navigation-footer">
          <button class="btn btn-secondary" id="btn-back-to-course"><i class="fas fa-arrow-left"></i> К списку тем</button>
          <button class="btn btn-primary" id="btn-go-to-selfcheck">Перейти к самопроверке <i class="fas fa-arrow-right"></i></button>
        </div>
      </div>

      <!-- Вкладка 2: Самопроверка -->
      <div class="topic-tab-pane" id="tab-pane-selfcheck">
        <h3><i class="fas fa-question-circle text-primary"></i> Контрольные вопросы для самопроверки</h3>
        <p class="text-muted" style="margin-bottom: 1.5rem;">Ответьте на вопросы мысленно, а затем нажмите на вопрос, чтобы открыть правильный академический ответ для сверки.</p>
        
        <div class="selfcheck-list">
  `;

  topic.selfCheck.forEach(item => {
    html += `
          <div class="selfcheck-item">
            <div class="selfcheck-question">
              <span>${escapeHtml(item.question)}</span>
              <i class="fas fa-chevron-down text-muted"></i>
            </div>
            <div class="selfcheck-answer">
              <p style="margin: 0;">${escapeHtml(item.answer)}</p>
            </div>
          </div>
    `;
  });

  html += `
        </div>

        <div class="topic-navigation-footer">
          <button class="btn btn-secondary" id="btn-back-to-theory"><i class="fas fa-arrow-left"></i> Назад к теории</button>
          <button class="btn btn-primary" id="btn-go-to-test">Перейти к тестированию <i class="fas fa-arrow-right"></i></button>
        </div>
      </div>

      <!-- Вкладка 3: Тестирование -->
      <div class="topic-tab-pane" id="tab-pane-quiz">
        <div id="test-container-mount"></div>
      </div>

    </div>
  `;

  container.innerHTML = html;

  // Инициализируем интерактивный тест
  renderTopicTest("test-container-mount", topic, (score, total, passed) => {
    // По окончании теста обновляем боковые галочки
    updateSidebarMenuHighlight(window.location.hash);
    updateHeaderProgressBar();
  });

  // Логика переключения вкладок
  const tabButtons = container.querySelectorAll(".topic-tab-btn");
  const tabPanes = container.querySelectorAll(".topic-tab-pane");

  tabButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      tabButtons.forEach(b => b.classList.remove("active"));
      tabPanes.forEach(p => p.classList.remove("active"));

      e.target.classList.add("active");
      const targetPane = container.querySelector(`#tab-pane-${e.target.dataset.tab}`);
      targetPane.classList.add("active");
    });
  });

  // Связываем кнопки внутренней постраничной навигации
  container.querySelector("#btn-back-to-course").addEventListener("click", () => {
    window.location.hash = "#home";
  });
  container.querySelector("#btn-go-to-selfcheck").addEventListener("click", () => {
    container.querySelector('.topic-tab-btn[data-tab="selfcheck"]').click();
    window.scrollTo(0, 0);
  });
  container.querySelector("#btn-back-to-theory").addEventListener("click", () => {
    container.querySelector('.topic-tab-btn[data-tab="theory"]').click();
    window.scrollTo(0, 0);
  });
  container.querySelector("#btn-go-to-test").addEventListener("click", () => {
    container.querySelector('.topic-tab-btn[data-tab="quiz"]').click();
    window.scrollTo(0, 0);
  });

  // Логика аккордеона самопроверки
  container.querySelectorAll(".selfcheck-question").forEach(trigger => {
    trigger.addEventListener("click", (e) => {
      e.currentTarget.parentElement.classList.toggle("open");
    });
  });

  // Автоматически отмечаем тему прочитанной при открытии вкладки теории
  markTopicAsRead(topic.id);
}

/**
 * Рендерит Интерактивную песочницу
 */
function renderSandboxPage(dbId) {
  initSandbox(CONTENT_ID, dbId);
}

/**
 * Рендерит Профиль студента и сертификат
 */
function renderProfilePage() {
  const container = document.getElementById(CONTENT_ID);
  const p = getProgress();
  const stats = getProgressStats(theoryData, tasks);

  // Считываем ФИО из localStorage, если оно там сохранено, иначе ставим дефолт
  let studentName = localStorage.getItem("student_name") || "Смирнов Александр Сергеевич";

  let html = `
    <div class="profile-container">
      <div class="topic-header-block">
        <h1>Профиль студента</h1>
        <p class="text-muted">Просматривайте подробные результаты прохождения курса, редактируйте ФИО и генерируйте итоговый сертификат специалиста.</p>
      </div>

      <div class="profile-grid">
        <!-- Карточка информации о студенте -->
        <div class="panel-card">
          <div class="panel-header">
            <h4><i class="fas fa-user-graduate"></i> Учетные данные студента СПО</h4>
          </div>
          <div class="panel-body">
            <div class="profile-field" style="margin-bottom: 1.5rem;">
              <label for="student-name-input"><strong>ФИО студента (в сертификат):</strong></label>
              <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem; width: 100%;">
                <input type="text" id="student-name-input" class="form-control" value="${escapeHtml(studentName)}" style="flex-grow: 1;">
                <button class="btn btn-primary" id="btn-save-student-name">Сохранить</button>
              </div>
            </div>
            <div class="profile-field">
              <span>Специальность СПО:</span>
              <span>09.02.07 «Информационные системы и программирование»</span>
            </div>
            <div class="profile-field">
              <span>Вид учебной работы:</span>
              <span>Производственная практика (ВКР)</span>
            </div>
            <div class="profile-field">
              <span>Оценка за курс:</span>
              <span class="text-success" style="font-weight: bold;">
                ${stats.overallPercent >= 90 ? 'Отлично (5)' : stats.overallPercent >= 70 ? 'Хорошо (4)' : stats.overallPercent >= 50 ? 'Удовлетворительно (3)' : 'В процессе прохождения'}
              </span>
            </div>
            <div style="margin-top: 2rem;">
              <button class="btn btn-secondary btn-sm" id="btn-reset-all-progress" style="color: var(--error-color); border-color: rgba(239, 68, 68, 0.2);">
                <i class="fas fa-trash-alt"></i> Сбросить весь прогресс обучения
              </button>
            </div>
          </div>
        </div>

        <!-- Круговой график общего прогресса -->
        <div class="panel-card">
          <div class="panel-header">
            <h4><i class="fas fa-chart-pie"></i> Общий прогресс обучения</h4>
          </div>
          <div class="panel-body" style="display: flex; align-items: center; justify-content: space-around; gap: 1rem;">
            <div class="circular-progress-wrapper">
              <div class="circular-gauge" style="--gauge-percent: ${stats.overallPercent};">
                <span class="circular-gauge-text">${stats.overallPercent}%</span>
              </div>
              <span class="text-muted" style="font-size: 0.85rem; font-weight: bold; margin-top: 0.5rem;">Успеваемость</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 0.75rem; flex-grow: 1; max-width: 250px;">
              <div>
                <p style="margin: 0 0 0.25rem 0; font-size: 0.85rem; font-weight: bold;">Изучено тем: ${stats.topicsCompleted}/${stats.topicsTotal}</p>
                <div style="height: 8px; background-color: var(--border-color); border-radius: 4px; overflow: hidden;">
                  <div style="height: 100%; background-color: var(--primary-color); width: ${stats.topicsPercent}%;"></div>
                </div>
              </div>
              <div>
                <p style="margin: 0 0 0.25rem 0; font-size: 0.85rem; font-weight: bold;">Решено задач в песочнице: ${stats.tasksCompleted}/${stats.tasksTotal}</p>
                <div style="height: 8px; background-color: var(--border-color); border-radius: 4px; overflow: hidden;">
                  <div style="height: 100%; background-color: var(--accent-color); width: ${stats.tasksPercent}%;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Раздел СЕРТИФИКАТА -->
      <div class="panel-card">
        <div class="panel-header">
          <h4><i class="fas fa-stamp"></i> Итоговый квалификационный документ</h4>
        </div>
        <div class="panel-body">
  `;

  // Сертификат доступен при прохождении >= 11 тем (более 50% курса)
  const isCertificateUnlocked = stats.topicsCompleted >= 11;

  if (isCertificateUnlocked) {
    html += `
          <p class="text-success" style="font-weight: 600;"><i class="fas fa-lock-open"></i> Поздравляем! Вам доступен итоговый сертификат о прохождении курса по SQL.</p>
          <p>Ниже представлен квалификационный сертификат, выданный на имя студента. Вы можете распечатать страницу или сделать снимок экрана для защиты отчета.</p>
          
          <div class="certificate-preview-box">
            <div class="certificate-frame">
              <div class="cert-header">
                <h3>Дипломный проект СПО по базам данных</h3>
              </div>
              <div class="cert-title">СЕРТИФИКАТ</div>
              <div class="cert-award">Настоящим подтверждается, что студент специальности 09.02.07</div>
              <div class="cert-student-name" id="cert-student-fullname">${escapeHtml(studentName)}</div>
              <div class="cert-body">
                успешно освоил теоретический и практический курс обучения по дисциплине:<br>
                <strong style="color: #1e1b4b; font-size: 1.15rem;">«Базы данных. Язык структурированных запросов SQL»</strong><br>
                в объеме 21 учебной темы с выполнением 13 интерактивных лабораторных заданий в виртуальной СУБД.
              </div>
              <div class="cert-signatures">
                <div class="signature-block">
                  <div style="font-style: italic; font-size: 0.9rem;">Иванова О.В.</div>
                  <div class="signature-line">Преподаватель ИТ-дисциплин</div>
                </div>
                
                <!-- Печать -->
                <div class="cert-stamp">
                  <span>КОЛЛЕДЖ ИНФОРМАТИКИ</span>
                </div>
                
                <div class="signature-block">
                  <div style="font-style: italic; font-size: 0.9rem;">Васильев К.Н.</div>
                  <div class="signature-line">Зав. отделением СПО</div>
                </div>
              </div>
            </div>
          </div>
    `;
  } else {
    html += `
          <div class="text-center" style="padding: 3rem 1rem;">
            <i class="fas fa-lock" style="font-size: 3.5rem; color: var(--text-muted); margin-bottom: 1.5rem;"></i>
            <h4 style="margin-bottom: 0.5rem;">Сертификат заблокирован</h4>
            <p class="text-muted" style="max-width: 500px; margin: 0 auto 1.5rem auto;">Для открытия итогового квалификационного сертификата необходимо изучить не менее 11 тем курса (выполнить тесты на зачет). Сейчас у вас изучено тем: <strong>${stats.topicsCompleted} из ${stats.topicsTotal}</strong>.</p>
            <a href="#home" class="btn btn-primary"><i class="fas fa-arrow-left"></i> Продолжить обучение</a>
          </div>
    `;
  }

  html += `
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Кнопка сохранения ФИО
  const nameInput = document.getElementById("student-name-input");
  const saveNameBtn = document.getElementById("btn-save-student-name");
  
  if (saveNameBtn && nameInput) {
    saveNameBtn.addEventListener("click", () => {
      const newName = nameInput.value.trim();
      if (!newName) {
        alert("Пожалуйста, введите корректное имя.");
        return;
      }
      localStorage.setItem("student_name", newName);
      alert("ФИО студента успешно сохранено!");
      
      // Обновляем в сертификате на лету, если он открыт
      const certNameEl = document.getElementById("cert-student-fullname");
      if (certNameEl) {
        certNameEl.innerText = newName;
      }
    });
  }

  // Кнопка сброса прогресса
  const resetBtn = document.getElementById("btn-reset-all-progress");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Вы уверены, что хотите полностью сбросить весь прогресс обучения? Это удалит все сохраненные оценки за тесты и решенные задачи.")) {
        resetProgress();
        alert("Прогресс успешно сброшен!");
        handleRouting(); // перезапускаем страницу
      }
    });
  }
}

/**
 * Рендерит Результаты глобального поиска
 */
function renderSearchPage(query) {
  const container = document.getElementById(CONTENT_ID);
  const results = searchMaterials(query);

  let html = `
    <div class="search-results-page">
      <h2>Результаты поиска по запросу: «${escapeHtml(query)}»</h2>
  `;

  if (results.length === 0) {
    html += `
      <div class="panel-card" style="padding: 3rem; text-align: center;">
        <i class="fas fa-search-minus" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
        <h4>Ничего не найдено</h4>
        <p class="text-muted">Попробуйте использовать другие ключевые слова (например: SELECT, ключи, JOIN, проектирование).</p>
      </div>
    `;
  } else {
    html += `
      <p class="text-muted" style="margin-bottom: 1.5rem;">Найдено совпадений: <strong>${results.length}</strong></p>
      <div class="search-results-list">
    `;

    results.forEach(res => {
      html += `
        <div class="search-result-item">
          <h4><a href="#topic/${res.topicId}">${escapeHtml(res.title)}</a></h4>
          <div class="search-result-matches">
      `;
      res.matches.forEach(match => {
        html += `<p style="margin-bottom: 0.25rem;">${match}</p>`;
      });
      html += `
          </div>
          <div style="margin-top: 0.75rem;">
            <a href="#topic/${res.topicId}" class="btn btn-sm btn-secondary">Перейти к изучению темы</a>
          </div>
        </div>
      `;
    });

    html += `</div>`;
  }

  html += `</div>`;
  container.innerHTML = html;
}

/**
 * Подсвечивает активный пункт в сайдбар-меню
 */
function updateSidebarMenuHighlight(hash) {
  document.querySelectorAll(".sidebar-menu .menu-item-link").forEach(link => {
    link.classList.remove("active");
  });

  // Находим соответствующий пункт меню
  let targetLink = document.querySelector(`.sidebar-menu a[href="${hash}"]`);
  
  // Если это детальная тема #topic/1, подсвечиваем родительскую ссылку (весь список тем / главную)
  if (hash.startsWith("#topic/")) {
    targetLink = document.querySelector(`.sidebar-menu a[href="#home"]`);
  }

  if (targetLink) {
    targetLink.classList.add("active");
  }
}

/**
 * Обновляет мини-индикаторы прогресса (галочки/точки) у тем в боковом меню
 */
export function updateSidebarProgressBadges() {
  const p = getProgress();
  
  theoryData.forEach(topic => {
    const badgeEl = document.getElementById(`menu-badge-topic-${topic.id}`);
    if (!badgeEl) return;

    const testScore = p.testScores[topic.id];
    if (testScore) {
      badgeEl.className = "menu-topic-status completed";
      badgeEl.innerHTML = `<i class="fas fa-check-circle" title="Тест сдан на ${testScore.score}/${testScore.total}"></i>`;
    } else if (p.completedTopics.includes(topic.id)) {
      badgeEl.className = "menu-topic-status completed";
      badgeEl.innerHTML = `<i class="fas fa-eye" title="Тема прочитана"></i>`;
    } else {
      badgeEl.className = "menu-topic-status pending";
      badgeEl.innerHTML = `<i class="far fa-circle" title="Не изучено"></i>`;
    }
  });
}

/**
 * Динамически рассчитывает и обновляет общий процент прохождения в шапке
 */
function updateHeaderProgressBar() {
  const stats = getProgressStats(theoryData, tasks);
  const bar = document.getElementById("header-progress-bar-inner");
  const label = document.getElementById("header-progress-percent-label");

  if (bar && label) {
    bar.style.width = `${stats.overallPercent}%`;
    label.innerText = `${stats.overallPercent}%`;
  }

  // Обновляем индикаторы в меню
  updateSidebarProgressBadges();
}

// Хелперы
function escapeHtml(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
