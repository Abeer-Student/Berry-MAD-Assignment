import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  useColorScheme,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';

type BakeryItem = {
  id: string;
  name: string;
  category: 'Cakes' | 'Sundaes' | 'Brownies' | 'Cupcakes';
  weight: string;
  price: number;
  tag?: string;
  emoji: string;
  accentBg: string;
};

const CATEGORIES = ['All', 'Cakes', 'Sundaes', 'Brownies', 'Cupcakes'] as const;

const MENU_ITEMS: BakeryItem[] = [
  {
    id: '1',
    name: 'Lotus Three Milk Cake',
    category: 'Cakes',
    weight: '2.5 Lbs • Signature',
    price: 2850,
    tag: 'Bestseller',
    emoji: '🍰',
    accentBg: '#FDEBD0',
  },
  {
    id: '2',
    name: 'Belgian Chocolate Malt',
    category: 'Cakes',
    weight: '2.2 Lbs • Rich Cocoa',
    price: 2650,
    tag: 'Must Try',
    emoji: '🎂',
    accentBg: '#EBDEF0',
  },
  {
    id: '3',
    name: 'Nutella Fudge Brownie',
    category: 'Brownies',
    weight: '1 Piece • Warm Gooey',
    price: 420,
    tag: 'Hot',
    emoji: '🍫',
    accentBg: '#F5CBA7',
  },
  {
    id: '4',
    name: 'Three Milk Sundae Cup',
    category: 'Sundaes',
    weight: 'Single Tub • Chilled',
    price: 680,
    tag: 'Trending',
    emoji: '🍨',
    accentBg: '#FADBD8',
  },
  {
    id: '5',
    name: 'Red Velvet Cream Cupcake',
    category: 'Cupcakes',
    weight: '1 Piece • Cream Cheese',
    price: 380,
    emoji: '🧁',
    accentBg: '#F9EBEA',
  },
  {
    id: '6',
    name: 'Ferrero Rocher Classic',
    category: 'Cakes',
    weight: '2.5 Lbs • Hazelnut',
    price: 3100,
    tag: 'Chef Special',
    emoji: '🍩',
    accentBg: '#FCF3CF',
  },
];

