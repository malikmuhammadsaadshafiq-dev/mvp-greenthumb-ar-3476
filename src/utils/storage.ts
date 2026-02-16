import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plant, WateringTask } from '../types';
import { DEMO_PLANTS, DEMO_TASKS } from '../constants/dummyData';

const PLANTS_KEY = '@greenthumb_plants';
const TASKS_KEY = '@greenthumb_tasks';

export const initializeDemoData = async (): Promise<void> => {
  try {
    const existingPlants = await AsyncStorage.getItem(PLANTS_KEY);
    if (!existingPlants) {
      await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(DEMO_PLANTS));
    }
    const existingTasks = await AsyncStorage.getItem(TASKS_KEY);
    if (!existingTasks) {
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(DEMO_TASKS));
    }
  } catch (error) {
    console.error('Error initializing demo data:', error);
  }
};

export const getPlants = async (): Promise<Plant[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(PLANTS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error('Error getting plants:', error);
    return [];
  }
};

export const savePlant = async (plant: Plant): Promise<void> => {
  try {
    const plants = await getPlants();
    const existingIndex = plants.findIndex(p => p.id === plant.id);
    if (existingIndex >= 0) {
      plants[existingIndex] = plant;
    } else {
      plants.push(plant);
    }
    await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
  } catch (error) {
    console.error('Error saving plant:', error);
    throw error;
  }
};

export const deletePlant = async (plantId: string): Promise<void> => {
  try {
    const plants = await getPlants();
    const filtered = plants.filter(p => p.id !== plantId);
    await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(filtered));
    
    const tasks = await getTasks();
    const filteredTasks = tasks.filter(t => t.plantId !== plantId);
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(filteredTasks));
  } catch (error) {
    console.error('Error deleting plant:', error);
    throw error;
  }
};

export const getTasks = async (): Promise<WateringTask[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(TASKS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error('Error getting tasks:', error);
    return [];
  }
};

export const saveTask = async (task: WateringTask): Promise<void> => {
  try {
    const tasks = await getTasks();
    const existingIndex = tasks.findIndex(t => t.id === task.id);
    if (existingIndex >= 0) {
      tasks[existingIndex] = task;
    } else {
      tasks.push(task);
    }
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Error saving task:', error);
    throw error;
  }
};

export const deleteTask = async (taskId: string): Promise<void> => {
  try {
    const tasks = await getTasks();
    const filtered = tasks.filter(t => t.id !== taskId);
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};