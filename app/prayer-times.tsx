import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../constants/ThemeContext";
import { Colors } from "../constants/theme";

type AppTheme = typeof Colors.light;

export default function PrayerTimesScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const styles = createStyles(theme);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerText}>Timings</Text>
          <Text style={styles.coordText}>32.4945° N, 74.5229° E</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <View style={[styles.card, styles.activeCard]}>
          <Text style={styles.activeText}>Asr (العصر)</Text>
          <Text style={styles.activeText}>4:30 PM</Text>
        </View>
        <View style={styles.card}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Maghrib (المغرب)</Text>
          <Text style={{ color: theme.text }}>7:02 PM</Text>
        </View>
        
        <Text style={styles.footer}>Calculation Method: University of Islamic Sciences, Karachi</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, gap: 15 },
  headerText: { fontSize: 22, fontWeight: "bold", color: theme.text },
  coordText: { fontSize: 11, color: theme.tabIconDefault },
  card: { flexDirection: "row", justifyContent: "space-between", padding: 16, backgroundColor: theme.cardBg, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  activeCard: { borderColor: theme.accent, backgroundColor: theme.cardBg === '#FFFFFF' ? '#EFF6FF' : '#172A4B' },
  activeText: { color: theme.accent, fontWeight: '700' },
  footer: { fontSize: 11, color: theme.tabIconDefault, textAlign: 'center', marginTop: 20 }
});