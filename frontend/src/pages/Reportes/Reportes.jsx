import { useState, useEffect } from 'react';
import { ShieldAlert, Download, Activity, FileText, ClipboardList, Package, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../../services/api';
import '../Familias/Familias.css';
import './Reportes.css';

const Reportes = () => {
    const [activeTab, setActiveTab] = useState('auditoria'); // 'auditoria' | 'entregas' | 'inventario' | 'estadisticas'
    const [auditoria, setAuditoria] = useState([]);
    const [entregas, setEntregas] = useState([]);
    const [inventario, setInventario] = useState([]);
    const [estadisticas, setEstadisticas] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarDatosTab(activeTab);
    }, [activeTab]);

    const cargarDatosTab = async (tab) => {
        setLoading(true);
        try {
            if (tab === 'auditoria') {
                const res = await api.get('/reportes/auditoria');
                setAuditoria(res.data);
            } else if (tab === 'entregas') {
                const res = await api.get('/reportes/entregas');
                setEntregas(res.data);
            } else if (tab === 'inventario') {
                const res = await api.get('/reportes/inventario');
                setInventario(res.data);
            } else if (tab === 'estadisticas') {
                const res = await api.get('/reportes/estadisticas');
                setEstadisticas(res.data);
            }
        } catch (error) {
            console.error(`Error cargando tab ${tab}:`, error);
            toast.error('Error al cargar la información del reporte');
        } finally {
            setLoading(false);
        }
    };

    const getCsvHeadersAndRows = () => {
        let headers = [];
        let rows = [];
        let filename = '';

        if (activeTab === 'auditoria') {
            filename = 'Reporte_Auditoria_Movimientos.csv';
            headers = ['Fecha Movimiento', 'Tipo de Operación', 'Artículo Afectado', 'Cantidad', 'Funcionario Responsable', 'Observaciones'];
            rows = auditoria.map(fila => [
                `"${new Date(fila.fecha_movimiento).toLocaleString()}"`,
                `"${fila.tipo_movimiento}"`,
                `"${fila.nombre_tipo || ''}"`,
                `"${fila.cantidad}"`,
                `"${fila.responsable || ''}"`,
                `"${(fila.observaciones || '').replace(/"/g, '""')}"`
            ]);
        } else if (activeTab === 'entregas') {
            filename = 'Reporte_Entregas_Realizadas.csv';
            headers = ['Fecha Entrega', 'Comprobante', 'Código Familia', 'Jefe de Hogar', 'Artículo / Kit', 'Cantidad', 'Funcionario Responsable', 'Estado'];
            rows = entregas.map(fila => [
                `"${new Date(fila.fecha_entrega).toLocaleString()}"`,
                `"${fila.numero_comprobante}"`,
                `"${fila.codigo_familia}"`,
                `"${fila.jefe_hogar || ''}"`,
                `"${fila.nombre_tipo || ''}"`,
                `"${fila.cantidad}"`,
                `"${fila.responsable || ''}"`,
                `"${fila.estado}"`
            ]);
        } else if (activeTab === 'inventario') {
            filename = 'Reporte_Inventario_Lotes.csv';
            headers = ['Lote', 'Artículo / Kit', 'Cantidad Inicial', 'Cantidad Disponible', 'Estado', 'Fecha Vencimiento', 'Fecha Registro'];
            rows = inventario.map(fila => [
                `"${fila.numero_lote}"`,
                `"${fila.nombre_tipo || ''}"`,
                `"${fila.cantidad_inicial}"`,
                `"${fila.cantidad_disponible}"`,
                `"${fila.estado}"`,
                `"${fila.fecha_vencimiento ? new Date(fila.fecha_vencimiento).toLocaleDateString() : 'N/A'}"`,
                `"${new Date(fila.fecha_registro).toLocaleString()}"`
            ]);
        } else if (activeTab === 'estadisticas' && estadisticas) {
            filename = 'Reporte_Estadisticas.csv';
            headers = ['Categoría', 'Indicador', 'Total / Porcentaje'];
            
            // Resumen general
            rows.push(['Resumen General', 'Total Familias Registradas', estadisticas.resumen?.total_familias || 0]);
            rows.push(['Resumen General', 'Total Censos Vigentes', estadisticas.resumen?.total_censos_vigentes || 0]);
            rows.push(['Resumen General', 'Total Entregas Realizadas', estadisticas.resumen?.total_entregas || 0]);
            rows.push(['Resumen General', 'Total Ayudas Despachadas', estadisticas.resumen?.total_ayudas_entregadas || 0]);
            
            // Sisbén
            estadisticas.sisben.forEach(item => {
                rows.push(['Distribución Sisbén', `Grupo ${item.grupo_sisben}`, item.total]);
            });
            
            // Municipios
            estadisticas.municipios.forEach(item => {
                rows.push(['Distribución por Municipio', item.municipio, item.total]);
            });
        }

        return { headers, rows, filename };
    };

    const exportToCSV = () => {
        const { headers, rows, filename } = getCsvHeadersAndRows();
        if (headers.length === 0 || (rows.length === 0 && activeTab !== 'estadisticas')) {
            return toast.error('No hay datos para exportar');
        }

        const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('download', filename);
        a.click();
        toast.success(`Reporte CSV descargado con éxito`);
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.setTextColor(15, 31, 64);
        
        let title = '';
        let tableColumn = [];
        let tableRows = [];
        
        if (activeTab === 'auditoria') {
            if (!auditoria.length) return toast.error('No hay datos para exportar');
            title = 'Reporte de Auditoría - Movimientos';
            tableColumn = ["Fecha", "Tipo", "Artículo", "Cantidad", "Responsable", "Observaciones"];
            tableRows = auditoria.map(fila => [
                new Date(fila.fecha_movimiento).toLocaleString(),
                fila.tipo_movimiento,
                fila.nombre_tipo || '',
                fila.cantidad + ' UND',
                fila.responsable || '',
                fila.observaciones || '-'
            ]);
        } else if (activeTab === 'entregas') {
            if (!entregas.length) return toast.error('No hay datos para exportar');
            title = 'Reporte de Entregas Realizadas';
            tableColumn = ["Fecha", "Comprobante", "Familia", "Jefe Hogar", "Artículo / Kit", "Cantidad", "Responsable", "Estado"];
            tableRows = entregas.map(fila => [
                new Date(fila.fecha_entrega).toLocaleDateString(),
                fila.numero_comprobante,
                fila.codigo_familia,
                fila.jefe_hogar || '',
                fila.nombre_tipo || '',
                fila.cantidad + ' UND',
                fila.responsable || '',
                fila.estado
            ]);
        } else if (activeTab === 'inventario') {
            if (!inventario.length) return toast.error('No hay datos para exportar');
            title = 'Reporte de Inventario - Lotes';
            tableColumn = ["Lote", "Artículo / Kit", "Cant. Inicial", "Cant. Disponible", "Estado", "Vencimiento"];
            tableRows = inventario.map(fila => [
                fila.numero_lote,
                fila.nombre_tipo || '',
                fila.cantidad_inicial + ' UND',
                fila.cantidad_disponible + ' UND',
                fila.estado,
                fila.fecha_vencimiento ? new Date(fila.fecha_vencimiento).toLocaleDateString() : 'N/A'
            ]);
        } else if (activeTab === 'estadisticas' && estadisticas) {
            title = 'Reporte Estadístico y Demográfico';
        }

        doc.text(title, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100, 100, 100);
        doc.text(`Generado el: ${new Date().toLocaleString()}`, 14, 30);

        if (activeTab !== 'estadisticas') {
            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 40,
                theme: 'grid',
                headStyles: { fillColor: [15, 31, 64], textColor: 255 },
                styles: { fontSize: 9, cellPadding: 4 },
                alternateRowStyles: { fillColor: [248, 250, 252] }
            });
        } else if (estadisticas) {
            // Render general overview table
            doc.setFontSize(14);
            doc.setTextColor(15, 31, 64);
            doc.text('Resumen General de Operaciones', 14, 42);
            
            autoTable(doc, {
                head: [['Métrica / Indicador', 'Valor']],
                body: [
                    ['Total Familias Registradas', (estadisticas.resumen?.total_familias || 0).toString()],
                    ['Total Censos Socioeconómicos Vigentes', (estadisticas.resumen?.total_censos_vigentes || 0).toString()],
                    ['Total Entregas Realizadas', (estadisticas.resumen?.total_entregas || 0).toString()],
                    ['Total Ayudas / Kits Despachados', (estadisticas.resumen?.total_ayudas_entregadas || 0).toString()]
                ],
                startY: 47,
                theme: 'striped',
                headStyles: { fillColor: [15, 31, 64], textColor: 255 },
                styles: { fontSize: 10 }
            });

            // Render Sisben breakdown table
            doc.text('Distribución por Grupo Sisbén', 14, doc.lastAutoTable.finalY + 15);
            autoTable(doc, {
                head: [['Grupo Sisbén', 'Cantidad de Familias']],
                body: estadisticas.sisben.map(item => [item.grupo_sisben, item.total.toString()]),
                startY: doc.lastAutoTable.finalY + 20,
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229], textColor: 255 },
                styles: { fontSize: 10 }
            });

            // Render Municipio breakdown table
            doc.text('Distribución por Municipio', 14, doc.lastAutoTable.finalY + 15);
            autoTable(doc, {
                head: [['Municipio', 'Cantidad de Familias']],
                body: estadisticas.municipios.map(item => [item.municipio, item.total.toString()]),
                startY: doc.lastAutoTable.finalY + 20,
                theme: 'grid',
                headStyles: { fillColor: [13, 148, 136], textColor: 255 },
                styles: { fontSize: 10 }
            });
        }

        doc.save(`${title.replace(/ /g, '_')}.pdf`);
        toast.success('Reporte PDF descargado');
    };

    return (
        <div className="module-container">
            <div className="welcome-banner reportes-banner">
                <h2 className="welcome-title">Auditoría y Reportes</h2>
                <p className="welcome-subtitle">Historial inmutable de movimientos e indicadores del sistema para entes de control.</p>
            </div>
            
            <div className="module-header reportes-header">
                {/* Pestañas de Navegación */}
                <div className="tabs-container" style={{ margin: 0 }}>
                    <button
                        className={`tab-button ${activeTab === 'auditoria' ? 'active' : ''}`}
                        onClick={() => setActiveTab('auditoria')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ShieldAlert size={16} /> Bitácora Auditoría
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'entregas' ? 'active' : ''}`}
                        onClick={() => setActiveTab('entregas')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ClipboardList size={16} /> Reporte Entregas
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'inventario' ? 'active' : ''}`}
                        onClick={() => setActiveTab('inventario')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Package size={16} /> Reporte Inventario
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'estadisticas' ? 'active' : ''}`}
                        onClick={() => setActiveTab('estadisticas')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <BarChart3 size={16} /> Estadísticas y Censo
                    </button>
                </div>

                <div className="header-actions" style={{ marginLeft: 'auto' }}>
                    <button className="btn btn-primary" onClick={exportToCSV} disabled={loading}>
                        <Download size={18} /> Exportar a Excel
                    </button>
                    <button className="btn btn-secondary btn-pdf" onClick={exportToPDF} disabled={loading}>
                        <FileText size={18} /> Exportar a PDF
                    </button>
                </div>
            </div>

            {activeTab === 'estadisticas' ? (
                loading ? (
                    <div className="loading-state">Cargando estadísticas y censo...</div>
                ) : (
                    estadisticas && (
                        <div className="stats-dashboard" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '1.5rem' }}>
                            {/* Tarjetas resumen */}
                            <div className="stats-grid reportes-stats" style={{ margin: 0 }}>
                                <div className="stat-card">
                                    <div className="stat-icon bg-blue-light"><Activity /></div>
                                    <div className="stat-details">
                                        <h3>Familias</h3>
                                        <p className="stat-number">{estadisticas.resumen?.total_familias || 0}</p>
                                        <span className="stat-trend neutral">Familias en base de datos</span>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon bg-green-light"><ShieldAlert /></div>
                                    <div className="stat-details">
                                        <h3>Censos Activos</h3>
                                        <p className="stat-number">{estadisticas.resumen?.total_censos_vigentes || 0}</p>
                                        <span className="stat-trend positive">Censos vigentes</span>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon bg-orange-light"><ClipboardList /></div>
                                    <div className="stat-details">
                                        <h3>Entregas</h3>
                                        <p className="stat-number">{estadisticas.resumen?.total_entregas || 0}</p>
                                        <span className="stat-trend neutral">Despachos realizados</span>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon bg-teal-light"><Package /></div>
                                    <div className="stat-details">
                                        <h3>Ayudas Entregadas</h3>
                                        <p className="stat-number">{estadisticas.resumen?.total_ayudas_entregadas || 0}</p>
                                        <span className="stat-trend positive">Unidades / Kits entregados</span>
                                    </div>
                                </div>
                            </div>

                            {/* Detalle por Sisbén y Municipios en dos columnas */}
                            <div className="charts-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div className="card table-container" style={{ margin: 0, padding: '1.5rem' }}>
                                    <h4 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Familias por Clasificación Sisbén</h4>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Grupo Sisbén</th>
                                                <th>Total Familias</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {estadisticas.sisben.map(item => (
                                                <tr key={item.grupo_sisben}>
                                                    <td className="fw-semibold">Grupo {item.grupo_sisben}</td>
                                                    <td>{item.total}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="card table-container" style={{ margin: 0, padding: '1.5rem' }}>
                                    <h4 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Familias por Municipio</h4>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Municipio</th>
                                                <th>Total Familias</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {estadisticas.municipios.map(item => (
                                                <tr key={item.municipio}>
                                                    <td className="fw-semibold">{item.municipio}</td>
                                                    <td>{item.total}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )
                )
            ) : (
                <div className="card table-container" style={{ marginTop: '1.5rem' }}>
                    {loading ? (
                        <div className="loading-state">Cargando reporte seleccionado...</div>
                    ) : (
                        <table className="data-table">
                            {activeTab === 'auditoria' && (
                                <>
                                    <thead>
                                        <tr>
                                            <th>Fecha Movimiento</th>
                                            <th>Tipo de Operación</th>
                                            <th>Artículo Afectado</th>
                                            <th>Cantidad</th>
                                            <th>Funcionario Responsable</th>
                                            <th>Observaciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {auditoria.length > 0 ? (
                                            auditoria.map(a => (
                                                <tr key={a.id}>
                                                    <td>{new Date(a.fecha_movimiento).toLocaleString()}</td>
                                                    <td>
                                                        <span className={`badge ${a.tipo_movimiento === 'INGRESO' ? 'badge-success' : 'badge-warning'}`}>
                                                            {a.tipo_movimiento}
                                                        </span>
                                                    </td>
                                                    <td className="fw-semibold">{a.nombre_tipo}</td>
                                                    <td>{a.cantidad} UND</td>
                                                    <td>{a.responsable}</td>
                                                    <td className="observaciones-cell" title={a.observaciones}>
                                                        {a.observaciones || '-'}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="empty-state">No existen registros de auditoría.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </>
                            )}

                            {activeTab === 'entregas' && (
                                <>
                                    <thead>
                                        <tr>
                                            <th>Fecha Entrega</th>
                                            <th>Comprobante</th>
                                            <th>Código Familia</th>
                                            <th>Jefe de Hogar</th>
                                            <th>Artículo / Kit</th>
                                            <th>Cantidad</th>
                                            <th>Funcionario Responsable</th>
                                            <th>Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {entregas.length > 0 ? (
                                            entregas.map(e => (
                                                <tr key={e.id}>
                                                    <td>{new Date(e.fecha_entrega).toLocaleString()}</td>
                                                    <td className="fw-semibold">{e.numero_comprobante}</td>
                                                    <td>{e.codigo_familia}</td>
                                                    <td>{e.jefe_hogar || 'N/A'}</td>
                                                    <td>{e.nombre_tipo}</td>
                                                    <td>{e.cantidad} UND</td>
                                                    <td>{e.responsable}</td>
                                                    <td>
                                                        <span className="badge badge-success">{e.estado}</span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="8" className="empty-state">No existen registros de entregas.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </>
                            )}

                            {activeTab === 'inventario' && (
                                <>
                                    <thead>
                                        <tr>
                                            <th>Lote</th>
                                            <th>Artículo / Kit</th>
                                            <th>Cantidad Inicial</th>
                                            <th>Cantidad Disponible</th>
                                            <th>Estado</th>
                                            <th>Fecha Vencimiento</th>
                                            <th>Fecha Registro</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {inventario.length > 0 ? (
                                            inventario.map(i => (
                                                <tr key={i.id}>
                                                    <td className="fw-semibold">{i.numero_lote}</td>
                                                    <td>{i.nombre_tipo}</td>
                                                    <td>{i.cantidad_inicial} UND</td>
                                                    <td>{i.cantidad_disponible} UND</td>
                                                    <td>
                                                        <span className={`badge ${i.estado === 'DISPONIBLE' ? 'badge-success' : i.estado === 'AGOTADO' ? 'badge-error' : 'badge-warning'}`}>
                                                            {i.estado}
                                                        </span>
                                                    </td>
                                                    <td>{i.fecha_vencimiento ? new Date(i.fecha_vencimiento).toLocaleDateString() : 'N/A'}</td>
                                                    <td>{new Date(i.fecha_registro).toLocaleString()}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="empty-state">No existen registros de lotes de inventario.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </>
                            )}
                        </table>
                    )}
                </div>
            )}
        </div>
    );
};

export default Reportes;
