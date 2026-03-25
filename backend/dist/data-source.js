"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const User_1 = require("./entity/User");
const Transaction_1 = require("./entity/Transaction");
const path_1 = __importDefault(require("path"));
const isPkg = typeof process.pkg !== 'undefined';
const dbFolder = isPkg ? path_1.default.dirname(process.execPath) : process.cwd();
const dbPath = path_1.default.join(dbFolder, "finance.db");
exports.AppDataSource = new typeorm_1.DataSource({
    type: "sqlite",
    database: dbPath,
    synchronize: true,
    logging: false,
    entities: [User_1.User, Transaction_1.Transaction],
    migrations: [],
    subscribers: [],
    enableWAL: true 
});
