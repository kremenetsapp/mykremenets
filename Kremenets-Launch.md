# Кременець GO • v5.2

## Що змінено
- Лише геометрія двох рейсів №13Б-3 (будні) до Великих Бережців: 07:25 Бережці → 07:45 Цукровий; 17:43 Цукровий → 18:00 Бережці. Оригінальні часи й координати всіх зупинок збережені.
- За даними OSM, 89 точок уздовж доріг М-19, О-200912, С200904, вул. Лесі Українки (близько 7,1 км). Зупинка лишається за точними координатами власника. Траєкторія обох рейсів орієнтовна, потрібне підтвердження перевізника. Усі інші ділянки незмінні. Відсутня підтверджена геометрія частини Корніїв не відновлюється навмання.
- Західна локальна карта розширена окремою офлайн-підкладкою з дорогами OSM. Повнота дрібних об’єктів обмежена.
- База Supabase mvlbhpvgnvqzhrpliydv активна. Реальний HTTP запит на Auth settings повернув 200, email signup дозволено, підтвердження email увімкнене, Google/Facebook не налаштовані. Анонімне читання таблиці kremenets_preferences повернуло HTTP 401. RLS увімкнено, CRUD лише для власника запису. На момент перевірки auth.users містила 0 акаунтів. Реальний лист не надсилали; потрібна перевірка SMTP власником.
- Транспортні тести пройдені (2880 хвилин, 343 рейси, 3638 контрольних часів), додано перевірку посекундного руху до Бережців в обох напрямках. Браузерні тести мобільного макета, карти, профілю та офлайн-розкладу пройдені. Тест входу з підміною API не підтверджує доставку листа.

## Що треба для запуску акаунтів
1. Розпакувати весь Kremenets-Transport-v5.2.zip і оновити наявний Cloudflare Worker avtobus (не лише index.html). Зберегти попередню версію; не змінювати домен.
2. Supabase: [URL Configuration](https://supabase.com/dashboard/project/mvlbhpvgnvqzhrpliydv/auth/url-configuration). Site URL: https://avtobus.kremenetsapp.workers.dev/; Redirect URLs: https://avtobus.kremenetsapp.workers.dev/ і https://avtobus.kremenetsapp.workers.dev/?recover=1.
3. Перевірити [SMTP](https://supabase.com/dashboard/project/mvlbhpvgnvqzhrpliydv/auth/smtp). Для відкритої реєстрації використовуйте власний SMTP із підтвердженим відправником; вбудований SMTP має обмеження на адреси одержувачів (члени команди). Не вимикайте підтвердження пошти. Вводьте секрети тільки в кабінеті Supabase.
4. Після публікації на HTTPS: Профіль → Створити акаунт → email і пароль → лист підтвердження в тому самому браузері → увійти. У профілі «Зберегти ім’я й обране». При повторному вході «Відновити з акаунта». Перевірити також зовнішню адресу, не пов’язану з командою Supabase, та відновлення пароля.
5. Перевірити появу аккаунта у [Authentication → Users](https://supabase.com/dashboard/project/mvlbhpvgnvqzhrpliydv/auth/users). Авторизація через Google/Facebook потребує окремих OAuth налаштувань. Паролі в таблицю застосунку не записуються.

## Оновлення Cloudflare

Для локального перегляду відкрийте Kremenets-v5.2.html (авторизація у file:// не працює). Для повного застосунку розпакуйте Kremenets-v5.2-source.zip. Якщо Worker avtobus обслуговує лише статичний сайт (без додаткового серверного коду і bindings), з папки з wrangler.jsonc виконайте:

    npx wrangler login
    npx wrangler whoami
    npx wrangler deploy

Переконайтеся, що це той самий Cloudflare-акаунт і той самий Worker avtobus. Якщо в ньому є власний серверний код або bindings, не перезаписуйте конфігурацію, доки не об'єднаєте їх. Або використайте повний статичний ZIP в існуючому способі завантаження. Для публікації GitHub не потрібен. Не видаляйте google-файл підтвердження; оновлюйте усі файли, включно з auth.js, sw.js, manifest.webmanifest, sitemap.xml.

Після розгортання перевірте https://avtobus.kremenetsapp.workers.dev/ і https://avtobus.kremenetsapp.workers.dev/sitemap.xml. Перевірте авторизацію за інструкціями вище на вашій пошті. 

## Джерела

[OSM](https://www.openstreetmap.org/copyright) · [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/)