export default function BerryHomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [cart, setCart] = useState<{ [id: string]: number }>({});

  const theme = {
    bg: isDark ? '#120E0D' : '#FAF6F0',
    surface: isDark ? '#1F1816' : '#FFFFFF',
    text: isDark ? '#FAF6F0' : '#2C1810',
    subText: isDark ? '#C8B6AE' : '#7A6258',
    border: isDark ? '#332622' : '#EFE6DC',
    primary: '#C2185B', // Berry Rose Accent
    chocolate: isDark ? '#3E2723' : '#3B231A',
    chipBg: isDark ? '#2A201D' : '#F2EAE1',
  };

  const handleAddToCart = (item: BakeryItem) => {
    setCart((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1,
    }));
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (updated[id] > 1) {
        updated[id] -= 1;
      } else {
        delete updated[id];
      }
      return updated;
    });
  };

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const totalAmount = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = MENU_ITEMS.find((m) => m.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const filteredItems =
    selectedCategory === 'All'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === selectedCategory);

  const handleProceedOrder = () => {
    const summary = Object.entries(cart)
      .map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id);
        return item ? `${qty}x ${item.name} (Rs. ${item.price * qty})` : '';
      })
      .join('\n');

    Alert.alert(
      'Berry Order Summary',
      `${summary}\n\nTotal Bill: Rs. ${totalAmount.toLocaleString()}\n\nProceed to save your order in Data Vault?`,
      [
        { text: 'Keep Shopping', style: 'cancel' },
        {
          text: 'Go to Orders',
          onPress: () => router.push('/crud'),
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Brand Bar */}
        <View style={styles.topBar}>
          <View>
            <View style={styles.brandRow}>
              <Text style={styles.brandEmoji}>🍓</Text>
              <Text style={[styles.brandName, { color: theme.text }]}>
                Berry
              </Text>
            </View>
            <Text style={[styles.tagline, { color: theme.subText }]}>
              Artisanal Cakes & Desserts • Lahore
            </Text>
          </View>

          <Pressable
            onPress={() =>
              totalItems > 0
                ? handleProceedOrder()
                : Alert.alert('Empty Box', 'Add some sweet treats first!')
            }
            style={[styles.cartBadge, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Text style={{ fontSize: 18 }}>🛍️</Text>
            <View style={[styles.countPill, { backgroundColor: theme.primary }]}>
              <Text style={styles.countText}>{totalItems}</Text>
            </View>
          </Pressable>
        </View>

        {/* Layers-Style Hero Banner */}
        <View style={[styles.heroCard, { backgroundColor: theme.chocolate }]}>
          <View style={styles.heroTextCol}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>FRESHLY BAKED TODAY</Text>
            </View>
            <Text style={styles.heroTitle}>
              Lotus Three{'\n'}Milk Perfection
            </Text>
            <Text style={styles.heroSub}>
              Soaked in rich 3-milk glaze & topped with Biscoff crumble.
            </Text>
            <Pressable
              onPress={() => handleAddToCart(MENU_ITEMS[0])}
              style={({ pressed }) => [
                styles.heroBtn,
                { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.heroBtnText}>Order Now • Rs. 2,850</Text>
            </Pressable>
          </View>

          <View style={styles.heroArtBox}>
            <Text style={{ fontSize: 64 }}>🍰</Text>
          </View>
        </View>

        {/* Categories */}
        <Text style={[styles.sectionHeading, { color: theme.text }]}>
          Explore Menu
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: active ? theme.primary : theme.chipBg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    { color: active ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 2-Column Bakery Product Grid */}
        <View style={styles.grid}>
          {filteredItems.map((item) => {
            const qty = cart[item.id] || 0;

            return (
              <View
                key={item.id}
                style={[
                  styles.productCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                {item.tag && (
                  <View style={[styles.tagBadge, { backgroundColor: theme.primary }]}>
                    <Text style={styles.tagText}>{item.tag}</Text>
                  </View>
                )}

                <View
                  style={[
                    styles.imagePlaceholder,
                    { backgroundColor: isDark ? '#2D221F' : item.accentBg },
                  ]}
                >
                  <Text style={{ fontSize: 44 }}>{item.emoji}</Text>
                </View>

                <Text
                  style={[styles.itemName, { color: theme.text }]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>

                <Text style={[styles.itemWeight, { color: theme.subText }]}>
                  {item.weight}
                </Text>

                <View style={styles.priceRow}>
                  <Text style={[styles.itemPrice, { color: theme.text }]}>
                    Rs. {item.price.toLocaleString()}
                  </Text>

                  {qty === 0 ? (
                    <Pressable
                      onPress={() => handleAddToCart(item)}
                      style={({ pressed }) => [
                        styles.addBtn,
                        {
                          backgroundColor: theme.primary,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Text style={styles.addBtnText}>+ Add</Text>
                    </Pressable>
                  ) : (
                    <View style={[styles.qtyControl, { backgroundColor: theme.primary }]}>
                      <Pressable
                        onPress={() => handleRemoveFromCart(item.id)}
                        style={styles.qtyBtn}
                      >
                        <Text style={styles.qtyBtnText}>−</Text>
                      </Pressable>
                      <Text style={styles.qtyValue}>{qty}</Text>
                      <Pressable
                        onPress={() => handleAddToCart(item)}
                        style={styles.qtyBtn}
                      >
                        <Text style={styles.qtyBtnText}>+</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Floating Checkout Bar */}
      {totalItems > 0 && (
        <Pressable
          onPress={handleProceedOrder}
          style={({ pressed }) => [
            styles.floatingCart,
            {
              backgroundColor: theme.chocolate,
              opacity: pressed ? 0.92 : 1,
            },
          ]}
        >
          <View style={styles.floatingLeft}>
            <View style={[styles.floatingCount, { backgroundColor: theme.primary }]}>
              <Text style={styles.floatingCountText}>{totalItems}</Text>
            </View>
            <Text style={styles.floatingLabel}>View Berry Box</Text>
          </View>

          <Text style={styles.floatingTotal}>
            Rs. {totalAmount.toLocaleString()} →
          </Text>
        </Pressable>
      )}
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
    paddingBottom: 120,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandEmoji: {
    fontSize: 26,
  },
  brandName: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  cartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  countPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  heroBadgeText: {
    color: '#FDEBD0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 6,
  },
  heroSub: {
    color: '#E5D5CE',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 14,
  },
  heroBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  heroBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  heroArtBox: {
    width: 92,
    height: 92,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  categoryRow: {
    gap: 10,
    paddingBottom: 18,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  productCard: {
    width: '48%',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    position: 'relative',
  },
  tagBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  imagePlaceholder: {
    height: 105,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
    marginBottom: 3,
  },
  itemWeight: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '800',
  },
  addBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 3,
    gap: 6,
  },
  qtyBtn: {
    paddingHorizontal: 5,
  },
  qtyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  qtyValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  floatingCart: {
    position: 'absolute',
    bottom: 20,
    left: 18,
    right: 18,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  floatingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  floatingCount: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingCountText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  floatingLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  floatingTotal: {
    color: '#FDEBD0',
    fontSize: 15,
    fontWeight: '800',
  },
});