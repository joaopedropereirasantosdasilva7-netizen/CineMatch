
const jwt = require('jsonwebtoken');

function autenticarToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            sucesso: false,
            mensagem: 'Acesso negado. Faça login para continuar.'
        });
    }

    const partes = authHeader.split(' ');

    if (partes.length !== 2 || partes[0] !== 'Bearer') {
        return res.status(401).json({
            sucesso: false,
            mensagem: 'Formato de token inválido.'
        });
    }

    const token = partes[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = {
            id: decoded.id,
            email: decoded.email
        };

        next();
    } catch (erro) {
        return res.status(403).json({
            sucesso: false,
            mensagem: 'Token inválido ou expirado.'
        });
    }
}

module.exports = autenticarToken;
