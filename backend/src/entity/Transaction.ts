import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity()
export class Transaction {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("varchar", { length: 255 })
    description: string;

    @Column("decimal", { precision: 10, scale: 2 })
    amount: number;

    @Column("varchar", { length: 50 })
    category: string;

    @Column("varchar", { length: 10 })
    type: string; 

    @Column("varchar", { length: 50 })
    userId: string; 

    @Column("varchar", { length: 50, nullable: true })
    userName: string; 

    @CreateDateColumn()
    date: Date;
}
