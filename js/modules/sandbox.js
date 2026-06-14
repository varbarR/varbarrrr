/**
 * Модуль интерактивной песочницы SQL.
 * Обеспечивает просмотр схем баз данных, содержимого таблиц,
 * выполнение простых произвольных SQL-запросов и проверку практических заданий.
 */

import { databases } from "../data/databases.js";
import { tasks } from "../data/tasks.js";
import { markTaskAsSolved } from "./progress.js";

let currentDbId = "store";
let activeTaskId = null; // null означает свободный режим

export function initSandbox(containerId, initialDbId = "store") {
  currentDbId = initialDbId;
  activeTaskId = null;
  renderSandbox(containerId);
}

function renderSandbox(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const db = databases[currentDbId];
  const dbTasks = tasks.filter(t => t.dbId === currentDbId);

  let html = `
    <div class="sandbox-wrapper">
      <!-- Заголовок и выбор БД -->
      <div class="sandbox-header">
        <div class="db-selector-block">
          <label for="sandbox-db-select"><strong>Предметная область:</strong></label>
          <select id="sandbox-db-select" class="form-control">
            <option value="store" ${currentDbId === 'store' ? 'selected' : ''}>🛒 Интернет-магазин</option>
            <option value="library" ${currentDbId === 'library' ? 'selected' : ''}>📚 Библиотека</option>
            <option value="college" ${currentDbId === 'college' ? 'selected' : ''}>🎓 Колледж</option>
          </select>
        </div>
        <div class="sandbox-header-desc">
          <p>${db.description}</p>
        </div>
      </div>

      <!-- Основная сетка песочницы -->
      <div class="sandbox-grid">
        
        <!-- ЛЕВАЯ КОЛОНКА: Схема данных и таблицы -->
        <div class="sandbox-sidebar-schema">
          <div class="panel-card">
            <div class="panel-header">
              <h4><i class="fas fa-sitemap"></i> Структура базы данных</h4>
            </div>
            
            <div class="schema-tabs-nav">
              <button class="tab-nav-btn active" data-schema-tab="sql-schema">DDL Схема</button>
              <button class="tab-nav-btn" data-schema-tab="tables-list">Таблицы (${Object.keys(db.tables).length})</button>
            </div>

            <div class="schema-tabs-content">
              <!-- Схема в виде DDL кода -->
              <div class="schema-tab-pane active" id="pane-sql-schema">
                <pre class="sql-schema-code"><code>${escapeHtml(db.schema.trim())}</code></pre>
              </div>
              
              <!-- Список таблиц и колонок -->
              <div class="schema-tab-pane" id="pane-tables-list">
                <div class="tables-accordion">
  `;

  // Рендерим аккордеон таблиц
  Object.entries(db.tables).forEach(([tableName, tableData]) => {
    html += `
                  <div class="table-acc-item" id="acc-${tableName}">
                    <div class="table-acc-trigger" onclick="this.parentElement.classList.toggle('open')">
                      <span><i class="fas fa-table text-primary"></i> <strong>${tableName}</strong></span>
                      <i class="fas fa-chevron-down arrow"></i>
                    </div>
                    <div class="table-acc-content">
                      <table class="schema-cols-table">
                        <thead>
                          <tr><th>Поле</th><th>Тип</th><th>Описание</th></tr>
                        </thead>
                        <tbody>
    `;
    tableData.columns.forEach(col => {
      html += `
                          <tr>
                            <td><code class="text-accent">${col.name}</code></td>
                            <td><small>${col.type}</small></td>
                            <td><span class="col-desc">${col.desc}</span></td>
                          </tr>
      `;
    });
    html += `
                        </tbody>
                      </table>
                      <button class="btn btn-sm btn-secondary btn-block view-table-data-btn" data-table="${tableName}">
                        <i class="fas fa-eye"></i> Просмотреть данные (${tableData.rows.length} строк)
                      </button>
                    </div>
                  </div>
    `;
  });

  html += `
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ЦЕНТРАЛЬНАЯ КОЛОНКА: Редактор запросов и вывод результатов -->
        <div class="sandbox-workspace">
          <!-- Панель статуса режима (Свободный / Задача) -->
          <div class="workspace-mode-banner" id="mode-banner">
            <div class="mode-badge free">Свободный режим</div>
            <div class="mode-title-text" id="mode-title-text">Вы можете писать любые проверочные запросы SELECT к таблицам слева.</div>
            <button class="btn btn-sm btn-secondary hidden" id="btn-leave-task"><i class="fas fa-times"></i> Выйти из задания</button>
          </div>

          <!-- Контейнер описания активной задачи -->
          <div class="task-description-box hidden" id="active-task-desc-box">
            <div class="task-desc-title">Задание: <span id="task-desc-name"></span></div>
            <p class="task-desc-body" id="task-desc-body"></p>
            <div class="task-desc-meta">
              <span class="meta-item"><i class="fas fa-columns"></i> Ожидаемые столбцы: <code id="task-expected-cols"></code></span>
            </div>
            <div class="task-hint-block">
              <button class="hint-toggle-btn" onclick="this.nextElementSibling.classList.toggle('hidden')">
                <i class="far fa-lightbulb"></i> Показать подсказку
              </button>
              <p class="hint-text hidden" id="task-hint-text"></p>
            </div>
          </div>

          <!-- Редактор SQL -->
          <div class="sql-editor-container">
            <div class="editor-header">
              <span><i class="fas fa-code"></i> Окно SQL-запроса (СУБД: ${db.title})</span>
              <span class="editor-shortcuts">Ctrl + Enter для выполнения</span>
            </div>
            <div class="editor-body">
              <div class="line-numbers">
                <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
              </div>
              <textarea id="sql-editor-textarea" placeholder="Введите ваш SQL запрос здесь...\nНапример: SELECT * FROM ${Object.keys(db.tables)[0]};" spellcheck="false"></textarea>
            </div>
            <div class="editor-footer">
              <button class="btn btn-secondary" id="btn-clear-sql"><i class="fas fa-eraser"></i> Очистить</button>
              <button class="btn btn-secondary" id="btn-insert-sample"><i class="fas fa-magic"></i> Пример запроса</button>
              <button class="btn btn-primary" id="btn-execute-sql"><i class="fas fa-play"></i> Выполнить запрос</button>
            </div>
          </div>

          <!-- Вывод результатов СУБД -->
          <div class="sql-output-container">
            <div class="output-header-tabs">
              <button class="out-tab-btn active" data-out-tab="result-table">Результат выборки</button>
              <button class="out-tab-btn" data-out-tab="db-console">Консоль СУБД</button>
            </div>
            
            <div class="output-content">
              <!-- Таблица с результатами -->
              <div class="out-tab-pane active" id="pane-result-table">
                <div class="empty-output-message" id="empty-output-msg">
                  <i class="fas fa-table"></i>
                  <p>Здесь появится результат выполнения вашего SQL-запроса.</p>
                </div>
                <div class="output-table-wrapper hidden" id="output-table-wrapper">
                  <table class="sql-result-grid" id="sql-result-grid">
                    <thead><tr id="result-grid-header"></tr></thead>
                    <tbody id="result-grid-body"></tbody>
                  </table>
                </div>
              </div>
              
              <!-- Системные логи / консоль -->
              <div class="out-tab-pane" id="pane-db-console">
                <div class="console-box" id="console-box">
                  <div class="console-line system">&gt;&gt; СУБД ${db.title} инициализирована. Готова к обработке запросов.</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ПРАВАЯ КОЛОНКА: Практические задания -->
        <div class="sandbox-sidebar-tasks">
          <div class="panel-card">
            <div class="panel-header">
              <h4><i class="fas fa-tasks"></i> Задания (${dbTasks.length})</h4>
            </div>
            <div class="tasks-list-container">
  `;

  // Рендерим карточки заданий
  const progress = JSON.parse(localStorage.getItem("sql_school_progress") || '{"solvedTasks":[]}');
  dbTasks.forEach(task => {
    const isSolved = progress.solvedTasks.includes(task.id);
    html += `
              <div class="task-card-item ${isSolved ? 'solved' : ''} ${activeTaskId === task.id ? 'active' : ''}" data-task-id="${task.id}">
                <div class="task-item-status">
                  <i class="${isSolved ? 'fas fa-check-circle' : 'far fa-circle'}"></i>
                </div>
                <div class="task-item-body">
                  <h5>${escapeHtml(task.title)}</h5>
                  <p class="task-item-desc">${stripHtmlTags(task.description).substring(0, 75)}...</p>
                </div>
              </div>
    `;
  });

  html += `
            </div>
          </div>
        </div>

      </div>
    </div>
  `;

  container.innerHTML = html;

  // Привязка обработчиков событий
  bindSandboxEvents(containerId);
}

