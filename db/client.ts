import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from '@/db/schema';

const expo = SQLite.openDatabaseSync('dietscan.db');
expo.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(expo, { schema });