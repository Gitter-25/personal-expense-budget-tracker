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
import { getExpenses } from "../storage/expenseStorage";
import { getCategoryOptions, toScreenExpense } from "../utils/finance";
import { formatCurrency } from "../utils/formatCurrency";

// Formats a local date as YYYY-MM-DD.
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Formats amounts for compact chart labels.
const formatCompactCurrency = (value) => {
  if (value >= 1_000_000) {
    return `₱${(value / 1_000_000).toFixed(1)}M`;
  }

  if (value >= 1_000) {
    return `₱${(value / 1_000).toFixed(1)}K`;
  }

  return `₱${value.toLocaleString("en-PH", {
    maximumFractionDigits: 0,
  })}`;
};

// Displays monthly totals, weekly spending and category breakdowns.
export default function StatisticsScreen() {
  // Screen state and navigation.
  const navigation = useNavigation();
  const { user } = useAuth();
  // State: stores expenses for this screen.
  const [expenses, setExpenses] = useState([]);
  // State: stores last seven day expenses for this screen.
  const [lastSevenDayExpenses, setLastSevenDayExpenses] = useState([]);
  // State: stores categories for this screen.
  const [categories, setCategories] = useState([]);
  // State: stores monthly budget for this screen.
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  // State: stores loading for this screen.
  const [loading, setLoading] = useState(true);
  // State: stores refreshing for this screen.
  const [refreshing, setRefreshing] = useState(false);

  // Loads local records for monthly and weekly statistics.
  const loadStatistics = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      const now = new Date();

      const firstDayOfMonth = formatLocalDate(
        new Date(now.getFullYear(), now.getMonth(), 1),
      );

      const firstDayOfNextMonth = formatLocalDate(
        new Date(now.getFullYear(), now.getMonth() + 1, 1),
      );

      const sevenDaysAgoDate = new Date(now);
      sevenDaysAgoDate.setDate(now.getDate() - 6);

      const sevenDaysAgo = formatLocalDate(sevenDaysAgoDate);

      const [records, budget, categories] = await Promise.all([
        getExpenses(user.id),
        getMonthlyBudget(user.id, firstDayOfMonth.slice(0, 7)),
        getCategoryOptions(user.id),
      ]);
      const all = records.map(toScreenExpense);
      setExpenses(
        all.filter(
          (e) =>
            e.expense_date >= firstDayOfMonth &&
            e.expense_date < firstDayOfNextMonth,
        ),
      );
      setLastSevenDayExpenses(
        all.filter(
          (e) =>
            e.expense_date >= sevenDaysAgo &&
            e.expense_date <= formatLocalDate(now),
        ),
      );
      setMonthlyBudget(budget?.amount ?? 0);
      setCategories(categories);
    } catch (error) {
      console.error("Unexpected error loading statistics:", error);

      Alert.alert(
        "Unable to load statistics",
        "An unexpected error occurred while loading your statistics.",
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  // Reloads data when the user pulls down to refresh.
  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadStatistics(false);
    } finally {
      setRefreshing(false);
    }
  }, [loadStatistics]);

  // Refreshes local data whenever this screen gains focus.
  useFocusEffect(
    useCallback(() => {
      loadStatistics();
    }, [loadStatistics]),
  );

  // Calculates total monthly spending.
  const totalSpent = useMemo(() => {
    return expenses.reduce(
      (total, expense) => total + Number(expense.amount),
      0,
    );
  }, [expenses]);

  const remainingBudget = monthlyBudget - totalSpent;
  const isOverBudget = monthlyBudget > 0 && remainingBudget < 0;

  const actualBudgetPercentage =
    monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0;

  const budgetBarPercentage = Math.min(actualBudgetPercentage, 100);

  // Groups spending by category and calculates percentages.
  const categoryTotals = useMemo(() => {
    return categories
      .map((category) => {
        const total = expenses
          .filter((expense) => expense.category_id === category.id)
          .reduce((sum, expense) => sum + Number(expense.amount), 0);

        const percentage = totalSpent > 0 ? (total / totalSpent) * 100 : 0;

        return {
          ...category,
          total,
          percentage,
        };
      })
      .filter((category) => category.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [categories, expenses, totalSpent]);

  // Builds seven daily totals for the chart.
  const lastSevenDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();

      date.setDate(date.getDate() - (6 - index));

      const dateString = formatLocalDate(date);

      const total = lastSevenDayExpenses
        .filter((expense) => expense.expense_date === dateString)
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

      return {
        date: dateString,
        label: date
          .toLocaleDateString("en-US", {
            weekday: "short",
          })
          .toUpperCase(),
        total,
      };
    });
  }, [lastSevenDayExpenses]);

  const maxDailySpending = Math.max(
    ...lastSevenDays.map((day) => day.total),
    1,
  );
  return (
    <SafeAreaView style={styles.layout} edges={["top", "left", "right"]}>
      <Background screen="Statistics" />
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
              <Ionicons name="bar-chart" size={25} color="#FFFFFF" />
            </View>
            <Text style={styles.topBarTitle}>Statistics</Text>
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

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="stats-chart" size={36} color="#1677F2" />
          </View>
          <View style={styles.flexContainer}>
            <Text style={styles.headerTitle}>Statistics</Text>
            <Text style={styles.headerSubtitle}>
              Your spending overview for this month.
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="small" color="#1677F2" />
            <Text style={styles.loadingText}>Loading statistics...</Text>
          </View>
        ) : (
          <>
            {/* Monthly Spending Card */}
            <>
              <View style={styles.spendingCard}>
                <View pointerEvents="none" style={styles.purpleCircle} />
                <View pointerEvents="none" style={styles.blueCircle} />
                <View style={styles.topBarTitleRow}>
                  <View style={styles.spendingIcon}>
                    <Ionicons name="cash-outline" size={29} color="#FFFFFF" />
                  </View>
                  <View style={styles.flexContainer}>
                    <Text style={styles.spendingLabel}>
                      Total Spent This Month
                    </Text>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={styles.spendingAmount}
                    >
                      {formatCurrency(totalSpent)}
                    </Text>
                    <Text style={styles.expenseCount}>
                      {expenses.length} expense
                      {expenses.length === 1 ? "" : "s"}
                    </Text>
                  </View>
                </View>
              </View>
            </>
            {/* Statistics Budget Card */}
            <>
              <View style={styles.budgetCard}>
                <View style={styles.topBarTitleRow}>
                  <View style={styles.budgetIcon}>
                    <Ionicons name="wallet" size={25} color="#1677F2" />
                  </View>
                  <Text style={styles.cardTitle}>Monthly Budget</Text>
                </View>
                <View style={styles.budgetAmounts}>
                  <View style={styles.budgetAmountColumn}>
                    <Text style={styles.budgetLabel}>Budget</Text>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={styles.budgetAmount}
                    >
                      {formatCurrency(monthlyBudget)}
                    </Text>
                  </View>
                  <View style={styles.remainingColumn}>
                    <Text style={styles.budgetLabel}>
                      {isOverBudget ? "Over Budget" : "Remaining"}
                    </Text>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        styles.remainingAmount,
                        isOverBudget
                          ? styles.overBudgetText
                          : styles.normalBudgetText,
                      ]}
                    >
                      {isOverBudget
                        ? formatCurrency(Math.abs(remainingBudget))
                        : formatCurrency(remainingBudget)}
                    </Text>
                  </View>
                </View>

                {monthlyBudget > 0 ? (
                  <>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          [
                            styles.progressFill,
                            isOverBudget
                              ? styles.overBudgetFill
                              : styles.normalBudgetFill,
                          ],
                          {
                            width: `${budgetBarPercentage}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.progressMessage,
                        isOverBudget
                          ? styles.overBudgetMessage
                          : styles.normalBudgetMessage,
                      ]}
                    >
                      {actualBudgetPercentage.toFixed(1)}%
                      {" of your budget used"}
                    </Text>
                  </>
                ) : (
                  <TouchableOpacity
                    style={styles.setBudgetButton}
                    onPress={() => navigation.navigate("Budget")}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Set monthly budget"
                  >
                    <Ionicons
                      name="add-circle-outline"
                      size={19}
                      color="#1677F2"
                    />
                    <Text style={styles.setBudgetText}>
                      Set a monthly budget
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
            {/* Weekly Spending Chart */}
            <>
              <View style={styles.budgetCard}>
                <View style={styles.chartHeader}>
                  <View style={styles.chartIcon}>
                    <Ionicons name="bar-chart" size={24} color="#6B54F5" />
                  </View>
                  <View style={styles.flexContainer}>
                    <Text style={styles.cardTitle}>Last 7 Days</Text>
                    <Text style={styles.cardSubtitle}>Your daily spending</Text>
                  </View>
                </View>
                <View style={styles.chartRow}>
                  {lastSevenDays.map((day) => {
                    const barHeight =
                      day.total > 0 ? (day.total / maxDailySpending) * 120 : 0;

                    return (
                      <View key={day.date} style={styles.chartColumn}>
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.7}
                          style={styles.chartAmount}
                        >
                          {formatCompactCurrency(day.total)}
                        </Text>
                        <View style={styles.chartTrack}>
                          <View
                            style={[
                              styles.chartBar,
                              {
                                height: barHeight,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.chartDay}>{day.label}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </>
            {/* Category Breakdown */}
            <>
              <View style={styles.budgetCard}>
                <View style={styles.topBarTitleRow}>
                  <View style={styles.categoryIcon}>
                    <Ionicons name="pie-chart" size={24} color="#F59E0B" />
                  </View>
                  <View style={styles.flexContainer}>
                    <Text style={styles.cardTitle}>Spending by Category</Text>
                    <Text style={styles.cardSubtitle}>
                      Where your money went this month
                    </Text>
                  </View>
                </View>

                {categoryTotals.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <View style={styles.emptyIcon}>
                      <Ionicons
                        name="pie-chart-outline"
                        size={27}
                        color="#1677F2"
                      />
                    </View>
                    <Text style={styles.emptyTitle}>No spending data yet</Text>
                    <Text style={styles.emptyMessage}>
                      Add expenses to see your category breakdown.
                    </Text>
                    {/* Add expense button */}
                    <TouchableOpacity
                      style={styles.addExpenseButton}
                      onPress={() => navigation.navigate("AddExpense")}
                      activeOpacity={0.85}
                      accessibilityRole="button"
                      accessibilityLabel="Add expense"
                    >
                      <Ionicons name="add" size={18} color="#FFFFFF" />
                      <Text style={styles.addExpenseText}>Add Expense</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.categoryList}>
                    {categoryTotals.map((category) => (
                      <View key={category.id} style={styles.categoryItem}>
                        <View style={styles.categoryRow}>
                          <View style={styles.categoryDetails}>
                            <View style={styles.categoryItemIcon}>
                              <Ionicons
                                name={category.icon || "folder-outline"}
                                size={24}
                                color="#B7791F"
                              />
                            </View>
                            <View style={styles.categoryText}>
                              <Text
                                numberOfLines={1}
                                style={styles.categoryName}
                              >
                                {category.name}
                              </Text>
                              <Text style={styles.categoryPercent}>
                                {category.percentage.toFixed(1)}% of spending
                              </Text>
                            </View>
                          </View>
                          <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            style={styles.categoryAmount}
                          >
                            {formatCurrency(category.total)}
                          </Text>
                        </View>
                        <View style={styles.categoryTrack}>
                          <View
                            style={[
                              styles.categoryFill,
                              {
                                width: `${Math.min(category.percentage, 100)}%`,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </>
          </>
        )}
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
  header: { marginBottom: 24, flexDirection: "row", alignItems: "center" },
  headerIcon: {
    marginRight: 16,
    height: 70,
    width: 70,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "#E7F1FF",
  },
  headerTitle: { fontSize: 32, fontWeight: "800", color: "#071B46" },
  headerSubtitle: { marginTop: 4, fontSize: 15, color: "#65758B" },
  loadingCard: {
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 48,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  spendingCard: {
    overflow: "hidden",
    borderRadius: 28,
    backgroundColor: "#174EAE",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  purpleCircle: {
    position: "absolute",
    right: -64,
    top: -80,
    height: 208,
    width: 208,
    borderRadius: 9999,
    backgroundColor: "#674EF3",
  },
  blueCircle: {
    position: "absolute",
    bottom: -128,
    right: 24,
    height: 224,
    width: 224,
    borderRadius: 9999,
    backgroundColor: "#315AE2",
  },
  spendingIcon: {
    marginRight: 16,
    height: 56,
    width: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  spendingLabel: { fontSize: 15, color: "rgba(255, 255, 255, 0.8)" },
  spendingAmount: {
    marginTop: 4,
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  expenseCount: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "rgba(255, 255, 255, 0.7)",
  },
  budgetCard: {
    marginTop: 24,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#E3EDF8",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  budgetIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EAF3FF",
  },
  cardTitle: { fontSize: 22, fontWeight: "800", color: "#071B46" },
  budgetAmounts: { marginTop: 20, flexDirection: "row" },
  budgetAmountColumn: { marginRight: 12, flex: 1 },
  budgetLabel: { fontSize: 14, lineHeight: 20, color: "#718096" },
  budgetAmount: {
    marginTop: 4,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "800",
    color: "#071B46",
  },
  remainingColumn: { flex: 1, alignItems: "flex-end" },
  remainingAmount: {
    marginTop: 4,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "800",
  },
  overBudgetText: { color: "#E91E63" },
  normalBudgetText: { color: "#071B46" },
  progressTrack: {
    marginTop: 20,
    height: 12,
    overflow: "hidden",
    borderRadius: 9999,
    backgroundColor: "#E4ECF5",
  },
  progressFill: { height: "100%", borderRadius: 9999 },
  overBudgetFill: { backgroundColor: "#E91E63" },
  normalBudgetFill: { backgroundColor: "#3D88F7" },
  progressMessage: { marginTop: 12, fontSize: 14, lineHeight: 20 },
  overBudgetMessage: { fontWeight: "600", color: "#E91E63" },
  normalBudgetMessage: { color: "#65758B" },
  setBudgetButton: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#EAF4FF",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  setBudgetText: {
    marginLeft: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#1677F2",
  },
  chartHeader: { marginBottom: 4, flexDirection: "row", alignItems: "center" },
  chartIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EEE9FF",
  },
  cardSubtitle: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  chartRow: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  chartColumn: { flex: 1, alignItems: "center" },
  chartAmount: {
    marginBottom: 8,
    width: "100%",
    textAlign: "center",
    fontSize: 10,
    fontWeight: "600",
    color: "#17335F",
  },
  chartTrack: {
    height: 120,
    width: 28,
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
    borderRadius: 12,
    backgroundColor: "#F0F5FB",
  },
  chartBar: { width: "100%", borderRadius: 12, backgroundColor: "#4A84F5" },
  chartDay: { marginTop: 8, fontSize: 10, fontWeight: "500", color: "#65758B" },
  categoryIcon: {
    marginRight: 12,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#FFF1D8",
  },
  emptyCard: {
    marginTop: 24,
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#F8FBFF",
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  emptyIcon: {
    height: 56,
    width: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#EAF3FF",
  },
  emptyTitle: { marginTop: 12, fontWeight: "700", color: "#17335F" },
  emptyMessage: {
    marginTop: 4,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    color: "#718096",
  },
  addExpenseButton: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#1677F2",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  addExpenseText: {
    marginLeft: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  categoryList: { marginTop: 8 },
  categoryItem: { marginTop: 20 },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryDetails: {
    marginRight: 12,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  categoryItemIcon: {
    height: 44,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: "#F7FAFD",
  },
  categoryText: { marginLeft: 12, flex: 1 },
  categoryName: { fontWeight: "700", color: "#071B46" },
  categoryPercent: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: "#718096",
  },
  categoryAmount: { maxWidth: "38%", fontWeight: "800", color: "#071B46" },
  categoryTrack: {
    marginTop: 12,
    height: 10,
    overflow: "hidden",
    borderRadius: 9999,
    backgroundColor: "#E8EEF5",
  },
  categoryFill: {
    height: "100%",
    borderRadius: 9999,
    backgroundColor: "#1677F2",
  },
});
