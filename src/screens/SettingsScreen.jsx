import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Background from "../components/Background";
import { useAuth } from "../context/AuthContext";

// Displays account settings and logout controls.
export default function SettingsScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  const { user, signOut } = useAuth();
  // State: stores email for this screen.
  const [email, setEmail] = useState("");
  // State: stores loading user for this screen.
  const [loadingUser, setLoadingUser] = useState(true);
  // State: stores user load failed for this screen.
  const [userLoadFailed, setUserLoadFailed] = useState(false);
  // State: stores logging out for this screen.
  const [loggingOut, setLoggingOut] = useState(false);

  // Loads the current account information into screen state.
  const loadUser = useCallback(async () => {
    try {
      setLoadingUser(true);
      setUserLoadFailed(false);

      if (!user) {
        setEmail("");
        setUserLoadFailed(true);
        return;
      }

      setEmail(user.email ?? "");
    } catch (error) {
      console.error("Unexpected error loading user:", error);
      setUserLoadFailed(true);
    } finally {
      setLoadingUser(false);
    }
  }, [user]);

  // Runs the loading logic when the screen mounts or its dependencies change.
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Confirms logout and clears the session.
  function handleLogout() {
    if (loggingOut) return;

    Alert.alert("Log Out", "Are you sure you want to log out of PesoTrack?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            setLoggingOut(true);

            await signOut();
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : "An unexpected error occurred.";

            Alert.alert("Unable to log out", message);
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  }
  return (
    <SafeAreaView style={styles.layout} edges={["top", "left", "right"]}>
      <Background screen="Settings" />
      <ScrollView
        style={styles.flexContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="settings" size={26} color="#FFFFFF" />
          </View>
          <View style={styles.flexContainer}>
            <Text style={styles.headerTitle}>Settings</Text>
            <Text style={styles.headerSubtitle}>
              Manage your account and preferences
            </Text>
          </View>
        </View>

        {/* Account */}
        <View style={styles.accountCard}>
          <View style={styles.accountRow}>
            <View style={styles.accountIcon}>
              <Ionicons name="person" size={28} color="#1677F2" />
            </View>
            <View style={styles.flexContainer}>
              <Text style={styles.accountTitle}>Account</Text>

              {loadingUser ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#1677F2" />
                  <Text style={styles.loadingText}>Loading account...</Text>
                </View>
              ) : userLoadFailed ? (
                <View style={styles.errorRow}>
                  <Text style={styles.errorText}>Unable to load account.</Text>
                  {/* Retry loading account button */}
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={loadUser}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Retry loading account"
                  >
                    <Ionicons name="refresh" size={16} color="#1677F2" />
                    <Text style={styles.retryText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text numberOfLines={1} style={styles.accountEmail}>
                  {email || "No email available"}
                </Text>
              )}
            </View>
          </View>

          {/* Profile */}
          {/* Open profile button */}
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate("Profile")}
            disabled={loadingUser || loggingOut}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open my profile"
            accessibilityHint="View and update your profile details"
            accessibilityState={{
              disabled: loadingUser || loggingOut,
            }}
          >
            <View style={styles.profileIcon}>
              <Ionicons name="person-outline" size={21} color="#1677F2" />
            </View>
            <View style={styles.flexContainer}>
              <Text style={styles.profileTitle}>My Profile</Text>
              <Text style={styles.profileSubtitle}>
                View and update your profile details
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8AA0BB" />
          </TouchableOpacity>
        </View>

        {/* App information */}
        <View style={styles.appCard}>
          <View style={styles.accountRow}>
            <View style={styles.appIcon}>
              <Ionicons name="wallet" size={23} color="#1677F2" />
            </View>
            <View style={styles.flexContainer}>
              <Text style={styles.appTitle}>PesoTrack</Text>
              <Text style={styles.appSubtitle}>
                Plan today. Build tomorrow.
              </Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        {/* Logout button */}
        <TouchableOpacity
          style={[
            styles.logoutButton,
            loggingOut ? styles.disabledButton : styles.enabledButton,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{
            disabled: loggingOut,
          }}
        >
          {loggingOut ? (
            <>
              <ActivityIndicator size="small" color="#D92D5E" />
              <Text style={styles.loggingOutText}>Logging out...</Text>
            </>
          ) : (
            <>
              <Ionicons name="log-out-outline" size={21} color="#D92D5E" />
              <Text style={styles.logoutText}>Log Out</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>PesoTrack</Text>
          <Text style={styles.footerText}>Better habits. Brighter future.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Styles for this UI.
// Screen styles: compact groups with descriptive names.
const styles = StyleSheet.create({
  layout: { flex: 1, backgroundColor: "#F4F9FF" },
  flexContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
  header: { marginBottom: 28, flexDirection: "row", alignItems: "center" },
  headerIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#1677F2",
  },
  headerTitle: { fontSize: 26, fontWeight: "800", color: "#071B46" },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: "#66758D",
  },
  accountCard: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  accountRow: { flexDirection: "row", alignItems: "center" },
  accountIcon: {
    marginRight: 16,
    height: 56,
    width: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EAF3FF",
  },
  accountTitle: { fontSize: 20, fontWeight: "800", color: "#071B46" },
  loadingRow: { marginTop: 8, flexDirection: "row", alignItems: "center" },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  errorRow: { marginTop: 8 },
  errorText: { fontSize: 14, lineHeight: 20, color: "#D92D5E" },
  retryButton: {
    marginTop: 8,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
  },
  retryText: {
    marginLeft: 4,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#1677F2",
  },
  accountEmail: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: "#66758D",
  },
  profileButton: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#F7FAFF",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  profileIcon: {
    marginRight: 12,
    height: 40,
    width: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#E8F2FF",
  },
  profileTitle: { fontWeight: "700", color: "#071B46" },
  profileSubtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: "#7A879A",
  },
  appCard: {
    marginTop: 20,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  appIcon: {
    marginRight: 12,
    height: 44,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EAF3FF",
  },
  appTitle: { fontSize: 18, fontWeight: "800", color: "#071B46" },
  appSubtitle: { marginTop: 4, fontSize: 14, lineHeight: 20, color: "#718096" },
  logoutButton: {
    marginTop: 24,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  disabledButton: { backgroundColor: "#F5B5C5" },
  enabledButton: { backgroundColor: "#FDE8EE" },
  loggingOutText: { marginLeft: 12, fontWeight: "800", color: "#D92D5E" },
  logoutText: { marginLeft: 8, fontWeight: "800", color: "#D92D5E" },
  footer: { marginTop: 28, alignItems: "center" },
  footerTitle: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    color: "#9AA8B9",
  },
  footerText: { marginTop: 4, fontSize: 11, color: "#AAB5C3" },
});
