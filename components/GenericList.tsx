import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';

export interface GenericItem {
  id?: number;
  [key: string]: any;
}

interface GenericItemProps {
  item: GenericItem;
  onPress: (item: GenericItem) => void;
  onEdit: (item: GenericItem) => void;
  onDelete: (id: number) => void;
  config: ListConfig;
}

export interface ListConfig {
  title: string;
  icon: string;
  getItemTitle: (item: GenericItem) => string;
  getItemDetails: (item: GenericItem) => string[];
  getEditPath: (id: number) => string;
  getViewPath: (id: number) => string;
  deleteConfirmMessage: string;
  getImageUri?: (item: GenericItem) => string | null | undefined;
}

interface GenericListProps {
  config: ListConfig;
  fetchData: () => Promise<GenericItem[]>;
  deleteItem: (id: number) => Promise<void>;
  onRefresh?: number;
}

const GenericItem: React.FC<GenericItemProps> = ({ item, onPress, onEdit, onDelete, config }) => {
  const imageUri = config.getImageUri?.(item);
  
  return (
    <TouchableOpacity style={styles.item} onPress={() => onPress(item)}>
      <View style={styles.itemContent}>
        <View style={styles.icon}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={styles.iconPlaceholder}>
              <Text style={styles.iconText}>{config.icon}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.itemInfo}>
          <Text style={styles.title}>{config.getItemTitle(item)}</Text>
          {config.getItemDetails(item).map((detail, index) => (
            <Text key={index} style={styles.detail}>{detail}</Text>
          ))}
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={() => onEdit(item)}
          >
            <Text style={styles.buttonText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.deleteButton]}
            onPress={() => item.id && onDelete(item.id)}
          >
            <Text style={styles.buttonText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function GenericList({ config, fetchData, deleteItem, onRefresh }: GenericListProps) {
  const [items, setItems] = useState<GenericItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchData();
      setItems(data);
    } catch (error) {
      console.error('Eroare la încărcare:', error);
      Alert.alert('Eroare', 'Nu am putut încărca datele');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [onRefresh]);

  const handlePressItem = (item: GenericItem) => {
    if (item.id) {
      router.push(config.getViewPath(item.id) as any);
    }
  };

  const handleEditItem = (item: GenericItem) => {
    if (item.id) {
      router.push(config.getEditPath(item.id) as any);
    }
  };

  const handleDeleteItem = async (id: number) => {
    Alert.alert(
      'Confirmare ștergere',
      config.deleteConfirmMessage,
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Șterge',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteItem(id);
              loadData();
            } catch (error) {
              Alert.alert('Eroare', 'Nu am putut șterge elementul');
            }
          },
        },
      ]
    );
  };

  const renderSeparator = () => <View style={styles.separator} />;

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{config.title}</Text>
      <Text style={styles.headerSubtitle}>
        {items.length} element{items.length === 1 ? '' : 'e'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Se încarcă...</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.flatList}
      data={items}
      renderItem={({ item }) => (
        <GenericItem
          item={item}
          onPress={handlePressItem}
          onEdit={handleEditItem}
          onDelete={handleDeleteItem}
          config={config}
        />
      )}
      keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
      ItemSeparatorComponent={renderSeparator}
      ListHeaderComponent={renderHeader}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  flatList: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  item: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  iconPlaceholder: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
  iconText: {
    fontSize: 24,
  },
  itemInfo: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  detail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  actions: {
    flexDirection: 'column',
    gap: 8,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    fontSize: 16,
  },
  separator: {
    height: 8,
  },
});
