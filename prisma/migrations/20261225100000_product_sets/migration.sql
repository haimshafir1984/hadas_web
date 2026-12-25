-- A set product points to the separate products it consists of
CREATE TABLE "ProductSetItem" (
    "setId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductSetItem_pkey" PRIMARY KEY ("setId","itemId")
);

CREATE INDEX "ProductSetItem_itemId_idx" ON "ProductSetItem"("itemId");

ALTER TABLE "ProductSetItem" ADD CONSTRAINT "ProductSetItem_setId_fkey" FOREIGN KEY ("setId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductSetItem" ADD CONSTRAINT "ProductSetItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
