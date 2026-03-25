import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "./entity/User";
import { Transaction } from "./entity/Transaction";
import path from "path";

const isPkg = typeof (process as any).pkg !== 'undefined';
const dbFolder = isPkg ? path.dirname(process.execPath) : process.cwd();
const dbPath = path.join(dbFolder, "finance.db");

export const AppDataSource = new DataSource({
    type: "sqlite",
    database: dbPath,
    synchronize: true, 
    logging: false,
    entities: [User, Transaction],
    migrations: [],
    subscribers: [],
    enableWAL: true 
});
