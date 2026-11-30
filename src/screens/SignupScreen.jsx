import InputField from "../components/InputField";
import Button from "../components/Button";
import Background from "../components/Background";
import { Ionicons } from "@expo/vector-icons";
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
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
      await registerUser({ name, email: trimmedEmail, password, confirmPassword });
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
        style={styles.pesotrackBranding4}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.pesotrackBranding4}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          {/* PesoTrack branding */}
          <View style={styles.pesotrackBranding}>
            <View style={styles.pesotrackBranding2}>
              <View style={styles.pesotrackBranding3}>
                <Ionicons name="wallet" size={36} color="#FFFFFF" />
              </View>
              <View style={styles.pesotrackBranding4}>
                <View style={styles.pesotrackBranding5}>
                  <Text style={styles.pesotrackBranding6}>
                    Peso
                  </Text>
                  <Text style={styles.pesotrackBranding7}>
                    Track
                  </Text>
                </View>
                <Text style={styles.pesotrackBranding8}>
                  Start building better money habits.
                </Text>
              </View>
            </View>
          </View>

          {/* Signup card */}
          <View style={styles.signupCard}>
            <View style={styles.signupCard2}>
              <Text style={styles.signupCard3}>
                Create account
              </Text>
              <Text style={styles.signupCard4}>
                Create your PesoTrack account and start managing your budget.
              </Text>
            </View>

            {/* Full Name input field */}
            <InputField label="Full Name" icon="person-outline" placeholder="Enter your full name" autoCapitalize="words" autoCorrect={false} autoComplete="name" textContentType="name" value={name} onChangeText={setName} editable={!loading} returnKeyType="next" />
            {/* Email input field */}
            <InputField label="Email" icon="mail-outline" placeholder="Enter your email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" value={email} onChangeText={setEmail} editable={!loading} returnKeyType="next" accessibilityLabel="Email address" />
            {/* Password input field */}
            <InputField label="Password" icon="lock-closed-outline" visible={showPassword} onToggle={() => setShowPassword(v => !v)} bottom={20} placeholder="Create a password" autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" value={password} onChangeText={setPassword} editable={!loading} returnKeyType="next"  />
            {/* Confirm Password input field */}
            <InputField label="Confirm Password" icon="shield-checkmark-outline" visible={showConfirmPassword} onToggle={() => setShowConfirmPassword(v => !v)} bottom={12} placeholder="Confirm your password" autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" value={confirmPassword} onChangeText={setConfirmPassword} editable={!loading} returnKeyType="done" />
            <Text style={styles.confirmPassword2}>Password must contain at least 8 characters.</Text>
            {formError !== "" && <Text style={styles.formError}>{formError}</Text>}
            {/* Create Account button */}
            <Button title="Create Account" busyTitle="Creating account..." loading={loading} onPress={handleSignup} />

            {/* Login link */}
            <View style={styles.loginLink}>
              <Text style={styles.loginLink2}>
                Already have an account?{" "}
              </Text>
              {/* Back button */}
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Go to login"
              >
                <Text style={styles.loginLink3}>
                  Login
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footer2}>
              Better habits. Brighter future.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles for this UI.
const styles = StyleSheet.create({
  pesotrackBranding: {
    marginBottom: 20
  },

  pesotrackBranding2: {
    flexDirection: "row",
    alignItems: "center"
  },

  pesotrackBranding3: {
    marginRight: 16,
    height: 68,
    width: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "#1677F2"
  },

  pesotrackBranding4: {
    flex: 1
  },

  pesotrackBranding5: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline"
  },

  pesotrackBranding6: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.85,
    color: "#071B46"
  },

  pesotrackBranding7: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.85,
    color: "#1677F2"
  },

  pesotrackBranding8: {
    marginTop: 4,
    fontSize: 15,
    color: "#65758B"
  },

  signupCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#E0EBF6",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingVertical: 24
  },

  signupCard2: {
    marginBottom: 28
  },

  signupCard3: {
    fontSize: 31,
    fontWeight: "800",
    color: "#071B46"
  },

  signupCard4: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 24,
    color: "#718096"
  },

  confirmPassword2: {
    marginBottom: 28,
    fontSize: 12,
    lineHeight: 20,
    color: "#8794A8"
  },

  loginLink: {
    marginTop: 28,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center"
  },

  loginLink2: {
    fontSize: 14,
    lineHeight: 20,
    color: "#7A879A"
  },

  loginLink3: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "800",
    color: "#1677F2"
  },

  footer: {
    marginTop: 20,
    alignItems: "center",
    paddingBottom: 24
  },

  footer2: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    fontStyle: "italic",
    color: "#79A9DB"
  },

  layout: {
    flex: 1,
    backgroundColor: "#F4F9FF"
  },

  formError: {
    color: "#B91C1C",
    marginBottom: 12,
    fontSize: 14
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 64
  },

});
