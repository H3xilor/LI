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
import { getCai, adaugaCompetitie } from '../../services/DatabaseService';

export default function AdaugaCompetitieScreen() {
  const router = useRouter();
  const [competitie, setCompetitie] = useState({
    cal_id: '',
    nume: '',
    data: new Date(),
    locatie: '',
    clasament: '',
    punctaj: '',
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
        setCompetitie(prev => ({ ...prev, data: today }));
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

    if (!competitie.cal_id.trim()) {
      erori.push('Selectarea calului este obligatorie');
    }

    if (!competitie.nume.trim()) {
      erori.push('Numele competiției este obligatoriu');
    }

    if (!competitie.data) {
      erori.push('Data este obligatorie');
    }

    if (competitie.clasament && (isNaN(competitie.clasament as any) || parseInt(competitie.clasament) < 1 || parseInt(competitie.clasament) > 100)) {
      erori.push('Clasamentul trebuie să fie un număr între 1 și 100');
    }

    if (competitie.punctaj && (isNaN(competitie.punctaj as any) || parseFloat(competitie.punctaj) < 0 || parseFloat(competitie.punctaj) > 100)) {
      erori.push('Punctajul trebuie să fie un număr între 0 și 100');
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
      const competitieDeSalvat = {
        ...competitie,
        cal_id: parseInt(competitie.cal_id),
        data: competitie.data.toISOString().split('T')[0], 
        clasament: competitie.clasament ? parseInt(competitie.clasament) : undefined,
        punctaj: competitie.punctaj ? parseFloat(competitie.punctaj) : undefined,
        locatie: competitie.locatie || undefined,
        observatii: competitie.observatii || undefined,
      };

      await adaugaCompetitie(competitieDeSalvat);
      Alert.alert('Succes', 'Competiția a fost adăugată cu succes!', [
        {
          text: 'OK',
          onPress: () => router.replace('/(tabs)/competitii'),
        },
      ]);
    } catch (error) {
      console.error('Eroare la salvare:', error);
      Alert.alert('Eroare', 'Nu am putut salva competiția');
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
        <Text style={styles.title}>Adaugă Competiție</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Cal *</Text>
          {cai.length === 0 ? (
            <View style={styles.noCaiContainer}>
              <Text style={styles.noCaiText}>Nu există cai înregistrați</Text>
              <TouchableOpacity 
                style={styles.addButton} 
                onPress={() => router.push('/(tabs)/cai')}
              >
                <Text style={styles.addButtonText}>Adaugă un cal</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.pickerContainer}>
              {cai.map((cal) => (
                <TouchableOpacity
                  key={cal.id}
                  style={[
                    styles.pickerItem,
                    competitie.cal_id === cal.id.toString() && styles.pickerItemSelected
                  ]}
                  onPress={() => setCompetitie({ ...competitie, cal_id: cal.id.toString() })}
                >
                  <Text style={[
                    styles.pickerItemText,
                    competitie.cal_id === cal.id.toString() && styles.pickerItemTextSelected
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
            <Text style={styles.label}>Nume competiție *</Text>
            <TextInput
              style={styles.input}
              value={competitie.nume}
              onChangeText={(text) => setCompetitie({ ...competitie, nume: text })}
              placeholder="Ex: Concurs de dresaj"
            />
          </View>

          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Data *</Text>
            {showDatePicker ? (
              <TouchableOpacity 
                style={styles.datePickerInline}
                onPress={() => setShowDatePicker(false)}
                activeOpacity={1}
              >
                <DateTimePicker
                  value={competitie.data}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      setCompetitie({ ...competitie, data: selectedDate });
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
                  {competitie.data.toLocaleDateString('ro-RO')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Locație</Text>
            <TextInput
              style={styles.input}
              value={competitie.locatie}
              onChangeText={(text) => setCompetitie({ ...competitie, locatie: text })}
              placeholder="Ex: București"
            />
          </View>

          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Clasament</Text>
            <TextInput
              style={styles.input}
              value={competitie.clasament}
              onChangeText={(text) => setCompetitie({ ...competitie, clasament: text })}
              placeholder="Locul"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Punctaj</Text>
            <TextInput
              style={styles.input}
              value={competitie.punctaj}
              onChangeText={(text) => setCompetitie({ ...competitie, punctaj: text })}
              placeholder="0.0"
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.field, styles.halfField]}>
            <Text style={styles.label}>Observații</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={competitie.observatii}
              onChangeText={(text) => setCompetitie({ ...competitie, observatii: text })}
              placeholder="Note despre competiție..."
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.buton, styles.butonSecundar]}
            onPress={() => router.replace('/(tabs)/competitii')}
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
    height: 80,
    textAlignVertical: 'top',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  datePickerInline: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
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
  addButton: {
    backgroundColor: '#8B4513',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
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
