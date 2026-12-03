const bcrypt = require('bcrypt');
const readline = require('readline');
const db = require('./database');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function redefinirSenha() {
    try {
        const novaSenha = await new Promise((resolve) => {
            rl.question('Digite sua nova senha: ', resolve);
        });

        if (novaSenha.length < 8) {
            console.log('A senha precisa ter pelo menos 8 caracteres.');
            return;
        }

        const senhaHash = await bcrypt.hash(novaSenha, 10);

        const [resultado] = await db.query(
            'UPDATE usuarios SET senha_hash = ? WHERE email = ?',
            [senhaHash, 'joaopedro@gmail.com']
        );

        if (resultado.affectedRows === 0) {
            console.log('Usuário não encontrado.');
        } else {
            console.log('Senha redefinida com sucesso!');
        }
    } catch (erro) {
        console.error('Erro:', erro.message);
    } finally {
        rl.close();
        await db.end();
    }
}

redefinirSenha();