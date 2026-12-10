import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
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
import { useAuth } from "../context/AuthContext";
import { getMonthlyBudget, saveMonthlyBudget } from "../storage/budgetStorage";
import { formatCurrency } from "../utils/formatCurrency";

// Displays and saves the current monthly budget.
export default function BudgetScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  const { user } = useAuth();
  // State: stores budget for this screen.
  const [budget, setBudget] = useState("");
  // State: stores saving for this screen.
  const [saving, setSaving] = useState(false);
  // State: stores loading budget for this screen.
  const [loadingBudget, setLoadingBudget] = useState(true);

  // Formats the current month label.
  const currentMonthLabel = useMemo(() => {
    return new Date().toLocaleDateString("en-PH", {
      month: "long",
      year: "numeric",
    });
  }, []);

  // Returns the current month key for budget storage.
  function getCurrentMonth() {
    const now = new Date();

    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0",
    )}-01`;
  }

  // Reads the saved monthly budget.
  const loadBudget = useCallback(async () => {
    try {
      setLoadingBudget(true);

      const now = new Date();

      const currentMonth = `${now.getFullYear()}-${String(
        now.getMonth() + 1,
      ).padStart(2, "0")}-01`;

      const data = await getMonthlyBudget(user.id, currentMonth.slice(0, 7));

      setBudget(
        data?.amount !== undefined && data?.amount !== null
          ? String(data.amount)
          : "",
      );
    } catch (error) {
      console.error("Unexpected error loading budget:", error);

      Alert.alert(
        "Unable to load budget",
        "An unexpected error occurred while loading your budget.",
      );
    } finally {
      setLoadingBudget(false);
    }
  }, []);

  // Refreshes local data whenever this screen gains focus.
  useFocusEffect(
    useCallback(() => {
      loadBudget();
    }, [loadBudget]),
  );

  // Updates the budget amount input.
  function handleBudgetChange(value) {
    const cleanedValue = value.replace(",", ".");

    if (/^\d*\.?\d{0,2}$/.test(cleanedValue)) {
      setBudget(cleanedValue);
    }
  }

  // Validates and saves the current form changes.
  async function handleSave() {
    if (saving) return;

    Keyboard.dismiss();

    const trimmedBudget = budget.trim();

    if (!trimmedBudget) {
      Alert.alert("Missing budget", "Please enter your monthly budget amount.");
      return;
    }

    const amount = Number(trimmedBudget);

    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert("Invalid budget", "Please enter a valid budget amount.");
      return;
    }

    if (amount > 999999999.99) {
      Alert.alert("Budget too large", "Please enter a smaller budget amount.");
      return;
    }

    try {
      setSaving(true);

      await saveMonthlyBudget(user.id, getCurrentMonth().slice(0, 7), amount);

      setBudget(String(amount));

      Alert.alert(
        "Budget saved",
        amount === 0
          ? `Your budget for ${currentMonthLabel} has been set to ₱0.00.`
          : `Your budget for ${currentMonthLabel} is now ${formatCurrency(
              amount,
            )}.`,
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      Alert.alert("Unable to save budget", message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <SafeAreaView style={styles.layout} edges={["top", "left", "right"]}>
      <Background screen="Budget" />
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
          {/* Top brand row - header ui */}
          <View style={styles.topBar}>
            <View style={styles.rowCenter}>
              <View style={styles.topBarIcon}>
                <Ionicons name="wallet" size={25} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.topBarTitle}>PesoTrack</Text>
                <Text style={styles.topBarSubtitle}>
                  Plan today. Build tomorrow.
                </Text>
              </View>
            </View>
            {/* Settings shortcut button */}
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => navigation.navigate("Settings")}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Open settings"
            >
              <Ionicons name="settings-outline" size={25} color="#1677F2" />
            </TouchableOpacity>
          </View>

          {/* Hero - introduction  */}
          <View style={styles.intro}>
            <View style={styles.rowCenter}>
              <View style={styles.introIcon}>
                <Ionicons name="cash-outline" size={38} color="#1677F2" />
              </View>
              <View style={styles.flexContainer}>
                <Text style={styles.introTitle}>Monthly</Text>
                <Text style={styles.introAccent}>Budget</Text>
              </View>
            </View>
            <Text style={styles.introDescription}>
              Set how much you want to spend this month.
            </Text>
          </View>

          {/* Budget card */}
          <View style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <View style={styles.rowCenter}>
                <View style={styles.budgetIcon}>
                  <Text style={styles.currencyIconText}>₱</Text>
                </View>
                <View>
                  <Text style={styles.budgetTitle}>Budget Amount</Text>
                  <Text style={styles.monthLabel}>{currentMonthLabel}</Text>
                </View>
              </View>
            </View>

            {loadingBudget ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color="#1677F2" />
                <Text style={styles.loadingText}>Loading budget...</Text>
              </View>
            ) : (
              <View style={styles.budgetInputRow}>
                <Text style={styles.currencySymbol}>₱</Text>
                <View style={styles.inputDivider} />
                {/* Budget amount input field */}
                <TextInput
                  style={styles.budgetInput}
                  value={budget}
                  onChangeText={handleBudgetChange}
                  keyboardType="decimal-pad"
                  placeholder="10000.00"
                  placeholderTextColor="#A0AEC0"
                  editable={!saving}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  maxLength={12}
                  accessibilityLabel="Monthly budget amount"
                />
              </View>
            )}
            <Text style={styles.budgetHint}>
              Enter 0 if you do not want to set a spending limit for this month.
            </Text>
            {/* Save or navigation button */}
            <TouchableOpacity
              style={[
                styles.saveBudgetButton,
                saving || loadingBudget
                  ? styles.disabledButton
                  : styles.enabledButton,
              ]}
              onPress={handleSave}
              disabled={saving || loadingBudget}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Save monthly budget"
            >
              {saving ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.savingText}>Saving...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="save-outline" size={22} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Save Budget</Text>
                  <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Tip */}
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb-outline" size={20} color="#1677F2" />
            </View>
            <View style={styles.flexContainer}>
              <Text style={styles.tipTitle}>Budget tip</Text>
              <Text style={styles.tipText}>
                Choose an amount that covers your regular expenses while leaving
                room for savings and unexpected costs.
              </Text>
            </View>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  topBar: {
    marginBottom: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  topBarIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#1677F2",
  },
  topBarTitle: { fontSize: 24, fontWeight: "800", color: "#071B46" },
  topBarSubtitle: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: "#66758D",
  },
  settingsButton: {
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
  },
  intro: { marginBottom: 28 },
  introIcon: {
    marginRight: 16,
    height: 74,
    width: 74,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: "#EAF3FF",
  },
  introTitle: {
    fontSize: 38,
    fontWeight: "800",
    lineHeight: 42,
    color: "#071B46",
  },
  introAccent: {
    fontSize: 38,
    fontWeight: "800",
    lineHeight: 42,
    color: "#1677F2",
  },
  introDescription: {
    marginTop: 20,
    maxWidth: 310,
    fontSize: 17,
    lineHeight: 28,
    color: "#586A84",
  },
  budgetCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#E0EBF6",
    backgroundColor: "#FFFFFF",
    padding: 24,
  },
  budgetHeader: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  budgetIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#DDEEFF",
  },
  currencyIconText: { fontSize: 27, fontWeight: "800", color: "#12305D" },
  budgetTitle: { fontSize: 22, fontWeight: "800", color: "#071B46" },
  monthLabel: { marginTop: 2, fontSize: 12, lineHeight: 16, color: "#718096" },
  loadingBox: {
    minHeight: 72,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D7E5F4",
    backgroundColor: "#F8FBFF",
  },
  loadingText: { marginTop: 8, fontSize: 12, lineHeight: 16, color: "#718096" },
  budgetInputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D7E5F4",
    backgroundColor: "#F8FBFF",
    paddingHorizontal: 16,
  },
  currencySymbol: {
    marginRight: 12,
    fontSize: 25,
    fontWeight: "700",
    color: "#56667D",
  },
  inputDivider: {
    marginRight: 12,
    height: 32,
    width: 1,
    backgroundColor: "#DCE8F5",
  },
  budgetInput: {
    flex: 1,
    minHeight: 68,
    color: "#071B46",
    fontSize: 23,
    fontWeight: "600",
  },
  budgetHint: { marginTop: 12, fontSize: 12, lineHeight: 20, color: "#8794A8" },
  saveBudgetButton: {
    marginTop: 20,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  disabledButton: { backgroundColor: "#7CB3F8" },
  enabledButton: { backgroundColor: "#1677F2" },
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
  tipCard: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 22,
    backgroundColor: "#EAF4FF",
    padding: 16,
  },
  tipIcon: {
    marginRight: 12,
    marginTop: 2,
    height: 36,
    width: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
  },
  tipTitle: { fontWeight: "700", color: "#17335F" },
  tipText: { marginTop: 4, fontSize: 14, lineHeight: 20, color: "#66758D" },
});
