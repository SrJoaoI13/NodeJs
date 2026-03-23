const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');

// Configuração do BD
const sequelize = new Sequelize('atividade1', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});

// Definição do modelo Livro
const livros = sequelize.define('livros', {
    titulo: {
        type: DataTypes.STRING,
        allowNull: false
    },
    autor: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    numero_de_paginas: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    preco: {
        type: DataTypes.FLOAT,
        allowNull: true
    }
}, {
    tableName: 'livros',
    timestamps: false
});

// Inicializando o servidor
const app = express();
app.use(cors());
app.use(express.json());

const port = 3001;

// Rotas CRUD para livros

// GET - Listar todos os livros
app.get('/livros', async (req, res) => {
    try {
        const todosOsLivros = await livros.findAll();
        res.json(todosOsLivros);
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao buscar livros', error: error.message });
    }
});

// POST - Criar um novo livro
app.post('/livros', async (req, res) => {
    try {
        const { titulo, autor, numero_de_paginas, preco } = req.body;
        const novoLivro = await livros.create({ titulo, autor, numero_de_paginas, preco });
        res.status(201).json({
            mensagem: 'Livro criado com sucesso',
            livro: novoLivro
        });
    } catch (error) {
        res.status(400).json({ mensagem: 'Erro ao cadastrar livro', error: error.message });
    }
});

// PUT - Atualizar livro pelo ID
app.put('/livros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, autor, numero_de_paginas, preco } = req.body;

        const [updateCount] = await livros.update(
            { titulo, autor, numero_de_paginas, preco },
            { where: { id } }
        );

        if (updateCount > 0) {
            const livroAtualizado = await livros.findByPk(id);
            return res.status(200).json({
                mensagem: 'Livro atualizado com sucesso',
                livro: livroAtualizado
            });
        }

        return res.status(404).json({ mensagem: 'Livro não encontrado' });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao atualizar livro', error: error.message });
    }
});

// DELETE - Deletar livro pelo ID
app.delete('/livros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletado = await livros.destroy({ where: { id } });

        if (deletado) {
            return res.status(200).json({ mensagem: 'Livro deletado com sucesso' });
        }

        return res.status(404).json({ mensagem: 'Livro não encontrado' });
    } catch (error) {
        res.status(500).json({ mensagem: 'Erro ao deletar livro', error: error.message });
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