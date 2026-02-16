import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Plant } from '../types';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { Droplets, Calendar, AlertCircle } from 'lucide-react-native';

interface PlantCardProps {
  plant: Plant;
  index: number;
  onPress: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const PlantCard: React.FC<PlantCardProps> = ({ plant, index, onPress }) => {
  const daysUntilWatering = Math.ceil(
    (new Date(plant.nextWatering).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const getStatusColor = () => {
    if (plant.healthStatus === 'critical') return COLORS.danger;
    if (plant.healthStatus === 'needs-attention') return COLORS.warning;
    return COLORS.success;
  };

  return (
    <AnimatedTouchable
      entering={FadeInUp.delay(index * 100)}
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.imageContainer}>
            {plant.imageUri ? (
              <Image source={{ uri: plant.imageUri }} style={styles.image} />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: COLORS.accent + '20' }]}>
                <Text style={styles.placeholderText}>🌱</Text>
              </View>
            )}
            <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]} />
          </View>

          <View style={styles.info}>
            <Text style={styles.name}>{plant.name}</Text>
            <Text style={styles.species}>{plant.species}</Text>
            
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Droplets size={14} color={COLORS.accent} />
                <Text style={styles.statText}>
                  {daysUntilWatering <= 0 ? 'Today' : `${daysUntilWatering}d`}
                </Text>
              </View>
              
              <View style={styles.stat}>
                <Calendar size={14} color={COLORS.textLight} />
                <Text style={styles.statText}>Every {plant.wateringFrequency}d</Text>
              </View>
            </View>
          </View>

          {daysUntilWatering <= 0 && (
            <View style={styles.alertBadge}>
              <AlertCircle size={16} color={COLORS.white} />
            </View>
          )}
        </View>
      </LinearGradient>
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: SIZES.padding,
    marginBottom: SIZES.gap,
    borderRadius: SIZES.cardRadius,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  gradient: {
    borderRadius: SIZES.cardRadius,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  content: {
    flexDirection: 'row',
    padding: SIZES.gap,
    alignItems: 'center',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 28,
  },
  statusIndicator: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  info: {
    flex: 1,
    marginLeft: SIZES.gap,
  },
  name: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 2,
  },
  species: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textLight,
  },
  alertBadge: {
    backgroundColor: COLORS.danger,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});