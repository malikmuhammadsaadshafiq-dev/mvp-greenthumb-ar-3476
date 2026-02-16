export interface Plant {
  id: string;
  name: string;
  species: string;
  imageUri?: string;
  waterFrequency: number;
  lastWatered: string;
  nextWatering: string;
  sunlight: string;
  notes: string;
  health: number;
}

export interface WateringTask {
  id: string;
  plantId: string;
  plantName: string;
  date: string;
  completed: boolean;
}

export type RootStackParamList = {
  MainTabs: undefined;
  PlantDetail: { plantId: string };
  AddPlant: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Garden: undefined;
  Calendar: undefined;
};