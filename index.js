const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');

// Configuração do BD
const sequelize = new Sequelize('project', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});

// Definição do modelo de cliente
const Cliente = sequelize.define('cliente', {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    telefone: {
        type: DataTypes.STRING,
        allowNull: true
    },
});

const app = express();
app.use(cors());
app.use(express.json());

const port = 3001;

// Rotas (endpoints)
app.get('/clientes', async (req, res) => {
    try {
        const todosOsClientes = await Cliente.findAll();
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

app.put('/clientes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email, telefone } = req.body;

        const [uptadeCount] = await Cliente.update(
            { nome, email, telefone },
            { where: { id } }
        );

        if (uptadeCount > 0) {
            const clienteAtualizado = await Cliente.findByPk(id);
            return res.status(200).json({
                mensagem: 'Cliente atualizado com sucesso',
                cliente: clienteAtualizado
            });
        }

        return res.status(404).json({ mensagem: 'Cliente não encontrado' });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao atualizar cliente', error: error.message });
    }
});

app.delete('/clientes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletado = await Cliente.destroy({ where: { id: id } });

        if (deletado) {
            return res.status(200).json({ mensagem: 'Cliente deletado com sucesso' });
        }

        return res.status(404).json({ mensagem: 'Cliente não encontrado' });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao deletar cliente', error: error.message });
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