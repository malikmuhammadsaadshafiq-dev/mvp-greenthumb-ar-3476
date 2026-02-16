import { Plant } from '../types';

const API_BASE_URL = 'https://api.greenthumb.example.com';

export interface PlantIdentificationResult {
  species: string;
  commonName: string;
  confidence: number;
  careInstructions: {
    waterFrequency: number;
    sunlight: string;
    notes: string;
  };
}

export const identifyPlant = async (imageBase64: string): Promise<PlantIdentificationResult> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai/identify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageBase64,
        format: 'base64',
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error identifying plant:', error);
    throw error;
  }
};

export const analyzePlantHealth = async (imageBase64: string, plantId: string): Promise<{ health: number; issues: string[] }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai/health`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageBase64,
        plantId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error analyzing plant health:', error);
    throw error;
  }
};

export const getCareRecommendations = async (plant: Plant): Promise<string[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai/recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        species: plant.species,
        currentHealth: plant.health,
        environment: plant.sunlight,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.recommendations;
  } catch (error) {
    console.error('Error getting recommendations:', error);
    return ['Water when top inch of soil is dry', 'Ensure proper drainage'];
  }
};