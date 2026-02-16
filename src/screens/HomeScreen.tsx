import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Plant, WateringTask } from '../types';
import { getPlants, getTasks } from '../utils/storage';
import { ClayCard } from '../components/ClayCard';
import { EmptyState } from '../components/EmptyState';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [tasks, setTasks] = useState<WateringTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [plantsData, tasksData] = await Promise.all([getPlants(), getTasks()]);
      setPlants(plantsData);
      setTasks(tasksData.filter(t => !t.completed));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getUpcomingTasks = () => {
    const today = new Date();
    return tasks
      .filter(task => new Date(task.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3);
  };

  const getHealthStatus = () => {
    if (plants.length === 0) return { avg: 0, status: 'No plants' };
    const avg = plants.reduce((acc, p) => acc + p.health, 0) / plants.length;
    let status = 'Excellent';
    if (avg < 90) status = 'Good';
    if (avg < 75) status = 'Needs Attention';
    return { avg: Math.round(avg), status };
  };

  const health = getHealthStatus();
  const upcomingTasks = getUpcomingTasks();

  if (loading) {
    return (
      <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#818cf8" />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Animated.View entering={FadeInUp.delay(100)}>
          <Text style={styles.greeting}>Good Morning,</Text>
          <Text style={styles.title}>Plant Parent!</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)}>
          <ClayCard style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{plants.length}</Text>
                <Text style={styles.statLabel}>Plants</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{health.avg}%</Text>
                <Text style={styles.statLabel}>Health</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{tasks.length}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>
          </ClayCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Care</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Calendar' })}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {upcomingTasks.length === 0 ? (
          <Animated.View entering={FadeInUp.delay(400)}>
            <ClayCard style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <Ionicons name="water-outline" size={48} color="#818cf8" />
                <Text style={styles.emptyText}>No upcoming tasks</Text>
                <Text style={styles.emptySubtext}>Your plants are happy!</Text>
              </View>
            </ClayCard>
          </Animated.View>
        ) : (
          upcomingTasks.map((task, index) => (
            <Animated.View key={task.id} entering={FadeInUp.delay(400 + index * 100)}>
              <ClayCard style={styles.taskCard}>
                <View style={styles.taskRow}>
                  <View style={styles.taskIcon}>
                    <Ionicons name="water" size={24} color="#818cf8" />
                  </View>
                  <View style={styles.taskInfo}>
                    <Text style={styles.taskPlant}>{task.plantName}</Text>
                    <Text style={styles.taskDate}>
                      {new Date(task.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.taskButton}>
                    <Text style={styles.taskButtonText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </ClayCard>
            </Animated.View>
          ))
        )}

        <Animated.View entering={FadeInUp.delay(700)}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddPlant')}
          >
            <Ionicons name="camera" size={24} color="#ffffff" />
            <Text style={styles.addButtonText}>Scan New Plant</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greeting: {
    fontFamily: 'Outfit-Regular',
    fontSize: 18,
    color: '#6b7280',
  },
  title: {
    fontFamily: 'Outfit-Bold',
    fontSize: 32,
    color: '#1f2937',
    marginBottom: 24,
  },
  statsCard: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontFamily: 'Outfit-Bold',
    fontSize: 28,
    color: '#818cf8',
  },
  statLabel: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 20,
    color: '#1f2937',
  },
  seeAll: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: '#818cf8',
  },
  emptyCard: {
    marginBottom: 16,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#1f2937',
    marginTop: 12,
  },
  emptySubtext: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  taskCard: {
    marginBottom: 12,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
    marginLeft: 12,
  },
  taskPlant: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#1f2937',
  },
  taskDate: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  taskButton: {
    backgroundColor: '#818cf8',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  taskButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: '#ffffff',
  },
  addButton: {
    backgroundColor: '#818cf8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 24,
    shadowColor: '#6366f1',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  addButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#ffffff',
    marginLeft: 8,
  },
});