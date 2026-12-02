# NightShiftSite — официальный сайт игры Night Shift / «Ночная смена»

## Что это
Одна страница игры NightShift (`../NightShift`): трейлер, кадры, скачивание. Два языка (EN по умолчанию, RU по языку
браузера, `?lang=ru|en`, кнопка в шапке). Прокрутка = смена: часы в шапке идут с 22:00 до 06:00, лампы гаснут,
внизу у скачивания горит табличка «Выход».
Репозиторий `dkapustn/night-shift` (открытый: в нём же релизы со сборками игры, код игры живёт в закрытом
`dkapustn/NightShift`). Ветка `main`, Vercel собирает сам, адрес https://nightshift-horror.vercel.app.

## Где что
- `public/` — весь сайт без сборки: `index.html`, `style.css`, `app.js` (тексты обоих языков в `T`, адрес itch.io в `ITCH`).
- `public/img/` — кадры из `~/cabbage/Ночная смена/Кадры` и `Кадры EN` (кадры с надписями — по языку, `*-ru`/`*-en`),
  `-s` — 960 px. `public/video/` — трейлеры (1080p и 720p) и постеры. Всё делает `tools/assets.sh` (`video` — и ролики).
- Скачивание: `https://github.com/dkapustn/night-shift/releases/latest/download/NightShift-Windows.zip`.
  Новая сборка: `gh release create vX.YY --repo dkapustn/night-shift <zip>` (имя файла то же — ссылка не меняется).
  Мак — карточка «Скоро», пока нет подписи Developer ID (`../NightShift/docs/выход.md`).

## Правила
- Сайт игру не выдаёт: ни лица, ни скримера, ни поздних ночей; он — только силуэтом в блоке «Он»
  (правило страниц и трейлера NightShift).
- Тексты страниц — из `../NightShift/docs/выход.md`, факты об игре не выдумывать.
- Проверка: `python3 -m http.server 4610 -d public`, снимки — headless (встроенный браузер в фоне не крутит
  переходы, `.rv` и полоса ночей там выглядят сломанными).
