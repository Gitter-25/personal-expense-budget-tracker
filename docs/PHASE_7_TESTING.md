# Phase 7 — Functional testing

User-reported iPhone / Expo Go tests completed November 30, 2026.

| Milestone | Result |
|---|---|
| SDK compatibility and startup | Passed; Expo Doctor 20/20 before final cleanup |
| Registration and login | Passed; duplicate and wrong-password rejection verified |
| Session persistence and logout | Passed |
| Expense CRUD and restart persistence | All five tests passed |
| Budget set, calculate, update, exceed and persist | All five tests passed |
| Dashboard and statistics | All eight tests passed, including icon and chart fixes |
| Profile, navigation and account isolation | All six tests passed |
| Offline core operations and persistence | All ten tests passed |

Measured password hashing on the test iPhone: 600,000 iterations took 131231 ms; new 10,000-iteration accounts took about 2186–2192 ms. This is a classroom-only security tradeoff.

Offline tests were performed after loading the Expo Go bundle. Standalone offline cold start, Android and browser regression testing are not confirmed. Final comment/diagnostic cleanup requires a smoke test.
