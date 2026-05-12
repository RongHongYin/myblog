-- 友链：sortOrder → weight；原「升序、小值靠前」转为「降序、大值靠前」，并迁移旧顺序
ALTER TABLE "FriendLink" RENAME COLUMN "sortOrder" TO "weight";

WITH ordered AS (
  SELECT id,
         ROW_NUMBER() OVER (ORDER BY weight ASC, id ASC) AS pos,
         COUNT(*) OVER () AS cnt
  FROM "FriendLink"
)
UPDATE "FriendLink" AS f
SET weight = GREATEST(1, o.cnt - o.pos + 1)
FROM ordered AS o
WHERE f.id = o.id;

ALTER TABLE "FriendLink" ALTER COLUMN "weight" SET DEFAULT 1;

-- 文章置顶：pinnedOrder → pinnedWeight；原「小值靠前」转为「大值靠前」
ALTER TABLE "Post" RENAME COLUMN "pinnedOrder" TO "pinnedWeight";

WITH ranked AS (
  SELECT id,
         "pinnedWeight" AS oldv,
         MAX("pinnedWeight") OVER () AS mx
  FROM "Post"
  WHERE "pinnedWeight" IS NOT NULL
)
UPDATE "Post" AS p
SET "pinnedWeight" = ranked.mx - ranked.oldv + 1
FROM ranked
WHERE p.id = ranked.id;
