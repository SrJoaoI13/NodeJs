const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');

// Configuração do BD
const sequelize = new Sequelize('atividade1', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});

// Definição do modelo Funcionarios
const funcionarios = sequelize.define('funcionarios', {
    nome: {
        type: DataTypes.STRING,
        allowNull: false
    },
    cpf: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    data_de_nascimento: {
        type: DataTypes.DATE,
        allowNull: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'funcionarios',
    timestamps: false
});

// Inicializando o servidor
const app = express();
app.use(cors());
app.use(express.json());

const port = 3001;

// ------------------- Rotas CRUD ------------------- //

// GET - Listar todos os funcionarios
app.get('/funcionarios', async (req, res) => {
    try {
        const todosOsFuncionarios = await funcionarios.findAll();
        res.json(todosOsFuncionarios);
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao buscar funcionarios', error: error.message });
    }
});

// POST - Criar um novo funcionario
app.post('/funcionarios', async (req, res) => {
    try {
        const { nome, cpf, data_de_nascimento, email } = req.body;

        // Validação básica
        if (!nome || !cpf) {
            return res.status(400).json({ mensagem: 'Nome e CPF são obrigatórios.' });
        }

        // Verifica CPF duplicado
        const funcionarioExistente = await funcionarios.findOne({ where: { cpf } });
        if (funcionarioExistente) {
            return res.status(400).json({ mensagem: 'Funcionário com este CPF já cadastrado.' });
        }

        const novoFuncionario = await funcionarios.create({ nome, cpf, data_de_nascimento, email });
        res.status(201).json({
            mensagem: 'Funcionario criado com sucesso',
            funcionario: novoFuncionario
        });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao cadastrar funcionario', error: error.message });
    }
});

// PUT - Atualizar funcionario pelo ID
app.put('/funcionarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, cpf, data_de_nascimento, email } = req.body;

        // Validação básica
        if (!nome || !cpf) {
            return res.status(400).json({ mensagem: 'Nome e CPF são obrigatórios.' });
        }

        const [updateCount] = await funcionarios.update(
            { nome, cpf, data_de_nascimento, email },
            { where: { id } }
        );

        if (updateCount > 0) {
            const funcionarioAtualizado = await funcionarios.findByPk(id);
            return res.status(200).json({
                mensagem: 'Funcionario atualizado com sucesso',
                funcionario: funcionarioAtualizado
            });
        }

        return res.status(404).json({ mensagem: 'Funcionario não encontrado' });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao atualizar funcionario', error: error.message });
    }
});

// DELETE - Deletar funcionario pelo ID
app.delete('/funcionarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletado = await funcionarios.destroy({ where: { id } });

        if (deletado) {
            return res.status(200).json({ mensagem: 'Funcionario deletado com sucesso' });
        }

        return res.status(404).json({ mensagem: 'Funcionario não encontrado' });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao deletar funcionario', error: error.message });
    }
});

// Sincronizar banco e iniciar servidor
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