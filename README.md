# PesoTrack — Offline Expense and Budget Tracker

PesoTrack is a React Native / Expo academic mobile application for recording expenses, setting monthly budgets and reviewing spending. Core operations use local storage rather than a remote backend.

## Features
- Local email/password registration, login, logout and persistent sessions.
- User-specific expense creation, viewing, editing and deletion.
- Default categories: Food, Transport, Shopping and Bills.
- Monthly budget, remaining balance and spending progress.
- Monthly statistics, seven-day chart and category breakdown.
- Profile name editing and persistent local records.

## Technology
JavaScript / JSX, React Native, Expo SDK 58, React Navigation (native stack and bottom tabs), React Context, React hooks, StyleSheet, AsyncStorage, Expo SecureStore, Expo Crypto and Noble Hashes. No Supabase configuration or external API is required.

## Installation
```powershell
git clone https://github.com/Gitter-25/personal-expense-budget-tracker.git
cd personal-expense-budget-tracker
npm ci
npx expo-doctor
npx expo start --tunnel --clear --go
```
Use a compatible Expo Go client. Tunnel startup requires internet; the loaded application's core features work offline.

## Project structure
```text
App.js                 Root providers and stack navigation
src/
  components/          Six reusable UI components
  context/             Authentication state and session actions
  navigation/          Bottom tab navigation
  screens/             Nine screen components and screen-local styles
  storage/             AsyncStorage CRUD and session persistence
  utils/               Currency, category and password helpers
docs/                  Migration, testing and defense notes
```

## Data flow
Screen inputs update React state. Event handlers validate input and call storage functions. Storage helpers read and write JSON records in AsyncStorage. Screens reload records on focus or mount as appropriate. AuthContext shares the signed-in account; native sessions use SecureStore, with AsyncStorage fallback on web.

## Security and limitations
Passwords are salted and hashed using PBKDF2-SHA256. New accounts use 10,000 iterations for classroom performance testing only; older accounts retain their stored work factor. This reduced work factor is not production-grade. AsyncStorage is not encrypted. Local account separation is not a security boundary against device tampering. No remote recovery, synchronization or import of old Supabase records is provided.

## Academic requirements
- Lifecycles: useEffect and useFocusEffect.
- Advanced navigation: native stack, bottom tabs and route parameters.
- State management: useState, useMemo and AuthContext.
- AsyncStorage: create, read, update, delete and persistence.
- API fetching: not implemented; the project intentionally remains offline-first.

## Testing and defense
See [testing results](docs/PHASE_7_TESTING.md), [offline architecture](docs/OFFLINE_REFACTOR.md) and [defense guide](docs/DEFENSE_GUIDE.md).
