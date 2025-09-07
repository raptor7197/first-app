# MintCoral Chat (Expo + Node/socket.io)

## Prereqs
- Node 18+
- Android Studio (for emulator) or Xcode (iOS)
- Yarn or npm

## Folders
- `mintcoral-app/`: Expo React Native app (Android/iOS)
- `mintcoral-server/`: Node/Express + socket.io demo backend

## Run backend
```bash
cd mintcoral-server
npm i
npm run start
```
The server runs on `http://localhost:4000` with socket namespace at `/chat`.

## Run app (Android)
```bash
cd mintcoral-app
npm i
npx expo start
# press 'a' for Android emulator or run: expo run:android
```

## Notes
- Tokens: access in AsyncStorage, refresh in SecureStore.
- Socket handshake sends `auth.token = 'Bearer <JWT>'`.
- Reanimated plugin is configured in `babel.config.js`.
- This scaffold is native-focused (no web target). 