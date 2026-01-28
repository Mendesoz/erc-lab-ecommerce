require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(cors());

// 1. BANCO DE DADOS
const pool = new Pool({
    user: process.env.PG_USER,         
    host: process.env.PG_HOST,
    database: process.env.PG_DATABASE, 
    password: process.env.PG_PASSWORD, 
    port: process.env.PG_PORT,
});

const JWT_SECRET = process.env.JWT_SECRET;

// 2. E-MAIL
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// MIDDLEWARE AUTH
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
}

// ==================================================================
// ROTAS DE AUTENTICAÇÃO
// ==================================================================

app.post('/api/auth/otp-request', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email obrigatório' });
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    try {
        await pool.query('DELETE FROM codigos_acesso WHERE email = $1', [email]);
        await pool.query('INSERT INTO codigos_acesso (email, codigo) VALUES ($1, $2)', [email, codigo]);

        // Tenta enviar email, se falhar, avisa no console
        try {
            await transporter.sendMail({
                from: `"ERC Creative Lab" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: 'Seu Código de Acesso 🔐',
                html: `<h1>${codigo}</h1>`
            });
            console.log(`✅ E-mail enviado para ${email}`);
        } catch (mailError) {
            console.log("⚠️ Erro no envio de e-mail (Login via Terminal):");
            console.log(`🔑 CÓDIGO PARA ${email}: ${codigo}`);
        }
        
        res.json({ message: 'Código gerado.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro no servidor.' });
    }
});

app.post('/api/auth/otp-verify', async (req, res) => {
    const { email, code } = req.body;

    try {
        const result = await pool.query('SELECT * FROM codigos_acesso WHERE email = $1', [email]);
        const registro = result.rows[0];

        if (!registro) return res.status(400).json({ error: 'Nenhum código solicitado.' });
        if (registro.codigo !== code) return res.status(400).json({ error: 'Código incorreto!' });

        let userRes = await pool.query('SELECT * FROM cliente WHERE email = $1', [email]);
        let user = userRes.rows[0];

        if (!user) {
            const newUser = await pool.query(
                'INSERT INTO cliente (nome, email, is_admin) VALUES ($1, $2, $3) RETURNING *',
                ['Cliente Novo', email, false]
            );
            user = newUser.rows[0];
        }

        // Deleta o código usado
        await pool.query('DELETE FROM codigos_acesso WHERE email = $1', [email]);

        // Gera Token
        const token = jwt.sign({ cliente_id: user.cliente_id, email: user.email, isAdmin: user.is_admin }, JWT_SECRET);
        
        // --- A CORREÇÃO MÁGICA ---
        // Aqui a gente manda o user de volta COM o campo isAdmin traduzido
        res.json({ 
            token, 
            user: {
                ...user,
                isAdmin: user.is_admin // O Frontend espera 'isAdmin', o banco tem 'is_admin'
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao validar login.' });
    }
});

// ==================================================================
// ROTAS DE PRODUTOS E CARRINHO
// ==================================================================

app.get('/products', async (req, res) => {
    try { const r = await pool.query('SELECT * FROM produto'); res.json(r.rows); } 
    catch (e) { res.status(500).json({error: e.message}); }
});

app.get('/products/:id', async (req, res) => {
    try { 
        const r = await pool.query('SELECT * FROM produto WHERE produto_id = $1', [req.params.id]);
        if(r.rows.length === 0) return res.status(404).json({error: 'Not found'});
        res.json(r.rows[0]);
    } catch (e) { res.status(500).json({error: e.message}); }
});

app.post('/products', authenticateToken, async (req, res) => {
    if (!req.user.isAdmin) return res.sendStatus(403);
    const { nome, preco, descricao, categoria, imagem_url, estoque } = req.body;
    try {
        const r = await pool.query(`INSERT INTO produto (nome, preco, descricao, categoria, imagem_url, estoque) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`, [nome, preco, descricao, categoria, imagem_url, estoque]);
        res.json(r.rows[0]);
    } catch (e) { res.status(500).json({error: e.message}); }
});

app.get('/cart', authenticateToken, async (req, res) => {
    try {
        const r = await pool.query(`SELECT ci.carrinho_item_id, ci.quantidade, ci.tamanho, p.produto_id, p.nome, p.preco, p.imagem_url FROM carrinho_item ci JOIN produto p ON ci.produto_id = p.produto_id WHERE ci.cliente_id = $1`, [req.user.cliente_id]);
        res.json(r.rows);
    } catch (e) { res.status(500).json({error: "Erro cart"}); }
});

app.post('/cart/add', authenticateToken, async (req, res) => {
    const { produto_id, quantidade, tamanho } = req.body;
    const cid = req.user.cliente_id;
    try {
        let cRes = await pool.query('SELECT carrinho_id FROM carrinho WHERE cliente_id = $1', [cid]);
        let cartId = cRes.rows.length ? cRes.rows[0].carrinho_id : (await pool.query('INSERT INTO carrinho (cliente_id) VALUES ($1) RETURNING carrinho_id', [cid])).rows[0].carrinho_id;
        await pool.query(`INSERT INTO carrinho_item (carrinho_id, produto_id, quantidade, tamanho, cliente_id) VALUES ($1, $2, $3, $4, $5)`, [cartId, produto_id, quantidade, tamanho, cid]);
        res.sendStatus(200);
    } catch (e) { res.status(500).json({error: "Erro add"}); }
});

app.post('/checkout', authenticateToken, async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const items = (await client.query(`SELECT ci.*, p.preco, p.nome FROM carrinho_item ci JOIN produto p ON ci.produto_id = p.produto_id WHERE ci.cliente_id = $1`, [req.user.cliente_id])).rows;
        if (items.length === 0) throw new Error('Carrinho vazio');
        
        let total = items.reduce((acc, item) => acc + (parseFloat(item.preco) * item.quantidade), 0);
        const pedId = (await client.query(`INSERT INTO pedido (cliente_id, data_pedido, status_pedido, valor_total, frete_valor) VALUES ($1, NOW(), 'Pendente', $2, 0) RETURNING pedido_id`, [req.user.cliente_id, total])).rows[0].pedido_id;

        for (const item of items) {
            await client.query(`INSERT INTO itens_pedido (pedido_id, variacao_id, quantidade, preco_unitario_vendido) VALUES ($1, $2, $3, $4)`, [pedId, item.produto_id, item.quantidade, item.preco]);
            await client.query(`UPDATE produto SET estoque = estoque - $1 WHERE produto_id = $2`, [item.quantidade, item.produto_id]);
        }
        await client.query('DELETE FROM carrinho_item WHERE cliente_id = $1', [req.user.cliente_id]);
        await client.query('COMMIT');
        res.json({ success: true, pedido_id: pedId });
    } catch (e) { await client.query('ROLLBACK'); res.status(500).json({ error: e.message }); } finally { client.release(); }
});

app.get('/my-orders', authenticateToken, async (req, res) => {
    try { res.json((await pool.query('SELECT * FROM pedido WHERE cliente_id = $1 ORDER BY data_pedido DESC', [req.user.cliente_id])).rows); }
    catch (e) { res.status(500).json({error: "Erro orders"}); }
});

// ==================================================================
// ROTAS DO LOOKBOOK (Movidas para ANTES do app.listen)
// ==================================================================

app.get('/lookbook', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM lookbook ORDER BY ordem ASC, id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erro ao buscar lookbook" });
    }
});

app.post('/lookbook', async (req, res) => {
    const { imagem_url, tamanho_grid, ordem } = req.body;
    try {
        const newLook = await pool.query(
            'INSERT INTO lookbook (imagem_url, tamanho_grid, ordem) VALUES ($1, $2, $3) RETURNING *',
            [imagem_url, tamanho_grid || 'pequeno', ordem || 0] 
        );
        res.json(newLook.rows[0]);
    } catch (err) {
        console.error("Erro ao inserir no banco:", err);
        res.status(500).json({ error: "Erro ao salvar no lookbook" });
    }
});

app.delete('/lookbook/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM lookbook WHERE id = $1', [id]);
        res.json({ message: "Foto deletada" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erro ao deletar" });
    }
});

// ==================================================================
// INICIALIZAÇÃO
// ==================================================================
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => { console.log(`🚀 Server SEGURO rodando na porta ${PORT}`); });