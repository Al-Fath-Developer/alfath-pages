-- Drop the FK constraint on public_author that blocks article creation
-- Only internal users (User model) create articles; PublicUser is not yet used
ALTER TABLE "articles" DROP CONSTRAINT IF EXISTS "article_public_author";
