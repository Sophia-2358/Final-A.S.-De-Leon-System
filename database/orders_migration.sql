-- ============================================================
-- Orders Migration — run this against the `asdeleon` database
-- to add the orders, order_items, and order_payments tables.
--
-- Safe to run more than once: uses IF NOT EXISTS.
-- ============================================================

USE `asdeleon`;

-- --------------------------------------------------------
-- orders
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id`                int(11)       NOT NULL AUTO_INCREMENT,
  `order_no`          varchar(20)   NOT NULL,
  `customer_id`       int(11)       DEFAULT NULL,
  `customer_name`     varchar(150)  DEFAULT NULL,
  `product_type`      enum('glass_aluminum','service') NOT NULL DEFAULT 'glass_aluminum',
  `product`           varchar(100)  DEFAULT NULL,
  `order_date`        date          DEFAULT NULL,
  `contact_no`        varchar(30)   DEFAULT NULL,
  `site_address`      varchar(255)  DEFAULT NULL,
  `install_date`      date          DEFAULT NULL,
  `message`           text          DEFAULT NULL,
  `status`            enum(
                        'for_approval','approved','measuring','canvassing',
                        'for_payment_materials','fabrication','quality_check',
                        'ready','completed','declined'
                      ) NOT NULL DEFAULT 'for_approval',
  `decline_reason`    text          DEFAULT NULL,
  `payment_status`    enum('unpaid','partial','paid') NOT NULL DEFAULT 'unpaid',
  `total_amount`      decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_paid`       decimal(12,2) NOT NULL DEFAULT 0.00,
  `material_total`    decimal(12,2) NOT NULL DEFAULT 0.00,
  `labor_amount`      decimal(12,2) NOT NULL DEFAULT 0.00,
  `labor_percentage`  decimal(5,2)  DEFAULT NULL,
  `created_at`        timestamp     NOT NULL DEFAULT current_timestamp(),
  `updated_at`        timestamp     NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `fk_orders_customer` (`customer_id`),
  CONSTRAINT `fk_orders_customer`
    FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- order_items
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
  `id`       int(11)                NOT NULL AUTO_INCREMENT,
  `order_id` int(11)                NOT NULL,
  `product`  varchar(100)           NOT NULL,
  `width`    decimal(10,2)          NOT NULL,
  `height`   decimal(10,2)          NOT NULL,
  `unit`     enum('cm','inch','ft') NOT NULL DEFAULT 'ft',
  `quantity` int(11)                NOT NULL DEFAULT 1,
  `material` varchar(150)           DEFAULT NULL,
  `color`    varchar(100)           DEFAULT NULL,
  `notes`    text                   DEFAULT NULL,
  `price`    decimal(12,2)          NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  KEY `fk_items_order` (`order_id`),
  CONSTRAINT `fk_items_order`
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- order_payments
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_payments` (
  `id`          int(11)       NOT NULL AUTO_INCREMENT,
  `order_id`    int(11)       NOT NULL,
  `amount`      decimal(12,2) NOT NULL,
  `recorded_at` timestamp     NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_payments_order` (`order_id`),
  CONSTRAINT `fk_payments_order`
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
