# Bubble Shooter

A touch-first Bubble Shooter Android game built with HTML5 Canvas, CSS and vanilla JavaScript, packaged with Capacitor.

## Gameplay

- Drag on the playfield to aim; release your finger to shoot.
- Match three or more connected bubbles of the same colour.
- Bubbles no longer connected to the ceiling fall and award bonus points.
- Shots bounce off the side walls.
- The board advances after a sequence of shots.
- Score and best score are stored locally on the device.
- The game runs offline after installation and does not require an account or API.

## Build an Android APK with GitHub Actions

A push to the `main` branch starts the **Build Bubble Shooter APK** workflow. You can also run it manually from the repository's **Actions** tab using **Run workflow**.

After the workflow succeeds:
1. Open the successful workflow run.
2. Scroll to the **Artifacts** section.
3. Download `bubble-shooter-debug-apk`.
4. Extract the ZIP and install `app-debug.apk` on your Android device.

This workflow creates a debug-signed APK for direct testing and installation. A Play Store release requires a separately configured release signing key.

## Local development

Requirements: Node.js 22. For Android builds, Java 21 and the Android SDK are also required.

```bash
npm install
npm run dev
```

Build the web assets:

```bash
npm run build
```

## Android application

- Application ID: `com.facelesstech.bubbleshooter`
- App name: `Bubble Shooter`
- Android wrapper: Capacitor 7
- Rendering: HTML Canvas 2D
- Game logic: JavaScript