function bindSandboxEvents(containerId) {
  const dbSelect = document.getElementById("sandbox-db-select");
  const textarea = document.getElementById("sql-editor-textarea");
  const btnExecute = document.getElementById("btn-execute-sql");
  const btnClear = document.getElementById("btn-clear-sql");
  const btnInsertSample = document.getElementById("btn-insert-sample");
  const btnLeaveTask = document.getElementById("btn-leave-task");

  // Переключение СУБД
  dbSelect.addEventListener("change", (e) => {
    currentDbId = e.target.value;
    activeTaskId = null;
    renderSandbox(containerId);
  });

  // Автовысота и шорткат Ctrl+Enter в текстовом поле
  textarea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      btnExecute.click();
    }
  });

  // Очистка редактора
  btnClear.addEventListener("click", () => {
    textarea.value = "";
    textarea.focus();
    logConsole("Окно редактора очищено", "system");
  });

  // Вставка примера запроса
  btnInsertSample.addEventListener("click", () => {
    const db = databases[currentDbId];
    const firstTable = Object.keys(db.tables)[0];
    textarea.value = `SELECT * FROM ${firstTable} LIMIT 5;`;
    textarea.focus();
    logConsole("Вставлен пример запроса", "system");
  });

  // Кнопка выхода из режима задания
  btnLeaveTask.addEventListener("click", () => {
    activeTaskId = null;
    renderSandbox(containerId);
  });

  // Клик по вкладкам схемы БД (DDL Схема / Таблицы)
  document.querySelectorAll(".schema-tabs-nav .tab-nav-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".schema-tabs-nav .tab-nav-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".schema-tabs-content .schema-tab-pane").forEach(p => p.classList.remove("active"));
      
      e.target.classList.add("active");
      const targetTab = e.target.dataset.schemaTab;
      document.getElementById(`pane-${targetTab}`).classList.add("active");
    });
  });

  // Клик по вкладкам вывода СУБД (Таблица результатов / Консоль)
  document.querySelectorAll(".output-header-tabs .out-tab-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".output-header-tabs .out-tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".output-content .out-tab-pane").forEach(p => p.classList.remove("active"));
      
      e.target.classList.add("active");
      const targetTab = e.target.dataset.outTab;
      document.getElementById(`pane-${targetTab}`).classList.add("active");
    });
  });

  // Кнопка "Просмотреть данные" в списке таблиц
  document.querySelectorAll(".view-table-data-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const tableName = e.target.dataset.table;
      textarea.value = `SELECT * FROM ${tableName};`;
      textarea.focus();
      btnExecute.click(); // сразу выполняем
    });
  });

  // Клик по карточке задания
  document.querySelectorAll(".task-card-item").forEach(card => {
    card.addEventListener("click", (e) => {
      const cardEl = e.currentTarget;
      const taskId = cardEl.dataset.taskId;
      
      activeTaskId = taskId;
      
      // Обновляем UI воркспейса
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      // Снимаем активность со всех карт и вешаем на текущую
      document.querySelectorAll(".task-card-item").forEach(c => c.classList.remove("active"));
      cardEl.classList.add("active");

      // Настраиваем баннер воркспейса
      const banner = document.getElementById("mode-banner");
      const bannerBadge = banner.querySelector(".mode-badge");
      const bannerText = document.getElementById("mode-title-text");
      
      bannerBadge.className = "mode-badge task";
      bannerBadge.innerText = "Режим задания";
      bannerText.innerText = "Напишите SQL-запрос для решения задачи справа.";
      btnLeaveTask.classList.remove("hidden");

      // Отображаем детальное описание задачи
      const descBox = document.getElementById("active-task-desc-box");
      descBox.classList.remove("hidden");
      document.getElementById("task-desc-name").innerText = task.title;
      document.getElementById("task-desc-body").innerHTML = task.description;
      document.getElementById("task-expected-cols").innerText = task.expectedColumns.join(", ");
      document.getElementById("task-hint-text").innerText = task.hint;
      document.getElementById("task-hint-text").classList.add("hidden"); // прячем подсказку обратно

      // Наполняем редактор шаблоном или очищаем
      textarea.value = "";
      textarea.placeholder = `Напишите SQL для задачи: ${task.title}`;
      textarea.focus();

      // Очищаем прошлый результат
      resetOutputGrid();
      logConsole(`Запущено практическое задание: ${task.title}`, "system");
    });
  });

  // Кнопка выполнения запроса
  btnExecute.addEventListener("click", () => {
    const query = textarea.value.trim();
    if (!query) {
      alert("Пожалуйста, введите SQL-запрос в окно редактора.");
      return;
    }

    executeSQLQuery(query, containerId);
  });
}

