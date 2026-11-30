-- ============================================================
-- Sample Orders — run against `asdeleon` database
-- Inserts 12 realistic orders with items, payments, and varied
-- statuses so every section of the Transaction Status page
-- can be tested immediately.
-- ============================================================

USE `asdeleon`;

-- --------------------------------------------------------
-- Orders (ORD-0001 … ORD-0012)
-- --------------------------------------------------------
INSERT INTO `orders`
  (id, order_no, customer_name, product_type, product,
   order_date, contact_no, site_address, message,
   status, payment_status,
   material_total, labor_percentage, labor_amount, total_amount, amount_paid)
VALUES
-- For approval (new, unprocessed)
(1,  'ORD-0001', 'Maria Santos',      'glass_aluminum', 'Sliding window',    '2026-11-01', '09171234567', 'Blk 3 Lot 5, Batangas City', 'Please use bronze frame.',       'for_approval', 'unpaid',  0.00,  NULL, 0.00,  0.00,    0.00),
(2,  'ORD-0002', 'Jose Reyes',        'glass_aluminum', 'Jalousie',          '2026-11-03', '09281234567', 'Lemery, Batangas',           NULL,                              'for_approval', 'unpaid',  0.00,  NULL, 0.00,  0.00,    0.00),

-- Approved (waiting for measurer)
(3,  'ORD-0003', 'Ana Dela Cruz',     'glass_aluminum', 'Fixed window',      '2026-11-05', '09391234567', 'Tanauan City, Batangas',     'Two panes, frosted glass.',       'approved',     'unpaid',  0.00,  NULL, 0.00,  0.00,    0.00),

-- Measuring (items recorded, no price yet)
(4,  'ORD-0004', 'Carlos Mendoza',    'glass_aluminum', 'Sliding door',      '2026-11-07', '09171112233', 'Sto. Tomas, Batangas',       NULL,                              'measuring',    'unpaid',  0.00,  NULL, 0.00,  0.00,    0.00),

-- Canvassing (items have prices, labor not yet set)
(5,  'ORD-0005', 'Lorna Villanueva',  'glass_aluminum', 'Shower Enclosure',  '2026-11-10', '09281112233', 'Lipa City, Batangas',        'Clear tempered glass.',           'canvassing',   'unpaid',  8500.00, NULL, 0.00, 8500.00, 0.00),

-- For payment — materials (labor set, awaiting payment)
(6,  'ORD-0006', 'Ramon Castillo',    'glass_aluminum', 'Glass Railing',     '2026-11-12', '09391112233', 'Bauan, Batangas',            NULL,                              'for_payment_materials', 'unpaid', 12000.00, 20.00, 2400.00, 14400.00, 0.00),

-- Fabrication (materials paid, in production)
(7,  'ORD-0007', 'Elena Bautista',    'glass_aluminum', 'Estante',           '2026-11-14', '09171223344', 'Ibaan, Batangas',            'Three-layer shelves.',            'fabrication',  'partial', 6000.00, 15.00, 900.00,  6900.00, 6000.00),

-- Quality check
(8,  'ORD-0008', 'Roberto Flores',    'glass_aluminum', 'Wall Mirror',       '2026-11-16', '09281223344', 'Rosario, Batangas',          NULL,                              'quality_check','partial', 5000.00, 10.00, 500.00,  5500.00, 5000.00),

-- Ready for installation (fully paid)
(9,  'ORD-0009', 'Wilmarc Delos Reyes','glass_aluminum','Sliding door',      '2026-11-20', '09975275015', 'Sambat Balayan, Batangas',   NULL,                              'ready',        'paid',    5000.00, 25.00, 1250.00, 6250.00, 6250.00),

-- Completed orders (various customers)
(10, 'ORD-0010', 'Wilmarc Delos Reyes','glass_aluminum','Sliding window',    '2026-11-22', '09975275015', 'Sambat Balayan, Batangas',   NULL,                              'completed',    'paid',    6000.00, 25.00, 1500.00, 7500.00, 7500.00),
(11, 'ORD-0011', 'Wilmarc Delos Reyes','glass_aluminum','Fixed window',      '2026-11-25', '09975275015', 'Sambat Balayan, Batangas',   'test',                            'completed',    'paid',    750.00,  25.00, 187.50,  937.50,  937.50),
(12, 'ORD-0012', 'Nina Angela Dugay', 'glass_aluminum', 'Wall Mirror',       '2026-11-26', '09171334455', 'Nasugbu, Batangas',          NULL,                              'ready',        'paid',    2500.00, 25.00, 625.00,  3125.00, 3125.00);

-- --------------------------------------------------------
-- Order items
-- --------------------------------------------------------
INSERT INTO `order_items` (order_id, product, width, height, unit, quantity, material, notes, price) VALUES
-- ORD-0004 (measuring — items but no price)
(4, 'Sliding door',      2.40, 2.10, 'm',    1, 'Aluminum frame, clear glass', NULL,                      0.00),

-- ORD-0005 (canvassing — items with prices)
(5, 'Shower Enclosure',  1.20, 2.00, 'm',    1, 'Tempered clear glass',        'Pivot door, 8mm glass.',  8500.00),

-- ORD-0006 (for_payment_materials)
(6, 'Glass Railing',     3.00, 1.00, 'm',    4, 'Stainless steel, clear glass', NULL,                     3000.00),

-- ORD-0007 (fabrication)
(7, 'Estante',           1.50, 2.00, 'm',    1, 'Aluminum frame, clear glass', 'Three shelves.',          6000.00),

-- ORD-0008 (quality_check)
(8, 'Wall Mirror',       1.00, 1.50, 'm',    2, 'Beveled clear glass',         NULL,                      2500.00),

-- ORD-0009 (ready)
(9, 'Sliding door',      2.40, 2.10, 'ft',   1, 'Aluminum frame, clear glass', NULL,                      5000.00),

-- ORD-0010 (completed)
(10, 'Sliding window',   1.80, 1.20, 'ft',   2, 'Aluminum frame, clear glass', NULL,                      3000.00),

-- ORD-0011 (completed)
(11, 'Fixed window',     4.50, 3.00, 'ft',   1, 'Tempered glass, aluminum',    NULL,                      750.00),

-- ORD-0012 (ready)
(12, 'Wall Mirror',      0.60, 0.90, 'ft',   2, 'Beveled clear glass',         NULL,                      1250.00);

-- --------------------------------------------------------
-- Payments
-- --------------------------------------------------------
INSERT INTO `order_payments` (order_id, amount, recorded_at) VALUES
-- ORD-0007 materials paid
(7,  6000.00, '2026-11-18 09:00:00'),
-- ORD-0008 materials paid
(8,  5000.00, '2026-11-20 10:00:00'),
-- ORD-0009 fully paid
(9,  6250.00, '2026-11-23 11:00:00'),
-- ORD-0010 fully paid
(10, 7500.00, '2026-11-24 09:30:00'),
-- ORD-0011 two payments
(11, 750.00,  '2026-11-27 08:00:00'),
(11, 187.50,  '2026-11-27 14:00:00'),
-- ORD-0012 fully paid
(12, 3125.00, '2026-11-26 10:00:00');

-- --------------------------------------------------------
-- Fix AUTO_INCREMENT so new orders don't collide
-- --------------------------------------------------------
ALTER TABLE `orders`        AUTO_INCREMENT = 13;
ALTER TABLE `order_items`   AUTO_INCREMENT = 20;
ALTER TABLE `order_payments` AUTO_INCREMENT = 10;
