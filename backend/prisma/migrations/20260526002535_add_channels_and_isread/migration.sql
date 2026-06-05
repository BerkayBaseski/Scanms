-- AlterTable
ALTER TABLE `announcements` ADD COLUMN `channels` JSON NULL;

-- AlterTable
ALTER TABLE `notifications` ADD COLUMN `is_read` BOOLEAN NOT NULL DEFAULT false;
