// O URL do seu servidor Node.js
// Esta linha é fundamental para que o frontend saiba onde encontrar a API.
const API_URL = 'http://localhost:3000/api';

// Elementos do DOM
const messageContainer = document.getElementById('message-container');
const formUsuario = document.getElementById('form-usuario');
const formLivro = document.getElementById('form-livro');
const formEmprestimo = document.getElementById('form-emprestimo');
const tabelaEmprestimos = document.getElementById('tabela-emprestimos').getElementsByTagName('tbody')[0];
const selectUsuario = document.getElementById('select-usuario');
const selectLivro = document.getElementById('select-livro');
const filterStatus = document.getElementById('filter-status');

// Variáveis de estado
let usuarios = [];
let livros = [];

// ----------------------------------------------------
// FUNÇÕES DE EXIBIÇÃO E MENSAGENS
// ----------------------------------------------------

// Função para mostrar uma seção específica da página
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
    });
    document.getElementById(`${viewId}-view`).classList.remove('hidden');

    // Funções específicas para carregar dados
    if (viewId === 'emprestimos') {
        fetchUsuarios();
        fetchLivros();
    } else if (viewId === 'gerenciar') {
        fetchEmprestimos();
    }
}

// Exibe uma mensagem de feedback para o usuário
function showMessage(text, type) {
    messageContainer.textContent = text;
    messageContainer.className = `message-box ${type}`;
    messageContainer.classList.remove('hidden');
    setTimeout(() => {
        messageContainer.classList.add('hidden');
    }, 5000);
}

// ----------------------------------------------------
// LÓGICA DO FRONTEND (CRUD)
// ----------------------------------------------------

// Função para buscar e popular a lista de usuários
async function fetchUsuarios() {
    try {
        const response = await fetch(`${API_URL}/usuarios`);
        usuarios = await response.json();
        selectUsuario.innerHTML = '<option value="">Selecione um usuário</option>';
        usuarios.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = user.nome;
            selectUsuario.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao buscar usuários:', error);
        showMessage('Erro ao carregar usuários.', 'error');
    }
}

