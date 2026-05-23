require('dotenv').config();
const pool = require('./config/db');

async function seedCensos() {
    let connection;
    try {
        console.log('Iniciando carga de censos de prueba...');
        connection = await pool.getConnection();

        // 1. Obtener un usuario operador/administrador existente para registrar
        const [usuarios] = await connection.query('SELECT id_usuario FROM usuarios LIMIT 1');
        if (usuarios.length === 0) {
            console.error('No se encontró ningún usuario registrado. Por favor, registre un usuario o corra las migraciones/semillas primero.');
            process.exit(1);
        }
        const idUsuario = usuarios[0].id_usuario;
        console.log(`Usando id_usuario: ${idUsuario} para el registro de censos.`);

        // 2. Obtener familias que no tienen un censo vigente activo
        const [familias] = await connection.query(`
            SELECT f.id_familia, f.codigo_familia 
            FROM familias f
            LEFT JOIN censos c ON f.id_familia = c.id_familia AND c.vigente = TRUE
            WHERE c.id_censo IS NULL
        `);

        console.log(`Familias sin censo vigente encontradas: ${familias.length}`);

        if (familias.length === 0) {
            console.log('Todas las familias ya cuentan con un censo vigente.');
            return;
        }

        // 3. Registrar censos
        let count = 0;
        const fuentes = ['SISBEN A1', 'SISBEN A3', 'Ficha Social Alcaldía', 'Registro Unificado de Damnificados', 'Declaración Juramentada'];
        const observaciones = [
            'Familia en estado de vulnerabilidad extrema, requiere asistencia alimentaria y psicosocial.',
            'Hogar monoparental con menores de edad. Condición socioeconómica baja.',
            'Familia afectada por ola invernal reciente. Reubicados temporalmente.',
            'Ingresos mensuales por debajo del salario mínimo legal. Sin empleo formal.',
            'Población caracterizada y priorizada para entrega de ayudas humanitarias.'
        ];

        for (const fam of familias) {
            const fuente = fuentes[Math.floor(Math.random() * fuentes.length)];
            const obs = observaciones[Math.floor(Math.random() * observaciones.length)];
            
            await connection.query(`
                INSERT INTO censos (id_familia, id_usuario_registra, fuente, observaciones, vigente, fecha_censo) 
                VALUES (?, ?, ?, ?, TRUE, CURDATE())
            `, [fam.id_familia, idUsuario, fuente, obs]);

            count++;
            if (count % 50 === 0) {
                console.log(`${count} censos insertados...`);
            }
        }

        console.log(`¡Semilla de censos completada! Se registraron ${count} nuevos censos.`);
    } catch (error) {
        console.error('Error durante la carga de censos:', error);
    } finally {
        if (connection) connection.release();
        process.exit(0);
    }
}

seedCensos();
