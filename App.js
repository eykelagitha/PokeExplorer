import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
  RefreshControl,
  Modal,
  ScrollView,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
// Jalankan: npx expo install @react-native-async-storage/async-storage
// lalu: npx expo start --clear
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// ─── Konstanta ────────────────────────────────────────────────────────────────
const BASE_URL = 'https://pokeapi.co/api/v2';
const PAGE_SIZE = 20;
const FAVORITES_KEY = 'poke_favorites';

const TYPE_COLORS = {
  fire: '#F08030', water: '#6890F0', grass: '#78C850', electric: '#F8D030',
  psychic: '#F85888', ice: '#98D8D8', dragon: '#7038F8', dark: '#705848',
  fairy: '#EE99AC', normal: '#A8A878', fighting: '#C03028', flying: '#A890F0',
  poison: '#A040A0', ground: '#E0C068', rock: '#B8A038', bug: '#A8B820',
  ghost: '#705898', steel: '#B8B8D0', default: '#68A090',
};

// ─── Skeleton Loader ──────────────────────────────────────────────────────────
function SkeletonCard() {
  const anim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
    // anim adalah Animated.Value dari useRef — nilainya stabil dan tidak perlu di-dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View style={[styles.skeletonCard, { opacity: anim }]}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonLine} />
      <View style={[styles.skeletonLine, { width: '60%' }]} />
    </Animated.View>
  );
}

