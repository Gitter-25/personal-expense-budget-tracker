# Offline architecture

The former Supabase-backed prototype was migrated to local JavaScript/JSX screens, React Navigation and AsyncStorage. Existing remote records are not imported. No remote backend or external API is used.

User, category, expense and budget records are stored locally as JSON. Storage helpers serialize list updates. Authentication uses salted PBKDF2-SHA256 hashes and stores the iteration count per account. Native session IDs are stored in Expo SecureStore; web uses AsyncStorage.

New accounts use 10,000 iterations for classroom testing, not production security. AsyncStorage is unencrypted; account isolation is application-level only. Core offline behavior was tested on iPhone after the bundle loaded; standalone offline startup is unverified.
