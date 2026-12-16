# Suara Langkah di Atap — Short horor komedi 3D (1080x1920, 30 fps, 82 detik, 2459 frame)
1. Buat repo baru, unggah semua isi folder ini. Folder `.github` buat manual dari `render.yml.txt` (-> `.github/workflows/render.yml`).
2. Actions -> **render-suara-langkah** -> Run workflow (28 job paralel, 90 frame per job).
3. Selesai -> artifact **video-suara-langkah** (MP4 + qa_sheet.jpg).
Alur shot/kamera/aktor: `web/story.js`. Dunia 3D: `web/main.js`. Karakter/musang: `web/roman.js` (lalu `cat web/toonbase.js web/roman.js > web/toon.js`).
