import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { signInAnonymously } from 'firebase/auth';
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';

type OrderItem = {
  id: string;
  name: string;
};

export default function BerryOrdersScreen() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchText, setSearchText] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const theme = {
    bg: isDark ? '#120E0D' : '#FAF6F0',
    surface: isDark ? '#1F1816' : '#FFFFFF',
    searchBg: isDark ? '#2A201D' : '#F2EAE1',
    text: isDark ? '#FAF6F0' : '#2C1810',
    subText: isDark ? '#C8B6AE' : '#7A6258',
    border: isDark ? '#332622' : '#EFE6DC',
    primary: '#C2185B', // Berry Rose Accent
    chocolate: isDark ? '#3E2723' : '#3B231A',
    danger: isDark ? '#FF453A' : '#D32F2F',
    warning: isDark ? '#FF9F0A' : '#E65100',
    success: '#2E7D32',
  };

  // 1. Automatically authenticate the customer
  useEffect(() => {
    authenticateUser();
  }, []);

  const authenticateUser = async () => {
    try {
      let currentUser = auth.currentUser;

      if (!currentUser) {
        const result = await signInAnonymously(auth);
        currentUser = result.user;
      }

      setUserId(currentUser.uid);
    } catch (error) {
      console.error('Authentication error:', error);
      Alert.alert(
        'Connection Failed',
        'Unable to connect to Berry Kitchen servers. Please try again.'
      );
      setLoading(false);
    }
  };

  // 2. Load orders from Firestore
  const loadData = useCallback(async (uid: string) => {
    try {
      setLoading(true);
      const ordersRef = collection(db, 'formSubmissions');
      const q = query(ordersRef, where('userId', '==', uid));
      const snapshot = await getDocs(q);

      const loadedOrders: OrderItem[] = snapshot.docs.map((document) => ({
        id: document.id,
        name: document.data().name,
      }));

      setOrders(loadedOrders.reverse());
    } catch (error) {
      console.error('Firebase loading error:', error);
      Alert.alert(
        'Loading Error',
        'Could not load your Berry orders from Firebase.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      loadData(userId);
    }
  }, [userId, loadData]);

  // 3. Place or update a custom cake order
  const handleSaveOrder = async () => {
    if (!inputText.trim()) {
      Alert.alert('Order Details Required', 'Please enter a cake or dessert order.');
      return;
    }

    if (!userId) {
      Alert.alert('Please wait', 'Connecting to Berry Kitchen...');
      return;
    }

    try {
      setSaving(true);

      if (editId) {
        const orderRef = doc(db, 'formSubmissions', editId);
        await updateDoc(orderRef, {
          name: inputText.trim(),
          updatedAt: serverTimestamp(),
        });

        Alert.alert('Order Updated 🎂', 'Your cake customization has been updated!');
        setEditId(null);
      } else {
        await addDoc(collection(db, 'formSubmissions'), {
          name: inputText.trim(),
          userId: userId,
          createdAt: serverTimestamp(),
        });

        Alert.alert('Order Placed! 🍓', 'Your order has been sent to Berry Kitchen!');
      }

      setInputText('');
      await loadData(userId);
    } catch (error) {
      console.error('Firebase save error:', error);
      Alert.alert(
        'Order Error',
        'Unable to save your order. Please check your Firebase permissions.'
      );
    } finally {
      setSaving(false);
    }
  };

  // 4. Edit order note
  const handleEdit = (id: string, currentName: string) => {
    setEditId(id);
    setInputText(currentName);
  };

  // 5. Cancel/Delete order
  const handleDelete = (id: string) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to remove this order from your Berry Box?',
      [
        { text: 'Keep Order', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            if (!userId) return;

            try {
              await deleteDoc(doc(db, 'formSubmissions', id));
              Alert.alert('Removed', 'Order removed from your list.');
              await loadData(userId);
            } catch (error) {
              console.error('Firebase delete error:', error);
              Alert.alert('Error', 'Could not remove this order.');
            }
          },
        },
      ]
    );
  };

  const cancelEdit = () => {
    setEditId(null);
    setInputText('');
  };

  const filteredOrders = orders.filter((order) =>
    order.name.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.bg }]}
    >
      {/* Header */}
      <View style={styles.headerContainer}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Berry Orders 🛍️
            </Text>
            <Text style={[styles.headerSub, { color: theme.subText }]}>
              {orders.length} active {orders.length === 1 ? 'order' : 'orders'} in kitchen
            </Text>
          </View>

          {userId && (
            <Pressable
              onPress={() => loadData(userId)}
              style={[styles.refreshBtn, { backgroundColor: theme.searchBg }]}
            >
              <Text style={{ color: theme.text, fontSize: 12, fontWeight: '700' }}>
                ↻ Sync
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Search */}
      <View style={[styles.searchContainer, { backgroundColor: theme.searchBg }]}>
        <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search your cake orders..."
          placeholderTextColor={theme.subText}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Quick Custom Cake Order Form */}
      <View
        style={[
          styles.formContainer,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder="Custom order (e.g. 2 Lbs Lotus Cake)..."
          placeholderTextColor={theme.subText}
          value={inputText}
          onChangeText={setInputText}
        />

        <Pressable
          disabled={saving || !userId}
          style={({ pressed }) => [
            styles.primaryButton,
            {
              backgroundColor: theme.primary,
              opacity: pressed || saving ? 0.7 : 1,
            },
          ]}
          onPress={handleSaveOrder}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {editId ? 'Update' : 'Order'}
            </Text>
          )}
        </Pressable>
      </View>

      {editId && (
        <Pressable onPress={cancelEdit} style={styles.cancelButton}>
          <Text style={{ color: theme.danger, fontWeight: '700', fontSize: 13 }}>
            ✕ Cancel Editing
          </Text>
        </Pressable>
      )}

      {/* Orders List */}
      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.emptySub, { color: theme.subText }]}>
            Syncing with Berry Kitchen...
          </Text>
        </View>
      ) : filteredOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ fontSize: 52, marginBottom: 10 }}>🍰</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No orders in your box yet
          </Text>
          <Text style={[styles.emptySub, { color: theme.subText }]}>
            Order a cake from the Menu tab or type a custom request above!
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 110 }}
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.cardContent}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.primary + '18' },
                  ]}
                >
                  <Text style={{ fontSize: 18 }}>🎂</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.cardText, { color: theme.text }]}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  <Text style={[styles.statusBadge, { color: theme.success }]}>
                    ● Freshly Preparing
                  </Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <Pressable
                  style={[
                    styles.actionBtn,
                    { backgroundColor: theme.warning + '20' },
                  ]}
                  onPress={() => handleEdit(item.id, item.name)}
                >
                  <Text style={[styles.actionText, { color: theme.warning }]}>
                    Edit
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.actionBtn,
                    { backgroundColor: theme.danger + '20' },
                  ]}
                  onPress={() => handleDelete(item.id)}
                >
                  <Text style={[styles.actionText, { color: theme.danger }]}>
                    Del
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  headerContainer: {
    marginTop: 56,
    marginBottom: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '900',
  },
  headerSub: {
    fontSize: 13,
    marginTop: 3,
    fontWeight: '500',
  },
  refreshBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  formContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    marginBottom: 14,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 9,
  },
  primaryButton: {
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  cancelButton: {
    alignSelf: 'flex-end',
    marginBottom: 12,
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 5,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 36,
    marginTop: 6,
    lineHeight: 19,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 13,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardText: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 10,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
  },
});