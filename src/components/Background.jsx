import { View, StyleSheet } from "react-native";

// Shared decorative background for all screens.
// Renders the decorative background for the selected screen.
export default function Background({ screen }) {
  const circles = screenCircles[screen];
  return (
    <>
      {circles.map((circle) => (
        <View key={circle} pointerEvents="none" style={styles[circle]} />
      ))}
    </>
  );
}

const screenCircles = {
  Login: ["topCircle", "authMiddleCircle", "authBottomCircle"],
  Signup: ["topCircle", "authMiddleCircle", "authBottomCircle"],
  Home: ["topCircle", "homeBottomCircle"],
  AddExpense: ["topCircle", "expenseBottomCircle"],
  EditExpense: ["topCircle", "expenseBottomCircle"],
  Budget: ["topCircle", "expenseBottomCircle", "budgetAccentCircle"],
  Statistics: ["topCircle", "statisticsBottomCircle"],
  Settings: ["topCircle", "settingsBottomCircle"],
  Profile: ["topCircle", "profileBottomCircle"]
};

const styles = StyleSheet.create({
  topCircle: { position: "absolute", left: -112, top: -96, height: 288, width: 288, borderRadius: 9999, backgroundColor: "#D8EAFE" },

  authMiddleCircle: { position: "absolute", right: -144, top: 208, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#E4F0FF" },

  authBottomCircle: { position: "absolute", bottom: -160, left: -96, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#D9EAFF" },

  homeBottomCircle: { position: "absolute", right: -160, top: 176, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#E6F1FF" },

  expenseBottomCircle: { position: "absolute", right: -160, top: 176, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#E4F0FF" },

  budgetAccentCircle: { position: "absolute", bottom: -176, left: -112, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#D9EAFF" },

  statisticsBottomCircle: { position: "absolute", right: -160, top: 112, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#E8E7FF" },

  settingsBottomCircle: { position: "absolute", right: -144, top: 176, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#E4F0FF" },

  profileBottomCircle: { position: "absolute", right: -144, top: 160, height: 320, width: 320, borderRadius: 9999, backgroundColor: "#E4F0FF" },
});
