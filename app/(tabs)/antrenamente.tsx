import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { initDatabase } from '../../services/DatabaseService';
import AntrenamentList from '../../components/AntrenamentList';

export default function AntrenamenteScreen() {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const router = useRouter();
  const { refresh } = useLocalSearchParams();

  useEffect(() => {
    const initializeDb = async () => {
      try {
        const success = await initDatabase();
        if (success) {
          setDbInitialized(true);
        } else {
          Alert.alert('Eroare', 'Nu am putut inițializa baza de date');
        }
      } catch (error) {
        console.error('Eroare la inițializare:', error);
        Alert.alert('Eroare', 'A apărut o eroare la inițializare');
      }
    };

    initializeDb();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey(prev => prev + 1);
    }, [])
  );

  const handleAdaugaAntrenament = () => {
    router.push('/antrenamente/adauga');
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (!dbInitialized) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Se inițializează aplicația...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <AntrenamentList onRefresh={refreshKey} />
      
      <TouchableOpacity style={styles.floatingButton} onPress={handleAdaugaAntrenament}>
        <Text style={styles.floatingButtonText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  floatingButtonText: {
    fontSize: 30,
    color: '#fff',
    fontWeight: 'bold',
  },
});