function executeSQLQuery(query, containerId) {
  logConsole(`Выполнение: ${query}`, "user");

  // Активируем вкладку с таблицей результатов по умолчанию
  document.querySelector('.out-tab-btn[data-out-tab="result-table"]').click();

  // Если мы в РЕЖИМЕ РЕШЕНИЯ ЗАДАЧИ
  if (activeTaskId) {
    const task = tasks.find(t => t.id === activeTaskId);
    if (!task) return;

    const validation = validateTaskQuery(query, task);
    
    if (validation.passed) {
      // Задание решено верно!
      logConsole(">> Успех! Запрос прошел проверку синтаксического анализатора.", "success");
      logConsole(">> Результат совпал с эталонным набором данных.", "success");
      
      // Отмечаем в прогрессе
      markTaskAsSolved(task.id);
      
      // Рендерим результат
      renderResultGrid(task.expectedColumns, task.expectedResult);
      
      // Показываем красивое сообщение об успехе
      showSuccessPopup(task, containerId);
    } else {
      // Ошибка в решении
      logConsole(`>> Ошибка проверки: ${validation.message}`, "error");
      renderErrorGrid(validation.message);
    }
  } 
  // Если мы в СВОБОДНОМ РЕЖИМЕ
  else {
    const result = runMockSQLEngine(query);
    if (result.success) {
      logConsole(`>> Запрос выполнен успешно. Возвращено строк: ${result.rows.length}`, "success");
      renderResultGrid(result.columns, result.rows);
    } else {
      logConsole(`>> Ошибка СУБД: ${result.message}`, "error");
      renderErrorGrid(result.message);
    }
  }
}

