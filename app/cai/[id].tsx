import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getCalById, Cal } from '../../services/DatabaseService';

export default function CalDetaliiScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [cal, setCal] = useState<Cal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const incarcaCal = async () => {
      try {
        const calDetalii = await getCalById(parseInt(id as string));
        if (calDetalii) {
          setCal(calDetalii);
        } else {
          Alert.alert('Eroare', 'Calul nu a fost găsit', [
            { text: 'OK', onPress: () => router.replace('/(tabs)/cai') }
          ]);
        }
      } catch (error) {
        console.error('Eroare la încărcarea calului:', error);
        Alert.alert('Eroare', 'Nu am putut încărca detaliile calului');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      incarcaCal();
    }
  }, [id]);

  const handleEdit = () => {
    router.push(`/cai/edit/${id}`);
  };

  const handleBack = () => {
    router.replace('/(tabs)/cai');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Se încarcă...</Text>
      </View>
    );
  }

  if (!cal) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Calul nu a fost găsit</Text>
        <TouchableOpacity style={[styles.buton, styles.butonSecundar]} onPress={handleBack}>
          <Text style={styles.butonSecundarText}>Înapoi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {cal.poza ? (
          <Image source={{ uri: cal.poza }} style={styles.poza} />
        ) : (
          <View style={[styles.poza, styles.pozaPlaceholder]}>
            <Text style={styles.pozaPlaceholderText}>🐴</Text>
          </View>
        )}
        
        <View style={styles.headerInfo}>
          <Text style={styles.nume}>{cal.nume}</Text>
          {cal.rasa && <Text style={styles.rasa}>{cal.rasa}</Text>}
        </View>
      </View>

      <View style={styles.detaliiContainer}>
        <Text style={styles.sectionTitle}>Detalii</Text>
        
        <View style={styles.detaliiGrid}>
          {cal.varsta && (
            <View style={styles.detaliiItem}>
              <Text style={styles.detaliiLabel}>Vârstă</Text>
              <Text style={styles.detaliiValue}>{cal.varsta} ani</Text>
            </View>
          )}
          
          {cal.greutate && (
            <View style={styles.detaliiItem}>
              <Text style={styles.detaliiLabel}>Greutate</Text>
              <Text style={styles.detaliiValue}>{cal.greutate} kg</Text>
            </View>
          )}
          
          {cal.inaltime && (
            <View style={styles.detaliiItem}>
              <Text style={styles.detaliiLabel}>Înălțime</Text>
              <Text style={styles.detaliiValue}>{cal.inaltime} cm</Text>
            </View>
          )}
        </View>

        {cal.descriere && (
          <View style={styles.descriereSection}>
            <Text style={styles.sectionTitle}>Descriere</Text>
            <Text style={styles.descriere}>{cal.descriere}</Text>
          </View>
        )}

        <View style={styles.dateSection}>
          <Text style={styles.sectionTitle}>Informații sistem</Text>
          <Text style={styles.dataText}>
            Adăugat: {new Date(cal.data_creare || '').toLocaleDateString('ro-RO')}
          </Text>
          {cal.data_actualizare !== cal.data_creare && (
            <Text style={styles.dataText}>
              Actualizat: {new Date(cal.data_actualizare || '').toLocaleDateString('ro-RO')}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.actiuniContainer}>
        <TouchableOpacity
          style={[styles.buton, styles.butonPrimar]}
          onPress={handleEdit}
        >
          <Text style={styles.butonPrimarText}>Editează</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.buton, styles.butonSecundar]}
          onPress={handleBack}
        >
          <Text style={styles.butonSecundarText}>Înapoi</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  poza: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 16,
  },
  pozaPlaceholder: {
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pozaPlaceholderText: {
    fontSize: 40,
  },
  headerInfo: {
    alignItems: 'center',
  },
  nume: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  rasa: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  detaliiContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  detaliiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  detaliiItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    flex: 1,
    minWidth: '45%',
  },
  detaliiLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detaliiValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  descriereSection: {
    marginBottom: 24,
  },
  descriere: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
  },
  dateSection: {
    marginBottom: 24,
  },
  dataText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  actiuniContainer: {
    padding: 20,
    gap: 12,
  },
  buton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  butonPrimar: {
    backgroundColor: '#8B4513',
  },
  butonSecundar: {
    backgroundColor: '#e0e0e0',
  },
  butonPrimarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  butonSecundarText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});
