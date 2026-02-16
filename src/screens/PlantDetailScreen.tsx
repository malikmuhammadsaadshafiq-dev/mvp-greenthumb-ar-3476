import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Plant } from '../types';
import { getPlants, savePlant, deletePlant } from '../utils/storage';
import { ClayCard } from '../components/ClayCard';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'PlantDetail'>;

export default function PlantDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { plantId } = route.params;

  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Plant>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadPlant();
  }, [plantId]);

  const loadPlant = async () => {
    try {
      const plants = await getPlants();
      const found = plants.find(p => p.id === plantId);
      if (found) {
        setPlant(found);
        setFormData(found);
      }
    } catch (error) {
      console.error('Error loading plant:', error);
    } finally {
      setLoading(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Name is required';
    if (!formData.species?.trim()) newErrors.species = 'Species is required';
    if (!formData.waterFrequency || formData.waterFrequency < 1) {
      newErrors.waterFrequency = 'Valid water frequency required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || !plant) return;
    
    setSaving(true);
    try {
      const updated = { ...plant, ...formData } as Plant;
      await savePlant(updated);
      setPlant(updated);
      setIsEditing(false);
      Alert.alert('Success', 'Plant updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Plant',
      `Are you sure you want to delete ${plant?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePlant(plantId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete plant');
            }
          },
        },
      ]
    );
  };

  const handleWater = async () => {
    if (!plant) return;
    const today = new Date().toISOString();
    const nextWatering = new Date();
    nextWatering.setDate(nextWatering.getDate() + plant.waterFrequency);
    
    try {
      const updated = {
        ...plant,
        lastWatered: today,
        nextWatering: nextWatering.toISOString(),
      };
      await savePlant(updated);
      setPlant(updated);
      Alert.alert('Success', `${plant.name} has been watered!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to update watering log');
    }
  };

  if (loading) {
    return (
      <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#818cf8" />
        </View>
      </LinearGradient>
    );
  }

  if (!plant) {
    return (
      <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Plant not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEditing ? 'Edit Plant' : plant.name}</Text>
          <TouchableOpacity onPress={() => isEditing ? handleSave() : setIsEditing(true)}>
            {saving ? (
              <ActivityIndicator size="small" color="#818cf8" />
            ) : (
              <Ionicons name={isEditing ? "checkmark" : "create-outline"} size={24} color="#818cf8" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInUp.delay(100)}>
            <ClayCard style={styles.imageCard}>
              <View style={styles.imagePlaceholder}>
                <Ionicons name="leaf" size={64} color="#818cf8" />
                <Text style={styles.imageText}>{plant.species}</Text>
              </View>
            </ClayCard>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)}>
            <ClayCard style={styles.formCard}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Plant Name</Text>
                <TextInput
                  style={[styles.input, errors.name && styles.inputError]}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  editable={isEditing}
                  placeholder="e.g., Monty"
                  placeholderTextColor="#9ca3af"
                />
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Species</Text>
                <TextInput
                  style={[styles.input, errors.species && styles.inputError]}
                  value={formData.species}
                  onChangeText={(text) => setFormData({ ...formData, species: text })}
                  editable={isEditing}
                  placeholder="e.g., Monstera Deliciosa"
                  placeholderTextColor="#9ca3af"
                />
                {errors.species && <Text style={styles.errorText}>{errors.species}</Text>}
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Water Every (days)</Text>
                  <TextInput
                    style={[styles.input, errors.waterFrequency && styles.inputError]}
                    value={formData.waterFrequency?.toString()}
                    onChangeText={(text) => setFormData({ ...formData, waterFrequency: parseInt(text) || 0 })}
                    editable={isEditing}
                    keyboardType="number-pad"
                    placeholder="7"
                    placeholderTextColor="#9ca3af"
                  />
                  {errors.waterFrequency && <Text style={styles.errorText}>{errors.waterFrequency}</Text>}
                </View>

                <View style={[styles.formGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Health (%)</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.health?.toString()}
                    onChangeText={(text) => setFormData({ ...formData, health: parseInt(text) || 0 })}
                    editable={isEditing}
                    keyboardType="number-pad"
                    placeholder="100"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Sunlight Requirements</Text>
                <TextInput
                  style={styles.input}
                  value={formData.sunlight}
                  onChangeText={(text) => setFormData({ ...formData, sunlight: text })}
                  editable={isEditing}
                  placeholder="e.g., Bright indirect light"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Care Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => setFormData({ ...formData, notes: text })}
                  editable={isEditing}
                  multiline
                  numberOfLines={4}
                  placeholder="Add your care notes here..."
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </ClayCard>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300)}>
            <ClayCard style={styles.statsCard}>
              <Text style={styles.statsTitle}>Care Stats</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Last Watered</Text>
                  <Text style={styles.statValue}>
                    {new Date(plant.lastWatered).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Next Watering</Text>
                  <Text style={styles.statValue}>
                    {new Date(plant.nextWatering).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </ClayCard>
          </Animated.View>

          {!isEditing && (
            <Animated.View entering={FadeInUp.delay(400)}>
              <TouchableOpacity style={styles.waterButton} onPress={handleWater}>
                <Ionicons name="water" size={24} color="#ffffff" />
                <Text style={styles.waterButtonText}>Water Now</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                <Text style={styles.deleteButtonText}>Delete Plant</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 20,
    color: '#1f2937',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  imageCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#eef2ff',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 18,
    color: '#818cf8',
    marginTop: 8,
  },
  formCard: {
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  label: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    fontFamily: 'Outfit-Regular',
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: 'Outfit-Regular',
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 18,
    color: '#1f2937',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 12,
  },
  statLabel: {
    fontFamily: 'Outfit-Regular',
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: '#1f2937',
  },
  waterButton: {
    backgroundColor: '#818cf8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  waterButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#ffffff',
    marginLeft: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#fee2e2',
  },
  deleteButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#ef4444',
    marginLeft: 8,
  },
  backButton: {
    backgroundColor: '#818cf8',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  backButtonText: {
    fontFamily: 'Outfit-SemiBold',
    color: '#ffffff',
    fontSize: 16,
  },
});