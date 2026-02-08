/*
 Navicat Premium Data Transfer

 Source Server         : mysql8
 Source Server Type    : MySQL
 Source Server Version : 80036
 Source Host           : localhost:3306
 Source Schema         : campus_market

 Target Server Type    : MySQL
 Target Server Version : 80036
 File Encoding         : 65001

 Date: 20/01/2026 19:56:53
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for account_recovery_requests
-- ----------------------------
DROP TABLE IF EXISTS `account_recovery_requests`;
CREATE TABLE `account_recovery_requests`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Recovery request ID',
  `old_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Old wallet address',
  `new_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'New wallet address',
  `recovery_email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Recovery email',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Recovery reason',
  `status` enum('pending','approved','rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'pending' COMMENT 'Request status',
  `verification_code` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Email verification code',
  `code_expires_at` timestamp NULL DEFAULT NULL COMMENT 'Code expiration time',
  `approved_by` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Admin who approved',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Request time',
  `processed_at` timestamp NULL DEFAULT NULL COMMENT 'Processing time',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_old_address`(`old_address` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  CONSTRAINT `account_recovery_requests_ibfk_1` FOREIGN KEY (`old_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Account recovery requests' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of account_recovery_requests
-- ----------------------------

-- ----------------------------
-- Table structure for conversations
-- ----------------------------
DROP TABLE IF EXISTS `conversations`;
CREATE TABLE `conversations`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NULL DEFAULT NULL,
  `buyer_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `seller_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `last_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `last_message_at` timestamp NULL DEFAULT NULL,
  `buyer_unread` int NULL DEFAULT 0,
  `seller_unread` int NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `unique_conversation`(`product_id` ASC, `buyer_address` ASC, `seller_address` ASC) USING BTREE,
  INDEX `idx_buyer`(`buyer_address` ASC) USING BTREE,
  INDEX `idx_seller`(`seller_address` ASC) USING BTREE,
  INDEX `idx_product`(`product_id` ASC) USING BTREE,
  INDEX `idx_updated`(`updated_at` ASC) USING BTREE,
  CONSTRAINT `conversations_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products_cache` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `conversations_ibfk_2` FOREIGN KEY (`buyer_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `conversations_ibfk_3` FOREIGN KEY (`seller_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 24 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of conversations
-- ----------------------------
INSERT INTO `conversations` VALUES (4, 273, '0x13dc6666e884cefecdac75746ef2a664ecd4e966', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '可以的！', '2026-01-06 21:40:57', 0, 0, '2026-01-06 21:39:47', '2026-01-06 21:40:58');
INSERT INTO `conversations` VALUES (5, 273, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', '2026-01-07 00:12:55', 0, 0, '2026-01-06 22:36:45', '2026-01-07 00:17:03');
INSERT INTO `conversations` VALUES (6, 270, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '你好，我已经购买了你的商品\"苹果14pm手机壳\"，请确认并安排交易。', '2026-01-07 00:13:59', 0, 0, '2026-01-07 00:13:59', '2026-01-07 00:14:58');
INSERT INTO `conversations` VALUES (7, 272, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '你好，我已经购买了你的商品\"晾衣架挂钩学生宿舍神器晾衣服挂架寝室床边挂衣杆上铺床头\"，请确认并安排交易。', '2026-01-07 00:16:48', 0, 0, '2026-01-07 00:16:48', '2026-01-07 00:17:02');
INSERT INTO `conversations` VALUES (8, 269, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '你好，我已经购买了你的商品\"俄罗斯进口Aleenka爱莲巧饼干夹心巧克力\"，请确认并安排交易。', '2026-01-07 10:59:21', 0, 2, '2026-01-07 10:59:10', '2026-01-07 10:59:21');
INSERT INTO `conversations` VALUES (10, 275, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '你好，我已经购买了你的商品\"棉麻懒人沙发\"，请确认并安排交易。', '2026-01-19 18:12:22', 0, 0, '2026-01-19 18:11:47', '2026-01-19 18:12:27');
INSERT INTO `conversations` VALUES (11, 276, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '你好，我已经购买了你的商品\"蜡笔小新大电影电影票\"，请确认并安排交易。', '2026-01-19 18:15:09', 0, 1, '2026-01-19 18:15:09', '2026-01-19 18:15:09');
INSERT INTO `conversations` VALUES (12, 277, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '你好，我已经购买了你的商品\"WEYA滑雪护脸磁吸面罩男女款口罩\"，请确认并安排交易。', '2026-01-19 18:19:35', 0, 1, '2026-01-19 18:19:35', '2026-01-19 18:19:35');
INSERT INTO `conversations` VALUES (14, 278, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '你好，我已经购买了你的商品\"百诺精灵系列专业摄影肩包\"，请确认并安排交易。', '2026-01-19 18:30:27', 0, 1, '2026-01-19 18:30:27', '2026-01-19 18:30:27');
INSERT INTO `conversations` VALUES (16, 279, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '你好，我已经购买了你的商品\"蟹棒\"，请确认并安排交易。', '2026-01-19 18:38:44', 0, 1, '2026-01-19 18:38:44', '2026-01-19 18:38:44');
INSERT INTO `conversations` VALUES (18, 280, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '你好，我已经购买了你的商品\"【送可可杯】西班牙原装进口ColaCao可可粉*冲饮热巧克力固体饮料\"，请确认并安排交易。', '2026-01-19 18:46:19', 0, 1, '2026-01-19 18:46:19', '2026-01-19 18:46:19');
INSERT INTO `conversations` VALUES (20, 281, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '你好，我已经购买了你的商品\"uyiku烟酰胺马来西亚甘油物以可秋冬滋润保湿补水130ml\"，请确认并安排交易。', '2026-01-19 19:19:36', 0, 1, '2026-01-19 19:19:36', '2026-01-19 19:19:36');
INSERT INTO `conversations` VALUES (22, 282, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '你好，我已经购买了你的商品\"【全新】Chat Rabbit智能时间管理器NJWJ031\"，请确认并安排交易。', '2026-01-19 19:40:23', 0, 1, '2026-01-19 19:40:23', '2026-01-19 19:40:23');

-- ----------------------------
-- Table structure for dispute_actions
-- ----------------------------
DROP TABLE IF EXISTS `dispute_actions`;
CREATE TABLE `dispute_actions`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Action ID',
  `dispute_id` int NOT NULL COMMENT 'Dispute ID',
  `actor_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Actor address',
  `actor_role` enum('buyer','seller','admin','system') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Actor role',
  `action_type` enum('created','viewed','proposed_solution','accepted_solution','rejected_solution','escalated','cancelled','resolved','message_sent') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Action type',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Action content/message',
  `related_solution_id` int NULL DEFAULT NULL COMMENT 'Related solution ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Action time',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_dispute`(`dispute_id` ASC) USING BTREE,
  INDEX `idx_actor`(`actor_address` ASC) USING BTREE,
  CONSTRAINT `dispute_actions_ibfk_1` FOREIGN KEY (`dispute_id`) REFERENCES `disputes` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `dispute_actions_ibfk_2` FOREIGN KEY (`actor_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 28 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Dispute action history' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dispute_actions
-- ----------------------------
INSERT INTO `dispute_actions` VALUES (1, 3, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', 'message_sent', '对方不让你退货吗？\n', NULL, '2026-01-05 18:33:45');
INSERT INTO `dispute_actions` VALUES (2, 3, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'buyer', 'message_sent', '你没收到消息吗', NULL, '2026-01-05 18:46:04');
INSERT INTO `dispute_actions` VALUES (3, 3, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'seller', 'message_sent', '那好吧，晚上见面退还给我', NULL, '2026-01-05 18:56:07');
INSERT INTO `dispute_actions` VALUES (4, 3, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'buyer', 'proposed_solution', '提出退货退款方案', NULL, '2026-01-05 20:58:50');
INSERT INTO `dispute_actions` VALUES (5, 3, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'buyer', 'proposed_solution', '提出退货退款方案', NULL, '2026-01-05 20:58:52');
INSERT INTO `dispute_actions` VALUES (6, 3, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'seller', 'accepted_solution', '接受了解决方案', 2, '2026-01-06 10:51:43');
INSERT INTO `dispute_actions` VALUES (7, 6, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 'seller', 'message_sent', '买家脾气这么差，我不要卖给你了', NULL, '2026-01-07 00:18:21');
INSERT INTO `dispute_actions` VALUES (8, 6, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 'buyer', 'message_sent', '不行啊，那我脾气好点吧', NULL, '2026-01-07 00:18:42');
INSERT INTO `dispute_actions` VALUES (9, 6, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-07 00:30:31');
INSERT INTO `dispute_actions` VALUES (10, 5, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', 'message_sent', '怎么回事呢？\n', NULL, '2026-01-07 00:41:30');
INSERT INTO `dispute_actions` VALUES (11, 5, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', 'message_sent', '怎么回事呢？\n', NULL, '2026-01-07 10:57:17');
INSERT INTO `dispute_actions` VALUES (12, 7, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', 'message_sent', '怎么回事呢？', NULL, '2026-01-07 11:00:54');
INSERT INTO `dispute_actions` VALUES (13, 7, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-07 11:02:03');
INSERT INTO `dispute_actions` VALUES (14, 8, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'seller', 'message_sent', '你想怎么处理？', NULL, '2026-01-19 18:15:54');
INSERT INTO `dispute_actions` VALUES (15, 8, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'seller', 'proposed_solution', '提出部分退款方案', NULL, '2026-01-19 18:16:10');
INSERT INTO `dispute_actions` VALUES (16, 8, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'buyer', 'message_sent', '那好吧', NULL, '2026-01-19 18:16:31');
INSERT INTO `dispute_actions` VALUES (17, 8, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'buyer', 'accepted_solution', '接受了解决方案', 3, '2026-01-19 18:17:24');
INSERT INTO `dispute_actions` VALUES (18, 9, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', 'message_sent', '你想干嘛！', NULL, '2026-01-19 18:20:18');
INSERT INTO `dispute_actions` VALUES (19, 9, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'seller', 'escalated', '申请平台介入', NULL, '2026-01-19 18:20:31');
INSERT INTO `dispute_actions` VALUES (20, 9, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', 'message_sent', '怎么了！\n', NULL, '2026-01-19 18:20:47');
INSERT INTO `dispute_actions` VALUES (21, 9, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', 'message_sent', '他无缘无故进行纠纷申请', NULL, '2026-01-19 18:21:06');
INSERT INTO `dispute_actions` VALUES (22, 9, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'seller', 'message_sent', '你脾气太坏了\n', NULL, '2026-01-19 18:21:15');
INSERT INTO `dispute_actions` VALUES (23, 10, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-19 18:30:53');
INSERT INTO `dispute_actions` VALUES (24, 11, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-19 18:39:16');
INSERT INTO `dispute_actions` VALUES (25, 12, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-19 18:46:39');
INSERT INTO `dispute_actions` VALUES (26, 13, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-19 19:24:24');
INSERT INTO `dispute_actions` VALUES (27, 14, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'buyer', 'escalated', '申请平台介入', NULL, '2026-01-19 19:40:41');

-- ----------------------------
-- Table structure for dispute_messages
-- ----------------------------
DROP TABLE IF EXISTS `dispute_messages`;
CREATE TABLE `dispute_messages`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Message ID',
  `dispute_id` int NOT NULL COMMENT 'Dispute ID',
  `sender_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Sender address',
  `sender_role` enum('buyer','seller','admin') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Sender role',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Message content',
  `attachments` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Attachment URLs (JSON array)',
  `is_read` tinyint(1) NULL DEFAULT 0 COMMENT 'Whether read',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Send time',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_dispute`(`dispute_id` ASC) USING BTREE,
  INDEX `idx_sender`(`sender_address` ASC) USING BTREE,
  CONSTRAINT `dispute_messages_ibfk_1` FOREIGN KEY (`dispute_id`) REFERENCES `disputes` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `dispute_messages_ibfk_2` FOREIGN KEY (`sender_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Dispute negotiation messages' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dispute_messages
-- ----------------------------
INSERT INTO `dispute_messages` VALUES (1, 3, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', '对方不让你退货吗？\n', NULL, 0, '2026-01-05 18:33:45');
INSERT INTO `dispute_messages` VALUES (2, 3, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'buyer', '你没收到消息吗', NULL, 0, '2026-01-05 18:46:04');
INSERT INTO `dispute_messages` VALUES (3, 3, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'seller', '那好吧，晚上见面退还给我', NULL, 0, '2026-01-05 18:56:07');
INSERT INTO `dispute_messages` VALUES (4, 6, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 'seller', '买家脾气这么差，我不要卖给你了', NULL, 0, '2026-01-07 00:18:21');
INSERT INTO `dispute_messages` VALUES (5, 6, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 'buyer', '不行啊，那我脾气好点吧', NULL, 0, '2026-01-07 00:18:42');
INSERT INTO `dispute_messages` VALUES (6, 5, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', '怎么回事呢？\n', NULL, 0, '2026-01-07 00:41:30');
INSERT INTO `dispute_messages` VALUES (7, 5, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', '怎么回事呢？\n', NULL, 0, '2026-01-07 10:57:17');
INSERT INTO `dispute_messages` VALUES (8, 7, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', '怎么回事呢？', NULL, 0, '2026-01-07 11:00:54');
INSERT INTO `dispute_messages` VALUES (9, 8, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'seller', '你想怎么处理？', NULL, 0, '2026-01-19 18:15:54');
INSERT INTO `dispute_messages` VALUES (10, 8, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'buyer', '那好吧', NULL, 0, '2026-01-19 18:16:31');
INSERT INTO `dispute_messages` VALUES (11, 9, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', '你想干嘛！', NULL, 0, '2026-01-19 18:20:18');
INSERT INTO `dispute_messages` VALUES (12, 9, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 'admin', '怎么了！\n', NULL, 0, '2026-01-19 18:20:47');
INSERT INTO `dispute_messages` VALUES (13, 9, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'buyer', '他无缘无故进行纠纷申请', NULL, 0, '2026-01-19 18:21:06');
INSERT INTO `dispute_messages` VALUES (14, 9, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'seller', '你脾气太坏了\n', NULL, 0, '2026-01-19 18:21:15');

-- ----------------------------
-- Table structure for dispute_solutions
-- ----------------------------
DROP TABLE IF EXISTS `dispute_solutions`;
CREATE TABLE `dispute_solutions`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Solution ID',
  `dispute_id` int NOT NULL COMMENT 'Dispute ID',
  `proposer_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Proposer address',
  `solution_type` enum('refund_only','return_refund','partial_refund','resend','compensation','cancel') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Solution type',
  `amount` decimal(10, 2) NULL DEFAULT NULL COMMENT 'Refund/compensation amount',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Solution description',
  `status` enum('proposed','accepted','rejected','withdrawn') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'proposed' COMMENT 'Solution status',
  `responded_at` timestamp NULL DEFAULT NULL COMMENT 'Response time',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Proposal time',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_dispute`(`dispute_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `proposer_address`(`proposer_address` ASC) USING BTREE,
  CONSTRAINT `dispute_solutions_ibfk_1` FOREIGN KEY (`dispute_id`) REFERENCES `disputes` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `dispute_solutions_ibfk_2` FOREIGN KEY (`proposer_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Dispute solutions' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dispute_solutions
-- ----------------------------
INSERT INTO `dispute_solutions` VALUES (1, 3, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'return_refund', NULL, '明天中午十二点一食堂猪脚饭门口见', 'withdrawn', NULL, '2026-01-05 20:58:50');
INSERT INTO `dispute_solutions` VALUES (2, 3, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'return_refund', NULL, '明天中午十二点一食堂猪脚饭门口见', 'accepted', '2026-01-06 10:51:43', '2026-01-05 20:58:52');
INSERT INTO `dispute_solutions` VALUES (3, 8, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'partial_refund', 10.00, '买都买了', 'accepted', '2026-01-19 18:17:24', '2026-01-19 18:16:10');

-- ----------------------------
-- Table structure for disputes
-- ----------------------------
DROP TABLE IF EXISTS `disputes`;
CREATE TABLE `disputes`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '纠纷ID',
  `transaction_id` int NOT NULL COMMENT '交易ID',
  `initiator_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '发起人地址',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '纠纷原因',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Detailed description',
  `evidence_urls` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '证据URLs(JSON数组)',
  `status` enum('pending','negotiating','escalated','resolved','cancelled','rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'pending' COMMENT 'Dispute status',
  `resolution` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '处理结果',
  `winner_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '胜诉方地址',
  `resolved_by` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '处理人地址',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `resolved_at` timestamp NULL DEFAULT NULL COMMENT '解决时间',
  `negotiation_deadline` timestamp NULL DEFAULT NULL COMMENT 'Negotiation deadline (7 days)',
  `escalated_at` timestamp NULL DEFAULT NULL COMMENT 'Escalation time',
  `escalated_by` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'User who escalated',
  `respondent_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Respondent address (opposite party)',
  `current_solution_id` int NULL DEFAULT NULL COMMENT 'Current proposed solution ID',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_transaction`(`transaction_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `initiator_address`(`initiator_address` ASC) USING BTREE,
  CONSTRAINT `disputes_ibfk_1` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `disputes_ibfk_2` FOREIGN KEY (`initiator_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '纠纷表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of disputes
-- ----------------------------
INSERT INTO `disputes` VALUES (3, 31, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '商品质量问题', '很烂啊，都不能发出声音！', '[]', 'resolved', '双方协商一致：退货退款', NULL, NULL, '2026-01-05 17:28:54', '2026-01-06 10:51:43', NULL, NULL, NULL, NULL, 2);
INSERT INTO `disputes` VALUES (4, 32, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '商品与描述不符', '很差', '[]', 'cancelled', NULL, NULL, NULL, '2026-01-05 18:05:01', '2026-01-07 00:15:54', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `disputes` VALUES (5, 34, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '商品质量问题', '太差了，这个货不对板', '[]', 'resolved', '好', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-06 23:17:36', '2026-01-07 11:17:17', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `disputes` VALUES (6, 36, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '买家恶意退款', '买家很差的！', '[]', 'resolved', '无异议！', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-07 00:17:36', '2026-01-07 11:15:28', NULL, '2026-01-07 00:30:31', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', NULL, NULL);
INSERT INTO `disputes` VALUES (7, 37, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '商品质量问题', '见面没看出来这么差', '[]', 'escalated', NULL, NULL, NULL, '2026-01-07 10:59:38', NULL, NULL, '2026-01-07 11:02:03', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', NULL, NULL);
INSERT INTO `disputes` VALUES (8, 39, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '商品质量问题', '这个都被用过了！', '[]', 'resolved', '双方协商一致：部分退款', NULL, NULL, '2026-01-19 18:15:27', '2026-01-19 18:17:24', NULL, NULL, NULL, NULL, 3);
INSERT INTO `disputes` VALUES (9, 40, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '买家恶意退款', '这个买家人很差！\n', '[]', 'resolved', '1', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-19 18:19:58', '2026-01-19 18:21:28', NULL, '2026-01-19 18:20:31', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', NULL, NULL);
INSERT INTO `disputes` VALUES (10, 41, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '卖家未发货', '这个买家不好', '[]', 'resolved', '1', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-19 18:30:44', '2026-01-19 18:36:10', NULL, '2026-01-19 18:30:53', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', NULL, NULL);
INSERT INTO `disputes` VALUES (11, 42, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '商品质量问题', '不好', '[]', 'resolved', '好的！', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-19 18:39:04', '2026-01-19 18:39:36', NULL, '2026-01-19 18:39:16', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', NULL, NULL);
INSERT INTO `disputes` VALUES (12, 43, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '未收到货', '坏', '[]', 'resolved', '买家赢', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-19 18:46:30', '2026-01-19 19:17:16', NULL, '2026-01-19 18:46:39', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', NULL, NULL);
INSERT INTO `disputes` VALUES (13, 44, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '未收到货', '不会好', '[]', 'escalated', NULL, NULL, NULL, '2026-01-19 19:19:54', NULL, NULL, '2026-01-19 19:24:24', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', NULL, NULL);
INSERT INTO `disputes` VALUES (14, 45, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '未收到货', '11', '[]', 'resolved', '买家有理', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', '2026-01-19 19:40:33', '2026-01-19 19:40:58', NULL, '2026-01-19 19:40:41', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', NULL, NULL);

-- ----------------------------
-- Table structure for messages
-- ----------------------------
DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '消息ID',
  `conversation_id` int NULL DEFAULT NULL,
  `sender_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Sender address (system for system messages)',
  `receiver_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '接收者地址',
  `product_id` int NULL DEFAULT NULL COMMENT '关联商品ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '消息内容',
  `is_read` tinyint(1) NULL DEFAULT 0 COMMENT '是否已读',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `message_type` enum('user','system','dispute','transaction') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'user' COMMENT 'Message type',
  `related_id` int NULL DEFAULT NULL COMMENT 'Related dispute/transaction ID',
  `title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Message title (for system messages)',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_sender`(`sender_address` ASC) USING BTREE,
  INDEX `idx_receiver`(`receiver_address` ASC) USING BTREE,
  INDEX `idx_product`(`product_id` ASC) USING BTREE,
  INDEX `idx_conversation`(`conversation_id` ASC) USING BTREE,
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`sender_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`receiver_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `messages_ibfk_3` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 35 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '消息表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of messages
-- ----------------------------
INSERT INTO `messages` VALUES (12, 4, '0x13dc6666e884cefecdac75746ef2a664ecd4e966', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', 1, '2026-01-06 21:39:47', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (13, 4, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '0x13dc6666e884cefecdac75746ef2a664ecd4e966', 273, '还在的，亲，你需要吗？\n我这边可以再拍几张图片！', 1, '2026-01-06 21:40:22', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (14, 4, '0x13dc6666e884cefecdac75746ef2a664ecd4e966', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '可以的！', 1, '2026-01-06 21:40:57', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (15, 5, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', 1, '2026-01-06 22:36:45', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (16, 5, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', 1, '2026-01-06 22:59:43', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (17, 5, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', 1, '2026-01-06 23:00:01', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (18, 5, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', 1, '2026-01-07 00:12:29', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (19, 5, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 273, '你好，我对你的商品\"5斤大粗卷无芯卷纸\"感兴趣，请问还在吗？', 1, '2026-01-07 00:12:55', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (20, 6, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 270, '你好，我已经购买了你的商品\"苹果14pm手机壳\"，请确认并安排交易。', 1, '2026-01-07 00:13:59', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (21, 7, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 272, '你好，我已经购买了你的商品\"晾衣架挂钩学生宿舍神器晾衣服挂架寝室床边挂衣杆上铺床头\"，请确认并安排交易。', 1, '2026-01-07 00:16:48', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (22, 8, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 269, '你好，我对你的商品\"俄罗斯进口Aleenka爱莲巧饼干夹心巧克力\"感兴趣，请问还在吗？', 0, '2026-01-07 10:59:10', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (23, 8, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 269, '你好，我已经购买了你的商品\"俄罗斯进口Aleenka爱莲巧饼干夹心巧克力\"，请确认并安排交易。', 0, '2026-01-07 10:59:21', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (24, 10, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 275, '你好，我对你的商品\"棉麻懒人沙发\"感兴趣，请问还在吗？', 1, '2026-01-19 18:11:47', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (25, 10, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 275, '我想要', 1, '2026-01-19 18:11:59', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (26, 10, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 275, '当然可以！', 1, '2026-01-19 18:12:11', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (27, 10, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 275, '你好，我已经购买了你的商品\"棉麻懒人沙发\"，请确认并安排交易。', 1, '2026-01-19 18:12:22', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (28, 11, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 276, '你好，我已经购买了你的商品\"蜡笔小新大电影电影票\"，请确认并安排交易。', 0, '2026-01-19 18:15:09', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (29, 12, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 277, '你好，我已经购买了你的商品\"WEYA滑雪护脸磁吸面罩男女款口罩\"，请确认并安排交易。', 0, '2026-01-19 18:19:35', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (30, 14, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 278, '你好，我已经购买了你的商品\"百诺精灵系列专业摄影肩包\"，请确认并安排交易。', 0, '2026-01-19 18:30:27', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (31, 16, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 279, '你好，我已经购买了你的商品\"蟹棒\"，请确认并安排交易。', 0, '2026-01-19 18:38:44', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (32, 18, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 280, '你好，我已经购买了你的商品\"【送可可杯】西班牙原装进口ColaCao可可粉*冲饮热巧克力固体饮料\"，请确认并安排交易。', 0, '2026-01-19 18:46:19', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (33, 20, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 281, '你好，我已经购买了你的商品\"uyiku烟酰胺马来西亚甘油物以可秋冬滋润保湿补水130ml\"，请确认并安排交易。', 0, '2026-01-19 19:19:36', 'user', NULL, NULL);
INSERT INTO `messages` VALUES (34, 22, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 282, '你好，我已经购买了你的商品\"【全新】Chat Rabbit智能时间管理器NJWJ031\"，请确认并安排交易。', 0, '2026-01-19 19:40:23', 'user', NULL, NULL);

-- ----------------------------
-- Table structure for products_cache
-- ----------------------------
DROP TABLE IF EXISTS `products_cache`;
CREATE TABLE `products_cache`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `chain_id` int NULL DEFAULT NULL COMMENT '链上商品ID',
  `title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '商品标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '商品描述',
  `price` decimal(10, 2) NOT NULL COMMENT '价格',
  `seller_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '卖家地址',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '分类',
  `location` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '所在校区',
  `condition_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '成色',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'active',
  `ipfs_hash` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'IPFS哈希',
  `image_urls` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '图片URLs(JSON数组)',
  `views` int NULL DEFAULT 0 COMMENT '浏览次数',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_seller`(`seller_address` ASC) USING BTREE,
  INDEX `idx_category`(`category` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_created`(`created_at` ASC) USING BTREE,
  CONSTRAINT `products_cache_ibfk_1` FOREIGN KEY (`seller_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 283 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '商品缓存表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of products_cache
-- ----------------------------
INSERT INTO `products_cache` VALUES (258, 1, '魅族18s', '处理器：高通骁龙 888+，5 nm 制程，最高主频 3.0 GHz\n内存/闪存：LPDDR5（8 GB/12 GB）+ UFS 3.1（128 GB/256 GB）\n屏幕：6.2 英寸 2K+（3200 × 1440）Super AMOLED，120 Hz 刷新率，240 Hz 触控采样，HDR10+，局部峰值亮度 1300 nit\n后置相机：6400 万索尼 IMX682（主摄，ƒ/1.6，OIS）+ 1600 万超广角/微距 + 800 万长焦，支持 30 倍微距、超级夜景 4.0、AI 动态追拍\n前置相机：2000 万（三星 3T2，ƒ/2.2）\n电池/充电：4000 mAh，36 W mCharge 3.0 有线快充\n解锁：0.1 s 超声波屏下指纹 + AI 人脸识别\n网络：5G 双模、Wi-Fi 6E、蓝牙 5.2\n系统：Flyme 9.2（Android 11）\n机身：152.4 × 69.2 × 8.18 mm，162 g；配色渡海、踏雪、等风、独角兽 EVO\n其他：双扬声器、NFC、实时动态温控、游戏模式 5.0', 299.00, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'electronics', '东校区', '九成新', 'disputed', 'QmanNvbjE3Njc2MDUyODk1MjU=', '[\"http://localhost:5000/uploads/QmNzJmMDA3NTc1MTAyM2NjN2MyZGIxODhkN2Q0MThlYmMu\"]', 6, '2026-01-05 17:28:09', '2026-01-06 10:52:58');
INSERT INTO `products_cache` VALUES (259, 2, '魅族18s', '处理器：高通骁龙 888+，5 nm 制程，最高主频 3.0 GHz\n内存/闪存：LPDDR5（8 GB/12 GB）+ UFS 3.1（128 GB/256 GB）\n屏幕：6.2 英寸 2K+（3200 × 1440）Super AMOLED，120 Hz 刷新率，240 Hz 触控采样，HDR10+，局部峰值亮度 1300 nit\n后置相机：6400 万索尼 IMX682（主摄，ƒ/1.6，OIS）+ 1600 万超广角/微距 + 800 万长焦，支持 30 倍微距、超级夜景 4.0、AI 动态追拍\n前置相机：2000 万（三星 3T2，ƒ/2.2）\n电池/充电：4000 mAh，36 W mCharge 3.0 有线快充\n解锁：0.1 s 超声波屏下指纹 + AI 人脸识别\n网络：5G 双模、Wi-Fi 6E、蓝牙 5.2\n系统：Flyme 9.2（Android 11）\n机身：152.4 × 69.2 × 8.18 mm，162 g；配色渡海、踏雪、等风、独角兽 EVO\n其他：双扬声器、NFC、实时动态温控、游戏模式 5.0', 299.00, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'electronics', '东校区', '九成新', 'disputed', 'QmanNvbjE3Njc2MDc0Njg2NDQ=', '[\"http://localhost:5000/uploads/QmNzJmMDA3NTc1MTAyM2NjN2MyZGIxODhkN2Q0MThlYmMu\"]', 26, '2026-01-05 18:04:28', '2026-01-06 21:19:33');
INSERT INTO `products_cache` VALUES (260, 3, '整箱500g友臣肉松饼早餐食品正宗传统糕点休闲咸味面包办公室零食', '线下商超特别畅销的肉松饼，平均一个都要两块多了，本人特价处理！！！！\n\n【生产日期】近期\n【品牌】友臣\n【规格】箱装\n【生产厂家地址】福建省#泉州市具体地址见包装\n【保质期】180天\n【包装种类】袋装\n【成色】全新', 10.90, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'other', '东校区', '全新', 'active', 'QmanNvbjE3Njc2OTQ4NTQ1Njg=', '[\"http://localhost:5000/uploads/QmYjEyMjJjODY3MDZmNTczMTUzMDgxMzUzOGUxNDljN2Qu\"]', 5, '2026-01-06 18:20:54', '2026-01-19 19:37:04');
INSERT INTO `products_cache` VALUES (261, 4, 'Stussy抓绒羊毛大Logo冷帽针织帽', 'Size 均码 onesize 有弹性\n全新现货 付款即发 好价喜欢把握\n原价很高 巨折付款即发 真的帅搭配神器 秋冬必备款\n\n\n_随意鉴定欢迎比价售出后非真假问题不退。', 279.00, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'clothes', '西校区', '九成新', 'active', 'QmanNvbjE3Njc2OTUyNzc2NTc=', '[\"http://localhost:5000/uploads/QmMWM2Mzk3NWYyYWE5NmM5NDE5MzJlYjM0ZDdkNTljZWIu\"]', 4, '2026-01-06 18:27:57', '2026-01-07 00:42:16');
INSERT INTO `products_cache` VALUES (262, 5, '正品华为Watch GT6智能手表 蓝牙连接', '华为Watch GT6智能手表，全新未拆封，支持蓝牙连接、防水、心率检测、运动监测、睡眠监\n测等功能。全新未激活。', 250.00, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'electronics', '南校区', '全新', 'active', 'QmanNvbjE3Njc2OTcwODU3NzE=', '[\"http://localhost:5000/uploads/QmZDc0NTBlNDIwYzU0NGNjMmUxZmIyZmFiNWM1MTRjMjYu\"]', 0, '2026-01-06 18:58:05', '2026-01-06 18:58:05');
INSERT INTO `products_cache` VALUES (263, 6, '自用小米13 8+256g 骁龙8 Gen2处理器', '女生自用小米13 8+256g 骁龙8 Gen2处理器，成色如图，徕卡三摄，6.36英寸屏，账号已退，插卡即用。无拆修，无暗病，随便刷机还原升级。送数据线。有问题包退。喜欢私聊。', 800.00, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'electronics', '北校区', '九成新', 'active', 'QmanNvbjE3Njc2OTc1MjczOTU=', '[\"http://localhost:5000/uploads/QmMDA0NWQ1NmE2ODgzY2ViYjVkODVhODllNWMyODUzMDYu\"]', 4, '2026-01-06 19:05:27', '2026-01-06 20:27:44');
INSERT INTO `products_cache` VALUES (264, 7, '程序员教程(第5五版)张淑平清华大学出版社', '【世界上任何书籍都不能带给你好运，但是它们能让你悄悄成为你自己】', 18.88, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'books', '南校区', '九成新', 'active', 'QmanNvbjE3Njc3MDI0NTUxMzc=', '[\"http://localhost:5000/uploads/QmMzIxYTkwOTc3M2JmMzI3OGRlMmNmYzhlZTE3OTE5YWQu\"]', 2, '2026-01-06 20:27:35', '2026-01-06 20:27:39');
INSERT INTO `products_cache` VALUES (265, 8, '计算机网络基础与应用（微课版） 孟敬 人民邮电出版', '人民邮电出版社，正版二手书\n所售书籍基本为8~9成新左右，正版二手，都是本人使用的，不缺页不少页，会有使用痕迹、笔记数量随机、小瑕疵，不会影响使用', 10.00, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'books', '东校区', '八成新', 'active', 'QmanNvbjE3Njc3MDI2ODEyNDM=', '[\"http://localhost:5000/uploads/QmYzZjYjY0OGYzY2NiZWE5MThmMWI1NjMzMmIwMDk2NTUu\"]', 2, '2026-01-06 20:31:21', '2026-01-06 20:50:57');
INSERT INTO `products_cache` VALUES (266, 9, '热水袋', '热水袋，有拉链可以拆家来清洗。\n感兴趣的话私聊吧～', 15.00, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 'daily', '东校区', '九成新', 'active', 'QmanNvbjE3Njc3MDM4NDE0NDA=', '[\"http://localhost:5000/uploads/QmNzU4ODkwMjEyODAwZjgxYTQwYjc0OWE0OTk0ZDMzYjMu\"]', 0, '2026-01-06 20:50:41', '2026-01-06 20:50:41');
INSERT INTO `products_cache` VALUES (267, 10, '全新亏本包邮卖 钢丝跳绳全新健身跳绳', '总长2.8米左右，出口品质，有升级款及负重款，包括pvc和钢丝款，亏本卖，直接拍，亏本价格别还价，还价不回', 20.00, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'sports', '东校区', '全新', 'active', 'QmanNvbjE3Njc3MDM5ODkzNjU=', '[\"http://localhost:5000/uploads/QmNmZkNDIwNjIxNDc3N2I3YTliZmU4MTBjMTAyNTVhNjIu\"]', 0, '2026-01-06 20:53:09', '2026-01-06 20:53:09');
INSERT INTO `products_cache` VALUES (268, 11, '李宁957篮球', '李宁957篮球，全新正品，CBA系列，7号球，PU材质，适合室内外通用。吸湿防滑，手感极佳。现低价出售，有意者速联系。', 50.00, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 'sports', '东校区', '全新', 'active', 'QmanNvbjE3Njc3MDQ5OTY4ODU=', '[\"http://localhost:5000/uploads/QmMWMxMjM5MDE0MGUxYmMyNjkzOGUxNzRhNzVkNzNhMzEu\"]', 2, '2026-01-06 21:09:56', '2026-01-06 21:24:17');
INSERT INTO `products_cache` VALUES (269, 12, '俄罗斯进口Aleenka爱莲巧饼干夹心巧克力', '全新未拆封俄罗斯进口Aleenka爱莲巧饼干夹心巧克力，牛奶味，原装正品，日期新鲜，包装完好～\n适合送人或自己吃，数量有限', 30.00, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 'other', '西校区', '全新', 'disputed', 'QmanNvbjE3Njc3MDUyNDc1ODY=', '[\"http://localhost:5000/uploads/QmZmJiNWMwZWVjZTUzNTBjNTMwYjA0ZTVlMjc5MTBlM2Mu\",\"http://localhost:5000/uploads/QmZTI4OTU1NGVkNGEzMmY1YjRhYmM4NWUwNjAzZmU2NzEu\"]', 8, '2026-01-06 21:14:07', '2026-01-07 10:59:38');
INSERT INTO `products_cache` VALUES (270, 13, '苹果14pm手机壳', '5元苹果14pm手机壳，见面自提', 5.00, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 'daily', '西校区', '全新', 'completed', 'QmanNvbjE3Njc3MDU5OTcwMTg=', '[\"http://localhost:5000/uploads/QmNzY3ODU1ZWFkODI3NjJhMjhhMTYyZmM0NmFhMWFlMjMu\"]', 4, '2026-01-06 21:26:37', '2026-01-07 00:42:06');
INSERT INTO `products_cache` VALUES (271, 14, '绘画设计使用三件套', '一共三件套，带原装收纳盒。颜色齐全，适合绘画设计使用。笔头都能正常使用，颜色饱满持久。\n收纳盒干净整洁，分格设计合理，方便存放。适合学生、绘画爱好者使用。', 25.00, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 'other', '西校区', '九成新', 'disputed', 'QmanNvbjE3Njc3MDYyMDE5ODM=', '[\"http://localhost:5000/uploads/QmNmZkM2NkNjQyYWJkZmIxZjBlZDM1MzQ4OWE2Y2QyN2Uu\",\"http://localhost:5000/uploads/QmNTcwZTY5ODhiMTMwYTY4MDE0NGVmY2QyNzVlNTMzZGEu\",\"http://localhost:5000/uploads/QmZDM0M2ExNGY0N2FmZGY1ZGUxNzFmNGE0NDJkMGY1ZTgu\"]', 4, '2026-01-06 21:30:01', '2026-01-06 23:17:36');
INSERT INTO `products_cache` VALUES (272, 15, '晾衣架挂钩学生宿舍神器晾衣服挂架寝室床边挂衣杆上铺床头', '晾衣架挂钩学生宿舍神器晾衣服挂架寝室床边挂衣杆上铺床头收纳架.\n本人芝麻信用分极高，诚信买卖，请放心购买！\n', 8.50, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 'daily', '南校区', '九成新', 'disputed', 'QmanNvbjE3Njc3MDY0MTQwNzE=', '[\"http://localhost:5000/uploads/QmNGNlZjg2Zjg0NWY5ZDFhOTk3MjAyNjg2YzQ5Y2Y0ZDgu\",\"http://localhost:5000/uploads/QmMzM1MDQ4MTVkZWJlYmZlYmYzNGViYzUxNDM1MTMyYjQu\",\"http://localhost:5000/uploads/QmZTI4NmUzZGRiZmVmM2M2OWRhY2JiYTg1NzJmOTM3OWIu\"]', 2, '2026-01-06 21:33:34', '2026-01-07 00:17:36');
INSERT INTO `products_cache` VALUES (273, 16, '5斤大粗卷无芯卷纸', '5斤大粗卷无芯卷纸100%原生木浆云朵季卷纸家用卷纸学生宿舍好物', 15.99, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 'daily', '南校区', '全新', 'completed', 'QmanNvbjE3Njc3MDY1MzM3NTE=', '[\"http://localhost:5000/uploads/QmMDMzYzJhZDFmMzM4MmYyZjRmY2UyZDFhY2U3YzFiZTcu\"]', 52, '2026-01-06 21:35:33', '2026-01-07 00:16:41');
INSERT INTO `products_cache` VALUES (274, 17, '彪马，XL码，男女同款，正品', '彪马，XL码，男女同款，正品\n衣长69，肩宽45，袖长64，胸围94\n手工测量允许有2-3厘米误差哈\n\n有穿着痕迹，经历过水洗，大约七八成新，颜色没有图片那么艳丽，衣服上有些许污渍，洗不掉了，但不太明显\n\n二手商品售出不退不换，看好下单', 15.00, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 'clothes', '南校区', '九成新', 'active', 'QmanNvbjE3Njc3MDY3MTMxNjg=', '[\"http://localhost:5000/uploads/QmNzAyMzVhMTg4YTNmY2NmYWY5YzNmM2ExMzVkMWRkNDQu\",\"http://localhost:5000/uploads/QmOWIxMmU2ODUxOWU0OTk0MDVkMDQ0MzUxNDc3OTQyYmYu\",\"http://localhost:5000/uploads/QmOTEyOGRhMzJkM2YxMzY2NGIyZTdhMDcxOTlmZTEwNjgu\"]', 4, '2026-01-06 21:38:33', '2026-01-19 19:41:59');
INSERT INTO `products_cache` VALUES (275, 0, '棉麻懒人沙发', '棉麻懒人沙发套布套豆袋沙发套沙发外套可拆洗内胆套纯色制定\n\n品牌:奢嘉私\n型号:*\n风格:复古怀旧\n颜色分类:紫色', 29.90, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'daily', '东校区', '九成新', 'completed', 'QmanNvbjE3Njg4MTc0ODM1ODE=', '[\"http://localhost:5000/uploads/QmNDZhYTczZDRjMWFiNGVmMzExYzRlODkxMmRhMTI2NzEu\"]', 8, '2026-01-19 18:11:23', '2026-01-19 18:13:26');
INSERT INTO `products_cache` VALUES (276, 1, '蜡笔小新大电影电影票', '便宜出蜡笔小新大电影电影票', 20.00, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'other', '东校区', '全新', 'disputed', 'QmanNvbjE3Njg4MTc2OTg1Nzg=', '[\"http://localhost:5000/uploads/Qmd29yazEucG5nMTc2ODgxNzY2NDY2Ng==\"]', 2, '2026-01-19 18:14:58', '2026-01-19 18:15:27');
INSERT INTO `products_cache` VALUES (277, 2, 'WEYA滑雪护脸磁吸面罩男女款口罩', 'WEYA滑雪护脸磁吸面罩男女款口罩式防冻头套防风防寒保暖透气脸罩\n\nWEYA滑雪护脸磁吸面罩', 88.00, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'clothes', '东校区', '全新', 'disputed', 'QmanNvbjE3Njg4MTc5Njc1NjA=', '[\"http://localhost:5000/uploads/QmMGNlMTYzM2UwYjgxNDJlYTQ3YzkwMTlhNzkzNGIyMjcu\"]', 2, '2026-01-19 18:19:27', '2026-01-19 18:19:58');
INSERT INTO `products_cache` VALUES (278, 3, '百诺精灵系列专业摄影肩包', '百诺精灵系列专业摄影肩包，smart20实物拍摄，全新没使用过的，不议价！\n正品保证，', 95.00, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'other', '东校区', '九成新', 'disputed', 'QmanNvbjE3Njg4MTg2MTYzMjI=', '[\"http://localhost:5000/uploads/QmM2Y5MzhlMWVmMDQxMGE2OTg0ZjM4ODA3M2M1ODVhMjUu\"]', 4, '2026-01-19 18:30:16', '2026-01-19 19:32:41');
INSERT INTO `products_cache` VALUES (279, 4, '蟹棒', '蟹棒3元一袋\n感兴趣的话点“我想要”和我私聊吧', 5.00, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'other', '东校区', '九成新', 'disputed', 'QmanNvbjE3Njg4MTkxMTMyNjU=', '[\"http://localhost:5000/uploads/QmZTNhZDJmNDc5NGMyMjFjNDFkZjhiYmUyNWUyY2U5ZDYu\"]', 2, '2026-01-19 18:38:33', '2026-01-19 18:39:04');
INSERT INTO `products_cache` VALUES (280, 5, '【送可可杯】西班牙原装进口ColaCao可可粉*冲饮热巧克力固体饮料', '【送可可杯】西班牙原装进口ColaCao可可粉*冲饮热巧克力固体饮料', 20.00, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'other', '东校区', '全新', 'disputed', 'QmanNvbjE3Njg4MTk1NjMzODI=', '[\"http://localhost:5000/uploads/QmMmMzNWMyZWM2ZDhmZTdjZGIzMTVkYmM1NWM3ZTUxZDEu\"]', 2, '2026-01-19 18:46:03', '2026-01-19 18:46:30');
INSERT INTO `products_cache` VALUES (281, 6, 'uyiku烟酰胺马来西亚甘油物以可秋冬滋润保湿补水130ml', 'uyiku物以可 是一家做外贸出口的品牌，产地在中国，生产的东西主要销往日本。', 7.90, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 'other', '东校区', '九成新', 'disputed', 'QmanNvbjE3Njg4MjE1NjU4ODM=', '[\"http://localhost:5000/uploads/QmNmQ1ODk2YWU3NDRkMGVkOTE4NjFmOTBlZTM0NmNhY2Qu\"]', 2, '2026-01-19 19:19:25', '2026-01-19 19:19:54');
INSERT INTO `products_cache` VALUES (282, 7, '【全新】Chat Rabbit智能时间管理器NJWJ031', '120分钟正倒计时，远程日程管理，时间银行，AI语音对话\n规格:极简白 NJWJ031\n\n关注我，小米全生态产品，货真价实，细节官店了解，合适直接拍下即可', 20.00, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 'daily', '东校区', '九成新', 'disputed', 'QmanNvbjE3Njg4MjIyMjIwODI=', '[\"http://localhost:5000/uploads/QmN2IzZjFiYmY3NDg4NDFhMjE1Nzc1MjgxY2UwNmVhMWUu\"]', 8, '2026-01-19 19:30:22', '2026-01-19 19:40:33');

-- ----------------------------
-- Table structure for reviews
-- ----------------------------
DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '评价ID',
  `transaction_id` int NOT NULL COMMENT '交易ID',
  `reviewer_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '评价人地址',
  `reviewee_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '被评价人地址',
  `rating` tinyint NOT NULL COMMENT '评分(1-5)',
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '评价内容',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_transaction`(`transaction_id` ASC) USING BTREE,
  INDEX `idx_reviewee`(`reviewee_address` ASC) USING BTREE,
  INDEX `reviewer_address`(`reviewer_address` ASC) USING BTREE,
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`reviewer_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `reviews_ibfk_3` FOREIGN KEY (`reviewee_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '评价表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of reviews
-- ----------------------------

-- ----------------------------
-- Table structure for transactions
-- ----------------------------
DROP TABLE IF EXISTS `transactions`;
CREATE TABLE `transactions`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '交易ID',
  `chain_tx_id` int NULL DEFAULT NULL COMMENT '链上交易ID',
  `product_id` int NOT NULL COMMENT '商品ID',
  `buyer_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '买家地址',
  `seller_address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '卖家地址',
  `amount` decimal(10, 2) NOT NULL COMMENT '交易金额',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'pending',
  `tx_hash` varchar(66) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '区块链交易哈希',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `shipped_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL COMMENT '完成时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_buyer`(`buyer_address` ASC) USING BTREE,
  INDEX `idx_seller`(`seller_address` ASC) USING BTREE,
  INDEX `idx_product`(`product_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products_cache` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `transactions_ibfk_2` FOREIGN KEY (`buyer_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `transactions_ibfk_3` FOREIGN KEY (`seller_address`) REFERENCES `users` (`address`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 46 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '交易记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of transactions
-- ----------------------------
INSERT INTO `transactions` VALUES (31, NULL, 258, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 299.00, 'completed', '0x97845545552f7ebbf9bf5df80e0116349944293c8112d3628d0b599e41300632', '2026-01-05 17:28:32', NULL, '2026-01-06 10:51:43');
INSERT INTO `transactions` VALUES (32, 2, 259, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 299.00, 'pending', '0xb1133dcff68437706f1dae59a8a231ecb86d30b6f968b4c03b1eb667300084e7', '2026-01-05 18:04:47', NULL, NULL);
INSERT INTO `transactions` VALUES (33, NULL, 273, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 15.99, 'completed', NULL, '2026-01-06 22:35:04', '2026-01-07 00:11:37', '2026-01-07 00:11:56');
INSERT INTO `transactions` VALUES (34, NULL, 271, '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 25.00, 'completed', NULL, '2026-01-06 22:35:56', NULL, '2026-01-07 11:17:17');
INSERT INTO `transactions` VALUES (35, NULL, 270, '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 5.00, 'completed', NULL, '2026-01-07 00:13:59', '2026-01-07 00:15:25', '2026-01-07 00:15:32');
INSERT INTO `transactions` VALUES (36, NULL, 272, '0x90F79bf6EB2c4f870365E785982E1f101E93b906', '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 8.50, 'completed', NULL, '2026-01-07 00:16:48', NULL, '2026-01-07 11:15:28');
INSERT INTO `transactions` VALUES (37, NULL, 269, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0x90F79bf6EB2c4f870365E785982E1f101E93b906', 30.00, 'disputed', NULL, '2026-01-07 10:59:21', NULL, NULL);
INSERT INTO `transactions` VALUES (38, 0, 275, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 29.90, 'completed', '0x9966b760e16020822d42d3b6a75c68410c825730068bd892b26dacbfecb7d804', '2026-01-19 18:12:22', '2026-01-19 18:13:05', '2026-01-19 18:13:26');
INSERT INTO `transactions` VALUES (39, 1, 276, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 20.00, 'completed', '0x12c26ce4d5ecedf6770a9740f97f47474243b42a0219cbac1b8cb5c1a94591a9', '2026-01-19 18:15:09', NULL, '2026-01-19 18:17:24');
INSERT INTO `transactions` VALUES (40, 2, 277, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 88.00, 'completed', '0x2c0804c20c67da45a2c2c38148dcbc2cce8bfd7eead968392987f86e7914ba79', '2026-01-19 18:19:35', NULL, '2026-01-19 18:21:28');
INSERT INTO `transactions` VALUES (41, 3, 278, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 95.00, 'completed', '0xeab20b5fe190c3fd1d59524ee0f5ea5ce260980576b404b44c5a95a1ee14e602', '2026-01-19 18:30:27', NULL, '2026-01-19 18:36:10');
INSERT INTO `transactions` VALUES (42, 4, 279, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 5.00, 'completed', '0x5fd3dd84d26ed125712c7441c6e7a0470552ef577d1e3d2dff9ae11ce4d8af8a', '2026-01-19 18:38:44', NULL, '2026-01-19 18:39:36');
INSERT INTO `transactions` VALUES (43, 5, 280, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 20.00, 'completed', '0xa31cb06f6892bcd5d1b92275df6cb3f164e222e4dc3c222b41a4f341232a86e7', '2026-01-19 18:46:19', NULL, '2026-01-19 19:17:16');
INSERT INTO `transactions` VALUES (44, 6, 281, '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 7.90, 'disputed', '0xc8f1b9ae9010ba5dfc9eb7ddb25f4eef0dfbbdc4997bd2484b30c0a19ab40ee5', '2026-01-19 19:19:36', NULL, NULL);
INSERT INTO `transactions` VALUES (45, 7, 282, '0xa0ee7a142d267c1f36714e4a8f75612f20a79720', '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 20.00, 'completed', '0x1af735f0993e8cebf1d34c5cad2c1b222f2ce80ba353f2d3a7315aee9ed5f0dd', '2026-01-19 19:40:23', NULL, '2026-01-19 19:40:58');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `address` varchar(42) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '钱包地址',
  `role` tinyint NULL DEFAULT 0 COMMENT '用户角色: 0-普通用户, 1-认证用户, 2-管理员',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '校园邮箱',
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '昵称',
  `avatar_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '头像URL',
  `reputation` int NULL DEFAULT 100 COMMENT '信誉积分',
  `total_sales` int NULL DEFAULT 0 COMMENT '总销售数',
  `total_purchases` int NULL DEFAULT 0 COMMENT '总购买数',
  `is_verified` tinyint(1) NULL DEFAULT 0 COMMENT '是否已认证',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `account_status` enum('incomplete','active','suspended') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'incomplete' COMMENT 'Account status',
  `registration_completed` tinyint(1) NULL DEFAULT 0 COMMENT 'Whether registration is completed',
  `recovery_email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Recovery email for account recovery',
  `last_login` timestamp NULL DEFAULT NULL COMMENT 'Last login time',
  `email_verified` tinyint(1) NULL DEFAULT 0 COMMENT 'Whether email is verified',
  `verification_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Email verification token',
  `token_expires_at` timestamp NULL DEFAULT NULL COMMENT 'Token expiration time',
  PRIMARY KEY (`address`) USING BTREE,
  INDEX `idx_role`(`role` ASC) USING BTREE,
  INDEX `idx_email`(`email` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000001', 0, 'user1@campus.edu.cn', '计算机学院-小张', NULL, 65, 0, 0, 0, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000002', 0, 'user2@campus.edu.cn', '经管学院-李明', NULL, 93, 0, 0, 1, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000003', 0, 'user3@campus.edu.cn', '外语学院-王芳', NULL, 89, 0, 0, 1, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000004', 0, 'user4@campus.edu.cn', '机械学院-刘强', NULL, 100, 0, 0, 1, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000005', 0, 'user5@campus.edu.cn', '数学学院-陈静', NULL, 74, 0, 0, 0, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000006', 0, 'user6@campus.edu.cn', '物理学院-赵伟', NULL, 71, 0, 0, 0, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000007', 0, 'user7@campus.edu.cn', '化学学院-孙丽', NULL, 80, 0, 0, 0, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000008', 0, 'user8@campus.edu.cn', '生物学院-周杰', NULL, 90, 0, 0, 1, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x0000000000000000000000000000000000000009', 0, 'user9@campus.edu.cn', '文学院-吴敏', NULL, 77, 0, 0, 0, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x000000000000000000000000000000000000000a', 0, 'user10@campus.edu.cn', '法学院-郑浩', NULL, 69, 0, 0, 0, '2025-12-27 18:55:01', '2025-12-27 18:55:01', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x13dc6666e884cefecdac75746ef2a664ecd4e966', 0, NULL, '牛肉炒饭', NULL, 100, 0, 0, 0, '2026-01-05 16:55:46', '2026-01-06 21:39:25', 'incomplete', 0, NULL, '2026-01-06 21:05:54', 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65', 0, NULL, '赵同学', NULL, 100, 0, 0, 0, '2025-12-26 12:28:41', '2025-12-26 12:28:41', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f', 1, '1234567890@qq.com', '鸡腿饭', NULL, 100, 1, 1, 0, '2025-12-27 18:41:29', '2026-01-16 12:48:15', 'active', 1, '1234567@qq.com', '2026-01-16 12:48:15', 1, NULL, NULL);
INSERT INTO `users` VALUES ('0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 1, 'li@test-university.edu', '李同学', NULL, 100, 1, 0, 1, '2025-12-26 12:28:41', '2026-01-07 10:58:53', 'incomplete', 0, NULL, '2026-01-07 10:58:53', 0, NULL, NULL);
INSERT INTO `users` VALUES ('0x70997970C51812dc3A010C7d01b50e0d17dc79C8', 1, 'buyer@test.edu', '烧鸭饭', NULL, 100, 0, 1, 1, '2025-12-26 12:28:41', '2026-01-19 18:13:26', 'active', 1, 'buyer_backup@test.com', '2026-01-19 18:05:38', 1, NULL, NULL);
INSERT INTO `users` VALUES ('0x90F79bf6EB2c4f870365E785982E1f101E93b906', 0, NULL, '王同学', NULL, 100, 1, 0, 0, '2025-12-26 12:28:41', '2026-01-07 00:18:29', 'incomplete', 0, NULL, '2026-01-07 00:18:29', 0, NULL, NULL);
INSERT INTO `users` VALUES ('0xa0ee7a142d267c1f36714e4a8f75612f20a79720', 1, '12345678@qq.com', '猪脚饭', NULL, 100, 1, 2, 0, '2026-01-01 15:44:11', '2026-01-19 18:13:26', 'active', 1, '12345678@qq.com', '2026-01-19 18:03:24', 1, NULL, NULL);
INSERT INTO `users` VALUES ('0xcdd5a068b11f9c653f98363fa2739e7f1255b791', 0, NULL, '用户0xcdd5', NULL, 100, 0, 0, 0, '2026-01-19 18:05:25', '2026-01-19 18:05:25', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);
INSERT INTO `users` VALUES ('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 2, 'admin@campus-market.com', '蛋炒饭', NULL, 100, 0, 0, 1, '2025-12-26 12:28:41', '2026-01-19 18:05:55', 'active', 1, 'admin@campus-market.com', '2026-01-19 18:05:55', 1, NULL, NULL);
INSERT INTO `users` VALUES ('o', 0, NULL, '用户o', NULL, 100, 0, 0, 0, '2026-01-06 15:48:09', '2026-01-06 15:48:09', 'incomplete', 0, NULL, NULL, 0, NULL, NULL);

SET FOREIGN_KEY_CHECKS = 1;
