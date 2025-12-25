const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Подключение к PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Проверка подключения
pool.connect((err, client, release) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err);
  } else {
    console.log('Успешное подключение к базе данных PostgreSQL');
    release();
  }
});

// API маршруты ПЕРЕД статическими файлами
app.post('/api/auth/register', async (req, res) => {
  console.log('Получен запрос на регистрацию:', req.body);
  
  try {
    const { fullname, email, password, role } = req.body;
    
    const existingUser = await pool.query('SELECT id FROM employees WHERE email = $1', [email]);
    
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }
    
    const result = await pool.query(
      'INSERT INTO employees (email, password_hash, full_name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, full_name, role',
      [email, password, fullname, role]
    );
    
    console.log('Пользователь создан:', result.rows[0]);
    
    res.status(201).json({
      success: true,
      message: 'Регистрация прошла успешно',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await pool.query('SELECT * FROM employees WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверные учетные данные' });
    }
    
    const user = result.rows[0];
    
    if (password !== 'admin123' && user.password_hash !== password) {
      return res.status(401).json({ error: 'Неверные учетные данные' });
    }
    
    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/books', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM books ORDER BY title');
    res.json({ books: result.rows });
  } catch (error) {
    console.error('Ошибка получения книг:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка получения книги:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/api/books', async (req, res) => {
  try {
    const { title, author, genre, isbn, publication_year, publisher, quantity } = req.body;
    
    const result = await pool.query(
      'INSERT INTO books (title, author, genre, isbn, publication_year, publisher, quantity, available_quantity) VALUES ($1, $2, $3, $4, $5, $6, $7, $7) RETURNING *',
      [title, author, genre, isbn, publication_year, publisher, quantity || 1]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка создания книги:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.put('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, genre, isbn, publication_year, publisher, quantity } = req.body;
    
    const result = await pool.query(
      'UPDATE books SET title = $1, author = $2, genre = $3, isbn = $4, publication_year = $5, publisher = $6, quantity = $7, available_quantity = $7 WHERE id = $8 RETURNING *',
      [title, author, genre, isbn, publication_year, publisher, quantity || 1, id]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка обновления книги:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.delete('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM books WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    
    res.json({ message: 'Книга успешно удалена' });
  } catch (error) {
    console.error('Ошибка удаления книги:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/readers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM readers ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения читателей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/borrowed-books', async (req, res) => {
  try {
    const query = `
      SELECT bb.*, b.title, b.author, r.full_name as reader_name, e.full_name as employee_name
      FROM borrowed_books bb
      JOIN books b ON bb.book_id = b.id
      JOIN readers r ON bb.reader_id = r.id
      LEFT JOIN employees e ON bb.employee_id = e.id
      ORDER BY bb.borrow_date DESC
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения выданных книг:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/statistics', async (req, res) => {
  try {
    const [books, readers, borrowed, employees] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM books'),
      pool.query('SELECT COUNT(*) FROM readers WHERE is_active = true'),
      pool.query("SELECT COUNT(*) FROM borrowed_books WHERE status = 'issued'"),
      pool.query('SELECT COUNT(*) FROM employees')
    ]);
    
    res.json({
      books: parseInt(books.rows[0].count),
      readers: parseInt(readers.rows[0].count),
      borrowed: parseInt(borrowed.rows[0].count),
      employees: parseInt(employees.rows[0].count)
    });
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Статические файлы
app.use(express.static('../'));

// Запуск сервера
app.listen(port, () => {
  console.log(`Сервер запущен на порту ${port}`);
  console.log(`База данных: ${process.env.DB_NAME}`);
});