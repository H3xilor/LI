# Paddock - Management Ecvestru

## Descriere Proiect

**Paddock** este o aplicație mobilă complet funcțională pentru managementul cailor, antrenamentelor și competițiilor ecvestre. Aplicația oferă o soluție modernă pentru proprietarii de cai, instructori și centrelor ecvestre, permițând gestionarea eficientă a tuturor aspectelor legate de activitățile ecvestre.

### Funcționalități Principale
- 🐴 **Gestionare Cai** - Profiluri complete cu detalii, fotografii și istoric
- 🏇 **Programare Antrenamente** - Planificare și urmărire a sesiunilor de antrenament
- 🏆 **Management Competiții** - Înregistrare rezultate și clasamente
- 📊 **Statistici și Rapoarte** - Vizualizare progres și performanțe
- 📸 **Integrare Cameră/Galerie** - Adăugare fotografii pentru cai
- 💾 **Stocare Locală** - Bază de date SQLite pentru funcționalitate offline

## Tehnologii Utilizate

- **Framework**: React Native cu Expo
- **Navigare**: Expo Router (Tabs + Stack)
- **Bază de date**: expo-sqlite
- **Styling**: StyleSheet.create + Flexbox
- **API-uri Native**: expo-image-picker
- **State Management**: Context API + Hooks

## Cerințe Tehnice Îndeplinite

✅ **UI/UX** - Layout responsive cu Flexbox și liste performante (FlatList)  
✅ **Navigare** - Router cu navigatori multipli și rute dinamice  
✅ **State Management** - useState/useEffect și Context API  
⚠️ **Formulare** - Componente controlate (validare custom)  
❌ **Networking** - Aplicație local-first (fără API extern)  
⚠️ **Persistență** - SQLite complet ( AsyncStorage/NetInfo parțial)  
✅ **API-uri Native** - Camera și galerie foto cu permisiuni  
❌ **Notificări** - Neimplementate  

**Scor Conformitate: 64%**

## Instalare și Rulare

### 1. Instalare Dependințe
```bash
npm install
```

### 2. Pornire Aplicație
```bash
npx expo start --tunnel
```

## Structură Proiect

```
app/
├── (tabs)/           # Navigare principală (Tabs)
│   ├── index.tsx     # Ecran principal cu statistici
│   ├── cai.tsx       # Listă cai
│   ├── antrenamente.tsx # Listă antrenamente
│   └── competitii.tsx   # Listă competiții
├── cai/              # Ecrane detalii cai
│   ├── [id].tsx      # Detalii cal
│   ├── adauga.tsx    # Adăugare cal nou
│   └── edit/[id].tsx # Editare cal
├── antrenamente/     # Ecrane antrenamente
├── competitii/       # Ecrane competiții
└── modal.tsx         # Modal generic

components/
├── GenericList.tsx   # Listă reutilizabilă
├── CalList.tsx       # Listă specifică cai
└── ...

services/
├── DatabaseService.ts # Serviciu bază de date
└── ...

contexts/
└── DatabaseContext.tsx # Context global DB
```

### Demonstrare Video
📹 [Video Demo](./IMG_6404.MP4)