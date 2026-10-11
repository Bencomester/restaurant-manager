-- Kategóriák beszúrása
INSERT INTO category (name) VALUES ('Előételek'), ('Főételek'), ('Desszertek'), ('Italok');

-- Ételek beszúrása
INSERT INTO menu (name, price, description, active, category_id)
VALUES
    ('Bruschetta', 1800, 'Pirítós friss paradicsommal és bazsalikommal', true, 1),
    ('Sajttál', 2500, 'Válogatott hazai sajtok diófélékkel', true, 1),
    ('Kézműves Hamburger', 3500, 'Marhahúspogácsa, cheddar sajt, házi szósz', true, 2),
    ('Bécsi Szelet', 3200, 'Borjúhúsból, petrezselymes burgonyával', true, 2),
    ('Somlói Galuska', 1500, 'Hagyományos recept alapján', true, 3),
    ('Tiramisu', 1600, 'Eredeti olasz recept', true, 3),
    ('Limonádé', 900, 'Friss citromból és mentából (0.5L)', true, 4),
    ('Kézműves Sör', 1200, 'Helyi főzde IPA söre', true, 4);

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