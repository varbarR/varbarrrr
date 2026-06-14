/**
 * Список практических заданий для интерактивной песочницы SQL.
 * Каждое задание привязано к конкретной СУБД (subject area) и содержит
 * условия, подсказки, ключевые слова для валидации и ожидаемый результат.
 */

export const tasks = [
  // --- ИНТЕРНЕТ-МАГАЗИН (store) ---
  {
    id: "store_task_1",
    dbId: "store",
    title: "1. Выборка дорогих товаров",
    description: "Выведите названия (<strong>name</strong>) и цены (<strong>price</strong>) всех товаров, у которых цена строго больше 5000 рублей. Отсортируйте результат по цене по убыванию.",
    hint: "Используйте SELECT name, price ... WHERE price > 5000 ORDER BY price DESC",
    requiredKeywords: ["SELECT", "FROM", "WHERE", "ORDER BY", "DESC"],
    requiredTables: ["Products"],
    expectedColumns: ["name", "price"],
    expectedResult: [
      { name: "Смартфон Neo X", price: 29990.00 },
      { name: "Монитор ProView 27", price: 18900.00 },
      { name: "Кофеварка EspressoMax", price: 8500.00 }
    ],
    referenceSql: "SELECT name, price FROM Products WHERE price > 5000 ORDER BY price DESC;"
  },
  {
    id: "store_task_2",
    dbId: "store",
    title: "2. Поиск клиентов из Москвы и на Mail.ru",
    description: "Выведите имена (<strong>name</strong>), email и город (<strong>city</strong>) клиентов, которые проживают в Москве ИЛИ у которых email заканчивается на '@mail.ru'.",
    hint: "Вам понадобятся логический оператор OR и сравнение с маской LIKE '%@mail.ru'.",
    requiredKeywords: ["SELECT", "WHERE", "OR", "LIKE"],
    requiredTables: ["Customers"],
    expectedColumns: ["name", "email", "city"],
    expectedResult: [
      { name: "Иванов Иван Иванович", email: "ivanov@mail.ru", city: "Москва" },
      { name: "Козлов Алексей Игоревич", email: "kozlov_alex@mail.ru", city: "Москва" }
    ],
    referenceSql: "SELECT name, email, city FROM Customers WHERE city = 'Москва' OR email LIKE '%@mail.ru';"
  },
  {
    id: "store_task_3",
    dbId: "store",
    title: "3. Статистика по категориям",
    description: "Для каждой категории найдите количество товаров и их среднюю цену. Выведите <strong>category_id</strong>, количество товаров под псевдонимом <strong>total_products</strong> и среднюю цену под псевдонимом <strong>avg_price</strong>.",
    hint: "Используйте GROUP BY по полю category_id, а также агрегатные функции COUNT(*) и AVG(price).",
    requiredKeywords: ["SELECT", "GROUP BY", "COUNT", "AVG", "AS"],
    requiredTables: ["Products"],
    expectedColumns: ["category_id", "total_products", "avg_price"],
    expectedResult: [
      { category_id: 1, total_products: 3, avg_price: 11990.00 },
      { category_id: 2, total_products: 2, avg_price: 11200.00 },
      { category_id: 3, total_products: 1, avg_price: 8500.00 },
      { category_id: 4, total_products: 2, avg_price: 1500.00 },
      { category_id: 5, total_products: 2, avg_price: 3000.00 }
    ],
    referenceSql: "SELECT category_id, COUNT(*) AS total_products, AVG(price) AS avg_price FROM Products GROUP BY category_id;"
  },
  {
    id: "store_task_4",
    dbId: "store",
    title: "4. Объединение товаров и категорий",
    description: "Выведите список всех товаров: название товара (<strong>product_name</strong>) и название его категории (<strong>category_name</strong>). Для объединения используйте JOIN.",
    hint: "Соедините таблицы Products и Categories по равенству category_id. Назначьте псевдонимы полям с помощью AS.",
    requiredKeywords: ["SELECT", "JOIN", "ON"],
    requiredTables: ["Products", "Categories"],
    expectedColumns: ["product_name", "category_name"],
    expectedResult: [
      { product_name: "Смартфон Neo X", category_name: "Электроника" },
      { product_name: "Беспроводные наушники AirSound", category_name: "Электроника" },
      { product_name: "Игровая клавиатура CyberKey", category_name: "Компьютеры и комплектующие" },
      { product_name: "Монитор ProView 27", category_name: "Компьютеры и комплектующие" },
      { product_name: "Кофеварка EspressoMax", category_name: "Бытовая техника" },
      { product_name: "Книга 'Чистый SQL'", category_name: "Книги" },
      { product_name: "Книга 'Паттерны проектирования'", category_name: "Книги" },
      { product_name: "Фитнес-браслет PulsePro", category_name: "Электроника" },
      { product_name: "Коврик для йоги Balance", category_name: "Спорттовары" },
      { product_name: "Гантели наборные 20кг", category_name: "Спорттовары" }
    ],
    referenceSql: "SELECT p.name AS product_name, c.name AS category_name FROM Products p INNER JOIN Categories c ON p.category_id = c.id;"
  },
  {
    id: "store_task_5",
    dbId: "store",
    title: "5. Товары с ценой выше средней",
    description: "Найдите все товары, у которых цена строго выше средней цены всех товаров интернет-магазина. Выведите поля <strong>name</strong> и <strong>price</strong>.",
    hint: "Используйте подзапрос в секции WHERE: WHERE price > (SELECT AVG(price) FROM Products).",
    requiredKeywords: ["SELECT", "WHERE", "AVG"],
    requiredTables: ["Products"],
    expectedColumns: ["name", "price"],
    expectedResult: [
      { name: "Смартфон Neo X", price: 29990.00 },
      { name: "Монитор ProView 27", price: 18900.00 },
      { name: "Кофеварка EspressoMax", price: 8500.00 }
    ],
    referenceSql: "SELECT name, price FROM Products WHERE price > (SELECT AVG(price) FROM Products);"
  },

  // --- БИБЛИОТЕКА (library) ---
  {
    id: "library_task_1",
    dbId: "library",
    title: "1. Классическая литература после 1850 года",
    description: "Выведите названия (<strong>title</strong>) и год издания (<strong>published_year</strong>) книг, опубликованных после 1850 года.",
    hint: "Фильтруйте по условию published_year > 1850.",
    requiredKeywords: ["SELECT", "FROM", "WHERE"],
    requiredTables: ["Books"],
    expectedColumns: ["title", "published_year"],
    expectedResult: [
      { title: "Война и мир", published_year: 1869 },
      { title: "1984", published_year: 1949 },
      { title: "Сияние", published_year: 1977 },
      { title: "Оно", published_year: 1986 },
      { title: "Преступление и наказание", published_year: 1866 }
    ],
    referenceSql: "SELECT title, published_year FROM Books WHERE published_year > 1850;"
  },
  {
    id: "library_task_2",
    dbId: "library",
    title: "2. Книги на руках (Должники)",
    description: "Найдите читателей, которые взяли книги и до сих пор их не вернули. Выведите имя читателя (<strong>name</strong>), идентификатор книги (<strong>book_id</strong>) и дату выдачи (<strong>issue_date</strong>).",
    hint: "Соедините таблицы Readers и Issues. Отфильтруйте записи, где return_date IS NULL.",
    requiredKeywords: ["SELECT", "JOIN", "WHERE", "IS NULL"],
    requiredTables: ["Readers", "Issues"],
    expectedColumns: ["name", "book_id", "issue_date"],
    expectedResult: [
      { name: "Васильева Ольга Николаевна", book_id: 504, issue_date: "2026-05-10" },
      { name: "Орлов Андрей Сергеевич", book_id: 505, issue_date: "2026-06-01" },
      { name: "Николаева Мария Андреевна", book_id: 507, issue_date: "2026-06-12" }
    ],
    referenceSql: "SELECT r.name, i.book_id, i.issue_date FROM Readers r INNER JOIN Issues i ON r.id = i.reader_id WHERE i.return_date IS NULL;"
  },
  {
    id: "library_task_3",
    dbId: "library",
    title: "3. Сводный отчет по авторам",
    description: "Подсчитайте, сколько книг каждого автора есть в библиотеке. Выведите имя автора (<strong>author_name</strong>) и количество его книг (<strong>books_count</strong>).",
    hint: "Объедините Authors и Books, сгруппируйте по имени автора и примените функцию COUNT(*).",
    requiredKeywords: ["SELECT", "JOIN", "GROUP BY", "COUNT"],
    requiredTables: ["Authors", "Books"],
    expectedColumns: ["author_name", "books_count"],
    expectedResult: [
      { author_name: "Александр Пушкин", books_count: 2 },
      { author_name: "Лев Толстой", books_count: 1 },
      { author_name: "Джордж Оруэлл", books_count: 1 },
      { author_name: "Стивен Кинг", books_count: 2 },
      { author_name: "Федор Достоевский", books_count: 1 }
    ],
    referenceSql: "SELECT a.name AS author_name, COUNT(b.id) AS books_count FROM Authors a INNER JOIN Books b ON a.id = b.author_id GROUP BY a.name;"
  },
  {
    id: "library_task_4",
    dbId: "library",
    title: "4. Популярные авторы (крупные тиражи)",
    description: "Выведите имена авторов (<strong>name</strong>) и суммарное количество экземпляров их книг (<strong>total_copies</strong>), если это количество строго больше 5.",
    hint: "Сгруппируйте по имени автора, используйте SUM(copies) и отфильтруйте группы с помощью HAVING total_copies > 5.",
    requiredKeywords: ["SELECT", "JOIN", "GROUP BY", "SUM", "HAVING"],
    requiredTables: ["Authors", "Books"],
    expectedColumns: ["name", "total_copies"],
    expectedResult: [
      { name: "Александр Пушкин", total_copies: 8 },
      { name: "Джордж Оруэлл", total_copies: 8 },
      { name: "Стивен Кинг", total_copies: 8 }
    ],
    referenceSql: "SELECT a.name, SUM(b.copies) AS total_copies FROM Authors a INNER JOIN Books b ON a.id = b.author_id GROUP BY a.name HAVING SUM(b.copies) > 5;"
  },

  // --- КОЛЛЕДЖ (college) ---
  {
    id: "college_task_1",
    dbId: "college",
    title: "1. Студенты-стипендиаты не из Москвы",
    description: "Выведите имена (<strong>name</strong>), город (<strong>city</strong>) и стипендию (<strong>scholarship</strong>) студентов, которые проживают НЕ в Москве И у которых стипендия строго больше нуля.",
    hint: "Используйте условия city <> 'Москва' (или !=) и scholarship > 0.",
    requiredKeywords: ["SELECT", "WHERE", "AND"],
    requiredTables: ["Students"],
    expectedColumns: ["name", "city", "scholarship"],
    expectedResult: [
      { name: "Борисова Кристина Павловна", city: "Тула", scholarship: 2200.00 },
      { name: "Елисеева Вероника Олеговна", city: "Тверь", scholarship: 2200.00 }
    ],
    referenceSql: "SELECT name, city, scholarship FROM Students WHERE city <> 'Москва' AND scholarship > 0;"
  },
  {
    id: "college_task_2",
    dbId: "college",
    title: "2. Студенты группы ИП-21-1",
    description: "Выведите ФИО студентов (<strong>student_name</strong>) и название группы (<strong>group_name</strong>) для всех учащихся группы с названием 'ИП-21-1'.",
    hint: "Объедините Students и Groups по group_id и отфильтруйте по имени группы.",
    requiredKeywords: ["SELECT", "JOIN", "ON", "WHERE"],
    requiredTables: ["Students", "Groups"],
    expectedColumns: ["student_name", "group_name"],
    expectedResult: [
      { student_name: "Алексеев Даниил Игоревич", group_name: "ИП-21-1" },
      { student_name: "Борисова Кристина Павловна", group_name: "ИП-21-1" }
    ],
    referenceSql: "SELECT s.name AS student_name, g.name AS group_name FROM Students s INNER JOIN Groups g ON s.group_id = g.id WHERE g.name = 'ИП-21-1';"
  },
  {
    id: "college_task_3",
    dbId: "college",
    title: "3. Средний балл студентов",
    description: "Для каждого студента найдите средний балл по сданным экзаменам. Выведите имя студента (<strong>student_name</strong>) и среднюю оценку под псевдонимом <strong>avg_grade</strong>, отсортированную от высшего балла к низшему.",
    hint: "Соедините Students и Grades, сгруппируйте по имени студента и примените AVG(grade) ORDER BY avg_grade DESC.",
    requiredKeywords: ["SELECT", "JOIN", "GROUP BY", "AVG", "ORDER BY", "DESC"],
    requiredTables: ["Students", "Grades"],
    expectedColumns: ["student_name", "avg_grade"],
    expectedResult: [
      { student_name: "Борисова Кристина Павловна", avg_grade: 5.00 },
      { student_name: "Дмитриев Максим Юрьевич", avg_grade: 5.00 },
      { student_name: "Алексеев Даниил Игоревич", avg_grade: 4.50 },
      { student_name: "Елисеева Вероника Олеговна", avg_grade: 4.50 },
      { student_name: "Васин Егор Андреевич", avg_grade: 3.50 },
      { student_name: "Журавлев Артем Сергеевич", avg_grade: 3.00 },
      { student_name: "Григорьева Анна Дмитриевна", avg_grade: 2.00 }
    ],
    referenceSql: "SELECT s.name AS student_name, AVG(g.grade) AS avg_grade FROM Students s INNER JOIN Grades g ON s.id = g.student_id GROUP BY s.name ORDER BY avg_grade DESC;"
  },
  {
    id: "college_task_4",
    dbId: "college",
    title: "4. Крупные учебные курсы",
    description: "Найдите учебные дисциплины, объем часов которых строго больше среднего объема всех дисциплин в колледже. Выведите название (<strong>name</strong>) и количество часов (<strong>hours</strong>).",
    hint: "Используйте скалярный подзапрос с AVG(hours) в секции WHERE.",
    requiredKeywords: ["SELECT", "WHERE", "AVG"],
    requiredTables: ["Courses"],
    expectedColumns: ["name", "hours"],
    expectedResult: [
      { name: "Разработка мобильных приложений", hours: 108 }
    ],
    referenceSql: "SELECT name, hours FROM Courses WHERE hours > (SELECT AVG(hours) FROM Courses);"
  }
];
