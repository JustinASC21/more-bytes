-- SQL Script to Create Tables for More Bytes Planner
-- Designed for PostgreSQL / Aiven
-- This file is idempotent: uses IF NOT EXISTS so it is safe to run at boot.

-- 1. Create the meal_entry Table
CREATE TABLE IF NOT EXISTS "meal_entry" (
    meal_id SERIAL PRIMARY KEY,
    meal_name VARCHAR(255) NOT NULL,
    description VARCHAR(50),
    cost NUMERIC(10, 2) NOT NULL,
    rating SMALLINT CHECK (rating >= 0 AND rating <= 10)
);

-- 2. Create the dining Table
CREATE TABLE IF NOT EXISTS "dining" (
    dine_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    street VARCHAR(255) NOT NULL,
    st VARCHAR(2) NOT NULL,
    zipcode CHAR(5) NOT NULL
);

-- 3. Create the dine_entry Table
CREATE TABLE IF NOT EXISTS "dine_entry" (
    record_id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    dine_id INT,
    meal_id INT,
    CONSTRAINT fk_dine_id
        FOREIGN KEY (dine_id)
        REFERENCES "dining" (dine_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_meal_id
        FOREIGN KEY (meal_id)
        REFERENCES "meal_entry" (meal_id)
        ON DELETE CASCADE,
    CONSTRAINT unique_dine UNIQUE (date, dine_id, meal_id)

);