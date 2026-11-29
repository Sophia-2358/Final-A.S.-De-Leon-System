USE asdeleon;

CREATE TABLE IF NOT EXISTS orders (
    id              INT(11)       NOT NULL AUTO_INCREMENT,
    order_no        VARCHAR(20)   NOT NULL UNIQUE,
    customer_id     INT(11)       NOT NULL,
    product_type    ENUM('glass_aluminum','service') NOT NULL DEFAULT 'glass_aluminum',
    contact_no      VARCHAR(30)   DEFAULT NULL,
    site_address    VARCHAR(255)  DEFAULT NULL,
    install_date    DATE          DEFAULT NULL,
    message         TEXT          DEFAULT NULL,
    status          ENUM('for_approval','approved','measuring','fabrication','quality_check','ready','completed','declined') NOT NULL DEFAULT 'for_approval',
    decline_reason  TEXT          DEFAULT NULL,
    payment_status  ENUM('unpaid','partial','paid') NOT NULL DEFAULT 'unpaid',
    total_amount    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    amount_paid     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
    id          INT(11)       NOT NULL AUTO_INCREMENT,
    order_id    INT(11)       NOT NULL,
    product     VARCHAR(100)  NOT NULL,
    width       DECIMAL(10,2) NOT NULL,
    height      DECIMAL(10,2) NOT NULL,
    unit        ENUM('cm','inch','ft') NOT NULL DEFAULT 'ft',
    quantity    INT(11)       NOT NULL DEFAULT 1,
    material    VARCHAR(150)  DEFAULT NULL,
    color       VARCHAR(100)  DEFAULT NULL,
    notes       TEXT          DEFAULT NULL,
    price       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    PRIMARY KEY (id),
    CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_payments (
    id          INT(11)       NOT NULL AUTO_INCREMENT,
    order_id    INT(11)       NOT NULL,
    amount      DECIMAL(12,2) NOT NULL,
    recorded_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
