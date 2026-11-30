CREATE DATABASE IF NOT EXISTS ledger_lab
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE ledger_lab;

CREATE TABLE IF NOT EXISTS accounts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  account_type ENUM('CHECKING', 'SAVINGS') NOT NULL,
  balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT chk_accounts_balance_nonnegative CHECK (balance >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transfers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  from_account_id BIGINT UNSIGNED NOT NULL,
  to_account_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  status ENUM('COMMITTED') NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_transfers_created_at (created_at),
  CONSTRAINT chk_transfer_amount_positive CHECK (amount > 0),
  CONSTRAINT chk_transfer_distinct_accounts CHECK (from_account_id <> to_account_id),
  CONSTRAINT fk_transfer_sender FOREIGN KEY (from_account_id) REFERENCES accounts(id),
  CONSTRAINT fk_transfer_receiver FOREIGN KEY (to_account_id) REFERENCES accounts(id)
) ENGINE=InnoDB;

INSERT INTO accounts (id, name, account_type, balance) VALUES
  (1, 'Everyday Checking', 'CHECKING', 100.00),
  (2, 'Rainy Day Savings', 'SAVINGS', 50.00)
ON DUPLICATE KEY UPDATE
  name = VALUES(name), account_type = VALUES(account_type);

-- Verify the initial database state in MySQL Workbench:
SELECT id, name, account_type, balance, updated_at FROM accounts ORDER BY id;
SELECT COALESCE(SUM(balance), 0) AS combined_balance FROM accounts;
SELECT * FROM transfers ORDER BY id DESC;
