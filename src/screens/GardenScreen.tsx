import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Plant } from '../types';
import { getPlants, deletePlant } from '../utils/storage';
import { ClayCard } from '../components/ClayCard';
import { EmptyState } from '../components/EmptyState';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedClayCard = Animated.createAnimatedComponent(ClayCard);

export default function GardenScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadPlants = async () => {
    try {
      const data = await getPlants();
      setPlants(data);
    } catch (error) {
      console.error('Error loading plants:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPlants();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadPlants();
  };

  const handleDelete = (plant: Plant) => {
    Alert.alert(
      'Delete Plant',
      `Are you sure you want to remove ${plant.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeletingId(plant.id);
            try {
              await deletePlant(plant.id);
              await loadPlants();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete plant');
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const getHealthColor = (health: number) => {
    if (health >= 90) return '#10b981';
    if (health >= 70) return '#f59e0b';
    return '#ef4444';
  };

  const renderItem = ({ item, index }: { item: Plant; index: number }) => (
    <Animated.View
      entering={FadeInRight.delay(index * 50)}
      exiting={FadeOutLeft}
    >
      <TouchableOpacity
        onPress={() => navigation.navigate('PlantDetail', { plantId: item.id })}
        activeOpacity={0.9}
      >
        <ClayCard style={styles.plantCard}>
          <View style={styles.plantRow}>
            <View style={styles.plantIcon}>
              <Ionicons name="leaf" size={32} color="#818cf8" />
            </View>
            <View style={styles.plantInfo}>
              <Text style={styles.plantName}>{item.name}</Text>
              <Text style={styles.plantSpecies}>{item.species}</Text>
              <View style={styles.plantMeta}>
                <View style={styles.metaItem}>
                  <Ionicons name="water-outline" size={14} color="#6b7280" />
                  <Text style={styles.metaText}>Every {item.waterFrequency} days</Text>
                </View>
              </View>
            </View>
            <View style={styles.plantActions}>
              <View
                style={[
                  styles.healthBadge,
                  { backgroundColor: getHealthColor(item.health) + '20' },
                ]}
              >
                <Text style={[styles.healthText, { color: getHealthColor(item.health) }]}>
                  {item.health}%
                </Text>
              </View>
              {deletingId === item.id ? (
                <ActivityIndicator size="small" color="#ef4444" style={styles.deleteBtn} />
              ) : (
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(item)}
                >
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ClayCard>
      </TouchableOpacity>
    </Animated.View>
  );

  if (loading) {
    return (
      <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#818cf8" />
        </View>
      </LinearGradient>
    );
  }

  if (plants.length === 0) {
    return (
      <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
        <EmptyState
          icon="leaf-outline"
          title="No Plants Yet"
          message="Start building your digital garden by scanning your first plant."
          buttonText="Add your first plant"
          onButtonPress={() => navigation.navigate('AddPlant')}
        />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Garden</Text>
          <Text style={styles.headerSubtitle}>{plants.length} plants thriving</Text>
        </View>
        <FlatList
          data={plants}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        />
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddPlant')}
        >
          <Ionicons name="add" size={28} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 28,
    color: '#1f2937',
  },
  headerSubtitle: {
    fontFamily: 'Outfit-Regular',
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  list: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  plantCard: {
    marginBottom: 12,
  },
  plantRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  plantIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantInfo: {
    flex: 1,
    marginLeft: 12,
  },
  plantName: {
    fontFamily: 'Outfit-Bold',
    fontSize: 18,
    color: '#1f2937',
  },
  plantSpecies: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  plantMeta: {
    flexDirection: 'row',
    marginTop: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontFamily: 'Outfit-Regular',
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  plantActions: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 64,
  },
  healthBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  healthText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 12,
  },
  deleteBtn: {
    padding: 8,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#818cf8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
});