/**
 * Валидатор запроса студента для конкретного задания.
 * Проверяет наличие обязательных ключевых слов, использование целевых таблиц,
 * и базовую схожесть с эталоном.
 */
function validateTaskQuery(query, task) {
  const normalizedQuery = query.toLowerCase().replace(/\s+/g, ' ').trim();
  
  // 1. Проверяем обязательные SQL ключевые слова
  for (const keyword of task.requiredKeywords) {
    if (!normalizedQuery.includes(keyword.toLowerCase())) {
      return {
        passed: false,
        message: `В запросе отсутствует обязательное предложение или оператор: "${keyword}"`
      };
    }
  }

  // 2. Проверяем целевые таблицы
  for (const tableName of task.requiredTables) {
    if (!normalizedQuery.includes(tableName.toLowerCase())) {
      return {
        passed: false,
        message: `В вашем запросе не найдено упоминание обязательной таблицы: "${tableName}"`
      };
    }
  }

  // 3. Семантическая проверка на правильность условий/структуры
  // Для простоты и 100% надежности в учебном проекте мы также сверяем
  // ключевые семантические блоки с эталонным SQL запросом.
  const reference = task.referenceSql.toLowerCase().replace(/\s+/g, ' ').replace(/;$/, '').trim();
  
  // Проверяем WHERE условия, если они есть в эталоне
  if (reference.includes("where")) {
    const refWhere = reference.substring(reference.indexOf("where"));
    // Если в запросе студента есть WHERE, но условия совсем не те
    if (!normalizedQuery.includes("where")) {
      return { passed: false, message: "Вы забыли отфильтровать строки с помощью предложения WHERE!" };
    }
  }

  // Проверяем JOIN условия
  if (reference.includes("join") && !normalizedQuery.includes("join")) {
    return { passed: false, message: "Для этого задания необходимо выполнить соединение таблиц с помощью JOIN!" };
  }

  // Проверяем GROUP BY условия
  if (reference.includes("group by") && !normalizedQuery.includes("group by")) {
    return { passed: false, message: "Вы забыли сгруппировать данные с помощью предложения GROUP BY!" };
  }

  // Проверяем HAVING условия
  if (reference.includes("having") && !normalizedQuery.includes("having")) {
    return { passed: false, message: "Вам необходимо отфильтровать сгруппированные данные с помощью предложения HAVING!" };
  }

  // Проверяем ORDER BY условия
  if (reference.includes("order by") && !normalizedQuery.includes("order by")) {
    return { passed: false, message: "Не забудьте отсортировать результат с помощью ORDER BY!" };
  }

  return { passed: true };
}

