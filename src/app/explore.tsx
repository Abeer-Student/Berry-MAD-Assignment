import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  useColorScheme,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signInAnonymously } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

type MenuItem = {
  id: string;
  name: string;
  category: 'Cakes' | 'Sundaes' | 'Brownies' | 'Cupcakes' | 'Cookies';
  description: string;
  basePrice: number;
  emoji: string;
  accentBg: string;
  isCake?: boolean;
};

const CATEGORIES = ['All', 'Cakes', 'Sundaes', 'Brownies', 'Cupcakes', 'Cookies'] as const;

const WEIGHT_OPTIONS = [
  { label: '1 Pound', multiplier: 0.6 },
  { label: '2 Pounds', multiplier: 1.0 },
  { label: '3 Pounds', multiplier: 1.45 },
];

const FULL_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'Lotus Three Milk Cake',
    category: 'Cakes',
    description: 'Soft vanilla sponge soaked in 3-milk glaze, topped with Lotus Biscoff spread & crumbs.',
    basePrice: 2850,
    emoji: '🍰',
    accentBg: '#FDEBD0',
    isCake: true,
  },
  {
    id: '2',
    name: 'Belgian Chocolate Malt',
    category: 'Cakes',
    description: 'Imported Belgian dark cocoa layers with silky chocolate malt frosting.',
    basePrice: 2650,
    emoji: '🎂',
    accentBg: '#EBDEF0',
    isCake: true,
  },
  {
    id: '3',
    name: 'Pistachio Kunafa Milk Cake',
    category: 'Cakes',
    description: 'Roasted pistachio cream layered with crispy golden kunafa strands.',
    basePrice: 3250,
    emoji: '🥧',
    accentBg: '#D4EFDF',
    isCake: true,
  },
  {
    id: '4',
    name: 'Ferrero Rocher Classic',
    category: 'Cakes',
    description: 'Hazelnut praline chocolate ganache topped with whole Ferrero Rocher.',
    basePrice: 3100,
    emoji: '🍫',
    accentBg: '#FCF3CF',
    isCake: true,
  },
  {
    id: '5',
    name: 'Nutella Fudge Brownie',
    category: 'Brownies',
    description: 'Crackly-top dark chocolate brownie loaded with warm Nutella swirl.',
    basePrice: 420,
    emoji: '🟫',
    accentBg: '#F5CBA7',
  },
  {
    id: '6',
    name: 'Three Milk Sundae Cup',
    category: 'Sundaes',
    description: 'Chilled tres leches cubes layered with whipped mascarpone & caramel drizzle.',
    basePrice: 680,
    emoji: '🍨',
    accentBg: '#FADBD8',
  },
  {
    id: '7',
    name: 'Red Velvet Cream Cupcake',
    category: 'Cupcakes',
    description: 'Velvety crimson sponge crowned with tangy Madagascar vanilla cream cheese.',
    basePrice: 380,
    emoji: '🧁',
    accentBg: '#F9EBEA',
  },
  {
    id: '8',
    name: 'NYC Chunky Choc-Chip Cookie',
    category: 'Cookies',
    description: 'Thick bakery-style soft-baked cookie stuffed with Belgian milk chocolate chunks.',
    basePrice: 450,
    emoji: '🍪',
    accentBg: '#FDEBD0',
  },
];

