import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { Upload } from 'lucide-react-native';
import { AIApi } from '../api/ai';

interface FileImportButtonProps {
  onFileProcessed: (data: any) => void;
}

export const FileImportButton: React.FC<FileImportButtonProps> = ({ onFileProcessed }) => {
  const [loading, setLoading] = useState(false);

  const handleFilePick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/json',
          'text/csv',
          'text/plain',
          'application/xml',
          'text/yaml',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setLoading(true);

      const fileInfo = await FileSystem.getInfoAsync(file.uri);
      if (fileInfo.size && fileInfo.size > 5 * 1024 * 1024) {
        Alert.alert('File Too Large', 'Please select a file smaller than 5MB');
        setLoading(false);
        return;
      }

      const content = await FileSystem.readAsStringAsync(file.uri);
      
      const extension = file.name.split('.').pop()?.toLowerCase();
      let fileType: 'json' | 'csv' | 'text' = 'text';
      if (extension === 'json') fileType = 'json';
      else if (extension === 'csv') fileType = 'csv';

      const analysis = await AIApi.analyzeFileContent(content, fileType);
      
      Alert.alert(
        'File Processed',
        `Successfully parsed ${file.name}\nType: ${analysis.type}\nItems: ${analysis.count || analysis.wordCount || 'N/A'}`,
        [
          {
            text: 'Import',
            onPress: () => onFileProcessed(analysis.data || analysis),
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to read file. Please check the format.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={COLORS.accent} />
        <Text style={styles.loadingText}>Reading file...</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={handleFilePick}>
      <View style={styles.iconContainer}>
        <Upload size={24} color={COLORS.accent} />
      </View>
      <Text style={styles.text}>Import Plant Data</Text>
      <Text style={styles.subtext}>JSON, CSV, or Text files</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
    borderStyle: 'dashed',
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SIZES.gap,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  text: {
    fontFamily: FONTS.semiBold,
    fontSize: 16,
    color: COLORS.text,
  },
  subtext: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  loadingText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 8,
  },
});