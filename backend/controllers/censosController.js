const pool = require('../config/db');

const getCensos = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.*, f.codigo_familia, 
                   CONCAT(p.nombres, ' ', p.apellidos) AS nombre_representante, 
                   u.nombre_completo as operador_nombre 
            FROM censos c
            JOIN familias f ON c.id_familia = f.id_familia
            LEFT JOIN personas p ON f.id_familia = p.id_familia AND p.es_jefe_hogar = TRUE
            JOIN usuarios u ON c.id_usuario_registra = u.id_usuario
            ORDER BY c.fecha_censo DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener censos' });
    }
};

const createCenso = async (req, res) => {
    try {
        const { familia_id, id_familia, fuente, nivel_vulnerabilidad, observaciones } = req.body;
        const target_familia_id = id_familia || familia_id;
        const target_fuente = fuente || nivel_vulnerabilidad || 'Censo General';
        // El usuario logueado registra el censo
        const usuario_id = req.usuario.id || req.usuario.id_usuario;

        if (!target_familia_id) {
            return res.status(400).json({ mensaje: 'El id de la familia es requerido' });
        }

        // Finalizar censo anterior si existiera para la misma familia
        await pool.query('UPDATE censos SET vigente = FALSE WHERE id_familia = ?', [target_familia_id]);

        const [result] = await pool.query(
            'INSERT INTO censos (id_familia, id_usuario_registra, fuente, observaciones, vigente, fecha_censo) VALUES (?, ?, ?, ?, TRUE, CURDATE())',
            [target_familia_id, usuario_id, target_fuente, observaciones || '']
        );

        res.status(201).json({ mensaje: 'Censo registrado con éxito', id: result.insertId });
    } catch (error) {
        console.error('Error creando censo:', error);
        res.status(500).json({ mensaje: 'Error al registrar censo' });
    }
};

module.exports = {
    getCensos,
    createCenso
};

