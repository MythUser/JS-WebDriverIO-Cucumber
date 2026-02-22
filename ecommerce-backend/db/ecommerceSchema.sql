-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: ecommerce_demo
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `addresses`
--

DROP TABLE IF EXISTS `addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `line1` varchar(255) NOT NULL,
  `line2` varchar(255) DEFAULT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `postal_code` varchar(20) NOT NULL,
  `country` varchar(100) DEFAULT 'India',
  `phone` varchar(20) DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addresses`
--

LOCK TABLES `addresses` WRITE;
/*!40000 ALTER TABLE `addresses` DISABLE KEYS */;
/*!40000 ALTER TABLE `addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `street` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `zip` varchar(20) DEFAULT NULL,
  `shipping_address_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `fk_orders_shipping_address` (`shipping_address_id`),
  CONSTRAINT `fk_orders_shipping_address` FOREIGN KEY (`shipping_address_id`) REFERENCES `addresses` (`id`) ON DELETE SET NULL,
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `stock` int DEFAULT '0',
  `category` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=146 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'Red Trouser','Cotton trousers',399.00,'https://picsum.photos/300/200?random=1',50,'Clothing'),(2,'Wireless Mouse','Ergonomic and long battery life',899.00,'https://picsum.photos/300/200?random=2',30,NULL),(3,'Bluetooth Speaker','Compact and loud',1499.00,'https://picsum.photos/300/200?random=3',20,NULL),(4,'Notebook','Hardcover A5 size',199.00,'https://picsum.photos/300/200?random=4',100,NULL),(5,'Running Shoes','Lightweight with cushioned sole',2999.00,'https://picsum.photos/300/200?random=5',25,NULL),(6,'Red T-Shirt','Comfortable cotton t-shirt',499.00,'https://picsum.photos/300/200?random=6',50,'Clothing'),(7,'Wireless Mouse','Ergonomic and long battery life',899.00,'https://picsum.photos/300/200?random=7',30,NULL),(8,'Bluetooth Speaker','Compact and loud',1499.00,'https://picsum.photos/300/200?random=8',20,NULL),(9,'Notebook','Hardcover A5 size',199.00,'https://picsum.photos/300/200?random=9',100,NULL),(10,'Running Shoes','Lightweight with cushioned sole',2999.00,'https://picsum.photos/300/200?random=10',25,NULL),(11,'Water Bottle','Insulated stainless steel bottle',349.00,'https://picsum.photos/300/200?random=11',75,NULL),(12,'Backpack','Spacious and stylish backpack',1199.00,'https://picsum.photos/300/200?random=12',40,NULL),(13,'Desk Lamp','LED lamp with brightness control',799.00,'https://picsum.photos/300/200?random=13',35,NULL),(14,'Yoga Mat','Non-slip exercise mat',699.00,'https://picsum.photos/300/200?random=14',50,NULL),(15,'Smart Watch','Fitness tracker and notifications',2499.00,'https://picsum.photos/300/200?random=15',15,NULL),(16,'Laptop Stand','Adjustable aluminum stand',999.00,'https://picsum.photos/300/200?random=16',22,NULL),(17,'Sunglasses','UV protection stylish eyewear',599.00,'https://picsum.photos/300/200?random=17',60,NULL),(18,'Phone Charger','Fast charging USB-C adapter',299.00,'https://picsum.photos/300/200?random=18',80,NULL),(19,'Gaming Headset','Surround sound with mic',1899.00,'https://picsum.photos/300/200?random=19',18,NULL),(20,'HD Webcam','1080p webcam for meetings',1399.00,'https://picsum.photos/300/200?random=20',20,NULL),(21,'Bluetooth Earbuds','Wireless and compact',1599.00,'https://picsum.photos/300/200?random=21',35,NULL),(22,'Portable Fan','USB rechargeable mini fan',349.00,'https://picsum.photos/300/200?random=22',45,'Electricals'),(23,'Digital Thermometer','Fast and accurate readings',499.00,'https://picsum.photos/300/200?random=23',55,NULL),(24,'Travel Pillow','Memory foam neck pillow',699.00,'https://picsum.photos/300/200?random=24',38,NULL),(25,'Notebook Cooler','USB powered laptop cooling pad',899.00,'https://picsum.photos/300/200?random=25',29,NULL),(26,'Wireless Mouse','Ergonomic and long battery life',899.00,'https://picsum.photos/300/200?random=26',30,'Electronics'),(27,'Bluetooth Speaker','Compact and loud',1499.00,'https://picsum.photos/300/200?random=27',20,'Electronics'),(28,'Smart Watch','Fitness tracker and notifications',2499.00,'https://picsum.photos/300/200?random=28',15,'Electronics'),(29,'Gaming Headset','Surround sound with mic',1899.00,'https://picsum.photos/300/200?random=29',18,'Electronics'),(30,'HD Webcam','1080p webcam for meetings',1399.00,'https://picsum.photos/300/200?random=30',20,'Electronics'),(31,'Bluetooth Earbuds','Wireless and compact',1599.00,'https://picsum.photos/300/200?random=31',35,'Electronics'),(32,'Portable Fan','USB rechargeable mini fan',349.00,'https://picsum.photos/300/200?random=32',45,'Electronics'),(33,'Digital Thermometer','Fast and accurate readings',499.00,'https://picsum.photos/300/200?random=33',55,'Electronics'),(34,'Notebook Cooler','USB powered laptop cooling pad',899.00,'https://picsum.photos/300/200?random=34',29,'Electronics'),(35,'Phone Charger','Fast charging USB-C adapter',299.00,'https://picsum.photos/300/200?random=35',80,'Electronics'),(36,'Tablet Stand','Universal adjustable stand',599.00,'https://picsum.photos/300/200?random=36',25,'Electronics'),(37,'Power Bank','10000mAh portable battery',999.00,'https://picsum.photos/300/200?random=37',40,'Electronics'),(38,'Laptop Sleeve','Cushioned and water-resistant',499.00,'https://picsum.photos/300/200?random=38',30,'Electronics'),(39,'Noise Cancelling Headphones','Over-ear comfort design',2999.00,'https://picsum.photos/300/200?random=39',20,'Electronics'),(40,'USB Hub','4-Port high-speed USB hub',399.00,'https://picsum.photos/300/200?random=40',35,'Electronics'),(41,'Wireless Keyboard','Compact and responsive',899.00,'https://picsum.photos/300/200?random=41',22,'Electronics'),(42,'VR Headset','Immersive gaming headset',4999.00,'https://picsum.photos/300/200?random=42',10,'Electronics'),(43,'Action Camera','Full HD waterproof camera',3499.00,'https://picsum.photos/300/200?random=43',12,'Electronics'),(44,'LED Strip Light','RGB remote-controlled strip',699.00,'https://picsum.photos/300/200?random=44',50,'Electronics'),(45,'Bluetooth Tracker','Find your keys easily',399.00,'https://picsum.photos/300/200?random=45',70,'Electronics'),(46,'Red T-Shirt','Comfortable cotton t-shirt',559.00,'https://picsum.photos/300/200?random=46',50,'Clothing'),(47,'Blue Jeans','Slim fit stretch jeans',1499.00,'https://picsum.photos/300/200?random=47',40,'Clothing'),(48,'Hoodie','Fleece-lined winter hoodie',1899.00,'https://picsum.photos/300/200?random=48',30,'Clothing'),(49,'Track Pants','Lightweight training pants',1299.00,'https://picsum.photos/300/200?random=49',35,'Clothing'),(50,'Cap','Adjustable cotton baseball cap',399.00,'https://picsum.photos/300/200?random=50',60,'Clothing'),(51,'Jacket','Waterproof windbreaker',2999.00,'https://picsum.photos/300/200?random=51',20,'Clothing'),(52,'Polo Shirt','Breathable golf polo',899.00,'https://picsum.photos/300/200?random=52',45,'Clothing'),(53,'Joggers','Cotton comfort joggers',1099.00,'https://picsum.photos/300/200?random=53',35,'Clothing'),(54,'Tank Top','Gym-friendly sleeveless shirt',499.00,'https://picsum.photos/300/200?random=54',25,'Clothing'),(55,'Shorts','Quick-dry activewear',799.00,'https://picsum.photos/300/200?random=55',50,'Clothing'),(56,'Formal Shirt','Office ready cotton shirt',1299.00,'https://picsum.photos/300/200?random=56',30,'Clothing'),(57,'Sweater','Soft knit winter sweater',1599.00,'https://picsum.photos/300/200?random=57',20,'Clothing'),(58,'Leggings','High-rise stretch leggings',899.00,'https://picsum.photos/300/200?random=58',40,'Clothing'),(59,'Raincoat','Transparent rain jacket',1199.00,'https://picsum.photos/300/200?random=59',15,'Clothing'),(60,'Kurta','Traditional wear kurta',1399.00,'https://picsum.photos/300/200?random=60',20,'Clothing'),(61,'Ankle Socks','Pack of 3 cotton socks',299.00,'https://picsum.photos/300/200?random=61',80,'Clothing'),(62,'Denim Jacket','Retro-styled denim jacket',1999.00,'https://picsum.photos/300/200?random=62',15,'Clothing'),(63,'Gloves','Warm fleece gloves',699.00,'https://picsum.photos/300/200?random=63',25,'Clothing'),(64,'Sweatpants','Comfort fit joggers',999.00,'https://picsum.photos/300/200?random=64',30,'Clothing'),(65,'Athletic Tee','Performance fabric t-shirt',699.00,'https://picsum.photos/300/200?random=65',50,'Clothing'),(66,'Leather Wallet','Men\'s genuine leather wallet',1199.00,'https://picsum.photos/300/200?random=66',40,'Accessories'),(67,'Sunglasses','UV protection stylish eyewear',799.00,'https://picsum.photos/300/200?random=67',60,'Accessories'),(68,'Backpack','Spacious and stylish backpack',1499.00,'https://picsum.photos/300/200?random=68',35,'Accessories'),(69,'Watch Strap','Replacement silicone strap',299.00,'https://picsum.photos/300/200?random=69',60,'Accessories'),(70,'Keychain','Custom metal keyring',199.00,'https://picsum.photos/300/200?random=70',70,'Accessories'),(71,'Face Mask','Reusable cotton mask',99.00,'https://picsum.photos/300/200?random=71',100,'Accessories'),(72,'Duffel Bag','Travel gym bag',1699.00,'https://picsum.photos/300/200?random=72',20,'Accessories'),(73,'Laptop Bag','13-inch protective case',1299.00,'https://picsum.photos/300/200?random=73',30,'Accessories'),(74,'Handbag','Women’s fashion tote',1899.00,'https://picsum.photos/300/200?random=74',18,'Accessories'),(75,'Wristband','Sweat absorbing sports band',149.00,'https://picsum.photos/300/200?random=75',45,'Accessories'),(76,'ID Card Holder','Retractable reel with clip',249.00,'https://picsum.photos/300/200?random=76',60,'Accessories'),(77,'Phone Stand','Adjustable mobile holder',399.00,'https://picsum.photos/300/200?random=77',45,'Accessories'),(78,'Notebook','Hardcover A5 size',299.00,'https://picsum.photos/300/200?random=78',100,'Accessories'),(79,'Pen Set','Metal ballpoint + gel combo',499.00,'https://picsum.photos/300/200?random=79',70,'Accessories'),(80,'Scarf','Winter knit neck wrap',699.00,'https://picsum.photos/300/200?random=80',22,'Accessories'),(81,'Eyeglass Case','Hard cover for glasses',299.00,'https://picsum.photos/300/200?random=81',40,'Accessories'),(82,'Luggage Tag','Travel tag set of 2',199.00,'https://picsum.photos/300/200?random=82',80,'Accessories'),(83,'Travel Pillow','Memory foam neck pillow',999.00,'https://picsum.photos/300/200?random=83',30,'Accessories'),(84,'Umbrella','Compact windproof umbrella',899.00,'https://picsum.photos/300/200?random=84',25,'Accessories'),(85,'Wrist Watch','Classic analog watch',2499.00,'https://picsum.photos/300/200?random=85',20,'Accessories'),(86,'Wireless Mouse','Ergonomic and long battery life',899.00,'https://picsum.photos/300/200?random=86',30,'Electronics'),(87,'Bluetooth Speaker','Compact and loud',1499.00,'https://picsum.photos/300/200?random=87',20,'Electronics'),(88,'Smart Watch','Fitness tracker and notifications',2499.00,'https://picsum.photos/300/200?random=88',15,'Electronics'),(89,'Gaming Headset','Surround sound with mic',1899.00,'https://picsum.photos/300/200?random=89',18,'Electronics'),(90,'HD Webcam','1080p webcam for meetings',1399.00,'https://picsum.photos/300/200?random=90',20,'Electronics'),(91,'Bluetooth Earbuds','Wireless and compact',1599.00,'https://picsum.photos/300/200?random=91',35,'Electronics'),(92,'Portable Fan','USB rechargeable mini fan',349.00,'https://picsum.photos/300/200?random=92',45,'Electronics'),(93,'Digital Thermometer','Fast and accurate readings',499.00,'https://picsum.photos/300/200?random=93',55,'Electronics'),(94,'Notebook Cooler','USB powered laptop cooling pad',899.00,'https://picsum.photos/300/200?random=94',29,'Electronics'),(95,'Phone Charger','Fast charging USB-C adapter',299.00,'https://picsum.photos/300/200?random=95',80,'Electronics'),(96,'Tablet Stand','Universal adjustable stand',599.00,'https://picsum.photos/300/200?random=96',25,'Electronics'),(97,'Power Bank','10000mAh portable battery',999.00,'https://picsum.photos/300/200?random=97',40,'Electronics'),(98,'Laptop Sleeve','Cushioned and water-resistant',499.00,'https://picsum.photos/300/200?random=98',30,'Electronics'),(99,'Noise Cancelling Headphones','Over-ear comfort design',2999.00,'https://picsum.photos/300/200?random=99',20,'Electronics'),(100,'USB Hub','4-Port high-speed USB hub',399.00,'https://picsum.photos/300/200?random=100',35,'Electronics'),(101,'Wireless Keyboard','Compact and responsive',899.00,'https://picsum.photos/300/200?random=101',22,'Electronics'),(102,'VR Headset','Immersive gaming headset',4999.00,'https://picsum.photos/300/200?random=102',10,'Electronics'),(103,'Action Camera','Full HD waterproof camera',3499.00,'https://picsum.photos/300/200?random=103',12,'Electronics'),(104,'LED Strip Light','RGB remote-controlled strip',699.00,'https://picsum.photos/300/200?random=104',50,'Electronics'),(105,'Bluetooth Tracker','Find your keys easily',399.00,'https://picsum.photos/300/200?random=105',70,'Electronics'),(106,'Red Scarf','Beautiful red scarf for women',199.00,'https://picsum.photos/300/200?random=106',50,'Clothing'),(107,'Blue Jeans','Slim fit stretch jeans',1499.00,'https://picsum.photos/300/200?random=107',40,'Clothing'),(108,'Hoodie','Fleece-lined winter hoodie',1899.00,'https://picsum.photos/300/200?random=108',30,'Clothing'),(109,'Track Pants','Lightweight training pants',1299.00,'https://picsum.photos/300/200?random=109',35,'Clothing'),(110,'Cap','Adjustable cotton baseball cap',399.00,'https://picsum.photos/300/200?random=110',60,'Clothing'),(111,'Jacket','Waterproof windbreaker',2999.00,'https://picsum.photos/300/200?random=111',20,'Clothing'),(112,'Polo Shirt','Breathable golf polo',899.00,'https://picsum.photos/300/200?random=112',45,'Clothing'),(113,'Joggers','Cotton comfort joggers',1099.00,'https://picsum.photos/300/200?random=113',35,'Clothing'),(114,'Tank Top','Gym-friendly sleeveless shirt',499.00,'https://picsum.photos/300/200?random=114',25,'Clothing'),(115,'Shorts','Quick-dry activewear',799.00,'https://picsum.photos/300/200?random=115',50,'Clothing'),(116,'Formal Shirt','Office ready cotton shirt',1299.00,'https://picsum.photos/300/200?random=116',30,'Clothing'),(117,'Sweater','Soft knit winter sweater',1599.00,'https://picsum.photos/300/200?random=117',20,'Clothing'),(118,'Leggings','High-rise stretch leggings',899.00,'https://picsum.photos/300/200?random=118',40,'Clothing'),(119,'Raincoat','Transparent rain jacket',1199.00,'https://picsum.photos/300/200?random=119',15,'Clothing'),(120,'Kurta','Traditional wear kurta',1399.00,'https://picsum.photos/300/200?random=120',20,'Clothing'),(121,'Ankle Socks','Pack of 3 cotton socks',299.00,'https://picsum.photos/300/200?random=121',80,'Clothing'),(122,'Denim Jacket','Retro-styled denim jacket',1999.00,'https://picsum.photos/300/200?random=122',15,'Clothing'),(123,'Gloves','Warm fleece gloves',699.00,'https://picsum.photos/300/200?random=123',25,'Clothing'),(124,'Sweatpants','Comfort fit joggers',999.00,'https://picsum.photos/300/200?random=124',30,'Clothing'),(125,'Athletic Tee','Performance fabric t-shirt',699.00,'https://picsum.photos/300/200?random=125',50,'Clothing'),(126,'Leather Wallet','Men\'s genuine leather wallet',1199.00,'https://picsum.photos/300/200?random=126',40,'Accessories'),(127,'Sunglasses','UV protection stylish eyewear',799.00,'https://picsum.photos/300/200?random=127',60,'Accessories'),(128,'Backpack','Spacious and stylish backpack',1499.00,'https://picsum.photos/300/200?random=128',35,'Accessories'),(129,'Watch Strap','Replacement silicone strap',299.00,'https://picsum.photos/300/200?random=129',60,'Accessories'),(130,'Keychain','Custom metal keyring',199.00,'https://picsum.photos/300/200?random=130',70,'Accessories'),(131,'Face Mask','Reusable cotton mask',99.00,'https://picsum.photos/300/200?random=131',100,'Accessories'),(132,'Duffel Bag','Travel gym bag',1699.00,'https://picsum.photos/300/200?random=132',20,'Accessories'),(133,'Laptop Bag','13-inch protective case',1299.00,'https://picsum.photos/300/200?random=133',30,'Accessories'),(134,'Handbag','Women’s fashion tote',1899.00,'https://picsum.photos/300/200?random=134',18,'Accessories'),(135,'Wristband','Sweat absorbing sports band',149.00,'https://picsum.photos/300/200?random=135',45,'Accessories'),(136,'ID Card Holder','Retractable reel with clip',249.00,'https://picsum.photos/300/200?random=136',60,'Accessories'),(137,'Phone Stand','Adjustable mobile holder',399.00,'https://picsum.photos/300/200?random=137',45,'Accessories'),(138,'Notebook','Hardcover A5 size',299.00,'https://picsum.photos/300/200?random=138',100,'Accessories'),(139,'Pen Set','Metal ballpoint + gel combo',499.00,'https://picsum.photos/300/200?random=139',70,'Accessories'),(140,'Scarf','Winter knit neck wrap',699.00,'https://picsum.photos/300/200?random=140',22,'Accessories'),(141,'Eyeglass Case','Hard cover for glasses',299.00,'https://picsum.photos/300/200?random=141',40,'Accessories'),(142,'Luggage Tag','Travel tag set of 2',199.00,'https://picsum.photos/300/200?random=142',80,'Accessories'),(143,'Travel Pillow','Memory foam neck pillow',999.00,'https://picsum.photos/300/200?random=143',30,'Accessories'),(144,'Umbrella','Compact windproof umbrella',899.00,'https://picsum.photos/300/200?random=144',25,'Accessories'),(145,'Wrist Watch','Classic analog watch',2499.00,'https://picsum.photos/300/200?random=145',20,'Accessories');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `street` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `zip` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-09-04 15:52:24
