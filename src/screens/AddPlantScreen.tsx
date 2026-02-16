import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList, Plant } from '../types';
import { savePlant } from '../utils/storage';
import { identifyPlant } from '../api/ai';
import { ClayCard } from '../components/ClayCard';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function AddPlantScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [scanning, setScanning] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Plant>>({
    name: '',
    species: '',
    waterFrequency: 7,
    sunlight: '',
    notes: '',
    health: 100,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleScan = async () => {
    try {
      setScanning(true);
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Camera access is needed to scan plants');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        
        if (asset.base64) {
          setAnalyzing(true);
          try {
            const identification = await identifyPlant(asset.base64);
            setFormData(prev => ({
              ...prev,
              species: identification.species,
              waterFrequency: identification.careInstructions.waterFrequency,
              sunlight: identification.careInstructions.sunlight,
              notes: identification.careInstructions.notes,
            }));
            Alert.alert(
              'Plant Identified!',
              `We detected: ${identification.commonName} (${identification.species}) with ${Math.round(identification.confidence * 100)}% confidence`
            );
          } catch (error) {
            Alert.alert('Identification Failed', 'Please enter details manually');
          } finally {
            setAnalyzing(false);
          }
        }
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to access camera');
    } finally {
      setScanning(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Plant name is required';
    if (!formData.species?.trim()) newErrors.species = 'Species is required';
    if (!formData.waterFrequency || formData.waterFrequency < 1) {
      newErrors.waterFrequency = 'Enter valid number of days';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      const newPlant: Plant = {
        id: Date.now().toString(),
        name: formData.name!,
        species: formData.species!,
        waterFrequency: formData.waterFrequency!,
        sunlight: formData.sunlight || 'Bright indirect',
        notes: formData.notes || '',
        health: formData.health || 100,
        lastWatered: new Date().toISOString(),
        nextWatering: new Date(Date.now() + (formData.waterFrequency! * 24 * 60 * 60 * 1000)).toISOString(),
        imageUri: imageUri || undefined,
      };

      await savePlant(newPlant);
      Alert.alert('Success', `${newPlant.name} added to your garden!`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save plant');
    }
  };

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.gradient}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Plant</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInUp.delay(100)}>
            <ClayCard style={styles.scanCard}>
              {imageUri ? (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.retakeButton}
                    onPress={() => setImageUri(null)}
                  >
                    <Ionicons name="refresh" size={20} color="#ffffff" />
                    <Text style={styles.retakeText}>Retake</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.scanArea}>
                  <View style={styles.scanIconContainer}>
                    <Ionicons name="scan-outline" size={48} color="#818cf8" />
                  </View>
                  <Text style={styles.scanTitle}>AR Plant Scanner</Text>
                  <Text style={styles.scanSubtitle}>
                    Point camera at plant to auto-identify species
                  </Text>
                  <TouchableOpacity
                    style={styles.scanButton}
                    onPress={handleScan}
                    disabled={scanning}
                  >
                    {scanning ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="camera" size={24} color="#ffffff" />
                        <Text style={styles.scanButtonText}>Scan Plant</Text>
                      </>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.galleryButton} onPress={handlePickImage}>
                    <Text style={styles.galleryButtonText}>Choose from Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}
              {analyzing && (
                <View style={styles.analyzingOverlay}>
                  <ActivityIndicator size="large" color="#818cf8" />
                  <Text style={styles.analyzingText}>Analyzing plant...</Text>
                </View>
              )}
            </ClayCard>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)}>
            <ClayCard style={styles.formCard}>
              <Text style={styles.formTitle}>Plant Details</Text>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nickname *</Text>
                <TextInput
                  style={[styles.input, errors.name && styles.inputError]}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="e.g., Monty"
                  placeholderTextColor="#9ca3af"
                />
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Species *</Text>
                <TextInput
                  style={[styles.input, errors.species && styles.inputError]}
                  value={formData.species}
                  onChangeText={(text) => setFormData({ ...formData, species: text })}
                  placeholder="e.g., Monstera Deliciosa"
                  placeholderTextColor="#9ca3af"
                />
                {errors.species && <Text style={styles.errorText}>{errors.species}</Text>}
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Water Every (days) *</Text>
                  <TextInput
                    style={[styles.input, errors.waterFrequency && styles.inputError]}
                    value={formData.waterFrequency?.toString()}
                    onChangeText={(text) => setFormData({ ...formData, waterFrequency: parseInt(text) || 0 })}
                    keyboardType="number-pad"
                    placeholder="7"
                    placeholderTextColor="#9ca3af"
                  />
                  {errors.waterFrequency && <Text style={styles.errorText}>{errors.waterFrequency}</Text>}
                </View>

                <View style={[styles.formGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Initial Health (%)</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.health?.toString()}
                    onChangeText={(text) => setFormData({ ...formData, health: parseInt(text) || 100 })}
                    keyboardType="number-pad"
                    placeholder="100"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Sunlight</Text>
                <TextInput
                  style={styles.input}
                  value={formData.sunlight}
                  onChangeText={(text) => setFormData({ ...formData, sunlight: text })}
                  placeholder="e.g., Bright indirect light"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => setFormData({ ...formData, notes: text })}
                  multiline
                  numberOfLines={3}
                  placeholder="Additional care instructions..."
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </ClayCard>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300)}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Add to Garden</Text>
            </TouchableOpacity>
          </Animated.View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  closeBtn: {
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
  placeholder: {
    width: 40,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  scanCard: {
    marginBottom: 16,
    overflow: 'hidden',
  },
  scanArea: {
    padding: 24,
    alignItems: 'center',
  },
  scanIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  scanTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 22,
    color: '#1f2937',
    marginBottom: 8,
  },
  scanSubtitle: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  scanButton: {
    backgroundColor: '#818cf8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    marginBottom: 12,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  scanButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#ffffff',
    marginLeft: 8,
  },
  galleryButton: {
    paddingVertical: 12,
  },
  galleryButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: '#818cf8',
  },
  imagePreviewContainer: {
    position: 'relative',
    width: '100%',
    height: 250,
    borderRadius: 16,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  retakeButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retakeText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: '#ffffff',
    marginLeft: 4,
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 16,
    color: '#818cf8',
    marginTop: 12,
  },
  formCard: {
    marginBottom: 16,
  },
  formTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 20,
    color: '#1f2937',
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
    height: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: 'Outfit-Regular',
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: '#818cf8',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  saveButtonText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 18,
    color: '#ffffff',
  },
});