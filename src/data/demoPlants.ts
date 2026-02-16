import { Plant, WateringTask } from '../types';

export const DEMO_PLANTS: Plant[] = [
  {
    id: '1',
    name: 'Monty',
    species: 'Monstera Deliciosa',
    wateringFrequency: 7,
    lastWatered: '2024-01-20',
    nextWatering: '2024-01-27',
    notes: 'Thrives in bright indirect light. Wipe leaves monthly.',
    dateAdded: '2024-01-01',
    healthStatus: 'healthy',
  },
  {
    id: '2',
    name: 'Figgy',
    species: 'Fiddle Leaf Fig',
    wateringFrequency: 10,
    lastWatered: '2024-01-18',
    nextWatering: '2024-01-28',
    notes: 'Sensitive to drafts. Rotate weekly for even growth.',
    dateAdded: '2024-01-05',
    healthStatus: 'healthy',
  },
  {
    id: '3',
    name: 'Snakey',
    species: 'Snake Plant',
    wateringFrequency: 14,
    lastWatered: '2024-01-15',
    nextWatering: '2024-01-29',
    notes: 'Very drought tolerant. Can handle low light.',
    dateAdded: '2024-01-10',
    healthStatus: 'healthy',
  },
  {
    id: '4',
    name: 'Pothos',
    species: 'Golden Pothos',
    wateringFrequency: 7,
    lastWatered: '2024-01-22',
    nextWatering: '2024-01-29',
    notes: 'Trailing vines. Great for hanging baskets.',
    dateAdded: '2024-01-12',
    healthStatus: 'healthy',
  },
  {
    id: '5',
    name: 'Lily',
    species: 'Peace Lily',
    wateringFrequency: 5,
    lastWatered: '2024-01-23',
    nextWatering: '2024-01-28',
    notes: 'Droops when thirsty. Blooms in spring.',
    dateAdded: '2024-01-15',
    healthStatus: 'needs-attention',
  },
  {
    id: '6',
    name: 'Rubber',
    species: 'Rubber Plant',
    wateringFrequency: 7,
    lastWatered: '2024-01-21',
    nextWatering: '2024-01-28',
    notes: 'Dark glossy leaves. Dust regularly.',
    dateAdded: '2024-01-18',
    healthStatus: 'healthy',
  },
  {
    id: '7',
    name: 'Spider',
    species: 'Spider Plant',
    wateringFrequency: 7,
    lastWatered: '2024-01-19',
    nextWatering: '2024-01-26',
    notes: 'Produces baby spiderettes. Pet safe.',
    dateAdded: '2024-01-20',
    healthStatus: 'healthy',
  },
  {
    id: '8',
    name: 'ZZ',
    species: 'ZZ Plant',
    wateringFrequency: 14,
    lastWatered: '2024-01-10',
    nextWatering: '2024-01-24',
    notes: 'Thrives on neglect. Low light tolerant.',
    dateAdded: '2024-01-22',
    healthStatus: 'healthy',
  },
  {
    id: '9',
    name: 'Aloe',
    species: 'Aloe Vera',
    wateringFrequency: 21,
    lastWatered: '2024-01-01',
    nextWatering: '2024-01-22',
    notes: 'Succulent. Water only when dry. Sun lover.',
    dateAdded: '2024-01-25',
    healthStatus: 'critical',
  },
  {
    id: '10',
    name: 'Birdie',
    species: 'Bird of Paradise',
    wateringFrequency: 5,
    lastWatered: '2024-01-23',
    nextWatering: '2024-01-28',
    notes: 'Large tropical leaves. Needs bright light.',
    dateAdded: '2024-01-28',
    healthStatus: 'healthy',
  },
];

export const generateDemoTasks = (plants: Plant[]): WateringTask[] => {
  const tasks: WateringTask[] = [];
  
  plants.forEach((plant, index) => {
    const task: WateringTask = {
      id: `task-${plant.id}`,
      plantId: plant.id,
      plantName: plant.name,
      plantImage: plant.imageUri,
      scheduledDate: plant.nextWatering,
      completed: false,
      order: index,
    };
    tasks.push(task);
  });
  
  return tasks;
};