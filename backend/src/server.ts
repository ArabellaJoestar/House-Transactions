import express, { Request, Response } from "express";
import cors from "cors";
import os from "os";
import QRCode from "qrcode";
import { AppDataSource } from "./data-source";
import { User } from "./entity/User";
import { Transaction } from "./entity/Transaction";
import { z } from "zod";

const app = express();
app.use(cors());
app.use(express.json());

function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]!) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1';
}

function generateUserId(name: string, ip: string): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, ''); 
    const nameStr = name.substring(0, 3).toUpperCase().padEnd(3, 'X'); 
    const ipDigits = ip.replace(/\D/g, '').slice(-5).padStart(5, '0'); 
    return `${dateStr}-${nameStr}-${ipDigits}`;
}

app.get('/api/status', async (req: Request, res: Response): Promise<any> => {
    try {
        const userRepo = AppDataSource.getRepository(User);
        const userCount = await userRepo.count();
        res.json({ setupRequired: userCount === 0 });
    } catch (e) {
        res.status(500).json({ error: String(e) });
    }
});

app.post('/api/setup', async (req: Request, res: Response): Promise<any> => {
    try {
        const schema = z.object({ name: z.string().min(1) });
        const { name } = schema.parse(req.body);
        
        const userRepo = AppDataSource.getRepository(User);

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
    } catch (e) {
        res.status(400).json({ error: String(e) });
    }
});

app.get('/api/users', async (req: Request, res: Response) => {
    const users = await AppDataSource.getRepository(User).find();
    res.json(users);
});

const transactionSchema = z.object({
    description: z.string(),
    amount: z.number(),
    category: z.string(),
    type: z.enum(['Receita', 'Gasto']),
    userId: z.string(),
    userName: z.string()
});

app.post('/api/sync', async (req: Request, res: Response): Promise<any> => {
    try {
        const syncSchema = z.object({
            transactions: z.array(transactionSchema.extend({
                date: z.string().optional()
            }))
        });
        const data = syncSchema.parse(req.body);
        const repo = AppDataSource.getRepository(Transaction);
        
        const txsToSave = data.transactions.map(tx => {
            const newTx = repo.create(tx);
            if (tx.date) newTx.date = new Date(tx.date);
            return newTx;
        });

        await repo.save(txsToSave);
        res.json({ success: true, count: txsToSave.length });
    } catch (e) {
        res.status(400).json({ error: String(e) });
    }
});

app.post('/api/transactions', async (req: Request, res: Response): Promise<any> => {
    try {
        const data = transactionSchema.parse(req.body);
        const repo = AppDataSource.getRepository(Transaction);
        const transaction = repo.create(data);
        await repo.save(transaction);
        res.json({ success: true, transaction });
    } catch (e) {
        res.status(400).json({ error: String(e) });
    }
});

app.get('/api/transactions', async (req: Request, res: Response) => {
    try {
        const repo = AppDataSource.getRepository(Transaction);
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
    } catch (e) {
        res.status(500).json({ error: String(e) });
    }
});

app.delete('/api/transactions/:id', async (req: Request, res: Response) => {
    try {
        const repo = AppDataSource.getRepository(Transaction);
        await repo.delete(req.params.id);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: String(e) });
    }
});

app.put('/api/transactions/:id', async (req: Request, res: Response): Promise<any> => {
    try {
        const data = transactionSchema.partial().parse(req.body);
        const repo = AppDataSource.getRepository(Transaction);
        const transaction = await repo.findOneBy({ id: req.params.id as string });
        if (!transaction) return res.status(404).json({ error: "Not found" });
        
        Object.assign(transaction, data);
        await repo.save(transaction);
        res.json({ success: true, transaction });
    } catch (e) {
        res.status(400).json({ error: String(e) });
    }
});

app.get('/api/qrcode', async (req: Request, res: Response) => {
    const ip = getLocalIp();
    const url = `http://${ip}:3000`;
    try {
        const qr = await QRCode.toDataURL(url);
        res.json({ ip, url, qrcode: qr });
    } catch (err) {
        res.status(500).json({ error: "Failed to generate JSON QR Code" });
    }
});

app.get('/qr', async (req: Request, res: Response) => {
    const ip = getLocalIp();
    const url = `http://${ip}:3000`;
    try {
        const qr = await QRCode.toDataURL(url);
        res.send(`
            <html>
                <body style="margin: 0; padding: 0; width: 100%; height: 100vh; overflow-x: hidden; display: flex; flex-direction: column; justify-content: center; align-items: center; background-color: #121212; color: #e0e0e0; font-family: sans-serif; text-align: center;">
                    <h2>Escaneie para conectar seu Celular:</h2>
                    
                    <img src="${qr}" style="width: 250px; height: 250px; background-color: #ffffff; padding: 15px; border-radius: 10px; border-bottom-right-radius:0px; box-shadow: 0 8px 16px rgba(0,0,0,0.6); display: block;"/>
                    
                    <p style="margin-top: 20px; color: #a0a0a0;">Seu IP atual: <strong style="color: red;">${ip}</strong></p>
                </body>
            </html>
        `);
    } catch (err) {
        res.status(500).send("Failed to generate QR Code visual.");
    }
});

app.get('/api/dashboard', async (req: Request, res: Response) => {
    try {
        const repo = AppDataSource.getRepository(Transaction);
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
    } catch (e) {
        res.status(500).json({ error: String(e) });
    }
});

AppDataSource.initialize().then(() => {
    const ip = getLocalIp();
    app.listen(3000, '0.0.0.0', () => {
        console.log(`Servidor rodando em http://${ip}:3000`);
        QRCode.toString(`http://${ip}:3000`, { type: 'terminal' }, (err, str) => {
            if (!err) console.log(str);
        });
    });
}).catch(err => console.error("Database sync error", err));
