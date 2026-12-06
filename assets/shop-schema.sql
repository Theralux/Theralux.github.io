-- ============================================================
--  MySQL 语法全书 · 示例数据库 shop_db
--  适用版本：MySQL 8.0.16+ / 8.4（CHECK 约束在 8.0.16 起强制执行）
--  用法：mysql -u root -p < shop-schema.sql
--  警告：脚本会先删除同名数据库，请勿在生产库执行。
-- ============================================================

DROP DATABASE IF EXISTS shop_db;
CREATE DATABASE shop_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;
USE shop_db;
SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1. 部门与员工（自关联：manager_id -> employees.id）
-- ------------------------------------------------------------
CREATE TABLE departments (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name      VARCHAR(50)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_departments_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='部门';

CREATE TABLE employees (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(50)  NOT NULL,
  email         VARCHAR(120) NOT NULL,
  department_id INT UNSIGNED NULL,
  manager_id    INT UNSIGNED NULL,
  salary        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  hired_at      DATE NOT NULL,
  is_active     TINYINT NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uk_employees_email (email),
  KEY idx_employees_department (department_id),
  KEY idx_employees_manager (manager_id),
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id)
    REFERENCES departments (id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id)
    REFERENCES employees (id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_employees_salary CHECK (salary >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工';

-- ------------------------------------------------------------
-- 2. 用户、商品分类、商品
-- ------------------------------------------------------------
CREATE TABLE users (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username   VARCHAR(50)  NOT NULL,
  email      VARCHAR(120) NOT NULL,
  city       VARCHAR(40)  NULL,
  level      TINYINT NOT NULL DEFAULT 1,
  points     INT NOT NULL DEFAULT 0,
  profile    JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username),
  UNIQUE KEY uk_users_email (email),
  KEY idx_users_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

CREATE TABLE categories (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  parent_id INT UNSIGNED NULL,
  name      VARCHAR(50) NOT NULL,
  sort_no   INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_categories_parent (parent_id),
  CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id)
    REFERENCES categories (id) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类（自关联）';

CREATE TABLE products (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED NOT NULL,
  sku         VARCHAR(30)  NOT NULL,
  name        VARCHAR(120) NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  stock       INT NOT NULL DEFAULT 0,
  status      ENUM('on_sale','off_sale','sold_out') NOT NULL DEFAULT 'on_sale',
  attrs       JSON NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_products_sku (sku),
  KEY idx_products_category_price (category_id, price),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_products_price CHECK (price >= 0),
  CONSTRAINT chk_products_stock CHECK (stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品';

-- ------------------------------------------------------------
-- 3. 订单、订单明细、支付、评论
-- ------------------------------------------------------------
CREATE TABLE orders (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      BIGINT UNSIGNED NOT NULL,
  order_no     CHAR(14) NOT NULL,
  status       ENUM('pending','paid','shipped','completed','cancelled')
               NOT NULL DEFAULT 'pending',
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT='商品总额',
  discount     DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT='优惠金额',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at      DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_orders_no (order_no),
  KEY idx_orders_user_created (user_id, created_at),
  KEY idx_orders_status_created (status, created_at),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_orders_amount CHECK (total_amount >= 0 AND discount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单';

CREATE TABLE order_items (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id   BIGINT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity   INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_order_items_order_product (order_id, product_id),
  KEY idx_order_items_product (product_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES orders (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_order_items_qty CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细';

CREATE TABLE payments (
  id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  method   ENUM('alipay','wechat','card') NOT NULL,
  amount   DECIMAL(12,2) NOT NULL,
  paid_at  DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_payments_order (order_id),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id)
    REFERENCES orders (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_payments_amount CHECK (amount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='支付记录';

CREATE TABLE reviews (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id INT UNSIGNED NOT NULL,
  user_id    BIGINT UNSIGNED NOT NULL,
  rating     TINYINT NOT NULL,
  content    VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_reviews_user_product (user_id, product_id),
  KEY idx_reviews_product_rating (product_id, rating),
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品评论';

CREATE TABLE daily_stats (
  stat_date   DATE NOT NULL,
  order_count INT NOT NULL DEFAULT 0,
  revenue     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='每日经营汇总';

-- ------------------------------------------------------------
-- 4. 种子数据
-- ------------------------------------------------------------
INSERT INTO departments (id, name) VALUES
  (1, '技术部'),
  (2, '产品部'),
  (3, '市场部'),
  (4, '财务部'),
  (5, '人事部');

INSERT INTO employees
  (id, name, email, department_id, manager_id, salary, hired_at, is_active) VALUES
  (1, '张伟', 'zhangwei@shop.test', 1, NULL, 32000.00, '2019-03-11', 1),
  (2, '李娜', 'lina@shop.test',     2, 1,    26000.00, '2020-07-01', 1),
  (3, '王强', 'wangqiang@shop.test',1, 1,    24000.00, '2021-01-18', 1),
  (4, '赵敏', 'zhaomin@shop.test',  3, NULL, 28000.00, '2018-09-05', 1),
  (5, '陈晨', 'chenchen@shop.test', 1, 2,    18000.00, '2022-06-20', 1),
  (6, '刘洋', 'liuyang@shop.test',  3, 4,    15000.00, '2023-02-14', 0),
  (7, '孙悦', 'sunyue@shop.test',   4, NULL, 21000.00, '2020-11-02', 1),
  (8, '周杰', 'zhoujie@shop.test',  NULL, NULL, 12000.00, '2024-04-01', 1);

INSERT INTO users (id, username, email, city, level, points, profile, created_at) VALUES
  (1, 'alice', 'alice@example.com', '上海', 3, 1200, '{"gender":"F","tags":["数码","阅读"],"birthday":"1995-06-01"}', '2025-10-01 09:12:00'),
  (2, 'bob',   'bob@example.com',   '北京', 2, 680,  '{"gender":"M","tags":["运动"],"birthday":"1992-02-15"}', '2025-10-03 14:30:00'),
  (3, 'carol', 'carol@example.com', '上海', 4, 3200, '{"gender":"F","tags":["美妆","数码"],"birthday":"1990-11-20"}', '2025-10-15 20:05:00'),
  (4, 'dave',  'dave@example.com',  '深圳', 1, 120,  '{"gender":"M","tags":["游戏"]}', '2025-11-01 11:00:00'),
  (5, 'erin',  'erin@example.com',  '杭州', 2, 760,  '{"gender":"F","tags":["家居"]}', '2025-11-11 08:00:00'),
  (6, 'frank', 'frank@example.com', NULL,   1, 50,   NULL, '2025-12-01 16:45:00'),
  (7, 'grace', 'grace@example.com', '北京', 3, 1500, '{"gender":"F","tags":["阅读","家居"],"birthday":"1998-08-08"}', '2026-01-05 10:10:00'),
  (8, 'henry', 'henry@example.com', '深圳', 2, 900,  '{"gender":"M","tags":["数码","运动"],"birthday":"1993-05-30"}', '2026-01-20 18:20:00');

INSERT INTO categories (id, parent_id, name, sort_no) VALUES
  (1, NULL, '数码', 1),
  (2, 1,    '手机', 1),
  (3, 1,    '笔记本', 2),
  (4, NULL, '家居', 2),
  (5, 4,    '灯具', 1),
  (6, NULL, '阅读', 3),
  (7, 6,    '图书', 1);

INSERT INTO products (id, category_id, sku, name, price, stock, status, attrs, created_at) VALUES
  (1, 2, 'SKU-PHONE-01', '星尘 X1 手机',   3999.00, 120, 'on_sale',  '{"color":"黑色","storage":"256G","screen":"6.5"}', '2025-09-01 10:00:00'),
  (2, 2, 'SKU-PHONE-02', '轻羽 A2 手机',   1999.00, 300, 'on_sale',  '{"color":"白色","storage":"128G"}', '2025-09-05 10:00:00'),
  (3, 3, 'SKU-NB-01',    '远航 14 笔记本', 5999.00, 80,  'on_sale',  '{"cpu":"i7","ram":"16G"}', '2025-09-10 10:00:00'),
  (4, 3, 'SKU-NB-02',    '远航 16 笔记本', 7999.00, 35,  'on_sale',  '{"cpu":"i9","ram":"32G"}', '2025-09-12 10:00:00'),
  (5, 5, 'SKU-LAMP-01',  '晨光台灯',       299.00,  500, 'on_sale',  '{"color":"暖白","power":"12W"}', '2025-09-20 10:00:00'),
  (6, 5, 'SKU-LAMP-02',  '夜色落地灯',     699.00,  0,   'sold_out', '{"color":"黑色","power":"20W"}', '2025-09-22 10:00:00'),
  (7, 7, 'SKU-BOOK-01',  'MySQL 语法手册', 89.00,   1000,'on_sale',  '{"author":"林一","pages":420}', '2025-10-01 10:00:00'),
  (8, 7, 'SKU-BOOK-02',  '高性能 MySQL',   128.00,  600, 'on_sale',  '{"author":"Baron","pages":800}', '2025-10-01 10:00:00'),
  (9, 1, 'SKU-ACC-01',   '无线充电器',     159.00,  200, 'off_sale', '{"power":"15W"}', '2025-10-05 10:00:00'),
  (10, 4, 'SKU-HOME-01', '云朵抱枕',       129.00,  150, 'on_sale',  '{"color":"米白","size":"45cm"}', '2025-10-08 10:00:00');

INSERT INTO orders (id, user_id, order_no, status, total_amount, discount, created_at, paid_at) VALUES
  (1, 1, 'ORD20260101001', 'pending',   3999.00, 0.00,   '2026-01-01 10:00:00', NULL),
  (2, 2, 'ORD20260102002', 'paid',      1999.00, 100.00, '2026-01-02 09:30:00', '2026-01-02 09:35:00'),
  (3, 1, 'ORD20260105003', 'completed', 6298.00, 0.00,   '2026-01-05 14:20:00', '2026-01-05 14:25:00'),
  (4, 3, 'ORD20260106004', 'completed', 8298.00, 200.00, '2026-01-06 20:10:00', '2026-01-06 20:16:00'),
  (5, 4, 'ORD20260108005', 'cancelled', 299.00,  0.00,   '2026-01-08 11:05:00', NULL),
  (6, 3, 'ORD20260112006', 'shipped',   6158.00, 0.00,   '2026-01-12 16:40:00', '2026-01-12 16:42:00'),
  (7, 5, 'ORD20260118007', 'paid',      828.00,  50.00,  '2026-01-18 08:30:00', '2026-01-18 08:31:00'),
  (8, 2, 'ORD20260202008', 'completed', 256.00,  0.00,   '2026-02-02 12:10:00', '2026-02-02 12:12:00'),
  (9, 1, 'ORD20260214009', 'paid',      299.00,  0.00,   '2026-02-14 19:20:00', '2026-02-14 19:22:00'),
  (10,7, 'ORD20260301010', 'completed', 3999.00, 300.00, '2026-03-01 10:05:00', '2026-03-01 10:07:00'),
  (11,8, 'ORD20260305011', 'pending',   267.00,  0.00,   '2026-03-05 15:45:00', NULL),
  (12,6, 'ORD20260308012', 'cancelled', 159.00,  0.00,   '2026-03-08 09:15:00', NULL);

INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES
  (1,  1,  1, 1, 3999.00),
  (2,  2,  2, 1, 1999.00),
  (3,  3,  3, 1, 5999.00),
  (4,  3,  5, 1, 299.00),
  (5,  4,  4, 1, 7999.00),
  (6,  4,  5, 1, 299.00),
  (7,  5,  5, 1, 299.00),
  (8,  6,  3, 1, 5999.00),
  (9,  6,  9, 1, 159.00),
  (10, 7,  6, 1, 699.00),
  (11, 7,  10,1, 129.00),
  (12, 8,  8, 2, 128.00),
  (13, 9,  5, 1, 299.00),
  (14, 10, 1, 1, 3999.00),
  (15, 11, 7, 3, 89.00),
  (16, 12, 9, 1, 159.00);

INSERT INTO payments (id, order_id, method, amount, paid_at) VALUES
  (1, 2,  'alipay', 1899.00, '2026-01-02 09:35:00'),
  (2, 3,  'wechat', 6298.00, '2026-01-05 14:25:00'),
  (3, 4,  'card',   8098.00, '2026-01-06 20:16:00'),
  (4, 6,  'alipay', 6158.00, '2026-01-12 16:42:00'),
  (5, 7,  'wechat', 778.00,  '2026-01-18 08:31:00'),
  (6, 8,  'card',   256.00,  '2026-02-02 12:12:00'),
  (7, 9,  'alipay', 299.00,  '2026-02-14 19:22:00'),
  (8, 10, 'wechat', 3699.00, '2026-03-01 10:07:00');

INSERT INTO reviews (id, product_id, user_id, rating, content, created_at) VALUES
  (1,  1, 1, 5, '屏幕细腻，续航不错。',       '2026-01-20 10:00:00'),
  (2,  3, 1, 4, '性能强，风扇声音略大。',     '2026-01-22 11:30:00'),
  (3,  2, 2, 5, '轻便，给父母用很合适。',     '2026-01-25 09:15:00'),
  (4,  4, 3, 5, '屏幕和键盘都很满意。',       '2026-01-28 19:40:00'),
  (5,  3, 2, 3, '接口偏少，需要扩展坞。',     '2026-02-01 14:20:00'),
  (6,  5, 5, 4, '光线柔和，适合放在书桌。',   '2026-02-05 21:05:00'),
  (7,  7, 8, 4, '语法索引做得不错。',         '2026-02-10 16:30:00'),
  (8,  8, 2, 5, '进阶内容很扎实。',           '2026-02-18 12:00:00'),
  (9,  1, 3, 4, '拍照一般，其他都挺好。',     '2026-02-20 08:50:00'),
  (10, 7, 1, 5, '适合查漏补缺。',             '2026-03-02 22:10:00');

INSERT INTO daily_stats (stat_date, order_count, revenue) VALUES
  ('2026-01-01', 12, 25680.00),
  ('2026-01-02', 18, 32450.50),
  ('2026-01-03', 9,  12800.00),
  ('2026-01-04', 22, 45890.00),
  ('2026-01-05', 15, 28760.00),
  ('2026-01-06', 20, 39120.00),
  ('2026-01-07', 11, 18990.00);

-- 快速自检：应返回 10 行表名
SELECT TABLE_NAME, TABLE_ROWS
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'shop_db'
ORDER BY TABLE_NAME;
