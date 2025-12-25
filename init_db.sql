-- Создание базы данных для системы управления библиотекой

-- Таблица сотрудников (администраторы системы)
CREATE TABLE IF NOT EXISTS employees (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'librarian',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица читателей
CREATE TABLE IF NOT EXISTS readers (
    id SERIAL PRIMARY KEY,
    library_card VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    registration_date DATE DEFAULT CURRENT_DATE,
    is_active BOOLEAN DEFAULT TRUE
);

-- Таблица книг
CREATE TABLE IF NOT EXISTS books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    genre VARCHAR(100),
    isbn VARCHAR(20) UNIQUE,
    publication_year INTEGER,
    publisher VARCHAR(150),
    quantity INTEGER DEFAULT 1,
    available_quantity INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица выданных книг
CREATE TABLE IF NOT EXISTS borrowed_books (
    id SERIAL PRIMARY KEY,
    book_id INTEGER REFERENCES books(id) ON DELETE RESTRICT,
    reader_id INTEGER REFERENCES readers(id) ON DELETE RESTRICT,
    employee_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
    borrow_date DATE NOT NULL DEFAULT CURRENT_DATE,
    return_date DATE,
    due_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'issued' CHECK (status IN ('issued', 'returned', 'overdue')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Вставка тестовых данных

-- Сотрудники (для простоты используем простые пароли)
INSERT INTO employees (email, password_hash, full_name, role) VALUES
('admin@library.ru', 'admin123', 'Администратор', 'admin'),
('librarian@library.ru', 'librarian123', 'Иванова Мария Петровна', 'librarian'),
('assistant@library.ru', 'assistant123', 'Петров Сергей Иванович', 'assistant')
ON CONFLICT (email) DO NOTHING;

-- Книги
INSERT INTO books (title, author, genre, isbn, publication_year, publisher, quantity, available_quantity) VALUES
('Мастер и Маргарита', 'Михаил Булгаков', 'Роман', '978-5-699-12014-7', 1966, 'АСТ', 3, 2),
('Преступление и наказание', 'Федор Достоевский', 'Роман', '978-5-04-105000-3', 1866, 'Эксмо', 5, 4),
('Война и мир', 'Лев Толстой', 'Роман-эпопея', '978-5-389-06256-6', 1869, 'АСТ', 4, 2),
('1984', 'Джордж Оруэлл', 'Антиутопия', '978-5-17-080115-2', 1949, 'АСТ', 2, 1),
('Гарри Поттер и философский камень', 'Дж. К. Роулинг', 'Фэнтези', '978-5-389-07429-3', 1997, 'Росмэн', 6, 5),
('Убийство в Восточном экспрессе', 'Агата Кристи', 'Детектив', '978-5-17-678901-2', 1934, 'Эксмо', 3, 3),
('Анна Каренина', 'Лев Толстой', 'Классика', '978-5-17-789012-3', 1877, 'АСТ', 2, 1),
('Братья Карамазовы', 'Федор Достоевский', 'Классика', '978-5-17-890123-4', 1880, 'Эксмо', 2, 2),
('Собачье сердце', 'Михаил Булгаков', 'Роман', '978-5-17-901234-5', 1925, 'АСТ', 3, 2),
('Дюна', 'Фрэнк Герберт', 'Фантастика', '978-5-17-012345-6', 1965, 'АСТ', 2, 1)
ON CONFLICT (isbn) DO NOTHING;

-- Читатели
INSERT INTO readers (library_card, full_name, email, phone, address) VALUES
('ЛК-2024-001', 'Петров Петр Петрович', 'petrov@example.com', '+7 (999) 123-45-67', 'ул. Пушкина, д. 10, кв. 5'),
('ЛК-2024-002', 'Сидорова Анна Владимировна', 'sidorova@example.com', '+7 (999) 765-43-21', 'ул. Лермонтова, д. 15, кв. 12'),
('ЛК-2024-003', 'Козлов Алексей Сергеевич', 'kozlov@example.com', '+7 (999) 555-55-55', 'ул. Гоголя, д. 7, кв. 3'),
('ЛК-2024-004', 'Иванова Ольга Михайловна', 'ivanova@example.com', '+7 (999) 456-78-90', 'ул. Чехова, д. 22, кв. 8'),
('ЛК-2024-005', 'Сидоров Игорь Петрович', 'sidorov@example.com', '+7 (999) 567-89-01', 'ул. Толстого, д. 33, кв. 15')
ON CONFLICT (library_card) DO NOTHING;

-- Выданные книги
INSERT INTO borrowed_books (book_id, reader_id, employee_id, borrow_date, due_date, status) VALUES
(1, 1, 1, CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE + INTERVAL '25 days', 'issued'),
(3, 2, 2, CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '20 days', 'issued'),
(7, 3, 1, CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE + INTERVAL '15 days', 'issued'),
(10, 4, 2, CURRENT_DATE - INTERVAL '20 days', CURRENT_DATE + INTERVAL '10 days', 'issued'),
(2, 5, 1, CURRENT_DATE - INTERVAL '25 days', CURRENT_DATE + INTERVAL '5 days', 'issued')
ON CONFLICT DO NOTHING;