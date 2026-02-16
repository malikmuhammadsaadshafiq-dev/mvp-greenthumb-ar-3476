import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface ClayCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  pressed?: boolean;
}

export const ClayCard: React.FC<ClayCardProps> = ({ children, style, pressed }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pressed ? withSpring(0.98) : withSpring(1) },
    ],
  }));

  return (
    <Animated.View style={[styles.card, style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
});