// ─── Kartu Pokemon ─────────────────────────────────────────────────────────────
function PokemonCard({ item, onPress, isFavorite, onFavoriteToggle, fadeAnim }) {
  const typeColor = TYPE_COLORS[item.types?.[0]] || TYPE_COLORS.default;

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: typeColor, borderLeftWidth: 5 }]}
        onPress={() => onPress(item)}
        activeOpacity={0.85}
      >
        <Image
          source={{ uri: item.sprite }}
          style={styles.sprite}
          resizeMode="contain"
        />
        <View style={styles.cardInfo}>
          <Text style={styles.pokemonId}>#{String(item.id).padStart(3, '0')}</Text>
          <Text style={styles.pokemonName}>{item.name}</Text>
          <View style={styles.typesRow}>
            {item.types?.map((t) => (
              <View key={t} style={[styles.typeBadge, { backgroundColor: TYPE_COLORS[t] || TYPE_COLORS.default }]}>
                <Text style={styles.typeText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
        <TouchableOpacity onPress={() => onFavoriteToggle(item)} style={styles.favBtn}>
          <Text style={styles.favIcon}>{isFavorite ? '⭐' : '☆'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({ query }) {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🔍</Text>
      <Text style={styles.emptyTitle}>Tidak Ditemukan</Text>
      <Text style={styles.emptySubtitle}>
        Tidak ada Pokémon bernama "{query}"
      </Text>
    </View>
  );
}

// ─── Modal Detail ─────────────────────────────────────────────────────────────
function DetailModal({ pokemon, visible, onClose, isFavorite, onFavoriteToggle }) {
  if (!pokemon) return null;
  const typeColor = TYPE_COLORS[pokemon.types?.[0]] || TYPE_COLORS.default;

  const stats = [
    { label: 'HP', value: pokemon.stats?.hp, max: 255 },
    { label: 'ATK', value: pokemon.stats?.attack, max: 190 },
    { label: 'DEF', value: pokemon.stats?.defense, max: 230 },
    { label: 'SPD', value: pokemon.stats?.speed, max: 180 },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { borderTopColor: typeColor, borderTopWidth: 6 }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={[styles.modalHeader, { backgroundColor: typeColor + '33' }]}>
              <Image source={{ uri: pokemon.spriteHD || pokemon.sprite }} style={styles.modalSprite} resizeMode="contain" />
              <Text style={styles.modalId}>#{String(pokemon.id).padStart(3, '0')}</Text>
              <Text style={styles.modalName}>{pokemon.name}</Text>
              <View style={styles.typesRow}>
                {pokemon.types?.map((t) => (
                  <View key={t} style={[styles.typeBadge, { backgroundColor: TYPE_COLORS[t] || TYPE_COLORS.default }]}>
                    <Text style={styles.typeText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Stats */}
            <Text style={styles.sectionTitle}>Base Stats</Text>
            {stats.map((s) => (
              <View key={s.label} style={styles.statRow}>
                <Text style={styles.statLabel}>{s.label}</Text>
                <Text style={styles.statValue}>{s.value}</Text>
                <View style={styles.statBarBg}>
                  <View style={[styles.statBarFill, {
                    width: `${Math.min((s.value / s.max) * 100, 100)}%`,
                    backgroundColor: typeColor,
                  }]} />
                </View>
              </View>
            ))}

            {/* Info */}
            <Text style={styles.sectionTitle}>Info</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Tinggi</Text>
                <Text style={styles.infoValue}>{(pokemon.height / 10).toFixed(1)} m</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Berat</Text>
                <Text style={styles.infoValue}>{(pokemon.weight / 10).toFixed(1)} kg</Text>
              </View>
            </View>

            {/* Abilities */}
            <Text style={styles.sectionTitle}>Kemampuan</Text>
            <View style={styles.typesRow}>
              {pokemon.abilities?.map((a) => (
                <View key={a} style={[styles.typeBadge, { backgroundColor: '#555' }]}>
                  <Text style={styles.typeText}>{a}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.favBtnLarge, { backgroundColor: isFavorite ? '#FFD700' : '#DDD' }]}
              onPress={() => onFavoriteToggle(pokemon)}
            >
              <Text style={styles.favBtnText}>{isFavorite ? '⭐ Hapus Favorit' : '☆ Tambah Favorit'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── APP UTAMA ─────────────────────────────────────────────────────────────────
export default function App() {
  const [allPokemon, setAllPokemon] = useState([]);    // semua data yang sudah di-fetch
  const [displayed, setDisplayed] = useState([]);      // setelah filter/sort
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('id-asc');  // Level 3: Sorting
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [favorites, setFavorites] = useState({});       // Level 2: Favorit
  const [showFavOnly, setShowFavOnly] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [skeletonVisible, setSkeletonVisible] = useState(true);

  // ── Load Favorit dari AsyncStorage ──────────────────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem(FAVORITES_KEY).then((val) => {
      if (val) setFavorites(JSON.parse(val));
    });
  }, []);

  // ── Fetch Detail 1 Pokemon ──────────────────────────────────────────────────
  const fetchPokemonDetail = async (entry) => {
    const res = await fetch(entry.url);
    if (!res.ok) throw new Error('Detail fetch failed');
    const data = await res.json();
    return {
      id: data.id,
      name: data.name,
      sprite: data.sprites.front_default,
      spriteHD: data.sprites.other?.['official-artwork']?.front_default,
      types: data.types.map((t) => t.type.name),
      height: data.height,
      weight: data.weight,
      abilities: data.abilities.map((a) => a.ability.name),
      stats: {
        hp: data.stats[0].base_stat,
        attack: data.stats[1].base_stat,
        defense: data.stats[2].base_stat,
        speed: data.stats[5].base_stat,
      },
    };
  };

  // ── Fetch List Pokemon (Pagination) ─────────────────────────────────────────
  const fetchPokemon = useCallback(async (currentOffset = 0, append = false) => {
    try {
      if (!append) {
        setLoading(true);
        setSkeletonVisible(true);
        setError(null);
        fadeAnim.setValue(0);
      } else {
        setLoadingMore(true);
      }

      const res = await fetch(`${BASE_URL}/pokemon?limit=${PAGE_SIZE}&offset=${currentOffset}`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();

      if (json.results.length < PAGE_SIZE) setHasMore(false);

      // Fetch detail setiap pokemon secara paralel
      const details = await Promise.all(json.results.map(fetchPokemonDetail));

      setAllPokemon((prev) => append ? [...prev, ...details] : details);
      setOffset(currentOffset + PAGE_SIZE);
    } catch (err) {
      setError(err.message || 'Gagal memuat data. Periksa koneksi internet.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
      setSkeletonVisible(false);
      // Animasi fade-in (Level 3)
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 600, useNativeDriver: true,
      }).start();
    }
    // fadeAnim adalah Animated.Value dari useRef — stabil, tidak perlu di-dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchPokemon(0, false);
    // fetchPokemon dibungkus useCallback dengan dep kosong — aman dipanggil sekali saat mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Filter + Sort ─────────────────────────────────────────────────────────
  useEffect(() => {
    let list = [...allPokemon];

    if (showFavOnly) {
      list = list.filter((p) => favorites[p.id]);
    }

    if (query.trim()) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        String(p.id).includes(query)
      );
    }

    // Sorting (Level 3)
    switch (sortOrder) {
      case 'id-asc': list.sort((a, b) => a.id - b.id); break;
      case 'id-desc': list.sort((a, b) => b.id - a.id); break;
      case 'name-asc': list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'name-desc': list.sort((a, b) => b.name.localeCompare(a.name)); break;
    }

    setDisplayed(list);
  }, [allPokemon, query, sortOrder, favorites, showFavOnly]);

  // ── Pull-to-Refresh ──────────────────────────────────────────────────────
  const onRefresh = () => {
    setRefreshing(true);
    setHasMore(true);
    fetchPokemon(0, false);
  };

  // ── Infinite Scroll ──────────────────────────────────────────────────────
  const onEndReached = () => {
    if (!loadingMore && hasMore && !query && !showFavOnly) {
      fetchPokemon(offset, true);
    }
  };

  // ── Favorit Toggle ───────────────────────────────────────────────────────
  const toggleFavorite = async (pokemon) => {
    const updated = { ...favorites };
    if (updated[pokemon.id]) {
      delete updated[pokemon.id];
    } else {
      updated[pokemon.id] = true;
    }
    setFavorites(updated);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  };

  // ── Buka Detail ──────────────────────────────────────────────────────────
  const openDetail = (pokemon) => {
    setSelectedPokemon(pokemon);
    setModalVisible(true);
  };

  // ── Render ───────────────────────────────────────────────────────────────
  if (loading && skeletonVisible) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#E3350D" />
        <View style={styles.header}><Text style={styles.headerTitle}>🎮 PokéExplorer</Text></View>
        <View style={styles.skeletonGrid}>
          {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#E3350D" />
        <View style={styles.header}><Text style={styles.headerTitle}>🎮 PokéExplorer</Text></View>
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Oops! Terjadi Kesalahan</Text>
          <Text style={styles.errorMsg}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchPokemon(0, false)}>
            <Text style={styles.retryText}>🔄 Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#E3350D" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🎮 PokéExplorer</Text>
        <Text style={styles.headerSub}>{allPokemon.length} Pokémon dimuat</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Cari nama atau nomor..."
          value={query}
          onChangeText={setQuery}
          placeholderTextColor="#999"
        />
      </View>

      {/* Filter + Sort Bar */}
      <View style={styles.filterBarWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBarContent}
        >
          <TouchableOpacity
            style={[styles.chip, showFavOnly && styles.chipActive]}
            onPress={() => setShowFavOnly(!showFavOnly)}
          >
            <Text style={[styles.chipText, showFavOnly && styles.chipTextActive]}>⭐ Favorit</Text>
          </TouchableOpacity>
          {[
            { key: 'id-asc', label: '# Naik' },
            { key: 'id-desc', label: '# Turun' },
            { key: 'name-asc', label: 'A-Z' },
            { key: 'name-desc', label: 'Z-A' },
          ].map((s) => (
            <TouchableOpacity
              key={s.key}
              style={[styles.chip, sortOrder === s.key && styles.chipActive]}
              onPress={() => setSortOrder(s.key)}
            >
              <Text style={[styles.chipText, sortOrder === s.key && styles.chipTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* List */}
      <FlatList
        data={displayed}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PokemonCard
            item={item}
            onPress={openDetail}
            isFavorite={!!favorites[item.id]}
            onFavoriteToggle={toggleFavorite}
            fadeAnim={fadeAnim}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#E3350D']} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={query ? <EmptyState query={query} /> : null}
        ListFooterComponent={loadingMore ? <ActivityIndicator color="#E3350D" style={{ margin: 16 }} /> : null}
      />

      {/* Modal Detail */}
      <DetailModal
        pokemon={selectedPokemon}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        isFavorite={!!favorites[selectedPokemon?.id]}
        onFavoriteToggle={toggleFavorite}
      />
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },

  // Header
  header: { backgroundColor: '#E3350D', paddingTop: Platform.OS === 'android' ? 36 : 54, paddingBottom: 14, paddingHorizontal: 16 },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#FFD', fontSize: 12, marginTop: 2 },

  // Search
  searchRow: { padding: 12, backgroundColor: '#FFF', elevation: 2 },
  searchInput: { backgroundColor: '#F0F0F0', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, fontSize: 15 },

  // Filter bar
  filterBarWrapper: { backgroundColor: '#FFF', elevation: 1, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  filterBarContent: { paddingHorizontal: 10, paddingVertical: 8, alignItems: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#EEE', marginRight: 8 },
  chipActive: { backgroundColor: '#E3350D' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#FFF', fontWeight: 'bold' },

  // List
  listContent: { padding: 10, paddingBottom: 30 },

  // Card
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 12, marginBottom: 10, elevation: 3,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4,
    overflow: 'hidden',
  },
  sprite: { width: 72, height: 72, marginLeft: 8 },
  cardInfo: { flex: 1, paddingLeft: 10, paddingVertical: 10 },
  pokemonId: { fontSize: 11, color: '#999', fontWeight: '600' },
  pokemonName: { fontSize: 17, fontWeight: 'bold', color: '#222', textTransform: 'capitalize', marginBottom: 4 },
  typesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  typeText: { color: '#FFF', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  favBtn: { padding: 12 },
  favIcon: { fontSize: 22 },

  // Empty state
  emptyContainer: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 60 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 12, color: '#333' },
  emptySubtitle: { color: '#888', marginTop: 6, textAlign: 'center', paddingHorizontal: 30 },

  // Error
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  errorIcon: { fontSize: 60 },
  errorTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 10 },
  errorMsg: { color: '#666', marginTop: 8, textAlign: 'center', lineHeight: 22 },
  retryBtn: { marginTop: 20, backgroundColor: '#E3350D', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  retryText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  modalHeader: { alignItems: 'center', padding: 20 },
  modalSprite: { width: 140, height: 140 },
  modalId: { fontSize: 13, color: '#999', fontWeight: '600' },
  modalName: { fontSize: 26, fontWeight: 'bold', color: '#222', textTransform: 'capitalize', marginVertical: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 16, marginHorizontal: 20, marginBottom: 8 },
  statRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 8 },
  statLabel: { width: 40, fontSize: 12, color: '#888', fontWeight: '600' },
  statValue: { width: 36, fontSize: 13, fontWeight: 'bold', color: '#333' },
  statBarBg: { flex: 1, height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden' },
  statBarFill: { height: '100%', borderRadius: 4 },
  infoGrid: { flexDirection: 'row', marginHorizontal: 20, gap: 12, marginBottom: 8 },
  infoBox: { flex: 1, backgroundColor: '#F5F5F5', borderRadius: 12, padding: 12, alignItems: 'center' },
  infoLabel: { fontSize: 12, color: '#888' },
  infoValue: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 2 },
  modalFooter: { flexDirection: 'row', padding: 16, gap: 10 },
  favBtnLarge: { flex: 1, padding: 14, borderRadius: 14, alignItems: 'center' },
  favBtnText: { fontWeight: 'bold', color: '#333' },
  closeBtn: { flex: 1, padding: 14, borderRadius: 14, alignItems: 'center', backgroundColor: '#E3350D' },
  closeBtnText: { fontWeight: 'bold', color: '#FFF', fontSize: 15 },

  // Skeleton
  skeletonGrid: { padding: 10 },
  skeletonCard: { flexDirection: 'row', backgroundColor: '#E0E0E0', borderRadius: 12, marginBottom: 10, padding: 14, alignItems: 'center' },
  skeletonImage: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#CCC', marginRight: 12 },
  skeletonLine: { height: 14, backgroundColor: '#CCC', borderRadius: 6, marginBottom: 8, width: '80%' },
});