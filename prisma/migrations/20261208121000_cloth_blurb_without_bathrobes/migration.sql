-- bathrobes were removed from the menu, so the clothing blurb must not mention them
UPDATE "Category" SET "blurb" = replace(replace("blurb", 'כותנות וחלוקים', 'כותנות'), 'וחלוקים', '') WHERE "id" = 'cloth' AND "blurb" LIKE '%חלוקים%';
