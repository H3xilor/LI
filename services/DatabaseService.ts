import * as SQLite from 'expo-sqlite';

export interface Cal {
  id?: number;
  nume: string;
  rasa?: string;
  varsta?: number;
  greutate?: number;
  inaltime?: number;
  poza?: string;
  descriere?: string;
  data_creare?: string;
  data_actualizare?: string;
}

export interface Antrenament {
  id?: number;
  cal_id: number;
  data: string;
  tip: string;
  durata?: number;
  locatie?: string;
  observatii?: string;
  data_creare?: string;
  cal_nume?: string; 
}

export interface Competitie {
  id?: number;
  cal_id: number;
  nume: string;
  data: string;
  locatie?: string;
  clasament?: number;
  punctaj?: number;
  observatii?: string;
  data_creare?: string;
  cal_nume?: string;
}

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('paddock.db');
    
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS cai (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nume TEXT NOT NULL,
        rasa TEXT,
        varsta INTEGER,
        greutate REAL,
        inaltime REAL,
        poza TEXT,
        descriere TEXT,
        data_creare TEXT DEFAULT CURRENT_TIMESTAMP,
        data_actualizare TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS antrenamente (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cal_id INTEGER NOT NULL,
        data TEXT NOT NULL,
        tip TEXT NOT NULL,
        durata INTEGER,
        locatie TEXT,
        observatii TEXT,
        data_creare TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cal_id) REFERENCES cai (id) ON DELETE CASCADE
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS competitii (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cal_id INTEGER NOT NULL,
        nume TEXT NOT NULL,
        data TEXT NOT NULL,
        locatie TEXT,
        clasament INTEGER,
        punctaj REAL,
        observatii TEXT,
        data_creare TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cal_id) REFERENCES cai (id) ON DELETE CASCADE
      );
    `);

    console.log('Baza de date inițializată cu succes!');
    return true;
  } catch (error) {
    console.error('Eroare la inițializarea bazei de date:', error);
    return false;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Baza de date nu a fost inițializată!');
  }
  return db;
};

export const adaugaCal = async (cal: Omit<Cal, 'id' | 'data_creare' | 'data_actualizare'>) => {
  const db = getDatabase();
  try {
    const result = await db.runAsync(
      `INSERT INTO cai (nume, rasa, varsta, greutate, inaltime, poza, descriere) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        cal.nume, 
        cal.rasa || null, 
        cal.varsta || null, 
        cal.greutate || null, 
        cal.inaltime || null, 
        cal.poza || null, 
        cal.descriere || null
      ]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Eroare la adăugarea calului:', error);
    throw error;
  }
};

export const getCai = async () => {
  const db = getDatabase();
  try {
    const cai = await db.getAllAsync('SELECT * FROM cai ORDER BY nume');
    return cai;
  } catch (error) {
    console.error('Eroare la obținerea cailor:', error);
    throw error;
  }
};

export const getCalById = async (id: number): Promise<Cal | null> => {
  const db = getDatabase();
  try {
    const cal = await db.getFirstAsync('SELECT * FROM cai WHERE id = ?', [id]) as Cal | null;
    return cal;
  } catch (error) {
    console.error('Eroare la obținerea calului:', error);
    throw error;
  }
};

export const actualizeazaCal = async (id: number, cal: Omit<Cal, 'id' | 'data_creare' | 'data_actualizare'>) => {
  const db = getDatabase();
  try {
    await db.runAsync(
      `UPDATE cai SET nume = ?, rasa = ?, varsta = ?, greutate = ?, 
       inaltime = ?, poza = ?, descriere = ?, data_actualizare = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [
        cal.nume, 
        cal.rasa || null, 
        cal.varsta || null, 
        cal.greutate || null, 
        cal.inaltime || null, 
        cal.poza || null, 
        cal.descriere || null, 
        id
      ]
    );
    return true;
  } catch (error) {
    console.error('Eroare la actualizarea calului:', error);
    throw error;
  }
};

export const stergeCal = async (id: number) => {
  const db = getDatabase();
  try {
    await db.runAsync('DELETE FROM cai WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Eroare la ștergerea calului:', error);
    throw error;
  }
};

export const adaugaAntrenament = async (antrenament: Omit<Antrenament, 'id' | 'data_creare' | 'cal_nume'>) => {
  const db = getDatabase();
  try {
    const result = await db.runAsync(
      `INSERT INTO antrenamente (cal_id, data, tip, durata, locatie, observatii) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        antrenament.cal_id,
        antrenament.data,
        antrenament.tip,
        antrenament.durata || null,
        antrenament.locatie || null,
        antrenament.observatii || null
      ]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Eroare la adăugarea antrenamentului:', error);
    throw error;
  }
};

export const getAntrenamente = async () => {
  const db = getDatabase();
  try {
    const antrenamente = await db.getAllAsync(`
      SELECT a.*, c.nume as cal_nume 
      FROM antrenamente a 
      JOIN cai c ON a.cal_id = c.id 
      ORDER BY a.data DESC
    `);
    return antrenamente;
  } catch (error) {
    console.error('Eroare la obținerea antrenamentelor:', error);
    throw error;
  }
};

