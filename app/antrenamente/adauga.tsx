import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getCai, adaugaAntrenament } from '../../services/DatabaseService';

export default function AdaugaAntrenamentScreen() {
  const router = useRouter();
  const [antrenament, setAntrenament] = useState({
    cal_id: '',
    data: new Date(),
    tip: '',
    durata: '',
    locatie: '',
    observatii: '',
  });
  const [cai, setCai] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const incarcaDate = async () => {
      try {
        const caiList = await getCai();
        setCai(caiList);
        
        const today = new Date();
        setAntrenament(prev => ({ ...prev, data: today }));
      } catch (error) {
        console.error('Eroare la încărcarea cailor:', error);
        Alert.alert('Eroare', 'Nu am putut încărca lista de cai');
      } finally {
        setInitialLoading(false);
      }
    };

    incarcaDate();
  }, []);

  const validareFormular = () => {
    const erori = [];

    if (!antrenament.cal_id.trim()) {
      erori.push('Selectarea calului este obligatorie');
    }

    if (!antrenament.data) {
      erori.push('Data este obligatorie');
    }

    if (!antrenament.tip.trim()) {
      erori.push('Tipul antrenamentului este obligatoriu');
    }

    if (antrenament.durata && (isNaN(antrenament.durata as any) || parseInt(antrenament.durata) < 0 || parseInt(antrenament.durata) > 300)) {
      erori.push('Durata trebuie să fie un număr între 0 și 300 minute');
    }

    return erori;
  };

  const handleSalveaza = async () => {
    const erori = validareFormular();
    
    if (erori.length > 0) {
      Alert.alert('Eroare de validare', erori.join('\n'));
      return;
    }

    setLoading(true);
    try {
      const antrenamentDeSalvat = {
        ...antrenament,
        cal_id: parseInt(antrenament.cal_id),
        data: antrenament.data.toISOString().split('T')[0], 
        durata: antrenament.durata ? parseInt(antrenament.durata) : undefined,
        locatie: antrenament.locatie || undefined,
        observatii: antrenament.observatii || undefined,
      };

      await adaugaAntrenament(antrenamentDeSalvat);
      Alert.alert('Succes', 'Antrenamentul a fost adăugat cu succes!', [
        {
          text: 'OK',
          onPress: () => router.replace('/(tabs)/antrenamente'),
        },
      ]);
    } catch (error) {
      console.error('Eroare la salvare:', error);
      Alert.alert('Eroare', 'Nu am putut salva antrenamentul');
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
        <Text style={styles.title}>Adaugă Antrenament Nou</Text>

        {/* Cal */}
        <View style={styles.field}>
          <Text style={styles.label}>Cal *</Text>
          {cai.length === 0 ? (
            <View style={styles.noCaiContainer}>
              <Text style={styles.noCaiText}>Nu există cai înregistrați</Text>
              <TouchableOpacity 
                style={styles.butonSecundar} 
                onPress={() => router.push('/(tabs)/cai')}
              >
                <Text style={styles.butonSecundarText}>Adaugă un cal</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.pickerContainer}>
              {cai.map((cal) => (
                <TouchableOpacity
                  key={cal.id}
                  style={[
                    styles.pickerItem,
                    antrenament.cal_id === cal.id.toString() && styles.pickerItemSelected
                  ]}
                  onPress={() => setAntrenament({ ...antrenament, cal_id: cal.id.toString() })}
                >
                  <Text style={[
                    styles.pickerItemText,
                    antrenament.cal_id === cal.id.toString() && styles.pickerItemTextSelected
                  ]}>
                    {cal.nume}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Data *</Text>
            {showDatePicker ? (
              <TouchableOpacity 
                style={styles.datePickerInline}
                onPress={() => setShowDatePicker(false)}
                activeOpacity={1}
              >
                <DateTimePicker
                  value={antrenament.data}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      setAntrenament({ ...antrenament, data: selectedDate });
                      setTimeout(() => setShowDatePicker(false), 500);
                    }
                  }}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.inputText}>
                  {antrenament.data.toLocaleDateString('ro-RO')}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Tip *</Text>
            <View style={styles.pickerContainer}>
              {['Dresaj', 'Sărituri', 'Cros', 'Plimbare', 'Altele'].map((tipAntrenament) => (
                <TouchableOpacity
                  key={tipAntrenament}
                  style={[
                    styles.pickerItem,
                    antrenament.tip === tipAntrenament && styles.pickerItemSelected
                  ]}
                  onPress={() => setAntrenament({ ...antrenament, tip: tipAntrenament })}
                >
                  <Text style={[
                    styles.pickerItemText,
                    antrenament.tip === tipAntrenament && styles.pickerItemTextSelected
                  ]}>
                    {tipAntrenament}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Durata (min)</Text>
            <TextInput
              style={styles.input}
              value={antrenament.durata}
              onChangeText={(text) => setAntrenament({ ...antrenament, durata: text })}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Locație</Text>
            <TextInput
              style={styles.input}
              value={antrenament.locatie}
              onChangeText={(text) => setAntrenament({ ...antrenament, locatie: text })}
              placeholder="Ex: Manège"
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Observații</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={antrenament.observatii}
            onChangeText={(text) => setAntrenament({ ...antrenament, observatii: text })}
            placeholder="Note sau detalii despre antrenament..."
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.buton, styles.butonSecundar]}
            onPress={() => router.replace('/(tabs)/antrenamente')}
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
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
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  pickerItemSelected: {
    backgroundColor: '#8B4513',
    borderColor: '#8B4513',
  },
  pickerItemText: {
    fontSize: 14,
    color: '#333',
  },
  pickerItemTextSelected: {
    color: '#fff',
  },
  noCaiContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  noCaiText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
    textAlign: 'center',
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
  datePickerInline: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
  },
});
