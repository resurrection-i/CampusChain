USE campus_market;

-- 清空所有表数据
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE messages;
TRUNCATE TABLE conversations;
TRUNCATE TABLE disputes;
TRUNCATE TABLE reviews;
TRUNCATE TABLE transactions;
TRUNCATE TABLE products_cache;

SET FOREIGN_KEY_CHECKS = 1;

SELECT '✅ 数据已清空' as status;
