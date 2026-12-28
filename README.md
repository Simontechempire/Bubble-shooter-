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
Push to main or manually run the Build Bubble Shooter APK workflow in GitHub Actions. Download the `bubble-shooter-debug-apk` artifact, extract it and install `app-debug.apk`.

## One-time Android signing setup
The workflow requires one permanent signing key so every APK uses the same certificate. Add these four **Actions secrets** in GitHub: Repository → Settings → Secrets and variables → Actions → New repository secret.

| Secret name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Entire contents of the separately supplied `bubble-shooter-keystore-base64.txt` file |
| `ANDROID_KEYSTORE_PASSWORD` | `BShooter-2026-7fQ9mK2vX8pL4nR6` |
| `ANDROID_KEY_ALIAS` | `bubbleshooter` |
| `ANDROID_KEY_PASSWORD` | `BShooter-2026-7fQ9mK2vX8pL4nR6` |

Keep the keystore and secrets private. Never commit the keystore or its Base64 contents to this repository. The first APK signed with this new permanent key cannot update an installation signed with either previous temporary key; uninstall the old app once before installing the first permanently signed APK. Later APKs signed with this key will update normally. Back up the keystore and password securely; losing them prevents future in-place updates.

## Local development
Node.js 22: run `npm install`, then `npm run dev`. Build with `npm run build`.

Application ID: `com.facelesstech.bubbleshooter`.
