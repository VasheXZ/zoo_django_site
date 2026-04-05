-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: MySQL-8.4:3306
-- Generation Time: Apr 05, 2026 at 12:23 AM
-- Server version: 8.4.6
-- PHP Version: 8.4.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `zoo_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `animals`
--

CREATE TABLE `animals` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `animals`
--

INSERT INTO `animals` (`id`, `name`, `image`, `category`) VALUES
(1, 'Шкипер', 'img/skipper.jpg', 'Пингвины'),
(2, 'Ковальски', 'img/kowalski.jpg', 'Пингвины'),
(3, 'Рико', 'img/rico.jpg', 'Пингвины'),
(4, 'Рядовой', 'img/private.jpg', 'Пингвины'),
(5, 'Кинг Джулиан', 'img/julian.jpg', 'Лемуры'),
(6, 'Морт', 'img/mort.jpg', 'Лемуры'),
(7, 'Алекс', 'img/Alex.webp', 'Львы'),
(8, 'Марти', 'img/Marty.webp', 'Зебры'),
(9, 'Мелман', 'img/Melman.webp', 'Жирафы'),
(10, 'Глория', 'img/Gloria.webp', 'Бегемоты');

-- --------------------------------------------------------

--
-- Table structure for table `animal_favorites`
--

CREATE TABLE `animal_favorites` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `animal_name` varchar(100) NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `excursions`
--

CREATE TABLE `excursions` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `excursion_type` varchar(255) NOT NULL,
  `participants_count` int NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `excursion_date` date NOT NULL,
  `status` enum('booked','completed','cancelled') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `excursions`
--

INSERT INTO `excursions` (`id`, `user_id`, `excursion_type`, `participants_count`, `total_price`, `excursion_date`, `status`) VALUES
(1, 1, 'Хищники мира', 1, 2000.00, '2026-03-02', 'booked'),
(2, 3, 'Обзорная экскурсия', 1, 1500.00, '2026-03-18', 'booked'),
(3, 3, 'Обзорная экскурсия', 1, 1500.00, '2026-03-10', 'booked'),
(4, 3, 'Обзорная экскурсия', 1, 1500.00, '2026-03-11', 'booked'),
(5, 2, 'Обзорная экскурсия', 1, 1500.00, '2026-03-09', 'booked'),
(6, 3, 'Мир птиц', 1, 1200.00, '2026-03-26', 'booked');

-- --------------------------------------------------------

--
-- Table structure for table `excursion_catalog`
--

CREATE TABLE `excursion_catalog` (
  `id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` int NOT NULL,
  `duration` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `max_people` int NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `excursion_catalog`
--

INSERT INTO `excursion_catalog` (`id`, `name`, `price`, `duration`, `image`, `max_people`, `description`) VALUES
('birds', 'Мир птиц', 1200, '1 час', '/img/excursion3.jpg', 20, 'Погрузитесь в мир пернатых обитателей'),
('overview', 'Обзорная экскурсия', 1500, '1.5 часа', '/img/excursion1.jpg', 15, 'Знакомство с основными обитателями зоопарка'),
('predators', 'Хищники мира', 2000, '2 часа', '/img/excursion2.jpg', 12, 'Узнайте всё о львах, тиграх и медведях'),
('reptiles', 'Мир рептилий', 1700, '1 час 20 минут', '/img/excursion4.jpg', 18, 'Экскурсия по павильону рептилий с рассказом о змеях, ящерицах и черепахах.');

-- --------------------------------------------------------

--
-- Table structure for table `promo_codes`
--

CREATE TABLE `promo_codes` (
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `bonus` int NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `promo_codes`
--

INSERT INTO `promo_codes` (`code`, `bonus`, `description`, `active`) VALUES
('FAMILY2026', 700, 'Семейный 2026 - бонус 700 бонусов', 1),
('FAMILYDAY', 700, 'Семейный день - бонус 700 руб.', 1),
('HAPPY2026', 300, 'Счастливый 2026 - бонус 300 бонусов', 1),
('HAPPYHOURS', 300, 'Счастливые часы - бонус 300 руб.', 1),
('WELCOME2025', 500, 'Приветственный бонус 500 руб.', 1),
('WELCOME2026', 500, 'Приветственный бонус 2026 - 500 бонусов', 1),
('ZOOBONUS', 1000, 'Бонус 1000 руб. для новых посетителей', 1),
('ZOOBONUS2026', 1000, 'Бонус 2026 - 1000 бонусов для новых посетителей', 1);

-- --------------------------------------------------------

--
-- Table structure for table `purchase_history`
--

CREATE TABLE `purchase_history` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `type` varchar(50) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `status` enum('pending','completed','cancelled') DEFAULT 'completed',
  `purchase_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `purchase_history`