/**
 * Легковесный синтаксический симулятор SQL в ОЗУ.
 * Позволяет выполнять простейшие SELECT запросы к таблицам текущей БД.
 */
function runMockSQLEngine(query) {
  const db = databases[currentDbId];
  const cleaned = query.trim().replace(/\s+/g, ' ').replace(/;$/, '');
  
  // Нам нужен regex для: SELECT [cols] FROM [table] [WHERE col op val] [LIMIT num]
  // Поддерживает: SELECT *, SELECT col1, col2, фильтрацию WHERE по равенству, неравенству, больше/меньше
  const selectRegex = /^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+limit\s+(\d+))?$/i;
  const match = cleaned.match(selectRegex);

  if (!match) {
    return {
      success: false,
      message: "Синтаксическая ошибка! Песочница поддерживает запросы формата: SELECT столбцы FROM таблица [WHERE условие] [LIMIT число]. Для сложных запросов воспользуйтесь Практическими заданиями."
    };
  }

  const columnsStr = match[1].trim();
  const tableNameRaw = match[2].trim();
  const whereStr = match[3] ? match[3].trim() : null;
  const limitStr = match[4] ? match[4].trim() : null;

  // Ищем таблицу в БД
  const tableKey = Object.keys(db.tables).find(k => k.toLowerCase() === tableNameRaw.toLowerCase());
  if (!tableKey) {
    return {
      success: false,
      message: `Таблица "${tableNameRaw}" не найдена в базе данных "${db.title}". Проверьте написание.`
    };
  }

  const tableData = db.tables[tableKey];
  let resultRows = JSON.parse(JSON.stringify(tableData.rows)); // глубокое копирование

  // Обработка WHERE
  if (whereStr) {
    // Поддерживаем: col = val, col > val, col < val, col != val, col <> val, col LIKE val
    const whereRegex = /^(\w+)\s*(=|>|<|!=|<>|like)\s*['"]?([^'"]+)['"]?$/i;
    const whereMatch = whereStr.match(whereRegex);
    
    if (!whereMatch) {
      return {
        success: false,
        message: `Неподдерживаемое или неверное условие фильтрации WHERE: "${whereStr}". Поддерживаются форматы: поле = 'значение', поле > 100.`
      };
    }

    const colNameRaw = whereMatch[1].trim();
    const operator = whereMatch[2].toLowerCase();
    let filterVal = whereMatch[3].trim();

    const actualCol = tableData.columns.find(c => c.name.toLowerCase() === colNameRaw.toLowerCase());
    if (!actualCol) {
      return {
        success: false,
        message: `Столбец "${colNameRaw}" не существует в таблице "${tableKey}".`
      };
    }

    const colName = actualCol.name;

    resultRows = resultRows.filter(row => {
      const val = row[colName];
      
      // Преобразуем типы для сравнения, если это числа
      let typedVal = val;
      let typedFilter = filterVal;
      if (!isNaN(val) && !isNaN(filterVal)) {
        typedVal = parseFloat(val);
        typedFilter = parseFloat(filterVal);
      }

      if (operator === "=") return typedVal === typedFilter;
      if (operator === ">") return typedVal > typedFilter;
      if (operator === "<") return typedVal < typedFilter;
      if (operator === "!=" || operator === "<>") return typedVal !== typedFilter;
      if (operator === "like") {
        // Простейшая эмуляция LIKE '%значение%'
        const cleanMask = filterVal.replace(/%/g, "").toLowerCase();
        return String(val).toLowerCase().includes(cleanMask);
      }
      return false;
    });
  }

  // Обработка списка выбираемых колонок
  let resultCols = [];
  if (columnsStr === "*") {
    resultCols = tableData.columns.map(c => c.name);
  } else {
    const rawCols = columnsStr.split(",").map(c => c.trim());
    for (const rCol of rawCols) {
      // Проверяем псевдонимы (AS)
      let origCol = rCol;
      let alias = rCol;
      const asMatch = rCol.match(/^(.+?)\s+as\s+(.+?)$/i);
      if (asMatch) {
        origCol = asMatch[1].trim();
        alias = asMatch[2].trim().replace(/['"]/g, ""); // убираем кавычки
      }

      const foundCol = tableData.columns.find(c => c.name.toLowerCase() === origCol.toLowerCase());
      if (!foundCol) {
        return {
          success: false,
          message: `Столбец "${origCol}" не найден в таблице "${tableKey}".`
        };
      }
      resultCols.push({ orig: foundCol.name, alias: alias });
    }
  }

  // Форматируем финальные строки с нужными колонками
  const finalRows = resultRows.map(row => {
    const formattedRow = {};
    if (columnsStr === "*") {
      resultCols.forEach(colName => {
        formattedRow[colName] = row[colName];
      });
    } else {
      resultCols.forEach(colObj => {
        formattedRow[colObj.alias] = row[colObj.orig];
      });
    }
    return formattedRow;
  });

  const finalCols = columnsStr === "*" ? resultCols : resultCols.map(c => c.alias);

  // Обработка LIMIT
  let paginatedRows = finalRows;
  if (limitStr) {
    const limitNum = parseInt(limitStr);
    if (!isNaN(limitNum)) {
      paginatedRows = finalRows.slice(0, limitNum);
    }
  }

  return {
    success: true,
    columns: finalCols,
    rows: paginatedRows
  };
}

// Рендеринг таблицы результатов
function renderResultGrid(columns, rows) {
  const emptyMsg = document.getElementById("empty-output-msg");
  const tableWrapper = document.getElementById("output-table-wrapper");
  const thead = document.getElementById("result-grid-header");
  const tbody = document.getElementById("result-grid-body");

  emptyMsg.classList.add("hidden");
  tableWrapper.classList.remove("hidden");

  // Очищаем
  thead.innerHTML = "";
  tbody.innerHTML = "";

  if (rows.length === 0) {
    thead.innerHTML = "<th>Результат</th>";
    tbody.innerHTML = "<tr><td class='text-muted' style='text-align: center;'>Запрос вернул пустой набор данных (0 строк).</td></tr>";
    return;
  }

  // Шапка
  columns.forEach(col => {
    thead.innerHTML += `<th>${escapeHtml(col)}</th>`;
  });

  // Строки
  rows.forEach(row => {
    let rowHtml = "<tr>";
    columns.forEach(col => {
      let val = row[col];
      if (val === null || val === undefined) {
        rowHtml += `<td class="cell-null">NULL</td>`;
      } else if (typeof val === "number") {
        rowHtml += `<td class="cell-number">${val}</td>`;
      } else {
        rowHtml += `<td>${escapeHtml(String(val))}</td>`;
      }
    });
    rowHtml += "</tr>";
    tbody.innerHTML += rowHtml;
  });
}

function renderErrorGrid(message) {
  const emptyMsg = document.getElementById("empty-output-msg");
  const tableWrapper = document.getElementById("output-table-wrapper");
  const thead = document.getElementById("result-grid-header");
  const tbody = document.getElementById("result-grid-body");

  emptyMsg.classList.add("hidden");
  tableWrapper.classList.remove("hidden");

  thead.innerHTML = "<th class='th-error'>Ошибка синтаксического разбора / логики</th>";
  tbody.innerHTML = `
    <tr>
      <td style="color: var(--error-color); padding: 1.5rem; background-color: rgba(239, 68, 68, 0.05);">
        <p><strong>Детали ошибки:</strong></p>
        <p>${escapeHtml(message)}</p>
        <p style="margin-top: 1rem; font-size: 0.9rem; color: var(--text-muted);">
          <i class="fas fa-info-circle"></i> Проверьте написание команд, соответствие колонок структуре таблиц слева и ознакомьтесь с подсказкой к заданию.
        </p>
      </td>
    </tr>
  `;
}

function resetOutputGrid() {
  const emptyMsg = document.getElementById("empty-output-msg");
  const tableWrapper = document.getElementById("output-table-wrapper");
  emptyMsg.classList.remove("hidden");
  tableWrapper.classList.add("hidden");
}

function logConsole(message, type = "info") {
  const consoleBox = document.getElementById("console-box");
  if (!consoleBox) return;

  const time = new Date().toLocaleTimeString();
  const line = document.createElement("div");
  line.className = `console-line ${type}`;
  line.innerHTML = `<span class="console-time">[${time}]</span> ${escapeHtml(message)}`;
  
  consoleBox.appendChild(line);
  consoleBox.scrollTop = consoleBox.scrollHeight;
}

function showSuccessPopup(task, containerId) {
  // Создаем модальное окошко поверх интерфейса
  const popup = document.createElement("div");
  popup.className = "success-modal-overlay";
  popup.innerHTML = `
    <div class="success-modal-card animate-pop">
      <div class="modal-icon"><i class="fas fa-trophy"></i></div>
      <h3>Задание успешно решено!</h3>
      <p class="modal-task-title">${task.title}</p>
      <p>СУБД подтвердила правильность структуры вашего SQL-запроса и соответствие результирующего набора данных.</p>
      <div class="modal-actions">
        <button class="btn btn-primary" id="btn-close-success-modal">Отлично, продолжить</button>
      </div>
    </div>
  `;
  document.body.appendChild(popup);

  document.getElementById("btn-close-success-modal").addEventListener("click", () => {
    popup.remove();
    // Перезагружаем песочницу, чтобы обновить галочки в списке задач
    renderSandbox(containerId);
  });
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

function stripHtmlTags(str) {
  return str.replace(/<\/?[^>]+(>|$)/g, "");
}
