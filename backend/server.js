// Importa as dependências do servidor
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

// Configura o servidor Express
const app = express();
app.use(express.json()); // Permite que o servidor entenda JSON
app.use(cors()); // Permite requisições de outras origens

// Configura a conexão com o banco de dados MySQL
// ATENÇÃO: Altere as credenciais abaixo para as suas
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '08233m99k1jd1', // Sua senha do MySQL
    database: 'biblioteca_comunitaria'
});

// Conecta ao banco de dados e exibe o status
db.connect(err => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('Conectado ao banco de dados MySQL.');
});

// ----------------------------------------------------
// ROTAS DA API PARA USUÁRIOS
// ----------------------------------------------------

// Rota para cadastrar um novo usuário
app.post('/api/usuarios', (req, res) => {
    const { nome, email } = req.body;
    const sql = 'INSERT INTO usuarios (nome, email) VALUES (?, ?)';
    db.query(sql, [nome, email], (err, result) => {
        if (err) {
            console.error('Erro ao inserir usuário:', err);
            return res.status(500).json({ error: 'Erro ao cadastrar usuário.' });
        }
        res.status(201).json({ message: 'Usuário cadastrado com sucesso!', id: result.insertId });
    });
});

// Rota para buscar todos os usuários
app.get('/api/usuarios', (req, res) => {
    const sql = 'SELECT * FROM usuarios';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar usuários:', err);
            return res.status(500).json({ error: 'Erro ao buscar usuários.' });
        }
        res.json(results);
    });
});

// ----------------------------------------------------
// ROTAS DA API PARA LIVROS
// ----------------------------------------------------

// Rota para cadastrar um novo livro
app.post('/api/livros', (req, res) => {
    const { titulo, autor, categoria, ano_publicacao } = req.body;
    const sql = 'INSERT INTO livros (titulo, autor, categoria, ano_publicacao) VALUES (?, ?, ?, ?)';
    db.query(sql, [titulo, autor, categoria, ano_publicacao], (err, result) => {
        if (err) {
            console.error('Erro ao inserir livro:', err);
            return res.status(500).json({ error: 'Erro ao cadastrar livro.' });
        }
        res.status(201).json({ message: 'Livro cadastrado com sucesso!', id: result.insertId });
    });
});

// Rota para buscar todos os livros
app.get('/api/livros', (req, res) => {
    const sql = 'SELECT * FROM livros';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar livros:', err);
            return res.status(500).json({ error: 'Erro ao buscar livros.' });
        }
        res.json(results);
    });
});

// ----------------------------------------------------
// ROTAS DA API PARA EMPRÉSTIMOS
// ----------------------------------------------------

// Rota para registrar um novo empréstimo
app.post('/api/emprestimos', (req, res) => {
    const { usuario_id, livro_id, data_emprestimo, data_devolucao_prevista } = req.body;
    const status = 'ativo';
    const sql = 'INSERT INTO emprestimos (usuario_id, livro_id, data_emprestimo, data_devolucao_prevista, status) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [usuario_id, livro_id, data_emprestimo, data_devolucao_prevista, status], (err, result) => {
        if (err) {
            console.error('Erro ao registrar empréstimo:', err);
            return res.status(500).json({ error: 'Erro ao registrar empréstimo.' });
        }
        res.status(201).json({ message: 'Empréstimo registrado com sucesso!', id: result.insertId });
    });
});

// Rota para buscar todos os empréstimos
app.get('/api/emprestimos', async (req, res) => {
    // 1. Lógica de Verificação e Atualização:
    // Pega a data atual no formato YYYY-MM-DD para comparar com a data de devolução
    const today = new Date().toISOString().split('T')[0];

    // SQL para encontrar e atualizar todos os empréstimos "ativos" cuja data de devolução já passou
    const updateSql = `
        UPDATE emprestimos
        SET status = 'atrasado'
        WHERE status = 'ativo' AND data_devolucao_prevista < ?
    `;

    // Executa a atualização de forma assíncrona
    try {
        await new Promise((resolve, reject) => {
            db.query(updateSql, [today], (err, result) => {
                if (err) reject(err);
                resolve(result);
            });
        });
        console.log('Verificação de empréstimos atrasados concluída.');
    } catch (updateError) {
        console.error('Erro ao verificar e atualizar empréstimos atrasados:', updateError);
        // Continua a execução mesmo com erro, para não quebrar a listagem
    }

    // 2. Busca e Retorna a Lista Completa (com os status já atualizados)
    const sql = `
        SELECT e.*, u.nome AS usuario_nome, l.titulo AS livro_titulo
        FROM emprestimos e
        JOIN usuarios u ON e.usuario_id = u.id
        JOIN livros l ON e.livro_id = l.id
        ORDER BY e.data_emprestimo DESC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar empréstimos:', err);
            return res.status(500).json({ error: 'Erro ao buscar empréstimos.' });
        }
        res.json(results);
    });
});

// Rota para atualizar o status de um empréstimo
app.put('/api/emprestimos/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const sql = 'UPDATE emprestimos SET status = ? WHERE id = ?';
    db.query(sql, [status, id], (err, result) => {
        if (err) {
            console.error('Erro ao atualizar empréstimo:', err);
            return res.status(500).json({ error: 'Erro ao atualizar empréstimo.' });
        }
        res.json({ message: 'Status do empréstimo atualizado com sucesso.' });
    });
});

// Rota para deletar um empréstimo
app.delete('/api/emprestimos/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM emprestimos WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erro ao deletar empréstimo:', err);
            return res.status(500).json({ error: 'Erro ao deletar empréstimo.' });
        }
        res.json({ message: 'Empréstimo deletado com sucesso.' });
    });
});

// Inicia o servidor na porta 3000
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
