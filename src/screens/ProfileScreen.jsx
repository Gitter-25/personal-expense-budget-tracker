import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Background from "../components/Background";
import { restoreSession } from "../storage/sessionStorage";
import { updateUserName } from "../storage/userStorage";

// Displays and updates the account profile.
export default function ProfileScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  // State: stores email for this screen.
  const [email, setEmail] = useState("");
  // State: stores full name for this screen.
  const [fullName, setFullName] = useState("");
  // State: stores original full name for this screen.
  const [originalFullName, setOriginalFullName] = useState("");
  // State: stores loading for this screen.
  const [loading, setLoading] = useState(true);
  // State: stores saving for this screen.
  const [saving, setSaving] = useState(false);

  // Runs the loading logic when the screen mounts or its dependencies change.
  useEffect(() => {
    loadProfile();
  }, []);

  // Reads the saved account profile.
  async function loadProfile() {
    try {
      setLoading(true);

      const user = await restoreSession();

      if (!user) {
        Alert.alert(
          "Session error",
          "Your account could not be verified. Please log in again.",
        );

        navigation.goBack();
        return;
      }

      setEmail(user.email ?? "");

      const loadedName = user.name;

      setFullName(loadedName);
      setOriginalFullName(loadedName);
    } catch (error) {
      console.error("Unexpected error loading profile:", error);

      Alert.alert(
        "Unable to load profile",
        "An unexpected error occurred while loading your profile.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Validates and saves the current form changes.
  async function handleSave() {
    if (saving) return;

    Keyboard.dismiss();

    const trimmedName = fullName.trim();

    if (!trimmedName) {
      Alert.alert("Missing information", "Please enter your full name.");
      return;
    }

    if (trimmedName.length < 2) {
      Alert.alert("Invalid name", "Please enter at least 2 characters.");
      return;
    }

    if (trimmedName === originalFullName.trim()) {
      Alert.alert(
        "No changes",
        "Your profile information is already up to date.",
      );
      return;
    }

    try {
      setSaving(true);

      const user = await restoreSession();

      if (!user) {
        Alert.alert(
          "Session error",
          "Your session could not be verified. Please log in again.",
        );

        navigation.goBack();
        return;
      }

      await updateUserName(user.id, trimmedName);

      setFullName(trimmedName);
      setOriginalFullName(trimmedName);

      Alert.alert(
        "Profile saved",
        "Your profile has been updated successfully.",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      Alert.alert("Unable to save profile", message);
    } finally {
      setSaving(false);
    }
  }

  const hasChanges = fullName.trim() !== originalFullName.trim();
  if (loading) {
    return (
      <SafeAreaView
        style={styles.layout}
        edges={["top", "left", "right", "bottom"]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#1677F2" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.layout}
      edges={["top", "left", "right", "bottom"]}
    >
      <Background screen="Profile" />
      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flexContainer}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            {/* Back button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={24} color="#1677F2" />
            </TouchableOpacity>
            <View style={styles.flexContainer}>
              <Text style={styles.headerTitle}>My Profile</Text>
              <Text style={styles.headerSubtitle}>
                Manage your account information
              </Text>
            </View>
          </View>

          {/* Profile summary */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={38} color="#1677F2" />
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.profileName}
            >
              {fullName.trim() || "PesoTrack User"}
            </Text>
            <Text numberOfLines={1} style={styles.profileEmail}>
              {email || "No email available"}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Email */}
            <Text style={styles.fieldLabel}>Email</Text>
            <View style={styles.emailField}>
              <Ionicons name="mail-outline" size={21} color="#8AA0BB" />
              <View style={styles.inputDivider} />
              {/* Read-only email field */}
              <TextInput
                style={styles.emailInput}
                value={email}
                editable={false}
                accessibilityLabel="Email address"
              />
            </View>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.nameField}>
              <Ionicons name="person-outline" size={21} color="#6EA8F4" />
              <View style={styles.inputDivider} />
              {/* Full name input field */}
              <TextInput
                style={styles.nameInput}
                placeholder="Enter your full name"
                placeholderTextColor="#A0AEC0"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoCorrect={false}
                editable={!saving}
                returnKeyType="done"
                onSubmitEditing={handleSave}
                maxLength={80}
                accessibilityLabel="Full name"
              />
            </View>
            <Text style={styles.characterCount}>{fullName.length}/80</Text>

            {/* Save */}
            {/* Save or navigation button */}
            <TouchableOpacity
              style={[
                styles.saveButton,
                saving
                  ? styles.savingButton
                  : hasChanges
                    ? styles.enabledButton
                    : styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={saving || !hasChanges}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Save profile changes"
              accessibilityState={{
                disabled: saving || !hasChanges,
              }}
            >
              {saving ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.savingText}>Saving...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="save-outline" size={21} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>
                    {hasChanges ? "Save Changes" : "Saved"}
                  </Text>
                  <Ionicons name="checkmark" size={21} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          </View>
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
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  flexContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
  header: { marginBottom: 28, flexDirection: "row", alignItems: "center" },
  backButton: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
  },
  headerTitle: { fontSize: 26, fontWeight: "800", color: "#071B46" },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: "#66758D",
  },
  profileCard: {
    marginBottom: 20,
    alignItems: "center",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  avatar: {
    height: 80,
    width: 80,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EAF3FF",
  },
  profileName: {
    marginTop: 16,
    maxWidth: "100%",
    fontSize: 22,
    fontWeight: "800",
    color: "#071B46",
  },
  profileEmail: {
    marginTop: 4,
    maxWidth: "100%",
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  form: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  fieldLabel: {
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#17335F",
  },
  emailField: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D7E5F4",
    backgroundColor: "#F3F6FA",
    paddingHorizontal: 16,
  },
  inputDivider: {
    marginHorizontal: 12,
    height: 28,
    width: 1,
    backgroundColor: "#DCE8F5",
  },
  emailInput: { flex: 1, minHeight: 54, color: "#66758D", fontSize: 16 },
  nameField: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D7E5F4",
    backgroundColor: "#F8FBFF",
    paddingHorizontal: 16,
  },
  nameInput: { flex: 1, minHeight: 54, color: "#071B46", fontSize: 16 },
  characterCount: {
    marginTop: 8,
    textAlign: "right",
    fontSize: 12,
    lineHeight: 16,
    color: "#94A3B8",
  },
  saveButton: {
    marginTop: 20,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  savingButton: { backgroundColor: "#7CB3F8" },
  enabledButton: { backgroundColor: "#1677F2" },
  disabledButton: { backgroundColor: "#B7D3F7" },
  savingText: {
    marginLeft: 12,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  saveButtonText: {
    marginHorizontal: 12,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  footer: { marginTop: 24, alignItems: "center" },
  footerText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    fontStyle: "italic",
    color: "#79A9DB",
  },
});
