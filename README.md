# Design Forge: плагин Claude Code

Презентации, видео-презентации, красивые фронтенды и ассеты в одном плагине.

| навык | вызов | что делает |
|---|---|---|
| frontend-craft | `/design-forge:frontend-craft` | Сайты и UI без «AI-шаблонности»: план токенов, OKLCH-палитры, проверка контраста WCAG + APCA скриптом, бюджеты анимаций, сетки |
| pitch-deck | `/design-forge:pitch-deck` | Презентации и питч-деки: интервью, драматургия (Duarte, Sequoia, хакатон), HTML-дек с заметками спикера, PDF/PPTX, слепое ревью |
| video-presentation | `/design-forge:video-presentation` | Видео: дек → MP4 с озвучкой, Remotion-промо, запись демо через Playwright, рецепты FFmpeg (субтитры, музыка, переходы) |
| asset-forge | `/design-forge:asset-forge` | SVG-иконки, favicon/app-icon, OG-картинки, генеративные фоны, спрайты, «сок» игрового UI, поиск CC0-звуков и текстур |

Агент `design-critic` смотрит на скриншоты свежим взглядом и возвращает список правок.
Навыки срабатывают и автоматически, по смыслу запроса («сделай презентацию», «нужен лендинг», «смонтируй видео»).

## Скрипты (без зависимостей)

```
node scripts/color.mjs scale 250 0.17 brand      # шкала OKLCH 50..950 как CSS-переменные
node scripts/color.mjs check "#fff" "#2563eb"     # WCAG + APCA, код выхода 1 при провале
node scripts/color.mjs --self-test
python scripts/cc0_search.py "coin" --type sound_effect
python scripts/deck_to_video.py deck.html --voice ru-RU-SvetlanaNeural
```

## Установка

Из GitHub:
```
claude plugin marketplace add UlanSupe/Design-font
claude plugin install design-forge@design-forge
```
Из локальной папки: `claude plugin marketplace add <путь к папке design-forge>`, затем та же команда install.
Или для пробы без установки: `claude --plugin-dir <путь к папке design-forge>`.

## Требования

Node 18+, Python 3.10+, Chrome или Edge. Для видео: FFmpeg (`winget install Gyan.FFmpeg`), по желанию `pip install -U edge-tts`, для Remotion и Playwright: Node и `npm`.
Голос озвучки задаётся в настройке плагина `tts_voice` (`/config`).