export default function ExploreMenuScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [weightIndex, setWeightIndex] = useState<number>(1);
  const [cakeNote, setCakeNote] = useState('');
  const [ordering, setOrdering] = useState(false);

  const theme = {
    bg: isDark ? '#120E0D' : '#FAF6F0',
    surface: isDark ? '#1F1816' : '#FFFFFF',
    text: isDark ? '#FAF6F0' : '#2C1810',
    subText: isDark ? '#C8B6AE' : '#7A6258',
    border: isDark ? '#332622' : '#EFE6DC',
    primary: '#C2185B',
    chocolate: isDark ? '#3E2723' : '#3B231A',
    chipBg: isDark ? '#2A201D' : '#F2EAE1',
  };

  const filteredMenu = FULL_MENU.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const openCustomizer = (item: MenuItem) => {
    setSelectedItem(item);
    setWeightIndex(1);
    setCakeNote('');
  };

  const calculatePrice = (item: MenuItem) => {
    if (!item.isCake) return item.basePrice;
    return Math.round((item.basePrice * WEIGHT_OPTIONS[weightIndex].multiplier) / 50) * 50;
  };

  const handlePlaceQuickOrder = async () => {
    if (!selectedItem) return;

    try {
      setOrdering(true);
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const res = await signInAnonymously(auth);
        currentUser = res.user;
      }

      const finalPrice = calculatePrice(selectedItem);
      const sizeText = selectedItem.isCake ? ` (${WEIGHT_OPTIONS[weightIndex].label})` : '';
      const noteText = cakeNote.trim() ? ` — Note: "${cakeNote.trim()}"` : '';
      const orderSummary = `${selectedItem.name}${sizeText} • Rs. ${finalPrice.toLocaleString()}${noteText}`;

      await addDoc(collection(db, 'formSubmissions'), {
        name: orderSummary,
        userId: currentUser.uid,
        createdAt: serverTimestamp(),
      });

      setSelectedItem(null);
      Alert.alert(
        'Order Added to Berry Box! 🍓',
        `${orderSummary}\n\nSaved to your live orders tab.`,
        [
          { text: 'Continue Browsing', style: 'cancel' },
          { text: 'View Orders', onPress: () => router.push('/crud') },
        ]
      );
    } catch (error) {
      console.error('Quick order error:', error);
      Alert.alert('Order Error', 'Could not save your order. Please try again.');
    } finally {
      setOrdering(false);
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
          <Text style={[styles.title, { color: theme.text }]}>
            Berry Menu 📖
          </Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>
            Handcrafted daily with imported Belgian chocolate & fresh cream
          </Text>
        </View>

        {/* Search Input */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search Lotus, Belgian, Nutella, Kunafa..."
            placeholderTextColor={theme.subText}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Text style={{ color: theme.subText, fontWeight: '700' }}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.categoryPill,
                  { backgroundColor: isActive ? theme.primary : theme.chipBg },
                ]}
              >
                <Text
                  style={[
                    styles.categoryLabel,
                    { color: isActive ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Menu List Cards */}
        {filteredMenu.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 44, marginBottom: 8 }}>🍰</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No matching desserts
            </Text>
            <Text style={[styles.emptySub, { color: theme.subText }]}>
              Try searching another flavor or select "All".
            </Text>
          </View>
        ) : (
          filteredMenu.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => openCustomizer(item)}
              style={({ pressed }) => [
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.92 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.itemThumb,
                  { backgroundColor: isDark ? '#2D221F' : item.accentBg },
                ]}
              >
                <Text style={{ fontSize: 38 }}>{item.emoji}</Text>
              </View>

              <View style={styles.itemDetails}>
                <View style={styles.itemHeaderRow}>
                  <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                </View>

                <Text
                  style={[styles.itemDesc, { color: theme.subText }]}
                  numberOfLines={2}
                >
                  {item.description}
                </Text>

                <View style={styles.itemFooter}>
                  <Text style={[styles.priceTag, { color: theme.primary }]}>
                    {item.isCake ? 'From ' : ''}Rs. {item.basePrice.toLocaleString()}
                  </Text>

                  <View style={[styles.customizeBtn, { backgroundColor: theme.chocolate }]}>
                    <Text style={styles.customizeBtnText}>
                      {item.isCake ? 'Customize' : 'Order'}
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* Cake Size & Custom Note Modal */}
      <Modal
        visible={!!selectedItem}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: theme.surface }]}>
            {selectedItem && (
              <>
                <View style={styles.modalTopRow}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    {selectedItem.emoji} {selectedItem.name}
                  </Text>
                  <Pressable onPress={() => setSelectedItem(null)}>
                    <Text style={{ fontSize: 20, color: theme.subText, fontWeight: '700' }}>
                      ✕
                    </Text>
                  </Pressable>
                </View>

                <Text style={[styles.modalDesc, { color: theme.subText }]}>
                  {selectedItem.description}
                </Text>

                {selectedItem.isCake && (
                  <>
                    <Text style={[styles.optionHeading, { color: theme.text }]}>
                      Select Cake Weight
                    </Text>
                    <View style={styles.weightRow}>
                      {WEIGHT_OPTIONS.map((opt, idx) => {
                        const selected = weightIndex === idx;
                        return (
                          <Pressable
                            key={opt.label}
                            onPress={() => setWeightIndex(idx)}
                            style={[
                              styles.weightChip,
                              {
                                backgroundColor: selected ? theme.primary : theme.chipBg,
                                borderColor: selected ? theme.primary : theme.border,
                              },
                            ]}
                          >
                            <Text
                              style={{
                                color: selected ? '#FFFFFF' : theme.text,
                                fontWeight: '700',
                                fontSize: 13,
                              }}
                            >
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </>
                )}

                <Text style={[styles.optionHeading, { color: theme.text }]}>
                  Message on Box / Cake (Optional)
                </Text>
                <TextInput
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: theme.bg,
                      color: theme.text,
                      borderColor: theme.border,
                    },
                  ]}
                  placeholder="e.g., Happy Birthday Abeer!"
                  placeholderTextColor={theme.subText}
                  value={cakeNote}
                  onChangeText={setCakeNote}
                />

                <Pressable
                  disabled={ordering}
                  onPress={handlePlaceQuickOrder}
                  style={[
                    styles.confirmOrderBtn,
                    { backgroundColor: theme.primary, opacity: ordering ? 0.7 : 1 },
                  ]}
                >
                  {ordering ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.confirmOrderText}>
                      Add to Berry Orders • Rs. {calculatePrice(selectedItem).toLocaleString()}
                    </Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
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
    lineHeight: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  categoryRow: {
    gap: 10,
    paddingBottom: 18,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  menuCard: {
    flexDirection: 'row',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
    alignItems: 'center',
  },
  itemThumb: {
    width: 84,
    height: 84,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  itemDetails: {
    flex: 1,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },
  itemDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceTag: {
    fontSize: 14,
    fontWeight: '800',
  },
  customizeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  customizeBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 22,
    paddingBottom: 36,
  },
  modalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    flex: 1,
    paddingRight: 10,
  },
  modalDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  optionHeading: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  weightRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  weightChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  noteInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 20,
  },
  confirmOrderBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  confirmOrderText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});