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

### One-time Android signing setup
The workflow signs every APK with the same private key so future versions can update the installed app. Add these four **Actions secrets** in GitHub: Repository → Settings → Secrets and variables → Actions → New repository secret.

| Secret name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Entire contents of `bubble-shooter-keystore-base64.txt` supplied separately |
| `ANDROID_KEYSTORE_PASSWORD` | `BubbleShooter-2026-StableKey!` |
| `ANDROID_KEY_ALIAS` | `bubbleshooter` |
| `ANDROID_KEY_PASSWORD` | `BubbleShooter-2026-StableKey!` |

Keep the keystore and all four values private. Never commit them to this repository. The first APK signed with this new permanent key cannot update an installation signed with the old temporary GitHub Actions key; uninstall the old app once before installing the first permanently signed APK. Later APKs signed with this key will update normally.

## Local development
Node.js 22: run `npm install`, then `npm run dev`. Build with `npm run build`.

Application ID: `com.facelesstech.bubbleshooter`.
