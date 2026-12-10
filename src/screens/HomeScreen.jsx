import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Background from "../components/Background";
import { useAuth } from "../context/AuthContext";
import { getMonthlyBudget } from "../storage/budgetStorage";
import { deleteExpense, getExpenses } from "../storage/expenseStorage";
import { getCategoryOptions, toScreenExpense } from "../utils/finance";
import { formatCurrency } from "../utils/formatCurrency";

// Formats a saved date for display.
const formatExpenseDate = (date) => {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) {
    return date;
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
};

// Displays the monthly summary and recent expenses.
export default function HomeScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  const { user } = useAuth();
  // State: stores expenses for this screen.
  const [expenses, setExpenses] = useState([]);
  // State: stores loading expenses for this screen.
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  // State: stores refreshing for this screen.
  const [refreshing, setRefreshing] = useState(false);
  // State: stores monthly budget for this screen.
  const [monthlyBudget, setMonthlyBudget] = useState(0);

  // Calculates monthly spending whenever expenses change.
  const monthlySpent = useMemo(() => {
    return expenses.reduce(
      (total, expense) => total + Number(expense.amount),
      0,
    );
  }, [expenses]);

  const remainingBudget = monthlyBudget - monthlySpent;

  const budgetProgress =
    monthlyBudget > 0 ? Math.min(monthlySpent / monthlyBudget, 1) : 0;

  const budgetProgressPercentage =
    monthlyBudget > 0
      ? Math.min(Math.round((monthlySpent / monthlyBudget) * 100), 100)
      : 0;

  const recentExpenses = expenses.slice(0, 5);

  // Reads expenses, categories and budget, then filters the current month.
  const loadExpenses = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoadingExpenses(true);
      }

      const now = new Date();

      const currentMonth = `${now.getFullYear()}-${String(
        now.getMonth() + 1,
      ).padStart(2, "0")}-01`;

      const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      const nextMonth = `${nextMonthDate.getFullYear()}-${String(
        nextMonthDate.getMonth() + 1,
      ).padStart(2, "0")}-01`;

      const [records, budget, categories] = await Promise.all([
        getExpenses(user.id),
        getMonthlyBudget(user.id, currentMonth.slice(0, 7)),
        getCategoryOptions(user.id),
      ]);
      setMonthlyBudget(budget?.amount ?? 0);
      setExpenses(
        records
          .map(toScreenExpense)
          .filter(
            (e) => e.expense_date >= currentMonth && e.expense_date < nextMonth,
          )
          .sort(
            (a, b) =>
              b.expense_date.localeCompare(a.expense_date) ||
              b.created_at.localeCompare(a.created_at),
          )
          .map((e) => ({
            ...e,
            category: categories.find((c) => c.id === e.category_id) ?? null,
          })),
      );
    } catch (error) {
      console.error("Unexpected error loading home data:", error);

      Alert.alert(
        "Unable to load data",
        "An unexpected error occurred while loading your data.",
      );
    } finally {
      if (showLoading) {
        setLoadingExpenses(false);
      }
    }
  }, []);

  // Reloads data when the user pulls down to refresh.
  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadExpenses(false);
    } finally {
      setRefreshing(false);
    }
  }, [loadExpenses]);

  // Confirms deletion and removes the expense from storage and state.
  function handleDeleteExpense(expenseId) {
    Alert.alert(
      "Delete Expense",
      "Are you sure you want to delete this expense?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteExpense(user.id, expenseId);

              setExpenses((currentExpenses) =>
                currentExpenses.filter((expense) => expense.id !== expenseId),
              );

              Alert.alert("Expense deleted", "The expense has been deleted.");
            } catch (error) {
              const message =
                error instanceof Error
                  ? error.message
                  : "An unexpected error occurred.";

              Alert.alert("Unable to delete expense", message);
            }
          },
        },
      ],
    );
  }

  // Navigates to the edit screen with the expense ID.
  function handleEditExpense(expense) {
    navigation.navigate("EditExpense", { id: expense.id });
  }

  // Refreshes local data whenever this screen gains focus.
  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [loadExpenses]),
  );
  return (
    <SafeAreaView style={styles.layout} edges={["top", "left", "right"]}>
      <Background screen="Home" />
      <ScrollView
        style={styles.flexContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#1677F2"
          />
        }
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.topBarTitleRow}>
            <View style={styles.topBarIcon}>
              <Ionicons name="home" size={25} color="#FFFFFF" />
            </View>
            <Text style={styles.topBarTitle}>Home</Text>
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

        {/* PesoTrack branding */}
        <View style={styles.brandRow}>
          <View style={styles.brandIcon}>
            <Ionicons name="wallet" size={38} color="#FFFFFF" />
          </View>
          <View style={styles.flexContainer}>
            <View style={styles.brandTitleRow}>
              <Text style={styles.pesoText}>Peso</Text>
              <Text style={styles.trackText}>Track</Text>
            </View>
            <Text style={styles.brandSubtitle}>
              Manage your personal expenses
            </Text>
          </View>
        </View>
        {/* Budget Summary */}
        <View style={styles.budgetCard}>
          <View pointerEvents="none" style={styles.purpleCircle} />
          <View pointerEvents="none" style={styles.blueCircle} />
          <View style={styles.topBarTitleRow}>
            <View style={styles.budgetIcon}>
              <Ionicons name="wallet-outline" size={29} color="#FFFFFF" />
            </View>
            <View style={styles.flexContainer}>
              <Text style={styles.budgetLabel}>Monthly Budget</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={styles.budgetAmount}
              >
                {formatCurrency(monthlyBudget)}
              </Text>
            </View>
          </View>
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Budget used</Text>
              <Text style={styles.progressPercent}>
                {budgetProgressPercentage}%
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${budgetProgress * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <View style={styles.balanceIcon}>
                <Ionicons name="card-outline" size={23} color="#FFFFFF" />
              </View>
              <View style={styles.flexContainer}>
                <Text style={styles.balanceLabel}>Total Spent</Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={styles.spentAmount}
                >
                  {formatCurrency(monthlySpent)}
                </Text>
              </View>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <View style={styles.balanceIcon}>
                <Ionicons name="time-outline" size={23} color="#FFFFFF" />
              </View>
              <View style={styles.flexContainer}>
                <Text style={styles.balanceLabel}>Remaining</Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[
                    styles.remainingAmount,
                    remainingBudget < 0
                      ? styles.overBudgetText
                      : styles.normalBudgetText,
                  ]}
                >
                  {formatCurrency(remainingBudget)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Recent expenses header */}
        <View style={styles.expenseHeader}>
          <Text style={styles.expenseHeaderTitle}>Recent Expenses</Text>

          {expenses.length > 5 && (
            <TouchableOpacity
              style={styles.topBarTitleRow}
              onPress={() => navigation.navigate("Statistics")}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="View all expense statistics"
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={17} color="#1677F2" />
            </TouchableOpacity>
          )}
        </View>

        {/* Recent Expense List */}
        <>
          {loadingExpenses ? (
            <View style={styles.expenseLoadingCard}>
              <ActivityIndicator size="small" color="#1677F2" />
              <Text style={styles.loadingText}>Loading expenses...</Text>
            </View>
          ) : recentExpenses.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="receipt-outline" size={30} color="#1677F2" />
              </View>
              <Text style={styles.emptyTitle}>No expenses yet</Text>
              <Text style={styles.emptyMessage}>
                Add your first expense and it will appear here.
              </Text>
              {/* Add expense button */}
              <TouchableOpacity
                style={styles.addExpenseButton}
                onPress={() => navigation.navigate("AddExpense")}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Add your first expense"
              >
                <Ionicons name="add" size={19} color="#FFFFFF" />
                <Text style={styles.addExpenseText}>Add Expense</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {recentExpenses.map((expense, index) => (
                <View key={expense.id} style={styles.expenseCard}>
                  <View
                    style={[
                      styles.expenseStripe,
                      index % 2 === 0
                        ? styles.yellowStripe
                        : styles.purpleStripe,
                    ]}
                  />
                  <View style={styles.expenseBody}>
                    <View style={styles.expenseRow}>
                      <View style={styles.expenseDetails}>
                        <View style={styles.expenseIcon}>
                          <Ionicons
                            name={expense.category?.icon || "wallet-outline"}
                            size={26}
                            color="#B7791F"
                          />
                        </View>
                        <View style={styles.flexContainer}>
                          <Text numberOfLines={1} style={styles.categoryName}>
                            {expense.category?.name ?? "Uncategorized"}
                          </Text>
                          <Text
                            numberOfLines={2}
                            style={styles.expenseDescription}
                          >
                            {expense.description || "No description"}
                          </Text>
                          <View style={styles.dateRow}>
                            <Ionicons
                              name="calendar-outline"
                              size={15}
                              color="#1677F2"
                            />
                            <Text style={styles.expenseDate}>
                              {formatExpenseDate(expense.expense_date)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.amountBadge}>
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          style={styles.expenseAmount}
                        >
                          {formatCurrency(Number(expense.amount))}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.actionRow}>
                      {/* Edit expense button */}
                      <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => handleEditExpense(expense)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Edit expense"
                      >
                        <Ionicons
                          name="create-outline"
                          size={18}
                          color="#1677F2"
                        />
                        <Text style={styles.editButtonText}>Edit</Text>
                      </TouchableOpacity>
                      {/* Delete expense button */}
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteExpense(expense.id)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Delete expense"
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#E91E63"
                        />
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </>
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
  topBar: {
    marginBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarTitleRow: { flexDirection: "row", alignItems: "center" },
  topBarIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#1677F2",
  },
  topBarTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "800",
    color: "#071B46",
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
  brandRow: { marginBottom: 24, flexDirection: "row", alignItems: "center" },
  brandIcon: {
    marginRight: 16,
    height: 70,
    width: 70,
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
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.85,
    color: "#071B46",
  },
  trackText: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.85,
    color: "#1677F2",
  },
  brandSubtitle: { marginTop: 4, fontSize: 15, color: "#65758B" },
  budgetCard: {
    overflow: "hidden",
    borderRadius: 28,
    backgroundColor: "#1E63E9",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  purpleCircle: {
    position: "absolute",
    right: -80,
    top: -80,
    height: 208,
    width: 208,
    borderRadius: 9999,
    backgroundColor: "#6955F5",
  },
  blueCircle: {
    position: "absolute",
    bottom: -112,
    left: 40,
    height: 224,
    width: 224,
    borderRadius: 9999,
    backgroundColor: "#0D83ED",
  },
  budgetIcon: {
    marginRight: 16,
    height: 56,
    width: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  budgetLabel: {
    fontSize: 15,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
  },
  budgetAmount: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  progressSection: { marginTop: 24 },
  progressHeader: {
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.75)",
  },
  progressPercent: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  progressTrack: {
    height: 12,
    overflow: "hidden",
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  progressFill: {
    height: "100%",
    borderRadius: 9999,
    backgroundColor: "#40D8EA",
  },
  balanceRow: { marginTop: 24, flexDirection: "row" },
  balanceItem: { flex: 1, flexDirection: "row", alignItems: "center" },
  balanceIcon: {
    marginRight: 12,
    height: 44,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  balanceLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: "rgba(255, 255, 255, 0.7)",
  },
  spentAmount: {
    marginTop: 4,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  balanceDivider: {
    marginHorizontal: 12,
    width: 1,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  remainingAmount: {
    marginTop: 4,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: "800",
  },
  overBudgetText: { color: "#FFD7DF" },
  normalBudgetText: { color: "#FFFFFF" },
  expenseHeader: {
    marginBottom: 16,
    marginTop: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  expenseHeaderTitle: { fontSize: 24, fontWeight: "800", color: "#071B46" },
  viewAllText: {
    marginRight: 4,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#1677F2",
  },
  expenseLoadingCard: {
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  emptyCard: {
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  emptyIcon: {
    height: 64,
    width: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EAF3FF",
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: "800",
    color: "#071B46",
  },
  emptyMessage: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    color: "#7A879A",
  },
  addExpenseButton: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#1677F2",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  addExpenseText: { marginLeft: 8, fontWeight: "700", color: "#FFFFFF" },
  expenseCard: {
    marginBottom: 16,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
  },
  expenseStripe: { position: "absolute", bottom: 0, left: 0, top: 0, width: 6 },
  yellowStripe: { backgroundColor: "#FFC85A" },
  purpleStripe: { backgroundColor: "#8566F6" },
  expenseBody: { padding: 20 },
  expenseRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  expenseDetails: { marginRight: 12, flex: 1, flexDirection: "row" },
  expenseIcon: {
    marginRight: 12,
    height: 56,
    width: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#FFF6D9",
  },
  categoryName: { fontSize: 17, fontWeight: "800", color: "#071B46" },
  expenseDescription: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: "#6F7E92",
  },
  dateRow: { marginTop: 8, flexDirection: "row", alignItems: "center" },
  expenseDate: {
    marginLeft: 6,
    fontSize: 12,
    lineHeight: 16,
    color: "#75859A",
  },
  amountBadge: {
    maxWidth: "38%",
    borderRadius: 9999,
    backgroundColor: "#FCE8F0",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  expenseAmount: { fontWeight: "800", color: "#9B174C" },
  actionRow: { marginTop: 16, flexDirection: "row" },
  editButton: {
    marginRight: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#EAF4FF",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  editButtonText: {
    marginLeft: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#1677F2",
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#FDE9F0",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  deleteButtonText: {
    marginLeft: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#E91E63",
  },
});
