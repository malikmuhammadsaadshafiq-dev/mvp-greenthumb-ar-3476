import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  FadeInUp,
} from 'react-native-reanimated';
import {
  GestureHandlerRootView,
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';
import { useFocusEffect } from '@react-navigation/native';
import { WateringTask } from '../types';
import { getTasks, saveTask, deleteTask } from '../utils/storage';
import { ClayCard } from '../components/ClayCard';
import { EmptyState } from '../components/EmptyState';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TASK_CARD_WIDTH = SCREEN_WIDTH - 64;

interface DraggableTaskProps {
  task: WateringTask;
  onUpdate: (task: WateringTask, newDate: Date) => void;
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

const DraggableTask: React.FC<DraggableTaskProps> = ({ task, onUpdate, onComplete, onDelete }) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [isDragging, setIsDragging] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    zIndex: isDragging ? 100 : 1,
  }));

  const onGestureEvent = (event: PanGestureHandlerGestureEvent) => {
    const { translationX, translationY } = event.nativeEvent;
    translateX.value = translationX;
    translateY.value = translationY;
    
    if (Math.abs(translationY) > 50 && !isDragging) {
      runOnJS(setIsDragging)(true);
    }
  };

  const onHandlerStateChange = (event: PanGestureHandlerGestureEvent) => {
    if (event.nativeEvent.state === 5) { // END
      const { translationX, translationY } = event.nativeEvent;
      
      if (translationY > 100) {
        const daysToAdd = Math.floor(translationY / 80);
        const newDate = new Date(task.date);
        newDate.setDate(newDate.getDate() + daysToAdd);
        runOnJS(onUpdate)(task, newDate);
      } else if (translationX > 100) {
        runOnJS(onComplete)(task.id);
      } else if (translationX < -100) {
        runOnJS(onDelete)(task.id);
      }
      
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      runOnJS(setIsDragging)(false);
    }
  };

  return (
    <PanGestureHandler onGestureEvent={onGestureEvent} onHandlerStateChange={onHandlerStateChange}>
      <Animated.View style={[styles.taskWrapper, animatedStyle]}>
        <ClayCard style={[styles.taskCard, isDragging && styles.taskCardDragging]}>
          <View style={styles.taskContent}>
            <View style={styles.taskLeft}>
              <View style={styles.dragHandle}>
                <Ionicons name="menu" size={20} color="#9ca3af" />
              </View>
              <View>
                <Text style={styles.taskPlant}>{task.plantName}</Text>
                <Text style={styles.taskDate}>
                  {new Date(task.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            </View>
            <View style={styles.taskActions}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.completeBtn]}
                onPress={() => onComplete(task.id)}
              >
                <Ionicons name="checkmark" size={20} color="#10b981" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.deleteBtn]}
                onPress={() => onDelete(task.id)}
              >
                <Ionicons name="trash" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.dragHint}>Drag up/down to reschedule • Swipe right to complete</Text>
        </ClayCard>
      </Animated.View>
    </PanGestureHandler>
  );
};

export default function CalendarScreen() {
  const [tasks, setTasks] = useState<WateringTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadTasks = async () => {
    try {
      const data = await getTasks();
      const sorted = data
        .filter(t => !t.completed)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setTasks(sorted);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
  };

  const handleUpdateDate = async (task: WateringTask, newDate: Date) => {
    setProcessingId(task.id);
    try {
      const updated = { ...task, date: newDate.toISOString() };
      await saveTask(updated);
      await loadTasks();
    } catch (error) {
      Alert.alert('Error', 'Failed to reschedule');
    } finally {
      setProcessingId(null);
    }
  };

  const handleComplete = async (taskId: string) => {
    setProcessingId(taskId);
    try {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        await saveTask({ ...task, completed: true });
        await loadTasks();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to complete task');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = (taskId: string) => {
    Alert.alert('Delete Task', 'Remove this watering reminder?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setProcessingId(taskId);
          try {
            await deleteTask(taskId);
            await loadTasks();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete');
          } finally {
            setProcessingId(null);
          }
        },
      },
    ]);
  };

  const getWeekDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const weekDays = getWeekDays();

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
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Watering Schedule</Text>
          <Text style={styles.headerSubtitle}>Drag to reschedule care tasks</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.weekScroll}
          contentContainerStyle={styles.weekContent}
        >
          {weekDays.map((date, index) => {
            const isToday = index === 0;
            const dayTasks = tasks.filter(
              t => new Date(t.date).toDateString() === date.toDateString()
            );
            return (
              <Animated.View key={date.toISOString()} entering={FadeInUp.delay(index * 50)}>
                <ClayCard style={[styles.dayCard, isToday && styles.todayCard]}>
                  <Text style={[styles.dayName, isToday && styles.todayText]}>
                    {isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Text style={[styles.dayNumber, isToday && styles.todayText]}>
                    {date.getDate()}
                  </Text>
                  {dayTasks.length > 0 && (
                    <View style={styles.taskIndicator}>
                      <Text style={styles.taskCount}>{dayTasks.length}</Text>
                    </View>
                  )}
                </ClayCard>
              </Animated.View>
            );
          })}
        </ScrollView>

        {tasks.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No Tasks Scheduled"
            message="Your watering calendar is clear. Add plants to get care reminders."
            buttonText="Go to Garden"
            onButtonPress={() => {}}
          />
        ) : (
          <ScrollView
            style={styles.taskList}
            contentContainerStyle={styles.taskListContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {processingId && (
              <View style={styles.processingOverlay}>
                <ActivityIndicator color="#818cf8" />
              </View>
            )}
            {tasks.map((task) => (
              <DraggableTask
                key={task.id}
                task={task}
                onUpdate={handleUpdateDate}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            ))}
          </ScrollView>
        )}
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
  weekScroll: {
    maxHeight: 120,
    marginBottom: 16,
  },
  weekContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  dayCard: {
    width: 80,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  todayCard: {
    backgroundColor: '#818cf8',
  },
  dayName: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  dayNumber: {
    fontFamily: 'Outfit-Bold',
    fontSize: 24,
    color: '#1f2937',
  },
  todayText: {
    color: '#ffffff',
  },
  taskIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#10b981',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskCount: {
    fontFamily: 'Outfit-Bold',
    fontSize: 12,
    color: '#ffffff',
  },
  taskList: {
    flex: 1,
  },
  taskListContent: {
    padding: 16,
    paddingBottom: 100,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  taskWrapper: {
    marginBottom: 12,
    width: TASK_CARD_WIDTH,
  },
  taskCard: {
    width: '100%',
  },
  taskCardDragging: {
    shadowColor: '#818cf8',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
  },
  taskContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dragHandle: {
    marginRight: 12,
    padding: 4,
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
  taskActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeBtn: {
    backgroundColor: '#d1fae5',
  },
  deleteBtn: {
    backgroundColor: '#fee2e2',
  },
  dragHint: {
    fontFamily: 'Outfit-Regular',
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
});