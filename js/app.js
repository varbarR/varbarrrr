/**
 * Главный координирующий модуль приложения "Основы SQL для СПО".
 * Выполняется при загрузке DOM, инициализирует глобальные компоненты,
 * строит динамическое меню сайдбара и запускает SPA роутинг.
 */

import { theoryData } from "./data/theory.js";
import { initTheme } from "./modules/theme.js";
import { initRouter, updateSidebarProgressBadges } from "./modules/router.js";

document.addEventListener("DOMContentLoaded", () => {
  // 1. Инициализация темы оформления (светлая/темная)
  initTheme();

  // 2. Генерация динамического списка тем в боковом меню
  buildSidebarTopicsMenu();

  // 3. Запуск SPA роутера
  initRouter();

  // 4. Инициализация глобальных обработчиков (поиск, мобильное меню)
  initGlobalEvents();
});

/**
 * Динамически генерирует список из 21 темы курса в сайдбаре
 */
function buildSidebarTopicsMenu() {
  const container = document.getElementById("sidebar-topics-list");
  if (!container) return;

  let html = "";
  theoryData.forEach(topic => {
    html += `
      <li>
        <a href="#topic/${topic.id}" class="menu-item-link" title="${escapeHtml(topic.title)}">
          <i class="fas fa-hashtag"></i>
          <span class="menu-item-text" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${topic.id}. ${escapeHtml(topic.title)}
          </span>
          <!-- Сюда вставится галочка или пустой круг -->
          <span class="menu-topic-status pending" id="menu-badge-topic-${topic.id}">
            <i class="far fa-circle"></i>
          </span>
        </a>
      </li>
    `;
  });

  container.innerHTML = html;
  
  // После постройки меню обновляем статусы галочек
  updateSidebarProgressBadges();
}

/**
 * Инициализирует глобальные интерфейсные события
 */
function initGlobalEvents() {
  // Мобильное меню (Гамбургер)
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const sidebar = document.querySelector(".app-sidebar");
  
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      sidebar.classList.toggle("mobile-open");
    });

    // Закрываем меню при клике в любое свободное место
    document.addEventListener("click", (e) => {
      if (sidebar.classList.contains("mobile-open") && !sidebar.contains(e.target)) {
        sidebar.classList.remove("mobile-open");
      }
    });
  }

  // Полнотекстовый поиск в шапке
  const searchInput = document.getElementById("search-input");
  
  if (searchInput) {
    // Слушаем клавишу Enter
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query.length >= 2) {
          window.location.hash = `#search?q=${encodeURIComponent(query)}`;
          searchInput.value = ""; // очищаем инпут после отправки
        } else {
          alert("Пожалуйста, введите не менее 2 символов для поиска.");
        }
      }
    });
  }
}

// Хелпер экранирования
function escapeHtml(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
