const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize'); // Corrigido: import correto

// Configuração do BD
const sequelize = new Sequelize('project', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});

// Definição do modelo de cliente
const Cliente = sequelize.define('cliente', { // Corrigido: nome correto
    nome: {
        type: DataTypes.STRING,
        allowNull: false // Corrigido: estava "allowNuyll"
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false, // Corrigido
        unique: true
    },
    telefone: {
        type: DataTypes.STRING,
        allowNull: true // Opcional
    },
});

const app = express();
app.use(cors());
app.use(express.json());

const port = 3001;

// Rotas (endpoints)
app.get('/clientes', async (req, res) => {
    try {
        const todosOsClientes = await Cliente.findAll(); // Corrigido: usar a instância correta
        res.json(todosOsClientes);
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao buscar clientes', error: error.message });
    }
});

app.post('/clientes', async (req, res) => {
    try {
        const { nome, email, telefone } = req.body;
        const novoCliente = await Cliente.create({ nome, email, telefone });
        res.status(201).json({
            mensagem: 'Cliente criado com sucesso',
            cliente: novoCliente
        });
    } catch (error) {
        res.status(400).json({ mensagem: 'Erro ao cadastrar cliente', error: error.message });
    }
});

sequelize.sync()
    .then(() => {
        console.log('Banco de dados sincronizado');
        app.listen(port, () => {
            console.log(`Servidor rodando na porta ${port}`);
        });
    })
    .catch((error) => {
        console.error('Erro ao sincronizar o banco de dados:', error);
    });