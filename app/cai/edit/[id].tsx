import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { getCalById, actualizeazaCal } from '../../../services/DatabaseService';

export default function EditeazaCalScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [cal, setCal] = useState({
    nume: '',
    rasa: '',
    varsta: '',
    greutate: '',
    inaltime: '',
    poza: null as string | null,
    descriere: '',
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const incarcaCal = async () => {
      try {
        const calDetalii = await getCalById(parseInt(id as string));
        if (calDetalii) {
          setCal({
            ...cal,
            ...calDetalii,
            varsta: calDetalii.varsta?.toString() || '',
            greutate: calDetalii.greutate?.toString() || '',
            inaltime: calDetalii.inaltime?.toString() || '',
          });
        } else {
          Alert.alert('Eroare', 'Calul nu a fost găsit', [
            { text: 'OK', onPress: () => router.replace('/(tabs)/cai') }
          ]);
        }
      } catch (error) {
        console.error('Eroare la încărcarea calului:', error);
        Alert.alert('Eroare', 'Nu am putut încărca detaliile calului');
      } finally {
        setInitialLoading(false);
      }
    };

    if (id) {
      incarcaCal();
    }
  }, [id]);

  const validareFormular = () => {
    const erori = [];

    if (!cal.nume.trim()) {
      erori.push('Numele este obligatoriu');
    }

    if (cal.varsta && (isNaN(cal.varsta as any) || parseInt(cal.varsta) < 0 || parseInt(cal.varsta) > 50)) {
      erori.push('Vârsta trebuie să fie un număr între 0 și 50');
    }

    if (cal.greutate && (isNaN(cal.greutate as any) || parseFloat(cal.greutate) < 0 || parseFloat(cal.greutate) > 1000)) {
      erori.push('Greutatea trebuie să fie un număr între 0 și 1000 kg');
    }

    if (cal.inaltime && (isNaN(cal.inaltime as any) || parseFloat(cal.inaltime) < 50 || parseFloat(cal.inaltime) > 250)) {
      erori.push('Înălțimea trebuie să fie un număr între 50 și 250 cm');
    }

    return erori;
  };

  const handleAlegePoza = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permisiune necesară', 'Ai nevoie de permisiunea pentru a accesa galeria');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setCal({ ...cal, poza: result.assets[0].uri });
      }
    } catch (error) {
      console.error('Eroare la selectarea imaginii:', error);
      Alert.alert('Eroare', 'Nu am putut selecta imaginea');
    }
  };

  const handleFacePoza = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permisiune necesară', 'Ai nevoie de permisiunea pentru a accesa camera');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setCal({ ...cal, poza: result.assets[0].uri });
      }
    } catch (error) {
      console.error('Eroare la fotografiere:', error);
      Alert.alert('Eroare', 'Nu am putut face poza');
    }
  };

  const handleSalveaza = async () => {
    const erori = validareFormular();
    
    if (erori.length > 0) {
      Alert.alert('Eroare de validare', erori.join('\n'));
      return;
    }

    setLoading(true);
    try {
      const calDeSalvat = {
        ...cal,
        varsta: cal.varsta ? parseInt(cal.varsta) : undefined,
        greutate: cal.greutate ? parseFloat(cal.greutate) : undefined,
        inaltime: cal.inaltime ? parseFloat(cal.inaltime) : undefined,
        poza: cal.poza || undefined,
      };

      await actualizeazaCal(parseInt(id as string), calDeSalvat);
      Alert.alert('Succes', 'Calul a fost actualizat cu succes!', [
        {
          text: 'OK',
          onPress: () => router.replace('/(tabs)/cai'),
        },
      ]);
    } catch (error) {
      console.error('Eroare la salvare:', error);
      Alert.alert('Eroare', 'Nu am putut salva calul');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Se încarcă...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>Editează Cal</Text>

        <View style={styles.pozaSection}>
          <View style={styles.pozaContainer}>
            {cal.poza ? (
              <Image source={{ uri: cal.poza }} style={styles.poza} />
            ) : (
              <View style={[styles.poza, styles.pozaPlaceholder]}>
                <Text style={styles.pozaPlaceholderText}>🐴</Text>
              </View>
            )}
          </View>
          <View style={styles.pozaButtons}>
            <TouchableOpacity style={styles.butonPoza} onPress={handleAlegePoza}>
              <Text style={styles.butonPozaText}>Alege din galerie</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.butonPoza} onPress={handleFacePoza}>
              <Text style={styles.butonPozaText}>Fă poza</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Nume *</Text>
          <TextInput
            style={styles.input}
            value={cal.nume}
            onChangeText={(text) => setCal({ ...cal, nume: text })}
            placeholder="Introdu numele calului"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Rasă</Text>
          <TextInput
            style={styles.input}
            value={cal.rasa}
            onChangeText={(text) => setCal({ ...cal, rasa: text })}
            placeholder="Ex: Arab, Pur-sânge, etc."
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Vârstă (ani)</Text>
            <TextInput
              style={styles.input}
              value={cal.varsta}
              onChangeText={(text) => setCal({ ...cal, varsta: text })}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Greutate (kg)</Text>
            <TextInput
              style={styles.input}
              value={cal.greutate}
              onChangeText={(text) => setCal({ ...cal, greutate: text })}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Înălțime (cm)</Text>
          <TextInput
            style={styles.input}
            value={cal.inaltime}
            onChangeText={(text) => setCal({ ...cal, inaltime: text })}
            placeholder="0"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Descriere</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={cal.descriere}
            onChangeText={(text) => setCal({ ...cal, descriere: text })}
            placeholder="Note sau detalii despre cal..."
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.buton, styles.butonSecundar]}
            onPress={() => router.replace('/(tabs)/cai')}
          >
            <Text style={styles.butonSecundarText}>Anulează</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buton, styles.butonPrimar, loading && styles.butonDisabled]}
            onPress={handleSalveaza}
            disabled={loading}
          >
            <Text style={styles.butonPrimarText}>
              {loading ? 'Se salvează...' : 'Salvează'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  form: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  pozaSection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  pozaContainer: {
    marginBottom: 12,
  },
  poza: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  pozaPlaceholder: {
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pozaPlaceholderText: {
    fontSize: 40,
  },
  pozaButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  butonPoza: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  butonPozaText: {
    color: '#fff',
    fontSize: 14,
  },
  field: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfField: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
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
  butonDisabled: {
    backgroundColor: '#ccc',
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
