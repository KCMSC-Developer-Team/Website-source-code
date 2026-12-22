-- Align foreign-key constraint names without failing when the target name
-- is already present (for example, on databases created from newer schema
-- definitions). This migration must be safe on both fresh and existing DBs.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BlogApplication_reviewer_fkey'
      AND conrelid = '"BlogApplication"'::regclass
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BlogApplication_reviewedById_fkey'
      AND conrelid = '"BlogApplication"'::regclass
  ) THEN
    ALTER TABLE "BlogApplication" RENAME CONSTRAINT "BlogApplication_reviewer_fkey" TO "BlogApplication_reviewedById_fkey";
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BlogArticle_author_fkey'
      AND conrelid = '"BlogArticle"'::regclass
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BlogArticle_authorId_fkey'
      AND conrelid = '"BlogArticle"'::regclass
  ) THEN
    ALTER TABLE "BlogArticle" RENAME CONSTRAINT "BlogArticle_author_fkey" TO "BlogArticle_authorId_fkey";
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BloggerNameChange_profile_fkey'
      AND conrelid = '"BloggerNameChange"'::regclass
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BloggerNameChange_profileId_fkey'
      AND conrelid = '"BloggerNameChange"'::regclass
  ) THEN
    ALTER TABLE "BloggerNameChange" RENAME CONSTRAINT "BloggerNameChange_profile_fkey" TO "BloggerNameChange_profileId_fkey";
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BloggerNameChange_reviewer_fkey'
      AND conrelid = '"BloggerNameChange"'::regclass
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BloggerNameChange_reviewedById_fkey'
      AND conrelid = '"BloggerNameChange"'::regclass
  ) THEN
    ALTER TABLE "BloggerNameChange" RENAME CONSTRAINT "BloggerNameChange_reviewer_fkey" TO "BloggerNameChange_reviewedById_fkey";
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BloggerProfile_user_fkey'
      AND conrelid = '"BloggerProfile"'::regclass
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'BloggerProfile_userId_fkey'
      AND conrelid = '"BloggerProfile"'::regclass
  ) THEN
    ALTER TABLE "BloggerProfile" RENAME CONSTRAINT "BloggerProfile_user_fkey" TO "BloggerProfile_userId_fkey";
  END IF;
END $$;
