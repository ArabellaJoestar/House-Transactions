import { Entity, PrimaryColumn, Column, CreateDateColumn } from "typeorm";

@Entity()
export class User {
    @PrimaryColumn("varchar", { length: 50 })
    id: string; 

    @Column("varchar", { length: 100 })
    name: string;

    @CreateDateColumn()
    createdAt: Date;
}
