const express = require('express')
const cors = require('cors')
const { sequelize, dataTypes } = require('sequelize')

// configuração do BD
const sequelize = new sequelize ('project', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
})

// definição do modelo de cliente
const cliente = sequelize.define('cleinte',{
    nome: {
        type: DataTypes.STRING,
        allowNuyll: false
    },
    email: {
        type: DataTypes.STRING,
        allowNuyll: false,
        unique: true
    },
    telefone: {
        type: DataTypes.STRING,
        
    },
})

const app = express()
app.use(cors())
app.use(express.json())

const port = 3001