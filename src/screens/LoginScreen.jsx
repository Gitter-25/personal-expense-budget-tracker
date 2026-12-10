import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Background from "../components/Background";
import Button from "../components/Button";
import InputField from "../components/InputField";
import { useAuth } from "../context/AuthContext";

// Displays the local account login form.
export default function LoginScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  const { signIn } = useAuth();
  // State: stores email for this screen.
  const [email, setEmail] = useState("");
  // State: stores password for this screen.
  const [password, setPassword] = useState("");
  // State: stores loading for this screen.
  const [loading, setLoading] = useState(false);
  // State: stores show password for this screen.
  const [showPassword, setShowPassword] = useState(false);

  // Validates credentials and starts the local session.
  async function handleLogin() {
    if (loading) return;

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      Alert.alert(
        "Missing information",
        "Please enter your email and password.",
      );
      return;
    }
    // start the authentication process
    try {
      setLoading(true);

      // Verify local credentials and persist the session.
      await signIn(trimmedEmail, password);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      Alert.alert("Login failed", message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <SafeAreaView
      style={styles.layout}
      edges={["top", "left", "right", "bottom"]}
    >
      <Background screen="Login" />
      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flexContainer}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* PesoTrack branding */}
          <View style={styles.brandRow}>
            <View style={styles.brandIconWrapper}>
              <View style={styles.brandIcon}>
                <Ionicons name="wallet" size={36} color="#FFFFFF" />
              </View>
              <View style={styles.flexContainer}>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.pesoText}>Peso</Text>
                  <Text style={styles.trackText}>Track</Text>
                </View>
                <Text style={styles.brandSubtitle}>
                  Plan today. Build tomorrow.
                </Text>
              </View>
            </View>
          </View>

          {/* Login card */}
          <View style={styles.loginCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Welcome back</Text>
              <Text style={styles.cardSubtitle}>
                Log in to manage your expenses and stay on track.
              </Text>
            </View>

            {/* Email input field */}
            <InputField
              label="Email"
              icon="mail-outline"
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              value={email}
              onChangeText={setEmail}
              editable={!loading}
              returnKeyType="next"
              accessibilityLabel="Email address"
            />
            {/* Password input field */}
            <InputField
              label="Password"
              icon="lock-closed-outline"
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              bottom={28}
              placeholder="Enter your password"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            {/* Login button */}
            <Button
              title="Login"
              busyTitle="Logging in..."
              loading={loading}
              onPress={handleLogin}
            />

            {/* Signup */}
            <View style={styles.signupRow}>
              <Text style={styles.signupPrompt}>Don't have an account? </Text>
              {/* Create account link */}
              <TouchableOpacity
                onPress={() => navigation.navigate("Signup")}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Create a new account"
              >
                <Text style={styles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Better habits. Brighter future.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles for this UI.
// Screen styles: compact groups with descriptive names.
const styles = StyleSheet.create({
  layout: { flex: 1, backgroundColor: "#F4F9FF" },
  flexContainer: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  brandRow: { marginBottom: 24 },
  brandIconWrapper: { flexDirection: "row", alignItems: "center" },
  brandIcon: {
    marginRight: 16,
    height: 68,
    width: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "#1677F2",
  },
  brandTitleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
  },
  pesoText: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.85,
    color: "#071B46",
  },
  trackText: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.85,
    color: "#1677F2",
  },
  brandSubtitle: { marginTop: 4, fontSize: 15, color: "#65758B" },
  loginCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#E0EBF6",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  cardHeader: { marginBottom: 28 },
  cardTitle: { fontSize: 31, fontWeight: "800", color: "#071B46" },
  cardSubtitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 24,
    color: "#718096",
  },
  signupRow: {
    marginTop: 28,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
  },
  signupPrompt: { fontSize: 14, lineHeight: 20, color: "#7A879A" },
  signupLink: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "800",
    color: "#1677F2",
  },
  footer: { marginTop: 20, alignItems: "center", paddingBottom: 16 },
  footerText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    fontStyle: "italic",
    color: "#79A9DB",
  },
});
