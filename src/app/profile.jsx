import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  useColorScheme,
  Switch,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const PROFILE_STORAGE_KEY = '@berry_customer_profile';

export default function BerryProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [customerName, setCustomerName] = useState('Abeer Zafar');
  const [phone, setPhone] = useState('0300-1234567');
  const [address, setAddress] = useState('Samanabad, Lahore');
  const [isEditing, setIsEditing] = useState(false);
  const [orderAlerts, setOrderAlerts] = useState(true);

  const theme = {
    bg: isDark ? '#120E0D' : '#FAF6F0',
    surface: isDark ? '#1F1816' : '#FFFFFF',
    inputBg: isDark ? '#2A201D' : '#F2EAE1',
    text: isDark ? '#FAF6F0' : '#2C1810',
    subText: isDark ? '#C8B6AE' : '#7A6258',
    border: isDark ? '#332622' : '#EFE6DC',
    primary: '#C2185B', // Berry Rose Accent
    chocolate: isDark ? '#3E2723' : '#3B231A',
  };

  useEffect(() => {
    loadSavedProfile();
  }, []);

  const loadSavedProfile = async () => {
    try {
      const saved = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.phone) setPhone(parsed.phone);
        if (parsed.address) setAddress(parsed.address);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!customerName.trim() || !address.trim()) {
      Alert.alert('Required', 'Please enter your name and delivery address.');
      return;
    }

    try {
      await AsyncStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
        })
      );
      setIsEditing(false);
      Alert.alert('Saved! 🍓', 'Your Berry delivery details have been updated.');
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert('Error', 'Could not save your profile details.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>My Account</Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>
            Manage your Berry rewards & Lahore delivery address
          </Text>
        </View>

        {/* Berry Loyalty Card */}
        <View style={[styles.loyaltyCard, { backgroundColor: theme.chocolate }]}>
          <View style={styles.loyaltyTop}>
            <View style={styles.avatarCircle}>
              <Text style={{ fontSize: 28 }}>🍓</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.memberName}>{customerName}</Text>
              <Text style={styles.memberTier}>Berry Gold Dessert Lover</Text>
            </View>
            <View style={[styles.pointsPill, { backgroundColor: theme.primary }]}>
              <Text style={styles.pointsText}>450 Pts</Text>
            </View>
          </View>

          <View style={styles.loyaltyDivider} />

          <Text style={styles.loyaltyNote}>
            🎁 Earn 50 Berry Points on every cake order • Free delivery in Lahore above Rs. 2,500
          </Text>
        </View>

        {/* Delivery Address Section */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              📍 Delivery Details
            </Text>

            <Pressable
              onPress={() => (isEditing ? handleSaveProfile() : setIsEditing(true))}
              style={[
                styles.editPill,
                { backgroundColor: isEditing ? theme.primary : theme.inputBg },
              ]}
            >
              <Text
                style={{
                  color: isEditing ? '#FFFFFF' : theme.text,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {isEditing ? 'Save' : 'Edit'}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.fieldLabel, { color: theme.subText }]}>Full Name</Text>
          <TextInput
            editable={isEditing}
            value={customerName}
            onChangeText={setCustomerName}
            style={[
              styles.input,
              {
                backgroundColor: isEditing ? theme.inputBg : 'transparent',
                color: theme.text,
                borderColor: isEditing ? theme.border : 'transparent',
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: theme.subText }]}>Phone Number</Text>
          <TextInput
            editable={isEditing}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={[
              styles.input,
              {
                backgroundColor: isEditing ? theme.inputBg : 'transparent',
                color: theme.text,
                borderColor: isEditing ? theme.border : 'transparent',
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: theme.subText }]}>
            Delivery Address
          </Text>
          <TextInput
            editable={isEditing}
            value={address}
            onChangeText={setAddress}
            style={[
              styles.input,
              {
                backgroundColor: isEditing ? theme.inputBg : 'transparent',
                color: theme.text,
                borderColor: isEditing ? theme.border : 'transparent',
              },
            ]}
          />
        </View>

        {/* Quick Shortcuts & Preferences */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 12 }]}>
            🍰 Quick Actions
          </Text>

          <Pressable
            onPress={() => router.push('/crud')}
            style={[styles.actionRow, { borderBottomColor: theme.border }]}
          >
            <Text style={[styles.actionLabel, { color: theme.text }]}>
              🛍️ View My Active Cake Orders
            </Text>
            <Text style={{ color: theme.subText, fontWeight: '700' }}>→</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/explore')}
            style={[styles.actionRow, { borderBottomColor: theme.border }]}
          >
            <Text style={[styles.actionLabel, { color: theme.text }]}>
              🎂 Customize a New Cake
            </Text>
            <Text style={{ color: theme.subText, fontWeight: '700' }}>→</Text>
          </Pressable>

          <View style={[styles.actionRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={[styles.actionLabel, { color: theme.text }]}>
              🔔 Fresh Bake & Order Alerts
            </Text>
            <Switch
              value={orderAlerts}
              onValueChange={setOrderAlerts}
              trackColor={{ false: '#767577', true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 56,
    paddingHorizontal: 18,
    paddingBottom: 110,
  },
  header: {
    marginBottom: 18,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  loyaltyCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
  },
  loyaltyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  memberTier: {
    color: '#FDEBD0',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  pointsPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
  },
  pointsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  loyaltyDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: 14,
  },
  loyaltyNote: {
    color: '#E5D5CE',
    fontSize: 12,
    lineHeight: 17,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  editPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});