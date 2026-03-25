"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const os_1 = __importDefault(require("os"));
const qrcode_1 = __importDefault(require("qrcode"));
const data_source_1 = require("./data-source");
const User_1 = require("./entity/User");
const Transaction_1 = require("./entity/Transaction");
const zod_1 = require("zod");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
function getLocalIp() {
    const interfaces = os_1.default.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1';
}
function generateUserId(name, ip) {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const nameStr = name.substring(0, 3).toUpperCase().padEnd(3, 'X');
    const ipDigits = ip.replace(/\D/g, '').slice(-5).padStart(5, '0');
    return `${dateStr}-${nameStr}-${ipDigits}`;
}
app.get('/api/status', async (req, res) => {
    try {
        const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
        const userCount = await userRepo.count();
        res.json({ setupRequired: userCount === 0 });
    }
    catch (e) {
        res.status(500).json({ error: String(e) });
    }
});
app.post('/api/setup', async (req, res) => {
    try {
        const schema = zod_1.z.object({ name: zod_1.z.string().min(1) });
        const { name } = schema.parse(req.body);
        const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
        const ip = getLocalIp();
        let baseId = generateUserId(name, ip);
        let id = baseId;
        while (await userRepo.findOneBy({ id })) {
            const randomSuffix = Math.floor(Math.random() * 1000) + 1;
            id = `${baseId}-${randomSuffix}`;
        }
        const newUser = userRepo.create({ id, name });
        await userRepo.save(newUser);
        res.json({ success: true, user: newUser });
    }
    catch (e) {
        res.status(400).json({ error: String(e) });
    }
});
app.get('/api/users', async (req, res) => {
    const users = await data_source_1.AppDataSource.getRepository(User_1.User).find();
    res.json(users);
});
const transactionSchema = zod_1.z.object({
    description: zod_1.z.string(),
    amount: zod_1.z.number(),
    category: zod_1.z.string(),
    type: zod_1.z.enum(['Receita', 'Gasto']),
    userId: zod_1.z.string(),
    userName: zod_1.z.string()
});
app.post('/api/sync', async (req, res) => {
    try {
        const syncSchema = zod_1.z.object({
            transactions: zod_1.z.array(transactionSchema.extend({
                date: zod_1.z.string().optional()
            }))
        });
        const data = syncSchema.parse(req.body);
        const repo = data_source_1.AppDataSource.getRepository(Transaction_1.Transaction);
        const txsToSave = data.transactions.map(tx => {
            const newTx = repo.create(tx);
            if (tx.date)
                newTx.date = new Date(tx.date);
            return newTx;
        });
        await repo.save(txsToSave);
        res.json({ success: true, count: txsToSave.length });
    }
    catch (e) {
        res.status(400).json({ error: String(e) });
    }
});
app.post('/api/transactions', async (req, res) => {
    try {
        const data = transactionSchema.parse(req.body);
        const repo = data_source_1.AppDataSource.getRepository(Transaction_1.Transaction);
        const transaction = repo.create(data);
        await repo.save(transaction);
        res.json({ success: true, transaction });
    }
    catch (e) {
        res.status(400).json({ error: String(e) });
    }
});
app.get('/api/transactions', async (req, res) => {
    try {
        const repo = data_source_1.AppDataSource.getRepository(Transaction_1.Transaction);
        const qb = repo.createQueryBuilder("t");
        if (req.query.category) {
            qb.andWhere("t.category = :category", { category: req.query.category });
        }
        if (req.query.type) {
            qb.andWhere("t.type = :type", { type: req.query.type });
        }
        if (req.query.userId) {
            qb.andWhere("t.userId = :userId", { userId: req.query.userId });
        }
        if (req.query.minAmount) {
            qb.andWhere("t.amount >= :minAmount", { minAmount: Number(req.query.minAmount) });
        }
        if (req.query.maxAmount) {
            qb.andWhere("t.amount <= :maxAmount", { maxAmount: Number(req.query.maxAmount) });
        }
        if (req.query.description) {
            qb.andWhere("t.description LIKE :desc", { desc: `%${req.query.description}%` });
        }
        qb.orderBy("t.date", "DESC");
        const transactions = await qb.getMany();
        res.json(transactions);
    }
    catch (e) {
        res.status(500).json({ error: String(e) });
    }
});
app.delete('/api/transactions/:id', async (req, res) => {
    try {
        const repo = data_source_1.AppDataSource.getRepository(Transaction_1.Transaction);
        await repo.delete(req.params.id);
        res.json({ success: true });
    }
    catch (e) {
        res.status(500).json({ error: String(e) });
    }
});
app.put('/api/transactions/:id', async (req, res) => {
    try {
        const data = transactionSchema.partial().parse(req.body);
        const repo = data_source_1.AppDataSource.getRepository(Transaction_1.Transaction);
        const transaction = await repo.findOneBy({ id: req.params.id });
        if (!transaction)
            return res.status(404).json({ error: "Not found" });
        Object.assign(transaction, data);
        await repo.save(transaction);
        res.json({ success: true, transaction });
    }
    catch (e) {
        res.status(400).json({ error: String(e) });
    }
});
app.get('/api/qrcode', async (req, res) => {
    const ip = getLocalIp();
    const url = `http://${ip}:3000`;
    try {
        const qr = await qrcode_1.default.toDataURL(url);
        res.json({ ip, url, qrcode: qr });
    }
    catch (err) {
        res.status(500).json({ error: "Failed to generate JSON QR Code" });
    }
});
app.get('/qr', async (req, res) => {
    const ip = getLocalIp();
    const url = `http://${ip}:3000`;
    try {
        const qr = await qrcode_1.default.toDataURL(url);
        res.send(`
            <html>
                <body style="margin: 0; padding: 0; width: 100%; height: 100vh; overflow-x: hidden; display: flex; flex-direction: column; justify-content: center; align-items: center; background-color: #121212; color: #e0e0e0; font-family: sans-serif; text-align: center;">
                    <h2>Escaneie para conectar seu Celular:</h2>
                    
                    <img src="${qr}" style="width: 250px; height: 250px; background-color: #ffffff; padding: 15px; border-radius: 10px; box-shadow: 0 8px 16px rgba(0,0,0,0.6); display: block;"/>
                    
                    <p style="margin-top: 20px; color: #a0a0a0;">Seu IP atual: <strong style="color: red;">${ip}</strong></p>
                </body>
            </html>
        `);
    }
    catch (err) {
        res.status(500).send("Failed to generate QR Code visual.");
    }
});
app.get('/api/dashboard', async (req, res) => {
    try {
        const repo = data_source_1.AppDataSource.getRepository(Transaction_1.Transaction);
        const rawData = await repo.createQueryBuilder("t")
            .select("t.type", "type")
            .addSelect("SUM(t.amount)", "total")
            .groupBy("t.type")
            .getRawMany();
        const categoryData = await repo.createQueryBuilder("t")
            .select("t.category", "category")
            .addSelect("t.type", "type")
            .addSelect("SUM(t.amount)", "total")
            .groupBy("t.category")
            .addGroupBy("t.type")
            .getRawMany();
        res.json({ summary: rawData, byCategory: categoryData });
    }
    catch (e) {
        res.status(500).json({ error: String(e) });
    }
});
data_source_1.AppDataSource.initialize().then(() => {
    const ip = getLocalIp();
    app.listen(3000, '0.0.0.0', () => {
        console.log(`Servidor rodando em http://${ip}:3000`);
        qrcode_1.default.toString(`http://${ip}:3000`, { type: 'terminal' }, (err, str) => {
            if (!err)
                console.log(str);
        });
    });
}).catch(err => console.error("Database sync error", err));
