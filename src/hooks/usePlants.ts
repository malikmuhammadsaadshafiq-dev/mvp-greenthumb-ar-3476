import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plant, WateringTask } from '../types';
import { addDays, isBefore, startOfDay } from 'date-fns';

const PLANTS_KEY = '@greenthumb_plants';

const DEMO_PLANTS: Plant[] = [
  {
    id: '1',
    name: 'Monty',
    species: 'Monstera Deliciosa',
    waterFrequency: 7,
    lastWatered: new Date(Date.now() - 2 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 5).toISOString(),
    sunlight: 'medium',
    notes: 'Thriving near the east window',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Fiona',
    species: 'Ficus Lyrata',
    waterFrequency: 10,
    lastWatered: new Date(Date.now() - 5 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 5).toISOString(),
    sunlight: 'bright',
    notes: 'Sensitive to drafts',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Spike',
    species: 'Sansevieria Trifasciata',
    waterFrequency: 14,
    lastWatered: new Date(Date.now() - 10 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 4).toISOString(),
    sunlight: 'low',
    notes: 'Bedroom plant - very hardy',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Goldie',
    species: 'Epipremnum Aureum',
    waterFrequency: 7,
    lastWatered: new Date(Date.now() - 1 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 6).toISOString(),
    sunlight: 'medium',
    notes: 'Trailing beautifully from the shelf',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'Lily',
    species: 'Spathiphyllum',
    waterFrequency: 4,
    lastWatered: new Date(Date.now() - 3 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 1).toISOString(),
    sunlight: 'low',
    notes: 'Droops when thirsty - good indicator',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '6',
    name: 'Ruby',
    species: 'Ficus Elastica',
    waterFrequency: 10,
    lastWatered: new Date(Date.now() - 8 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 2).toISOString(),
    sunlight: 'bright',
    notes: 'Deep burgundy leaves',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '7',
    name: 'Charlotte',
    species: 'Chlorophytum Comosum',
    waterFrequency: 7,
    lastWatered: new Date(Date.now() - 6 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 1).toISOString(),
    sunlight: 'medium',
    notes: 'Producing lots of babies',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '8',
    name: 'Zara',
    species: 'Zamioculcas Zamiifolia',
    waterFrequency: 30,
    lastWatered: new Date(Date.now() - 25 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 5).toISOString(),
    sunlight: 'low',
    notes: 'Office plant - very low maintenance',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '9',
    name: 'Al',
    species: 'Aloe Vera',
    waterFrequency: 21,
    lastWatered: new Date(Date.now() - 18 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 3).toISOString(),
    sunlight: 'bright',
    notes: 'Kitchen window - use for burns',
    dateAdded: new Date().toISOString(),
  },
  {
    id: '10',
    name: 'Jade',
    species: 'Crassula Ovata',
    waterFrequency: 14,
    lastWatered: new Date(Date.now() - 12 * 86400000).toISOString(),
    nextWatering: addDays(new Date(), 2).toISOString(),
    sunlight: 'bright',
    notes: 'Succulent - be careful not to overwater',
    dateAdded: new Date().toISOString(),
  },
];

export const usePlants = () => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<WateringTask[]>([]);

  const loadPlants = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(PLANTS_KEY);
      if (stored) {
        setPlants(JSON.parse(stored));
      } else {
        setPlants(DEMO_PLANTS);
        await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(DEMO_PLANTS));
      }
    } catch (error) {
      console.error('Error loading plants:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const savePlants = async (newPlants: Plant[]) => {
    try {
      await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(newPlants));
      setPlants(newPlants);
    } catch (error) {
      console.error('Error saving plants:', error);
    }
  };

  const addPlant = async (plant: Omit<Plant, 'id' | 'dateAdded'>) => {
    const newPlant: Plant = {
      ...plant,
      id: Date.now().toString(),
      dateAdded: new Date().toISOString(),
    };
    const updated = [...plants, newPlant];
    await savePlants(updated);
    return newPlant;
  };

  const updatePlant = async (id: string, updates: Partial<Plant>) => {
    const updated = plants.map(p => p.id === id ? { ...p, ...updates } : p);
    await savePlants(updated);
  };

  const deletePlant = async (id: string) => {
    const updated = plants.filter(p => p.id !== id);
    await savePlants(updated);
  };

  const waterPlant = async (id: string) => {
    const plant = plants.find(p => p.id === id);
    if (!plant) return;
    
    const now = new Date().toISOString();
    const nextWatering = addDays(new Date(), plant.waterFrequency).toISOString();
    
    await updatePlant(id, {
      lastWatered: now,
      nextWatering,
    });
  };

  const generateTasks = useCallback(() => {
    const newTasks: WateringTask[] = [];
    const today = startOfDay(new Date());
    
    plants.forEach(plant => {
      const nextWater = new Date(plant.nextWatering);
      const diffDays = Math.ceil((nextWater.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 7 && diffDays >= -7) {
        newTasks.push({
          id: `task-${plant.id}-${nextWater.toISOString()}`,
          plantId: plant.id,
          plantName: plant.name,
          dueDate: plant.nextWatering,
          completed: isBefore(nextWater, today) && diffDays < -1,
        });
      }
    });
    
    setTasks(newTasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
  }, [plants]);

  useEffect(() => {
    loadPlants();
  }, [loadPlants]);

  useEffect(() => {
    generateTasks();
  }, [plants, generateTasks]);

  return {
    plants,
    tasks,
    loading,
    refresh: loadPlants,
    addPlant,
    updatePlant,
    deletePlant,
    waterPlant,
  };
};