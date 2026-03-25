import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('local_finance.db');

export default (callbackFnc) =>{
    db.execSync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        description TEXT,
        amount REAL,
        type TEXT,
        date TEXT,
        synced INTEGER DEFAULT 0
      );
    `);
    if(callbackFnc){
        callbackFnc();
    }
    
};