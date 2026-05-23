const pool = require('../config/db');

const registrarEntrega = async (req, res) => {
    // 1. Obtener conexión única para asegurar la transacción completa
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { familia_id, periodo_entrega_id, detalles, observaciones } = req.body;
        const usuario_id = req.usuario.id || req.usuario.id_usuario;
        let periodoId = periodo_entrega_id;

        // id_periodo es obligatorio en la tabla entregas. Si no llega desde el frontend,
        // se usa el periodo mas reciente disponible.
        if (!periodoId) {
            const [periodosRows] = await connection.query(
                'SELECT id_periodo FROM periodos_entrega ORDER BY id_periodo DESC LIMIT 1'
            );
            if (periodosRows.length === 0) {
                throw new Error('No existe un periodo de entrega configurado. Debe crear uno antes de registrar entregas.');
            }
            periodoId = periodosRows[0].id_periodo;
        }

        // --- VALIDACIONES DE NEGOCIO OBLIGATORIAS ---
        // Combinamos la verificación de familia, censo activo y duplicidad en una sola consulta
        const [validationCheck] = await connection.query(`
            SELECT 
                (SELECT id_familia FROM familias WHERE id_familia = ?) AS familia_existe,
                (SELECT id_censo FROM censos WHERE id_familia = ? AND vigente = TRUE LIMIT 1) AS censo_vigente,
                (SELECT id_control FROM control_entrega_familia WHERE id_familia = ? AND id_periodo = ? LIMIT 1) AS ya_recibio
        `, [familia_id, familia_id, familia_id, periodoId]);

        const checks = validationCheck[0];

        if (!checks || !checks.familia_existe) {
            throw new Error('La familia indicada no existe en el sistema.');
        }

        if (!checks.censo_vigente) {
            throw new Error('NO_CENSADA: La familia no cuenta con un censo vigente activo en el sistema. Debe registrar un censo antes de asignar ayudas.');
        }

        if (checks.ya_recibio) {
            throw new Error('DUPLICIDAD_DETECTADA: La familia ya recibió ayuda durante este periodo.');
        }

        // --- REGISTRO DE CABECERAS Y COMPROBANTE ---

        // Generar un número de comprobante único temporal (luego se puede refinar con triggers o secuencias reales)
        const numero_comprobante = `COMP-${Date.now()}-${familia_id}`;

        // Crear la entrega principal
        const [entregaInsert] = await connection.query(
            'INSERT INTO entregas (id_familia, id_usuario_registra, id_periodo, fecha_entrega, observaciones, estado) VALUES (?, ?, ?, NOW(), ?, ?)',
            [familia_id, usuario_id, periodoId, observaciones, 'ENTREGADA']
        );
        const entrega_id = entregaInsert.insertId;

        // Crear Comprobante Digital
        let comprobante_id = null;
        try {
            const [comprobanteInsert] = await connection.query(
                'INSERT INTO comprobantes (id_entrega, codigo_comprobante, fecha_generacion, estado) VALUES (?, ?, NOW(), ?)',
                [entrega_id, numero_comprobante, 'GENERADO']
            );
            comprobante_id = comprobanteInsert.insertId;
        } catch (e) {
            console.log('Error insertando en comprobantes:', e.message);
        }

        // --- PROCESAMIENTO DE DETALLES Y DESCUENTO DE INVENTARIO ---

        if (!detalles || detalles.length === 0) {
            throw new Error('Debe especificar al menos una ayuda para registrar la entrega.');
        }

        const loteIds = detalles.map(d => d.lote_id);

        // 3. Validar existencia de todos los lotes y bloquearlos con FOR UPDATE en una sola consulta
        const [lotesRows] = await connection.query(
            'SELECT id_lote, id_ayuda, numero_lote, estado, cantidad_disponible FROM ayuda_lotes WHERE id_lote IN (?) FOR UPDATE',
            [loteIds]
        );

        const lotesMap = new Map();
        for (const lote of lotesRows) {
            lotesMap.set(Number(lote.id_lote), lote);
        }

        // Validaciones en memoria
        for (const detalle of detalles) {
            const { lote_id, cantidad } = detalle;
            const loteInfo = lotesMap.get(Number(lote_id));

            if (!loteInfo) {
                throw new Error(`INVENTARIO_INSUFICIENTE: El lote con ID ${lote_id} no existe.`);
            }
            
            if (loteInfo.estado !== 'DISPONIBLE') {
                throw new Error(`LOTE_NO_DISPONIBLE: El lote ${loteInfo.numero_lote} no está disponible.`);
            }

            if (Number(loteInfo.cantidad_disponible) < Number(cantidad)) {
                throw new Error(`CANTIDAD_INSUFICIENTE: El lote ${loteInfo.numero_lote} solo tiene ${loteInfo.cantidad_disponible} unidades disponibles, y se intentan entregar ${cantidad}.`);
            }
        }

        // Inserción masiva en entrega_detalles
        const detallesInsertData = detalles.map(d => [
            entrega_id,
            d.lote_id,
            d.cantidad
        ]);

        const [detallesInsert] = await connection.query(
            'INSERT INTO entrega_detalles (id_entrega, id_lote, cantidad) VALUES ?',
            [detallesInsertData]
        );
        const firstInsertId = detallesInsert.insertId;

        // Construir datos para control e inventario en lote
        const controlInsertData = [];
        const movimientosInsertData = [];
        const now = new Date();

        detalles.forEach((detalle, index) => {
            const id_entrega_detalle = firstInsertId + index;
            const { lote_id, cantidad } = detalle;
            const loteInfo = lotesMap.get(Number(lote_id));

            controlInsertData.push([
                familia_id,
                periodoId,
                loteInfo.id_ayuda,
                id_entrega_detalle
            ]);

            movimientosInsertData.push([
                lote_id,
                'SALIDA',
                cantidad,
                'entregas',
                entrega_id,
                `Entrega a familia ID: ${familia_id}`,
                usuario_id,
                now
            ]);
        });

        // Registrar en el control de entregas por familia en lote
        try {
            await connection.query(
                'INSERT IGNORE INTO control_entrega_familia (id_familia, id_periodo, id_ayuda, id_entrega_detalle) VALUES ?',
                [controlInsertData]
            );
        } catch (e) {
            console.log('Error insertando en control_entrega_familia:', e.message);
        }

        // Registrar los movimientos de salida (Trazabilidad) en lote
        try {
            await connection.query(
                'INSERT INTO inventario_movimientos (id_lote, tipo_movimiento, cantidad, referencia_tabla, referencia_id, motivo, id_usuario_registra, fecha_movimiento) VALUES ?',
                [movimientosInsertData]
            );
        } catch (e) {
            console.log('Error insertando en inventario_movimientos:', e.message);
        }

        // Actualizar stock de todos los lotes de forma masiva usando una consulta CASE
        const whensCantidad = detalles.map(d => `WHEN ${Number(d.lote_id)} THEN ${Number(d.cantidad)}`).join(' ');
        const whensEstado = detalles.map(d => `WHEN ${Number(d.lote_id)} THEN (CASE WHEN cantidad_disponible - ${Number(d.cantidad)} <= 0 THEN 'AGOTADO' ELSE estado END)`).join(' ');
        
        const updateQuery = `
            UPDATE ayuda_lotes 
            SET 
                cantidad_disponible = cantidad_disponible - (CASE id_lote ${whensCantidad} ELSE 0 END),
                estado = CASE id_lote ${whensEstado} ELSE estado END
            WHERE id_lote IN (?)
        `;

        await connection.query(updateQuery, [loteIds]);

        // --- COMMIT FINAL ---
        await connection.commit();

        res.status(201).json({
            mensaje: 'Entrega registrada exitosamente',
            entrega_id,
            comprobante: numero_comprobante
        });

    } catch (error) {
        // En caso de cualquier error, revierte ABSOLUTAMENTE TODO.
        await connection.rollback();
        console.error('Error procesando entrega:', error.message);

        // Retornar error descriptivo dependiendo del origen
        const status = error.message.includes('DUPLICIDAD') || error.message.includes('INVENTARIO') || error.message.includes('CANTIDAD') || error.message.includes('LOTE_NO_DISPONIBLE') ? 409 : 400;
        res.status(status).json({ mensaje: error.message || 'Error al procesar la entrega.' });
    } finally {
        connection.release();
    }
};

const getEntregas = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                e.id_entrega as id,
                e.fecha_entrega,
                e.estado,
                e.observaciones,
                f.id_familia,
                f.codigo_familia,
                u.nombre_completo as operador,
                CONCAT('COMP-', e.id_entrega) as numero_comprobante
            FROM entregas e
            JOIN familias f ON e.id_familia = f.id_familia
            JOIN usuarios u ON e.id_usuario_registra = u.id_usuario
            ORDER BY e.fecha_entrega DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error al obtener entregas:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al obtener historial' });
    }
};

module.exports = {
    registrarEntrega,
    getEntregas
};
