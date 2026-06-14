/**
 * Модуль полнотекстового поиска по теоретическим материалам курса.
 */

import { theoryData } from "../data/theory.js";

export function searchMaterials(query) {
  if (!query || query.trim().length < 2) return [];
  
  const cleanQuery = query.toLowerCase().trim();
  const results = [];

  theoryData.forEach(topic => {
    let score = 0;
    const matches = [];

    // Поиск по названию темы (высокий приоритет)
    if (topic.title.toLowerCase().includes(cleanQuery)) {
      score += 10;
      matches.push("Найдено в заголовке темы");
    }

    // Поиск по описанию
    if (topic.desc.toLowerCase().includes(cleanQuery)) {
      score += 5;
      matches.push("Найдено в аннотации темы");
    }

    // Поиск по целям
    topic.goals.forEach(goal => {
      if (goal.toLowerCase().includes(cleanQuery)) {
        score += 3;
        matches.push("Найдено в целях изучения");
      }
    });

    // Поиск по тексту теории
    const rawTheoryText = stripHtml(topic.theory).toLowerCase();
    if (rawTheoryText.includes(cleanQuery)) {
      score += 2;
      
      // Вырезаем контекст
      const index = rawTheoryText.indexOf(cleanQuery);
      const start = Math.max(0, index - 40);
      const end = Math.min(rawTheoryText.length, index + cleanQuery.length + 40);
      let snippet = rawTheoryText.substring(start, end);
      
      if (start > 0) snippet = "..." + snippet;
      if (end < rawTheoryText.length) snippet = snippet + "...";

      // Подсвечиваем совпадение
      const regex = new RegExp(`(${escapeRegExp(cleanQuery)})`, "gi");
      const highlightedSnippet = snippet.replace(regex, "<mark>$1</mark>");
      
      matches.push(`Контекст: ${highlightedSnippet}`);
    }

    if (score > 0) {
      results.push({
        topicId: topic.id,
        title: topic.title,
        score,
        matches: matches.slice(0, 2) // Возвращаем не более 2 вхождений для краткости
      });
    }
  });

  // Сортируем результаты по релевантности (весу)
  return results.sort((a, b) => b.score - a.score);
}

// Служебные функции
function stripHtml(html) {
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
