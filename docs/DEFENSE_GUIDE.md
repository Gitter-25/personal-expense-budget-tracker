# Defense guide

## Explain the architecture
App.js wraps the root in AuthProvider and selects guest or authenticated navigation. Tabs.jsx defines Add, Statistics, Home, Budget and Settings. Each screen contains its own state, event handlers, JSX and StyleSheet. Shared inputs and buttons are in components/.

## Code walkthrough
| Topic | File | Explain |
|---|---|---|
| Registration | SignupScreen.jsx, userStorage.js, passwordUtils.js | Validate fields, reject duplicates, salt/hash password, save account |
| Login | LoginScreen.jsx, AuthContext.js | Verify password, create session, update shared user |
| Lifecycle | AuthContext.js, HomeScreen.jsx, StatisticsScreen.jsx | Restore on mount; refresh data when screen gains focus |
| Navigation | App.js, Tabs.jsx, HomeScreen.jsx | Guest/authenticated stacks, tabs, edit route ID |
| Create | AddExpenseScreen.jsx, expenseStorage.js | Validate input and save local expense |
| Read/delete | HomeScreen.jsx, expenseStorage.js | Load records and confirm deletion |
| Update | EditExpenseScreen.jsx, expenseStorage.js | Load selected ID and save changes |
| Budget | BudgetScreen.jsx, budgetStorage.js | Store amount by user and month |
| Statistics | StatisticsScreen.jsx | Derive totals, percentages and seven-day chart |
| Profile | ProfileScreen.jsx, userStorage.js | Update saved name |
| Persistence | storageHelpers.js, sessionStorage.js | JSON storage and session restoration |

## Demo sequence
Register or log in; set a budget; add an expense; show Home and Statistics; edit and delete; restart and demonstrate persistence; update profile; demonstrate airplane-mode operations after loading.

## Be accurate during defense
API fetching is not implemented. AsyncStorage is local storage, not a remote database. SecureStore holds native session IDs, not all financial records. The reduced password work factor is a classroom compromise. Do not claim production security or standalone offline startup testing.
