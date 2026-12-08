-- Third level: a sub-category may have a parent sub-category.
ALTER TABLE "Subcategory" ADD COLUMN "parentId" TEXT;
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_parentId_fkey"
  FOREIGN KEY ("parentId") REFERENCES "Subcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Data restructure per the owner's menu sheet. Nothing here deletes a product.
-- On an empty database (no categories yet) every statement below is a no-op.

-- Names are compared ignoring spaces, apostrophes/geresh and slashes.
CREATE FUNCTION pg_temp.norm(t TEXT) RETURNS TEXT AS $$
  SELECT regexp_replace(t, '[[:space:]''’׳/"-]', '', 'g')
$$ LANGUAGE sql IMMUTABLE;

-- Finds (or creates) a sub-category and puts it in the given position.
CREATE FUNCTION pg_temp.ensure_sub(cat TEXT, sub_name TEXT, pos INT, parent TEXT DEFAULT NULL) RETURNS TEXT AS $$
DECLARE found TEXT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Category" WHERE "id" = cat) THEN RETURN NULL; END IF;
  SELECT "id" INTO found FROM "Subcategory"
    WHERE "categoryId" = cat AND pg_temp.norm("name") = pg_temp.norm(sub_name) AND "parentId" IS NOT DISTINCT FROM parent
    LIMIT 1;
  IF found IS NULL THEN
    found := gen_random_uuid()::text;
    INSERT INTO "Subcategory" ("id", "name", "order", "categoryId", "parentId") VALUES (found, sub_name, pos, cat, parent);
  ELSE
    UPDATE "Subcategory" SET "order" = pos WHERE "id" = found;
  END IF;
  RETURN found;
END $$ LANGUAGE plpgsql;

DO $$
DECLARE
  has_cloth BOOLEAN := EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'cloth');
  p TEXT;
  i INT;
  names TEXT[];
BEGIN
  IF NOT has_cloth THEN RETURN; END IF;

  -- house shirts and basic shirts move from lingerie to clothing, together with their products
  UPDATE "Product" SET "categoryId" = 'cloth'
    WHERE "categoryId" = 'under' AND "subcategoryId" IN (
      SELECT "id" FROM "Subcategory" WHERE "categoryId" = 'under' AND pg_temp.norm("name") IN (pg_temp.norm('חולצות בית'), pg_temp.norm('חולצות בסיס')));
  UPDATE "Subcategory" SET "categoryId" = 'cloth'
    WHERE "categoryId" = 'under' AND pg_temp.norm("name") IN (pg_temp.norm('חולצות בית'), pg_temp.norm('חולצות בסיס'));

  -- bathrobes are removed (their products stay in the category, without a sub-category)
  DELETE FROM "Subcategory" WHERE "categoryId" = 'cloth' AND pg_temp.norm("name") = pg_temp.norm('חלוקים');

  names := ARRAY['בייסיק','מרופדות','מינימייזר','פושאפ','הנקה','מתחילות','ספורט','גוזיות','סטים','אביזרים'];
  FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('bras', names[i], i - 1); END LOOP;

  names := ARRAY['מחטבים','תחתונים','בייבידולים','גופיות','תחתיות','קומבניזונים'];
  FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('under', names[i], i - 1); END LOOP;

  names := ARRAY['חולצות','חצאיות','כותנות','פיג׳מות','כותנות הנקה','חולצות בית','חולצות הנקה','חולצות בסיס','בגדי ספורט','בגדי ים צנועים','מטפחות ובנדנות'];
  FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('cloth', names[i], i - 1); END LOOP;

  names := ARRAY['אחרי לידה והנקה','כלות ואירועים','נערות','זוגיות','ספורט','קיץ','גיל המעבר'];
  FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('circles', names[i], i - 1); END LOOP;

  -- third level: shapewear
  SELECT "id" INTO p FROM "Subcategory" WHERE "categoryId" = 'under' AND "parentId" IS NULL AND pg_temp.norm("name") = pg_temp.norm('מחטבים') LIMIT 1;
  IF p IS NOT NULL THEN
    names := ARRAY['קלים','מותניה','עליון','שלם','עם רגל','בלי רגל','לאירועים'];
    FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('under', names[i], i - 1, p); END LOOP;
  END IF;

  -- third level: after birth and nursing
  SELECT "id" INTO p FROM "Subcategory" WHERE "categoryId" = 'circles' AND "parentId" IS NULL AND pg_temp.norm("name") = pg_temp.norm('אחרי לידה והנקה') LIMIT 1;
  IF p IS NOT NULL THEN
    names := ARRAY['כותנות הנקה','חזיות הנקה','חולצות הנקה','רפידות הנקה','תחתונים לאחרי לידה','תחבושות לאחרי לידה','גוזיות הנקה'];
    FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('circles', names[i], i - 1, p); END LOOP;
  END IF;

  -- third level: bandanas and scarves
  SELECT "id" INTO p FROM "Subcategory" WHERE "categoryId" = 'cloth' AND "parentId" IS NULL AND pg_temp.norm("name") = pg_temp.norm('מטפחות ובנדנות') LIMIT 1;
  names := ARRAY['מרובעות','בנדנות','מטפחות קשורות'];
  FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('cloth', names[i], i - 1, p); END LOOP;

  -- modest swimwear stops being a main category and becomes a clothing sub-category
  SELECT "id" INTO p FROM "Subcategory" WHERE "categoryId" = 'cloth' AND "parentId" IS NULL AND pg_temp.norm("name") = pg_temp.norm('בגדי ים צנועים') LIMIT 1;
  UPDATE "Subcategory" SET "name" = 'חזיה לבריכה ולים'
    WHERE "categoryId" = 'swim' AND pg_temp.norm("name") IN (pg_temp.norm('חזייה לבריכה'), pg_temp.norm('חזיה לבריכה'));
  UPDATE "Subcategory" SET "categoryId" = 'cloth', "parentId" = p WHERE "categoryId" = 'swim';
  names := ARRAY['מגבות','חזיה לבריכה ולים','תחתוני מחזור לים'];
  FOR i IN 1..array_length(names, 1) LOOP PERFORM pg_temp.ensure_sub('cloth', names[i], i - 1, p); END LOOP;

  UPDATE "Product" SET "subcategoryId" = p WHERE "categoryId" = 'swim' AND "subcategoryId" IS NULL;
  UPDATE "Product" SET "categoryId" = 'cloth' WHERE "categoryId" = 'swim';
  INSERT INTO "_ProductExtraCategories" ("A", "B")
    SELECT 'cloth', "B" FROM "_ProductExtraCategories" WHERE "A" = 'swim'
    ON CONFLICT DO NOTHING;
  DELETE FROM "_ProductExtraCategories" e USING "Product" pr WHERE e."B" = pr."id" AND e."A" = pr."categoryId";
  DELETE FROM "Category" WHERE "id" = 'swim';
END $$;