--

INSERT INTO `purchase_history` (`id`, `user_id`, `type`, `amount`, `status`, `purchase_date`) VALUES
(1, 1, 'Пополнение баланса', 1000.00, 'completed', '2026-02-28 20:18:03'),
(2, 1, 'Пополнение баланса', 5000.00, 'completed', '2026-02-28 20:18:18'),
(3, 1, 'Пополнение баланса', 500.00, 'completed', '2026-02-28 20:18:23'),
(4, 1, 'Билеты в зоопарк', 1000.00, 'completed', '2026-02-28 20:25:46'),
(5, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 20:26:28'),
(6, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 20:26:36'),
(7, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 20:27:45'),
(8, 1, 'Билеты в зоопарк', 1300.00, 'completed', '2026-02-28 20:46:55'),
(9, 1, 'Пополнение баланса', 2000.00, 'completed', '2026-02-28 22:19:16'),
(10, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 22:20:44'),
(11, 1, 'Билеты в зоопарк', 300.00, 'completed', '2026-02-28 22:21:18'),
(12, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 22:34:35'),
(13, 1, 'Пополнение баланса', 1000.00, 'completed', '2026-02-28 22:36:00'),
(14, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 22:36:08'),
(15, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 22:38:20'),
(16, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 22:39:40'),
(17, 1, 'Пополнение баланса', 5000.00, 'completed', '2026-02-28 22:39:54'),
(18, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 23:04:22'),
(19, 1, 'Билеты в зоопарк', 500.00, 'completed', '2026-02-28 23:23:12'),
(20, 1, 'Экскурсия: Хищники мира', 2000.00, 'completed', '2026-03-01 08:04:34'),
(21, 2, 'Пополнение баланса', 2000.00, 'completed', '2026-03-02 18:13:23'),
(22, 2, 'Билеты в зоопарк', 1000.00, 'completed', '2026-03-02 18:13:41'),
(23, 2, 'Пополнение баланса', 2000.00, 'completed', '2026-03-02 18:15:42'),
(24, 3, 'Пополнение баланса', 1000.00, 'completed', '2026-03-07 09:30:11'),
(25, 3, 'Пополнение баланса', 1000.00, 'completed', '2026-03-07 09:30:14'),
(26, 3, 'Пополнение баланса', 1000.00, 'completed', '2026-03-07 09:30:14'),
(27, 3, 'Пополнение баланса', 1000.00, 'completed', '2026-03-07 09:30:15'),
(28, 3, 'Пополнение баланса', 1000.00, 'completed', '2026-03-07 09:30:15'),
(29, 3, 'Пополнение баланса', 1000.00, 'completed', '2026-03-07 09:30:16'),
(30, 3, 'Экскурсия: Обзорная экскурсия', 1500.00, 'completed', '2026-03-07 09:40:04'),
(31, 3, 'Билеты в зоопарк', 500.00, 'completed', '2026-03-07 09:40:11'),
(32, 3, 'Билеты в зоопарк', 500.00, 'completed', '2026-03-07 12:04:46'),
(33, 3, 'Билеты в зоопарк', 1300.00, 'completed', '2026-03-07 12:21:21'),
(34, 3, 'Пополнение баланса', 2000.00, 'completed', '2026-03-07 12:21:30'),
(35, 3, 'Билеты в зоопарк', 500.00, 'completed', '2026-03-07 15:00:44'),
(36, 3, 'Экскурсия: Обзорная экскурсия', 1500.00, 'completed', '2026-03-07 15:03:52'),
(37, 3, 'Экскурсия: Обзорная экскурсия', 1500.00, 'completed', '2026-03-07 15:13:18'),
(38, 3, 'Пополнение баланса', 5000.00, 'completed', '2026-03-08 05:02:25'),
(39, 2, 'Промокод WELCOME2026 (500 бонусов)', 500.00, 'completed', '2026-03-08 10:24:35'),
(40, 2, 'Билеты в зоопарк (списано бонусов: 500 руб.)', 500.00, 'completed', '2026-03-08 10:38:13'),
(41, 2, 'Билеты в зоопарк (начислено бонусов: 130)', 1300.00, 'completed', '2026-03-08 10:42:32'),
(42, 3, 'Промокод FAMILYDAY (700 бонусов)', 700.00, 'completed', '2026-03-22 10:48:32'),
(43, 3, 'Экскурсия: Мир птиц (начислено бонусов: 120)', 1200.00, 'completed', '2026-03-22 10:49:01');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `ticket_id` int NOT NULL,
  `rating` tinyint(1) NOT NULL,
  `subject` enum('feedback','suggestion','complaint','question') NOT NULL,
  `message` text NOT NULL,
  `is_approved` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `user_id`, `ticket_id`, `rating`, `subject`, `message`, `is_approved`, `created_at`) VALUES
(4, 1, 13, 2, 'feedback', '[Ссылка удалена]', 1, '2026-03-01 08:26:43'),
(5, 1, 13, 3, 'feedback', '🐝', 1, '2026-03-01 08:29:12'),
(6, 2, 14, 5, 'feedback', 'Отличный зоопарк, но тут лучше 🔗', 1, '2026-03-02 18:14:37'),
(7, 3, 18, 5, 'feedback', '🎉', 1, '2026-03-08 05:09:41'),
(8, 3, 18, 3, 'feedback', 'Говно', 1, '2026-03-08 05:35:11');

-- --------------------------------------------------------

--
-- Table structure for table `tickets`
--

CREATE TABLE `tickets` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `type` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `purchase_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `visit_date` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tickets`
--

INSERT INTO `tickets` (`id`, `user_id`, `type`, `price`, `purchase_date`, `visit_date`) VALUES
(1, 1, 'Билеты в зоопарк', 1000.00, '2026-02-28 20:25:46', '2026-02-28'),
(2, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 20:26:28', '2026-02-28'),
(3, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 20:26:36', '2026-02-28'),
(4, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 20:27:45', '2026-02-28'),
(5, 1, 'Билеты в зоопарк', 1300.00, '2026-02-28 20:46:55', '2026-02-28'),
(6, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 22:20:44', '2026-02-28'),
(7, 1, 'Билеты в зоопарк', 300.00, '2026-02-28 22:21:18', '2026-02-28'),
(8, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 22:34:35', '2026-02-28'),
(9, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 22:36:08', '2026-02-28'),
(10, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 22:38:20', '2026-02-28'),
(11, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 22:39:40', '2026-02-28'),
(12, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 23:04:22', '2026-02-28'),
(13, 1, 'Билеты в зоопарк', 500.00, '2026-02-28 23:23:12', '2026-02-28'),
(14, 2, 'Билеты в зоопарк', 1000.00, '2026-03-02 18:13:41', '2026-03-02'),
(15, 3, 'Билеты в зоопарк', 500.00, '2026-03-07 09:40:11', '2026-03-07'),
(16, 3, 'Билеты в зоопарк', 500.00, '2026-03-07 12:04:46', '2026-03-07'),
(17, 3, 'Билеты в зоопарк', 1300.00, '2026-03-07 12:21:21', '2026-03-07'),
(18, 3, 'Билеты в зоопарк', 500.00, '2026-03-07 15:00:44', '2026-03-07'),
(19, 2, 'Билеты в зоопарк', 500.00, '2026-03-08 10:38:13', '2026-03-08'),
(20, 2, 'Билеты в зоопарк', 1300.00, '2026-03-08 10:42:32', '2026-03-08'),
(21, 3, 'Билеты в зоопарк', 350.00, '2026-03-22 10:47:44', '2026-03-22');

-- --------------------------------------------------------

--
-- Table structure for table `ticket_types`
--

CREATE TABLE `ticket_types` (
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` int NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ticket_types`
--

INSERT INTO `ticket_types` (`code`, `name`, `price`, `description`) VALUES
('adult', 'Взрослые', 500, 'Посетители от 18 лет'),
('child', 'Дети (до 12 лет)', 300, 'Дети до 12 лет включительно'),
('pensioner', 'Пенсионеры', 400, 'При предъявлении пенсионного удостоверения'),
('student', 'Студенты', 350, 'При предъявлении студенческого билета');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `balance` decimal(10,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password`, `balance`, `created_at`) VALUES
(1, 'Дмитрий', 'chelnokovdm@mail.ru', '+7962270124', 'qwerty13579', 3900.00, '2026-02-28 15:24:41'),
(2, 'Иван', 'ivan@mail.ru', '+79999998888', 'qwerty13579', 480.00, '2026-03-01 08:43:14'),
(3, 'Дмитрий', 'dim@mail.ru', '+79639398104', 'qwerty123', 5005.00, '2026-03-06 19:30:57');

-- --------------------------------------------------------

--
-- Table structure for table `user_preferences`
--

CREATE TABLE `user_preferences` (
  `user_id` int NOT NULL,
  `animal_order` json DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `animals`
--
ALTER TABLE `animals`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `animal_favorites`
--
ALTER TABLE `animal_favorites`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_favorites_user` (`user_id`);

--
-- Indexes for table `excursions`
--
ALTER TABLE `excursions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_excursions_user` (`user_id`);

--
-- Indexes for table `excursion_catalog`
--
ALTER TABLE `excursion_catalog`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `promo_codes`
--
ALTER TABLE `promo_codes`
  ADD PRIMARY KEY (`code`);

--
-- Indexes for table `purchase_history`
--
ALTER TABLE `purchase_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_purchases_user` (`user_id`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_reviews_user` (`user_id`),
  ADD KEY `fk_reviews_ticket` (`ticket_id`);

--
-- Indexes for table `tickets`
--
ALTER TABLE `tickets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_tickets_user` (`user_id`);

--
-- Indexes for table `ticket_types`
--
ALTER TABLE `ticket_types`
  ADD PRIMARY KEY (`code`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_preferences`
--
ALTER TABLE `user_preferences`
  ADD PRIMARY KEY (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `animal_favorites`
--
ALTER TABLE `animal_favorites`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `excursions`
--
ALTER TABLE `excursions`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `purchase_history`
--
ALTER TABLE `purchase_history`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `tickets`
--
ALTER TABLE `tickets`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `animal_favorites`
--
ALTER TABLE `animal_favorites`
  ADD CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `excursions`
--
ALTER TABLE `excursions`
  ADD CONSTRAINT `fk_excursions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `purchase_history`
--
ALTER TABLE `purchase_history`
  ADD CONSTRAINT `fk_purchases_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `fk_reviews_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `tickets`
--
ALTER TABLE `tickets`
  ADD CONSTRAINT `fk_tickets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `user_preferences`
--
ALTER TABLE `user_preferences`
  ADD CONSTRAINT `fk_user_preferences_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
