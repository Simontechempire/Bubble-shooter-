# Bubble Shooter Android

Offline-first HTML Canvas and Capacitor 7 puzzle game.

## Gameplay
- Offset-row hexagonal grid with six-neighbour connectivity.
- Sub-stepped projectile movement, side-wall bank shots and a predicted aiming guide.
- Valid neighbouring-cell bubble placement.
- Match-three flood fill and ceiling-connected gravity/drop resolution.
- Progressive level layouts, six colours, miss counter and rising ceiling.
- Swap current/next bubble, scoring, drop bonuses and saved best score.
- Particle effects, synthesized sound, pause/resume and Android lifecycle pause.
- Offline: no account, API or remote assets required.

## Build APK
Push to main or manually run the Build Bubble Shooter APK workflow in GitHub Actions. Download the bubble-shooter-debug-apk artifact, extract it and install app-debug.apk.

## Local development
Node.js 22: run npm install, then npm run dev. Build with npm run build.

Application ID: com.facelesstech.bubbleshooter.
