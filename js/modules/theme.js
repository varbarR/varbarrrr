/**
 * Модуль управления темой оформления (светлая/темная) с сохранением в LocalStorage.
 */

export function initTheme() {
  const themeToggleBtn = document.getElementById("theme-toggle");
  if (!themeToggleBtn) return;

  const currentTheme = localStorage.getItem("theme");
  
  // Проверяем сохраненную тему или системные настройки
  if (currentTheme === "dark") {
    document.body.classList.add("dark-theme");
    updateToggleIcon(true);
  } else if (currentTheme === "light") {
    document.body.classList.remove("dark-theme");
    updateToggleIcon(false);
  } else {
    // По умолчанию смотрим на системные настройки
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (prefersDark) {
      document.body.classList.add("dark-theme");
      updateToggleIcon(true);
    } else {
      updateToggleIcon(false);
    }
  }

  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    const isDark = document.body.classList.contains("dark-theme");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateToggleIcon(isDark);
  });
}

function updateToggleIcon(isDark) {
  const icon = document.querySelector("#theme-toggle i");
  if (!icon) return;
  if (isDark) {
    icon.className = "fas fa-sun";
    icon.title = "Перейти на светлую тему";
  } else {
    icon.className = "fas fa-moon";
    icon.title = "Перейти на темную тему";
  }
}
