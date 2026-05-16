import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../constants/ThemeContext";
import { Colors } from "../constants/theme";

type AppTheme = typeof Colors.light;

export default function SettingsModal() {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const router = useRouter();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.dragHandle} />
      <Text style={styles.title}>Display Configuration</Text>
      
      <View style={styles.row}>
        <View>
          <Text style={styles.label}>Dark Theme Mode</Text>
          <Text style={styles.subtext}>Switch between Deep Blue & Pastel Light</Text>
        </View>
        <Switch value={isDarkMode} onValueChange={toggleTheme} trackColor={{ true: theme.accent }} />
      </View>

      <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
        <Text style={styles.closeText}>Save Settings</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, padding: 20, alignItems: 'center' },
  dragHandle: { width: 40, height: 5, backgroundColor: theme.border, borderRadius: 3, marginBottom: 20 },
  title: { fontSize: 20, fontWeight: '700', color: theme.text, marginBottom: 25 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: 16, backgroundColor: theme.cardBg, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  label: { color: theme.text, fontWeight: '600', fontSize: 16 },
  subtext: { color: theme.icon, fontSize: 12, marginTop: 2 },
  closeBtn: { marginTop: 30, backgroundColor: theme.surface, width: '100%', padding: 15, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: theme.border },
  closeText: { color: theme.accent, fontWeight: '700' }
});