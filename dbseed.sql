-- URL Shortener - Database Initialization
-- Run this once to set up the schema for Keeper

CREATE DATABASE IF NOT EXISTS keeper;

USE keeper;

CREATE TABLE IF NOT EXISTS urls (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    code        VARCHAR(10)  NOT NULL UNIQUE,
    long_url    TEXT         NOT NULL,
    created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
);
