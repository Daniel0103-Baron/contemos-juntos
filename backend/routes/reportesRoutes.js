const express = require('express');
const router = express.Router();
const { 
    descargarComprobante, 
    getReporteAuditoria,
    getReporteEntregas,
    getReporteInventario,
    getReporteEstadisticas 
} = require('../controllers/reportesController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.use(verificarToken);

// Solo Operador(2), Admin(1), Auditor(4)
router.get('/comprobantes/:id/pdf', verificarRol([1, 2, 4]), descargarComprobante);

// Solo Admin(1) y Auditor(4)
router.get('/auditoria', verificarRol([1, 4]), getReporteAuditoria);
router.get('/entregas', verificarRol([1, 4]), getReporteEntregas);
router.get('/inventario', verificarRol([1, 4]), getReporteInventario);
router.get('/estadisticas', verificarRol([1, 4]), getReporteEstadisticas);

module.exports = router;
