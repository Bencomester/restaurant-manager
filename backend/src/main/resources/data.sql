-- Kategóriák beszúrása
INSERT INTO category (name) VALUES ('Előételek'), ('Főételek'), ('Desszertek'), ('Italok');

-- Ételek beszúrása
INSERT INTO menu (name, price, description, active, category_id, img_url)
VALUES
    ('Bruschetta', 1800, 'Pirítós friss paradicsommal és bazsalikommal', true, 1, 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=600&q=80'),
    ('Sajttál', 2500, 'Válogatott hazai sajtok diófélékkel', true, 1, 'https://images.unsplash.com/photo-1631379578550-7038263db699?auto=format&fit=crop&w=600&q=80'),
    ('Kézműves Hamburger', 3500, 'Marhahúspogácsa, cheddar sajt, házi szósz', true, 2, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80'),
    ('Bécsi Szelet', 3200, 'Borjúhúsból, petrezselymes burgonyával', true, 2, 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Wiener-Schnitzel02.jpg'),
    ('Somlói Galuska', 1500, 'Hagyományos recept alapján', true, 3, 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80'),
    ('Tiramisu', 1600, 'Eredeti olasz recept', true, 3, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80'),
    ('Limonádé', 900, 'Friss citromból és mentából (0.5L)', true, 4, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80'),
    ('Kézműves Sör', 1200, 'Helyi főzde IPA söre', true, 4, 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=600&q=80');

-- Allergének beszúrása
INSERT INTO allergen (name)
VALUES
    ('Glutén'),    -- ID: 1
    ('Laktóz'),    -- ID: 2
    ('Diófélék'),  -- ID: 3
    ('Tojás');     -- ID: 4

INSERT INTO menu_allergen (menu_id, allergen_id)
VALUES
    (1, 1),
    (2, 2), (2, 3),
    (3, 1), (3, 2), (3, 4),
    (4, 1), (4, 4),
    (5, 1), (5, 2), (5, 3), (5, 4),
    (6, 1), (6, 2), (6, 4);

-- Asztalok beszúrása
-- Asztalok beszúrása
INSERT INTO restaurant_table (number, capacity) VALUES
                                                    (1, 2),
                                                    (2, 2),
                                                    (3, 4),
                                                    (4, 4),
                                                    (5, 4),
                                                    (6, 4),
                                                    (7, 6),
                                                    (8, 6),
                                                    (9, 8),
                                                    (10, 8);

-- Felhasználók beszúrása (jelszó mindegyikhez: "password")
INSERT INTO users (username, name, email, phone, pass, role, table_id) VALUES
    ('janos', 'Kovács János', 'janos@example.com', '+36301234567', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'GUEST', 1),
    ('janos2', 'Kovács János', 'janos2@example.com', '+36302234567', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'GUEST', NULL),
    ('pincer1', 'Nagy Péter', 'pincer1@restaurant.hu', '+36301112222', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'WAITER', NULL),
    ('szakacs1', 'Tóth Gábor', 'szakacs1@restaurant.hu', '+36303334444', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'COOK', NULL),
    ('admin', 'Adminisztrátor', 'admin@restaurant.hu', '+36309998888', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'ADMIN', NULL);

-- Minta rendelés beszúrása
INSERT INTO orders (table_id, status, user_id, created_at, updated_at, note) VALUES
    (1, 'PENDING', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Kérjük a szószt külön tálkában hozni.');

-- Minta rendelés tételek (MENU_ORDER: 2x Bruschetta + 1x Kézműves Hamburger)
INSERT INTO menu_order (menu_id, order_id, amount, price) VALUES
    (1, 1, 2, 1800),
    (3, 1, 1, 3500);