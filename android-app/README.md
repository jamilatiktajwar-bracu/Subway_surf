# Metro Dash 3D — Android APK

This folder contains the React Native / Expo Android app wrapper for the existing Subway_surf game.

## What is included
- React Native app shell with immersive portrait gameplay.
- The complete current game HTML is bundled at `assets/game.html`; it is not loaded from the Render website.
- Three.js is loaded by the game from jsDelivr, with an unpkg fallback. Internet access is therefore required for the 3D engine and the optional global leaderboard.
- Game progress and shop data continue to use WebView local storage on the device.

## Build an installable APK
Use Node.js 22.13+ and an Expo account.

```bash
cd android-app
npm install
npx expo-doctor
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

When the EAS build finishes, download the APK from the build page and install it on an Android phone. The first cloud build requires an Expo account; EAS may ask to create the Android signing key.

For Google Play publishing, use:
```bash
npx eas-cli build --platform android --profile production
```

## Development
```bash
npm start
```

The Android app packages the existing Three.js game inside a React Native WebView. It is an Android APK, but the game engine itself remains the existing HTML/Three.js game rather than a native 3D rewrite.


Build workflow maintained in `.github/workflows/android-apk.yml`.