// Função para buscar e popular a lista de livros
async function fetchLivros() {
    try {
        const response = await fetch(`${API_URL}/livros`);
        livros = await response.json();
        selectLivro.innerHTML = '<option value="">Selecione um livro</option>';
        livros.forEach(book => {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = `${book.titulo} - ${book.autor}`;
            selectLivro.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao buscar livros:', error);
        showMessage('Erro ao carregar livros.', 'error');
    }
}

// Função para buscar e renderizar a tabela de empréstimos
async function fetchEmprestimos() {
    try {
        const response = await fetch(`${API_URL}/emprestimos`);
        const emprestimos = await response.json();
        renderEmprestimosTable(emprestimos);
    } catch (error) {
        console.error('Erro ao buscar empréstimos:', error);
        showMessage('Erro ao carregar empréstimos.', 'error');
    }
}

// Função para renderizar a tabela com os dados filtrados
function renderEmprestimosTable(emprestimos) {
    tabelaEmprestimos.innerHTML = ''; // Limpa a tabela
    const filteredEmprestimos = emprestimos.filter(e => {
        if (filterStatus.value === 'all') return true;
        return e.status === filterStatus.value;
    });

    if (filteredEmprestimos.length === 0) {
        const row = tabelaEmprestimos.insertRow();
        const cell = row.insertCell(0);
        cell.colSpan = 6;
        cell.textContent = 'Nenhum empréstimo encontrado.';
        cell.style.textAlign = 'center';
        return;
    }

    filteredEmprestimos.forEach(emprestimo => {
        const row = tabelaEmprestimos.insertRow();
        row.innerHTML = `
            <td>${emprestimo.usuario_nome}</td>
            <td>${emprestimo.livro_titulo}</td>
            <td>${new Date(emprestimo.data_emprestimo).toLocaleDateString()}</td>
            <td>${new Date(emprestimo.data_devolucao_prevista).toLocaleDateString()}</td>
            <td><span class="status-badge status-${emprestimo.status}">${emprestimo.status}</span></td>
            <td class="actions">
                <button onclick="updateEmprestimoStatus(${emprestimo.id}, 'devolvido')" title="Marcar como Devolvido">✔</button>
                <button onclick="deleteEmprestimo(${emprestimo.id})" title="Excluir">✖</button>
            </td>
        `;
    });
}

// ----------------------------------------------------
// EVENT LISTENERS DE FORMULÁRIOS
// ----------------------------------------------------

formUsuario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nome = document.getElementById('nome-usuario').value;
    const email = document.getElementById('email-usuario').value;
    try {
        const response = await fetch(`${API_URL}/usuarios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email })
        });
        const result = await response.json();
        if (response.ok) {
            showMessage(result.message, 'success');
            formUsuario.reset();
        } else {
            showMessage(result.error || 'Erro ao cadastrar usuário.', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor.', 'error');
    }
});

formLivro.addEventListener('submit', async (e) => {
    e.preventDefault();
    const titulo = document.getElementById('titulo-livro').value;
    const autor = document.getElementById('autor-livro').value;
    const categoria = document.getElementById('categoria-livro').value;
    const ano_publicacao = document.getElementById('ano-livro').value;
    try {
        const response = await fetch(`${API_URL}/livros`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ titulo, autor, categoria, ano_publicacao })
        });
        const result = await response.json();
        if (response.ok) {
            showMessage(result.message, 'success');
            formLivro.reset();
        } else {
            showMessage(result.error || 'Erro ao cadastrar livro.', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor.', 'error');
    }
});

formEmprestimo.addEventListener('submit', async (e) => {
    e.preventDefault();
    const usuario_id = document.getElementById('select-usuario').value;
    const livro_id = document.getElementById('select-livro').value;
    const data_devolucao_prevista = document.getElementById('data-devolucao').value;
    const data_emprestimo = new Date().toISOString().split('T')[0]; // Data de hoje

    try {
        const response = await fetch(`${API_URL}/emprestimos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario_id, livro_id, data_emprestimo, data_devolucao_prevista })
        });
        const result = await response.json();
        if (response.ok) {
            showMessage(result.message, 'success');
            formEmprestimo.reset();
        } else {
            showMessage(result.error || 'Erro ao registrar empréstimo.', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor.', 'error');
    }
});

// Listener para o filtro de status da tabela
filterStatus.addEventListener('change', fetchEmprestimos);

// ----------------------------------------------------
// FUNÇÕES DE AÇÕES NA TABELA
// ----------------------------------------------------

async function updateEmprestimoStatus(id, status) {
    if (confirm('Tem certeza que deseja atualizar o status do empréstimo?')) {
        try {
            const response = await fetch(`${API_URL}/emprestimos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            const result = await response.json();
            if (response.ok) {
                showMessage(result.message, 'success');
                fetchEmprestimos(); // Recarrega a tabela
            } else {
                showMessage(result.error || 'Erro ao atualizar o status.', 'error');
            }
        } catch (error) {
            showMessage('Erro de conexão com o servidor.', 'error');
        }
    }
}

async function deleteEmprestimo(id) {
    if (confirm('Tem certeza que deseja excluir este empréstimo?')) {
        try {
            const response = await fetch(`${API_URL}/emprestimos/${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (response.ok) {
                showMessage(result.message, 'success');
                fetchEmprestimos(); // Recarrega a tabela
            } else {
                showMessage(result.error || 'Erro ao excluir o empréstimo.', 'error');
            }
        } catch (error) {
            showMessage('Erro de conexão com o servidor.', 'error');
        }
    }
}

// Inicializa a aplicação mostrando a primeira view
document.addEventListener('DOMContentLoaded', () => {
    showView('usuarios');
});
