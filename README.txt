CHIEF ENGINEER FUEL CALCULATOR — MOBILE PWA

Files:
- index.html
- style.css
- app.js
- manifest.json
- service-worker.js
- stamp.png
- icons/

IMPORTANT:
Service Worker offline mode requires the app to be opened from HTTPS (or localhost for development).
Opening index.html directly as file:// will run the calculator, but full PWA installation/offline caching is not guaranteed.

iPhone:
1. Put this folder on an HTTPS website.
2. Open the website in Safari.
3. Share / More -> Add to Home Screen.
4. Turn on "Open as Web App" if shown.
5. Open the installed app once while internet is available.
6. After the app files are cached, calculations work offline.

Android:
1. Open the HTTPS website in Chrome.
2. Choose Install app / Add to Home screen.
3. Open it once online so all files are cached.
4. It will then work offline.

PDF:
The EXPORT / PRINT PDF button opens the device/browser print dialog.
On iPhone, use the print/share workflow to save or share a PDF.

The calculation formulas were ported from the original Calculate.py Version 1.
