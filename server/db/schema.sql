  -- Library Desk database schema (PostgreSQL)

  CREATE TABLE authors (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
nationality TEXT,
birth_year INTEGER
  );

  CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
description TEXT
  );

  CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
author_id INTEGER NOT NULL REFERENCES authors(id),
category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
isbn TEXT UNIQUE,
published_year INTEGER,
copies_total INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
email TEXT NOT NULL UNIQUE,
phone TEXT,
membership_type TEXT NOT NULL DEFAULT 'standard',
    joined_on DATE NOT NULL DEFAULT CURRENT_DATE
  );

  CREATE TABLE loans (
    id SERIAL PRIMARY KEY,
    book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    loaned_on DATE NOT NULL DEFAULT CURRENT_DATE,
    due_on DATE NOT NULL,
    returned_on DATE,
    fine_amount NUMERIC(8, 2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE INDEX idx_loans_status ON loans (status);
