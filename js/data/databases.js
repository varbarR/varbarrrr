/**
 * Описание учебных предметных областей и mock-данных для интерактивной песочницы SQL.
 */

export const databases = {
  store: {
    id: "store",
    title: "Интернет-магазин",
    description: "База данных торговой платформы: товары, категории, покупатели, заказы и детализация заказов.",
    schema: `
-- Схема базы данных "Интернет-магазин"
CREATE TABLE Categories (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE Products (
    id INT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category_id INT,
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    stock INT DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES Categories(id)
);

CREATE TABLE Customers (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE,
    city VARCHAR(50)
);

CREATE TABLE Orders (
    id INT PRIMARY KEY,
    customer_id INT,
    order_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'Новый',
    FOREIGN KEY (customer_id) REFERENCES Customers(id)
);

CREATE TABLE Order_Items (
    order_id INT,
    product_id INT,
    quantity INT CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id) REFERENCES Orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES Products(id)
);
    `,
    tables: {
      Categories: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор категории (PK)" },
          { name: "name", type: "VARCHAR(100)", desc: "Название категории" }
        ],
        rows: [
          { id: 1, name: "Электроника" },
          { id: 2, name: "Компьютеры и комплектующие" },
          { id: 3, name: "Бытовая техника" },
          { id: 4, name: "Книги" },
          { id: 5, name: "Спорттовары" }
        ]
      },
      Products: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор товара (PK)" },
          { name: "name", type: "VARCHAR(150)", desc: "Название товара" },
          { name: "category_id", type: "INT", desc: "Идентификатор категории (FK)" },
          { name: "price", type: "DECIMAL(10,2)", desc: "Цена товара" },
          { name: "stock", type: "INT", desc: "Остаток на складе" }
        ],
        rows: [
          { id: 101, name: "Смартфон Neo X", category_id: 1, price: 29990.00, stock: 15 },
          { id: 102, name: "Беспроводные наушники AirSound", category_id: 1, price: 4990.00, stock: 42 },
          { id: 103, name: "Игровая клавиатура CyberKey", category_id: 2, price: 3500.00, stock: 20 },
          { id: 104, name: "Монитор ProView 27", category_id: 2, price: 18900.00, stock: 8 },
          { id: 105, name: "Кофеварка EspressoMax", category_id: 3, price: 8500.00, stock: 5 },
          { id: 106, name: "Книга 'Чистый SQL'", category_id: 4, price: 1200.00, stock: 50 },
          { id: 107, name: "Книга 'Паттерны проектирования'", category_id: 4, price: 1800.00, stock: 30 },
          { id: 108, name: "Фитнес-браслет PulsePro", category_id: 1, price: 2990.00, stock: 100 },
          { id: 109, name: "Коврик для йоги Balance", category_id: 5, price: 1500.00, stock: 12 },
          { id: 110, name: "Гантели наборные 20кг", category_id: 5, price: 4500.00, stock: 15 }
        ]
      },
      Customers: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор покупателя (PK)" },
          { name: "name", type: "VARCHAR(100)", desc: "ФИО покупателя" },
          { name: "email", type: "VARCHAR(150)", desc: "Электронная почта" },
          { name: "city", type: "VARCHAR(50)", desc: "Город проживания" }
        ],
        rows: [
          { id: 1, name: "Иванов Иван Иванович", email: "ivanov@mail.ru", city: "Москва" },
          { id: 2, name: "Петрова Анна Сергеевна", email: "petrova_a@gmail.com", city: "Санкт-Петербург" },
          { id: 3, name: "Сидоров Дмитрий Петрович", email: "sidorov_d@yandex.ru", city: "Новосибирск" },
          { id: 4, name: "Козлов Алексей Игоревич", email: "kozlov_alex@mail.ru", city: "Москва" },
          { id: 5, name: "Смирнова Елена Васильевна", email: "smirnova_el@gmail.com", city: "Екатеринбург" }
        ]
      },
      Orders: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор заказа (PK)" },
          { name: "customer_id", type: "INT", desc: "Идентификатор покупателя (FK)" },
          { name: "order_date", type: "DATE", desc: "Дата оформления заказа" },
          { name: "status", type: "VARCHAR(50)", desc: "Статус заказа (Новый, Оплачен, Доставлен)" }
        ],
        rows: [
          { id: 1001, customer_id: 1, order_date: "2026-05-10", status: "Доставлен" },
          { id: 1002, customer_id: 2, order_date: "2026-05-12", status: "Оплачен" },
          { id: 1003, customer_id: 1, order_date: "2026-06-01", status: "Оплачен" },
          { id: 1004, customer_id: 4, order_date: "2026-06-10", status: "Новый" },
          { id: 1005, customer_id: 5, order_date: "2026-06-12", status: "Новый" }
        ]
      },
      Order_Items: {
        columns: [
          { name: "order_id", type: "INT", desc: "Идентификатор заказа (PK, FK)" },
          { name: "product_id", type: "INT", desc: "Идентификатор товара (PK, FK)" },
          { name: "quantity", type: "INT", desc: "Количество товара" },
          { name: "price", type: "DECIMAL(10,2)", desc: "Цена продажи (за единицу)" }
        ],
        rows: [
          { order_id: 1001, product_id: 101, quantity: 1, price: 29990.00 },
          { order_id: 1001, product_id: 102, quantity: 2, price: 4990.00 },
          { order_id: 1002, product_id: 105, quantity: 1, price: 8500.00 },
          { order_id: 1002, product_id: 106, quantity: 1, price: 1200.00 },
          { order_id: 1003, product_id: 103, quantity: 1, price: 3500.00 },
          { order_id: 1004, product_id: 108, quantity: 1, price: 2990.00 },
          { order_id: 1004, product_id: 104, quantity: 1, price: 18900.00 },
          { order_id: 1005, product_id: 107, quantity: 2, price: 1800.00 }
        ]
      }
    }
  },
  library: {
    id: "library",
    title: "Библиотека",
    description: "База данных читального зала: книги, авторы, жанры, читатели и журнал выдачи книг.",
    schema: `
-- Схема базы данных "Библиотека"
CREATE TABLE Authors (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(50)
);

CREATE TABLE Genres (
    id INT PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);

CREATE TABLE Books (
    id INT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author_id INT,
    genre_id INT,
    published_year INT,
    copies INT DEFAULT 1,
    FOREIGN KEY (author_id) REFERENCES Authors(id),
    FOREIGN KEY (genre_id) REFERENCES Genres(id)
);

CREATE TABLE Readers (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    card_number VARCHAR(20) UNIQUE NOT NULL,
    registration_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE Issues (
    id INT PRIMARY KEY,
    book_id INT,
    reader_id INT,
    issue_date DATE NOT NULL,
    return_date DATE,
    FOREIGN KEY (book_id) REFERENCES Books(id),
    FOREIGN KEY (reader_id) REFERENCES Readers(id)
);
    `,
    tables: {
      Authors: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор автора (PK)" },
          { name: "name", type: "VARCHAR(100)", desc: "ФИО автора" },
          { name: "country", type: "VARCHAR(50)", desc: "Страна автора" }
        ],
        rows: [
          { id: 1, name: "Александр Пушкин", country: "Россия" },
          { id: 2, name: "Лев Толстой", country: "Россия" },
          { id: 3, name: "Джордж Оруэлл", country: "Великобритания" },
          { id: 4, name: "Стивен Кинг", country: "США" },
          { id: 5, name: "Федор Достоевский", country: "Россия" }
        ]
      },
      Genres: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор жанра (PK)" },
          { name: "name", type: "VARCHAR(50)", desc: "Название жанра" }
        ],
        rows: [
          { id: 1, name: "Классическая литература" },
          { id: 2, name: "Поэзия" },
          { id: 3, name: "Антиутопия" },
          { id: 4, name: "Ужасы / Фантастика" },
          { id: 5, name: "Детектив" }
        ]
      },
      Books: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор книги (PK)" },
          { name: "title", type: "VARCHAR(200)", desc: "Название книги" },
          { name: "author_id", type: "INT", desc: "Идентификатор автора (FK)" },
          { name: "genre_id", type: "INT", desc: "Идентификатор жанра (FK)" },
          { name: "published_year", type: "INT", desc: "Год публикации" },
          { name: "copies", type: "INT", desc: "Количество экземпляров в наличии" }
        ],
        rows: [
          { id: 501, title: "Евгений Онегин", author_id: 1, genre_id: 2, published_year: 1833, copies: 5 },
          { id: 502, title: "Капитанская дочка", author_id: 1, genre_id: 1, published_year: 1836, copies: 3 },
          { id: 503, title: "Война и мир", author_id: 2, genre_id: 1, published_year: 1869, copies: 4 },
          { id: 504, title: "1984", author_id: 3, genre_id: 3, published_year: 1949, copies: 8 },
          { id: 505, title: "Сияние", author_id: 4, genre_id: 4, published_year: 1977, copies: 6 },
          { id: 506, title: "Оно", author_id: 4, genre_id: 4, published_year: 1986, copies: 2 },
          { id: 507, title: "Преступление и наказание", author_id: 5, genre_id: 1, published_year: 1866, copies: 5 }
        ]
      },
      Readers: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор читателя (PK)" },
          { name: "name", type: "VARCHAR(100)", desc: "ФИО читателя" },
          { name: "card_number", type: "VARCHAR(20)", desc: "Номер читательского билета" },
          { name: "registration_date", type: "DATE", desc: "Дата регистрации читателя" }
        ],
        rows: [
          { id: 10, name: "Иванов Петр Сидорович", card_number: "ЧБ-2024-01", registration_date: "2024-09-01" },
          { id: 11, name: "Васильева Ольга Николаевна", card_number: "ЧБ-2024-05", registration_date: "2024-09-15" },
          { id: 12, name: "Орлов Андрей Сергеевич", card_number: "ЧБ-2025-02", registration_date: "2025-02-10" },
          { id: 13, name: "Николаева Мария Андреевна", card_number: "ЧБ-2025-09", registration_date: "2025-05-20" }
        ]
      },
      Issues: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор выдачи (PK)" },
          { name: "book_id", type: "INT", desc: "Идентификатор книги (FK)" },
          { name: "reader_id", type: "INT", desc: "Идентификатор читателя (FK)" },
          { name: "issue_date", type: "DATE", desc: "Дата выдачи книги" },
          { name: "return_date", type: "DATE", desc: "Дата возврата книги (NULL, если на руках)" }
        ],
        rows: [
          { id: 2001, book_id: 501, reader_id: 10, issue_date: "2026-05-01", return_date: "2026-05-15" },
          { id: 2002, book_id: 504, reader_id: 11, issue_date: "2026-05-10", return_date: null },
          { id: 2003, book_id: 503, reader_id: 10, issue_date: "2026-05-20", return_date: "2026-06-05" },
          { id: 2004, book_id: 505, reader_id: 12, issue_date: "2026-06-01", return_date: null },
          { id: 2005, book_id: 507, reader_id: 13, issue_date: "2026-06-12", return_date: null }
        ]
      }
    }
  },
  college: {
    id: "college",
    title: "Колледж",
    description: "База данных учебного заведения СПО: студенты, группы, курсы дисциплин и оценки.",
    schema: `
-- Схема базы данных "Колледж"
CREATE TABLE Groups (
    id INT PRIMARY KEY,
    name VARCHAR(20) NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL
);

CREATE TABLE Students (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    group_id INT,
    birth_date DATE,
    city VARCHAR(50) DEFAULT 'Москва',
    scholarship DECIMAL(8,2) DEFAULT 0.00 CHECK (scholarship >= 0),
    FOREIGN KEY (group_id) REFERENCES Groups(id)
);

CREATE TABLE Courses (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    hours INT CHECK (hours > 0)
);

CREATE TABLE Grades (
    student_id INT,
    course_id INT,
    grade INT CHECK (grade BETWEEN 2 AND 5),
    exam_date DATE,
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Courses(id)
);
    `,
    tables: {
      Groups: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор группы (PK)" },
          { name: "name", type: "VARCHAR(20)", desc: "Название группы" },
          { name: "department", type: "VARCHAR(100)", desc: "Отделение / факультет" }
        ],
        rows: [
          { id: 1, name: "ИП-21-1", department: "Информационные технологии" },
          { id: 2, name: "ИП-21-2", department: "Информационные технологии" },
          { id: 3, name: "СА-22-1", department: "Сетевое администрирование" },
          { id: 4, name: "Э-23-1", department: "Экономика и бухгалтерский учет" }
        ]
      },
      Students: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор студента (PK)" },
          { name: "name", type: "VARCHAR(100)", desc: "ФИО студента" },
          { name: "group_id", type: "INT", desc: "Идентификатор группы (FK)" },
          { name: "birth_date", type: "DATE", desc: "Дата рождения" },
          { name: "city", type: "VARCHAR(50)", desc: "Родной город" },
          { name: "scholarship", type: "DECIMAL(8,2)", desc: "Размер стипендии" }
        ],
        rows: [
          { id: 101, name: "Алексеев Даниил Игоревич", group_id: 1, birth_date: "2007-04-12", city: "Москва", scholarship: 1500.00 },
          { id: 102, name: "Борисова Кристина Павловна", group_id: 1, birth_date: "2007-08-19", city: "Тула", scholarship: 2200.00 },
          { id: 103, name: "Васин Егор Андреевич", group_id: 2, birth_date: "2006-11-05", city: "Москва", scholarship: 1500.00 },
          { id: 104, name: "Григорьева Анна Дмитриевна", group_id: 2, birth_date: "2007-02-28", city: "Подольск", scholarship: 0.00 },
          { id: 105, name: "Дмитриев Максим Юрьевич", group_id: 3, birth_date: "2006-03-15", city: "Москва", scholarship: 1500.00 },
          { id: 106, name: "Елисеева Вероника Олеговна", group_id: 3, birth_date: "2007-01-10", city: "Тверь", scholarship: 2200.00 },
          { id: 107, name: "Журавлев Артем Сергеевич", group_id: 4, birth_date: "2005-09-22", city: "Москва", scholarship: 1200.00 }
        ]
      },
      Courses: {
        columns: [
          { name: "id", type: "INT", desc: "Идентификатор курса дисциплины (PK)" },
          { name: "name", type: "VARCHAR(100)", desc: "Название учебной дисциплины" },
          { name: "hours", type: "INT", desc: "Объем в академических часах" }
        ],
        rows: [
          { id: 301, name: "Основы проектирования баз данных", hours: 72 },
          { id: 302, name: "Операционные системы", hours: 54 },
          { id: 303, name: "Разработка мобильных приложений", hours: 108 },
          { id: 304, name: "Элементы высшей математики", hours: 72 }
        ]
      },
      Grades: {
        columns: [
          { name: "student_id", type: "INT", desc: "Идентификатор студента (PK, FK)" },
          { name: "course_id", type: "INT", desc: "Идентификатор дисциплины (PK, FK)" },
          { name: "grade", type: "INT", desc: "Оценка по пятибалльной шкале (2-5)" },
          { name: "exam_date", type: "DATE", desc: "Дата сдачи экзамена" }
        ],
        rows: [
          { student_id: 101, course_id: 301, grade: 5, exam_date: "2026-06-05" },
          { student_id: 101, course_id: 302, grade: 4, exam_date: "2026-06-08" },
          { student_id: 102, course_id: 301, grade: 5, exam_date: "2026-06-05" },
          { student_id: 102, course_id: 304, grade: 5, exam_date: "2026-06-01" },
          { student_id: 103, course_id: 301, grade: 3, exam_date: "2026-06-05" },
          { student_id: 103, course_id: 302, grade: 4, exam_date: "2026-06-08" },
          { student_id: 104, course_id: 301, grade: 2, exam_date: "2026-06-05" },
          { student_id: 105, course_id: 302, grade: 5, exam_date: "2026-06-08" },
          { student_id: 106, course_id: 302, grade: 5, exam_date: "2026-06-08" },
          { student_id: 106, course_id: 303, grade: 4, exam_date: "2026-06-12" },
          { student_id: 107, course_id: 304, grade: 3, exam_date: "2026-06-01" }
        ]
      }
    }
  }
};
