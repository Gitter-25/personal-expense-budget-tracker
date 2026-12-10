import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  Alert,
  Keyboard,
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
import { registerUser } from "../storage/userStorage";

// Displays the local account registration form.
export default function SignupScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  // State: stores name for this screen.
  const [name, setName] = useState("");
  // State: stores email for this screen.
  const [email, setEmail] = useState("");
  // State: stores password for this screen.
  const [password, setPassword] = useState("");
  // State: stores confirm password for this screen.
  const [confirmPassword, setConfirmPassword] = useState("");
  // State: stores loading for this screen.
  const [loading, setLoading] = useState(false);
  // State: stores form error for this screen.
  const [formError, setFormError] = useState("");

  // State: stores show password for this screen.
  const [showPassword, setShowPassword] = useState(false);
  // State: stores show confirm password for this screen.
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validates registration fields and creates a local account.
  async function handleSignup() {
    if (loading) return;
    Keyboard.dismiss();
    setFormError("");

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim() || !trimmedEmail || !password || !confirmPassword) {
      setFormError("Please complete all fields.");
      return;
    }

    if (!emailPattern.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      // Register locally; no email confirmation or internet is required.
      await registerUser({
        name,
        email: trimmedEmail,
        password,
        confirmPassword,
      });
      Alert.alert("Account created", "You can now log in.", [
        { text: "Go to Login", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      setFormError(message);
      Alert.alert("Registration failed", message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <SafeAreaView
      style={styles.layout}
      edges={["top", "left", "right", "bottom"]}
    >
      <Background screen="Signup" />
      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flexContainer}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={true}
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
                  Start building better money habits.
                </Text>
              </View>
            </View>
          </View>

          {/* Signup card */}
          <View style={styles.signupCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Create account</Text>
              <Text style={styles.cardSubtitle}>
                Create your PesoTrack account and start managing your budget.
              </Text>
            </View>

            {/* Full Name input field */}
            <InputField
              label="Full Name"
              icon="person-outline"
              placeholder="Enter your full name"
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="name"
              textContentType="name"
              value={name}
              onChangeText={setName}
              editable={!loading}
              returnKeyType="next"
            />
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
              bottom={20}
              placeholder="Create a password"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              returnKeyType="next"
            />
            {/* Confirm Password input field */}
            <InputField
              label="Confirm Password"
              icon="shield-checkmark-outline"
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((v) => !v)}
              bottom={12}
              placeholder="Confirm your password"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              editable={!loading}
              returnKeyType="done"
            />
            <Text style={styles.passwordHint}>
              Password must contain at least 8 characters.
            </Text>
            {formError !== "" && (
              <Text style={styles.formError}>{formError}</Text>
            )}
            {/* Create Account button */}
            <Button
              title="Create Account"
              busyTitle="Creating account..."
              loading={loading}
              onPress={handleSignup}
            />

            {/* Login link */}
            <View style={styles.loginRow}>
              <Text style={styles.loginPrompt}>Already have an account? </Text>
              {/* Back button */}
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Go to login"
              >
                <Text style={styles.loginLink}>Login</Text>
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
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 64,
  },
  brandRow: { marginBottom: 20 },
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
  signupCard: {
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
  passwordHint: {
    marginBottom: 28,
    fontSize: 12,
    lineHeight: 20,
    color: "#8794A8",
  },
  formError: { color: "#B91C1C", marginBottom: 12, fontSize: 14 },
  loginRow: {
    marginTop: 28,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
  },
  loginPrompt: { fontSize: 14, lineHeight: 20, color: "#7A879A" },
  loginLink: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "800",
    color: "#1677F2",
  },
  footer: { marginTop: 20, alignItems: "center", paddingBottom: 24 },
  footerText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    fontStyle: "italic",
    color: "#79A9DB",
  },
});