export const getAntrenamentById = async (id: number): Promise<Antrenament | null> => {
  const db = getDatabase();
  try {
    const antrenament = await db.getFirstAsync(`
      SELECT a.*, c.nume as cal_nume 
      FROM antrenamente a 
      JOIN cai c ON a.cal_id = c.id 
      WHERE a.id = ?
    `, [id]) as Antrenament | null;
    return antrenament;
  } catch (error) {
    console.error('Eroare la obținerea antrenamentului:', error);
    throw error;
  }
};

export const getAntrenamenteByCal = async (calId: number) => {
  const db = getDatabase();
  try {
    const antrenamente = await db.getAllAsync(`
      SELECT * FROM antrenamente 
      WHERE cal_id = ? 
      ORDER BY data DESC
    `, [calId]);
    return antrenamente;
  } catch (error) {
    console.error('Eroare la obținerea antrenamentelor pentru cal:', error);
    throw error;
  }
};

export const actualizeazaAntrenament = async (id: number, antrenament: Omit<Antrenament, 'id' | 'data_creare' | 'cal_nume'>) => {
  const db = getDatabase();
  try {
    await db.runAsync(
      `UPDATE antrenamente SET cal_id = ?, data = ?, tip = ?, durata = ?, 
       locatie = ?, observatii = ? WHERE id = ?`,
      [
        antrenament.cal_id,
        antrenament.data,
        antrenament.tip,
        antrenament.durata || null,
        antrenament.locatie || null,
        antrenament.observatii || null,
        id
      ]
    );
    return true;
  } catch (error) {
    console.error('Eroare la actualizarea antrenamentului:', error);
    throw error;
  }
};

export const stergeAntrenament = async (id: number) => {
  const db = getDatabase();
  try {
    await db.runAsync('DELETE FROM antrenamente WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Eroare la ștergerea antrenamentului:', error);
    throw error;
  }
};

export const adaugaCompetitie = async (competitie: Omit<Competitie, 'id' | 'data_creare' | 'cal_nume'>) => {
  const db = getDatabase();
  try {
    const result = await db.runAsync(
      `INSERT INTO competitii (cal_id, nume, data, locatie, clasament, punctaj, observatii) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        competitie.cal_id,
        competitie.nume,
        competitie.data,
        competitie.locatie || null,
        competitie.clasament || null,
        competitie.punctaj || null,
        competitie.observatii || null
      ]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Eroare la adăugarea competiției:', error);
    throw error;
  }
};

export const getCompetitii = async () => {
  const db = getDatabase();
  try {
    const competitii = await db.getAllAsync(`
      SELECT c.*, ca.nume as cal_nume 
      FROM competitii c 
      JOIN cai ca ON c.cal_id = ca.id 
      ORDER BY c.data DESC
    `);
    return competitii;
  } catch (error) {
    console.error('Eroare la obținerea competițiilor:', error);
    throw error;
  }
};

export const getCompetitieById = async (id: number): Promise<Competitie | null> => {
  const db = getDatabase();
  try {
    const competitie = await db.getFirstAsync(`
      SELECT c.*, ca.nume as cal_nume 
      FROM competitii c 
      JOIN cai ca ON c.cal_id = ca.id 
      WHERE c.id = ?
    `, [id]) as Competitie | null;
    return competitie;
  } catch (error) {
    console.error('Eroare la obținerea competiției:', error);
    throw error;
  }
};

export const getCompetitiiByCal = async (calId: number) => {
  const db = getDatabase();
  try {
    const competitii = await db.getAllAsync(`
      SELECT * FROM competitii 
      WHERE cal_id = ? 
      ORDER BY data DESC
    `, [calId]);
    return competitii;
  } catch (error) {
    console.error('Eroare la obținerea competițiilor pentru cal:', error);
    throw error;
  }
};

export const actualizeazaCompetitie = async (id: number, competitie: Omit<Competitie, 'id' | 'data_creare' | 'cal_nume'>) => {
  const db = getDatabase();
  try {
    await db.runAsync(
      `UPDATE competitii SET cal_id = ?, nume = ?, data = ?, locatie = ?, 
       clasament = ?, punctaj = ?, observatii = ? WHERE id = ?`,
      [
        competitie.cal_id,
        competitie.nume,
        competitie.data,
        competitie.locatie || null,
        competitie.clasament || null,
        competitie.punctaj || null,
        competitie.observatii || null,
        id
      ]
    );
    return true;
  } catch (error) {
    console.error('Eroare la actualizarea competiției:', error);
    throw error;
  }
};

export const stergeCompetitie = async (id: number) => {
  const db = getDatabase();
  try {
    await db.runAsync('DELETE FROM competitii WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Eroare la ștergerea competiției:', error);
    throw error;
  }
};
