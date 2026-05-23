import { useState, useEffect, useContext } from 'react';
import { Search, Plus, Eye, Edit, X, ClipboardCheck, Calendar, ShieldAlert, Upload, Download } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import * as XLSX from 'xlsx';
import './Familias.css';

const INITIAL_FORM_DATA = {
    codigo_familia: '',
    direccion: '',
    barrio: '',
    municipio: '',
    departamento: '',
    telefono_contacto: '',
    numero_integrantes: 1,
    grupo_sisben: '',
    observaciones: '',
    cabeza_nombres: '',
    cabeza_apellidos: '',
    cabeza_documento: ''
};

const Familias = () => {
    const { usuario } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('familias'); // 'familias' | 'censos'
    const [familias, setFamilias] = useState([]);
    const [censos, setCensos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [busquedaCensos, setBusquedaCensos] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingCensos, setLoadingCensos] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    
    // Modal states for Family
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const [modalMode, setModalMode] = useState('create');
    const [selectedFamiliaId, setSelectedFamiliaId] = useState(null);

    // Modal states for Censo
    const [showCensoModal, setShowCensoModal] = useState(false);
    const [censoFormData, setCensoFormData] = useState({
        id_familia: '',
        codigo_familia: '',
        fuente: '',
        observaciones: ''
    });

    // Modal states for Bulk Upload Excel
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [parsedData, setParsedData] = useState([]);
    const [errorExcel, setErrorExcel] = useState('');
    const [bulkSubmitting, setBulkSubmitting] = useState(false);

    useEffect(() => {
        cargarFamilias();
        cargarCensos();
    }, []);

    const cargarFamilias = async () => {
        setLoading(true);
        try {
            const res = await api.get('/familias');
            setFamilias(res.data);
        } catch (error) {
            console.error('Error cargando familias:', error);
        } finally {
            setLoading(false);
        }
    };

    const cargarCensos = async () => {
        setLoadingCensos(true);
        try {
            const res = await api.get('/censos');
            setCensos(res.data);
        } catch (error) {
            console.error('Error cargando censos:', error);
        } finally {
            setLoadingCensos(false);
        }
    };

    const mapFamiliaToFormData = (familia) => ({
        codigo_familia: familia.codigo_familia || '',
        direccion: familia.direccion || '',
        barrio: familia.barrio || '',
        municipio: familia.municipio || '',
        departamento: familia.departamento || '',
        telefono_contacto: familia.telefono_contacto || '',
        numero_integrantes: Number(familia.numero_integrantes) || 1,
        grupo_sisben: familia.grupo_sisben || '',
        observaciones: familia.observaciones || ''
    });

    const abrirModalNuevaFamilia = () => {
        setModalMode('create');
        setSelectedFamiliaId(null);
        setFormData(INITIAL_FORM_DATA);
        setShowModal(true);
    };

    const abrirModalFamilia = async (idFamilia, mode) => {
        try {
            const res = await api.get(`/familias/${idFamilia}`);
            setFormData(mapFamiliaToFormData(res.data));
            setSelectedFamiliaId(idFamilia);
            setModalMode(mode);
            setShowModal(true);
        } catch (error) {
            console.error('Error cargando familia:', error);
            toast.error(error.response?.data?.mensaje || 'Error al cargar los datos de la familia');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (modalMode === 'edit' && selectedFamiliaId) {
                await api.put(`/familias/${selectedFamiliaId}`, formData);
                toast.success('Familia actualizada correctamente');
            } else {
                await api.post('/familias', formData);
                toast.success('Familia registrada exitosamente');
            }

            setShowModal(false);
            setFormData(INITIAL_FORM_DATA);
            setSelectedFamiliaId(null);
            setModalMode('create');
            cargarFamilias();
        } catch (error) {
            console.error('Error:', error);
            toast.error(error.response?.data?.mensaje || 'Error al guardar la familia');
        } finally {
            setSubmitting(false);
        }
    };

    // Registrar Censo Modal trigger & submission
    const abrirModalCenso = (familia) => {
        setCensoFormData({
            id_familia: familia.id_familia,
            codigo_familia: familia.codigo_familia,
            fuente: '',
            observaciones: ''
        });
        setShowCensoModal(true);
    };

    const handleCensoSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/censos', {
                id_familia: censoFormData.id_familia,
                fuente: censoFormData.fuente,
                observaciones: censoFormData.observaciones
            });
            toast.success('Censo registrado exitosamente para la familia ' + censoFormData.codigo_familia);
            setShowCensoModal(false);
            cargarCensos();
            cargarFamilias();
        } catch (error) {
            console.error('Error registrando censo:', error);
            toast.error(error.response?.data?.mensaje || 'Error al registrar el censo');
        } finally {
            setSubmitting(false);
        }
    };

    // Excel Carga Masiva Logic
    const downloadTemplate = () => {
        const headers = [
            'cabeza_documento',
            'cabeza_nombres',
            'cabeza_apellidos',
            'direccion',
            'barrio',
            'municipio',
            'departamento',
            'telefono_contacto',
            'numero_integrantes',
            'grupo_sisben',
            'observaciones'
        ];
        const sampleData = [
            {
                cabeza_documento: '1023456789',
                cabeza_nombres: 'Daniel',
                cabeza_apellidos: 'Baron',
                direccion: 'Calle 123 # 45-67',
                barrio: 'Villa Cielo',
                municipio: 'Montería',
                departamento: 'Córdoba',
                telefono_contacto: '3001234567',
                numero_integrantes: 4,
                grupo_sisben: 'A1',
                observaciones: 'Población vulnerable por inundación'
            }
        ];
        const worksheet = XLSX.utils.json_to_sheet(sampleData, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Plantilla Familias');
        XLSX.writeFile(workbook, 'plantilla_carga_familias.xlsx');
        toast.success('Plantilla descargada con éxito');
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const data = evt.target.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);
                
                if (jsonData.length === 0) {
                    setErrorExcel('El archivo de Excel no contiene registros.');
                    setParsedData([]);
                    return;
                }

                // Validar columnas y tipos de datos en el cliente
                const validatedRows = jsonData.map((row, idx) => {
                    const errors = [];
                    if (!row.direccion) errors.push('Dirección es requerida');
                    if (!row.cabeza_documento) errors.push('Cédula del jefe es requerida');
                    else if (!/^[0-9]{6,11}$/.test(String(row.cabeza_documento).trim())) {
                        errors.push('Cédula debe ser un número de 6 a 11 dígitos');
                    }
                    if (!row.cabeza_nombres) errors.push('Nombres del jefe son requeridos');
                    if (!row.cabeza_apellidos) errors.push('Apellidos del jefe son requeridos');
                    if (!row.grupo_sisben) errors.push('Grupo Sisbén es requerido');
                    
                    const numIntegrantes = Number(row.numero_integrantes);
                    if (isNaN(numIntegrantes) || numIntegrantes < 1) {
                        errors.push('Integrantes debe ser un número mayor o igual a 1');
                    }
                    
                    return {
                        ...row,
                        _index: idx + 2, // Fila en el Excel (headers ocupan la fila 1)
                        _errors: errors
                    };
                });
                
                setParsedData(validatedRows);
                setErrorExcel('');
            } catch (error) {
                console.error('Error al leer el archivo de Excel:', error);
                setErrorExcel('Error al procesar el archivo Excel. Asegúrese de que es un archivo .xlsx válido.');
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleBulkSubmit = async (e) => {
        e.preventDefault();
        
        const totalErrors = parsedData.reduce((acc, row) => acc + row._errors.length, 0);
        if (totalErrors > 0) {
            toast.error('Corrige los errores en el archivo Excel antes de continuar.');
            return;
        }

        if (parsedData.length === 0) {
            toast.error('No hay datos válidos para subir.');
            return;
        }

        setBulkSubmitting(true);
        try {
            // Normalizar antes de enviar
            const familiasToSend = parsedData.map(({ _index, _errors, ...fam }) => ({
                direccion: String(fam.direccion),
                barrio: fam.barrio ? String(fam.barrio) : null,
                municipio: fam.municipio ? String(fam.municipio) : null,
                departamento: fam.departamento ? String(fam.departamento) : null,
                telefono_contacto: fam.telefono_contacto ? String(fam.telefono_contacto) : null,
                numero_integrantes: Number(fam.numero_integrantes),
                grupo_sisben: String(fam.grupo_sisben),
                observaciones: fam.observaciones ? String(fam.observaciones) : null,
                cabeza_nombres: String(fam.cabeza_nombres),
                cabeza_apellidos: String(fam.cabeza_apellidos),
                cabeza_documento: String(fam.cabeza_documento)
            }));

            const res = await api.post('/familias/bulk', { familias: familiasToSend });
            toast.success(res.data.mensaje || 'Familias importadas con éxito');
            setShowBulkModal(false);
            setParsedData([]);
            cargarFamilias();
            cargarCensos();
        } catch (error) {
            console.error('Error al realizar carga masiva:', error);
            toast.error(error.response?.data?.mensaje || 'Error al procesar la importación masiva');
        } finally {
            setBulkSubmitting(false);
        }
    };

    const familiasFiltradas = familias.filter(f =>
        f.codigo_familia?.toLowerCase().includes(busqueda.toLowerCase()) ||
        f.direccion?.toLowerCase().includes(busqueda.toLowerCase()) ||
        f.barrio?.toLowerCase().includes(busqueda.toLowerCase()) ||
        (f.cabeza_nombres && `${f.cabeza_nombres} ${f.cabeza_apellidos}`).toLowerCase().includes(busqueda.toLowerCase())
    );

    const censosFiltrados = censos.filter(c =>
        c.codigo_familia?.toLowerCase().includes(busquedaCensos.toLowerCase()) ||
        c.nombre_representante?.toLowerCase().includes(busquedaCensos.toLowerCase()) ||
        c.fuente?.toLowerCase().includes(busquedaCensos.toLowerCase()) ||
        c.operador_nombre?.toLowerCase().includes(busquedaCensos.toLowerCase())
    );

    const isViewMode = modalMode === 'view';
    const isEditMode = modalMode === 'edit';

    const modalTitle = isViewMode
        ? 'Detalle de Familia'
        : isEditMode
            ? 'Editar Familia'
            : 'Nueva Familia';

    return (
        <div className="module-container">
            <div className="module-header">
                <div>
                    <h2>Familias y Censos</h2>
                    <p>Gestione la población censada y habilite la entrega controlada de ayudas humanitarias.</p>
                </div>
                {activeTab === 'familias' && (
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        {usuario?.rol_id === 1 && (
                            <button className="btn btn-secondary" onClick={() => { setParsedData([]); setErrorExcel(''); setShowBulkModal(true); }}>
                                <Upload size={18} /> Importar desde Excel
                            </button>
                        )}
                        <button className="btn btn-primary" onClick={abrirModalNuevaFamilia}>
                            <Plus size={18} /> Nueva Familia
                        </button>
                    </div>
                )}
            </div>

            {/* Pestañas de Navegación */}
            <div className="tabs-container">
                <button
                    className={`tab-button ${activeTab === 'familias' ? 'active' : ''}`}
                    onClick={() => setActiveTab('familias')}
                >
                    Familias Registradas
                </button>
                <button
                    className={`tab-button ${activeTab === 'censos' ? 'active' : ''}`}
                    onClick={() => setActiveTab('censos')}
                >
                    Historial de Censos
                </button>
            </div>

            {activeTab === 'familias' ? (
                <>
                    <div className="card toolbar">
                        <div className="search-bar">
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                placeholder="Buscar familia por código, jefe o dirección..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                className="form-control"
                            />
                        </div>
                    </div>

                    <div className="card table-container">
                        {loading ? (
                            <div className="loading-state">
                                <div className="spinner" style={{ width: '24px', height: '24px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', margin: '0 auto 1rem auto' }}></div>
                                Cargando familias...
                            </div>
                        ) : (
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Jefe de Hogar</th>
                                        <th>Sisbén</th>
                                        <th>N° Integrantes</th>
                                        <th>Dirección</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {familiasFiltradas.length > 0 ? (
                                        familiasFiltradas.map(f => (
                                            <tr key={f.id_familia}>
                                                <td className="fw-semibold">{f.codigo_familia}</td>
                                                <td>{f.cabeza_nombres ? `${f.cabeza_nombres} ${f.cabeza_apellidos || ''}` : 'Sin asignar'}</td>
                                                <td><span className="badge badge-info">{f.grupo_sisben || 'N/A'}</span></td>
                                                <td>{f.numero_integrantes}</td>
                                                <td>{f.direccion}</td>
                                                <td>
                                                    <span className="badge badge-success">{f.estado || 'ACTIVA'}</span>
                                                </td>
                                                <td>
                                                    <div className="table-actions">
                                                        <button
                                                            className="btn-icon text-primary"
                                                            title="Ver Detalle"
                                                            onClick={() => abrirModalFamilia(f.id_familia, 'view')}
                                                        >
                                                            <Eye size={18} />
                                                        </button>
                                                        <button
                                                            className="btn-icon text-info"
                                                            title="Editar"
                                                            onClick={() => abrirModalFamilia(f.id_familia, 'edit')}
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            className="btn-icon"
                                                            style={{ color: 'var(--secondary)' }}
                                                            title="Registrar Censo"
                                                            onClick={() => abrirModalCenso(f)}
                                                        >
                                                            <ClipboardCheck size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="empty-state">No se encontraron familias.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            ) : (
                <>
                    <div className="card toolbar">
                        <div className="search-bar">
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                placeholder="Buscar censo por código, representante o fuente..."
                                value={busquedaCensos}
                                onChange={(e) => setBusquedaCensos(e.target.value)}
                                className="form-control"
                            />
                        </div>
                    </div>

                    <div className="card table-container">
                        {loadingCensos ? (
                            <div className="loading-state">
                                <div className="spinner" style={{ width: '24px', height: '24px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', margin: '0 auto 1rem auto' }}></div>
                                Cargando historial de censos...
                            </div>
                        ) : (
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Código Fam.</th>
                                        <th>Representante</th>
                                        <th>Fecha Censo</th>
                                        <th>Fuente / Vuln.</th>
                                        <th>Operador Registra</th>
                                        <th>Estado</th>
                                        <th>Observaciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {censosFiltrados.length > 0 ? (
                                        censosFiltrados.map(c => (
                                            <tr key={c.id_censo}>
                                                <td className="fw-semibold">{c.codigo_familia}</td>
                                                <td>{c.nombre_representante || 'N/A'}</td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                        <Calendar size={14} className="text-muted" />
                                                        {new Date(c.fecha_censo).toLocaleDateString('es-ES')}
                                                    </div>
                                                </td>
                                                <td><span className="badge badge-info">{c.fuente || 'Censo Ficha'}</span></td>
                                                <td>{c.operador_nombre || 'Operador'}</td>
                                                <td>
                                                    <span className={`badge ${c.vigente ? 'badge-success' : 'badge-danger'}`}>
                                                        {c.vigente ? 'Vigente' : 'Inactivo'}
                                                    </span>
                                                </td>
                                                <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.observaciones}>
                                                    {c.observaciones || 'Sin observaciones'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="empty-state">No hay censos registrados.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            )}

            {/* Modal Nueva/Editar/Ver Familia */}
            {showModal && (
                <div className="modal-overlay" onClick={() => !submitting && setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{modalTitle}</h3>
                            <button className="btn-close-modal" disabled={submitting} onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-row">
                                    {(isEditMode || isViewMode) ? (
                                        <div className="form-group">
                                            <label className="form-label">Código de Familia</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.codigo_familia}
                                                disabled={true}
                                            />
                                        </div>
                                    ) : (
                                        <div className="form-group">
                                            <label className="form-label">Código de Familia</label>
                                            <input
                                                type="text"
                                                name="codigo_familia"
                                                className="form-control"
                                                placeholder="Generado automáticamente"
                                                value={formData.codigo_familia}
                                                onChange={(e) => setFormData({...formData, codigo_familia: e.target.value})}
                                                disabled={submitting}
                                            />
                                        </div>
                                    )}
                                    <div className="form-group">
                                        <label className="form-label">Número de Integrantes *</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            required
                                            min="1"
                                            value={formData.numero_integrantes}
                                            onChange={(e) => setFormData({...formData, numero_integrantes: Number(e.target.value) || 1})}
                                            disabled={isViewMode || submitting}
                                        />
                                    </div>
                                </div>

                                {!isEditMode && !isViewMode && (
                                    <>
                                        <h4 style={{ marginTop: '1.25rem', marginBottom: '0.75rem', fontSize: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                                            Datos del Jefe de Hogar
                                        </h4>
                                        <div className="form-group">
                                            <label className="form-label">Número de Cédula *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                required
                                                pattern="[0-9]{6,11}"
                                                placeholder="Ej: 1023456789"
                                                title="La cédula debe tener entre 6 y 11 números"
                                                value={formData.cabeza_documento}
                                                disabled={submitting}
                                                onChange={(e) => {
                                                    const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
                                                    setFormData({...formData, cabeza_documento: soloNumeros});
                                                }}
                                            />
                                        </div>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label className="form-label">Nombres *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    required
                                                    value={formData.cabeza_nombres}
                                                    disabled={submitting}
                                                    onChange={(e) => setFormData({...formData, cabeza_nombres: e.target.value})}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Apellidos *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    required
                                                    value={formData.cabeza_apellidos}
                                                    disabled={submitting}
                                                    onChange={(e) => setFormData({...formData, cabeza_apellidos: e.target.value})}
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="form-group">
                                    <label className="form-label">Dirección de Residencia *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        required
                                        value={formData.direccion}
                                        onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                                        disabled={isViewMode || submitting}
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Barrio</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.barrio}
                                            onChange={(e) => setFormData({...formData, barrio: e.target.value})}
                                            disabled={isViewMode || submitting}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Municipio</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.municipio}
                                            onChange={(e) => setFormData({...formData, municipio: e.target.value})}
                                            disabled={isViewMode || submitting}
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Departamento</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.departamento}
                                            onChange={(e) => setFormData({...formData, departamento: e.target.value})}
                                            disabled={isViewMode || submitting}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Teléfono de Contacto</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.telefono_contacto}
                                            onChange={(e) => setFormData({...formData, telefono_contacto: e.target.value})}
                                            disabled={isViewMode || submitting}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Clasificación Sisbén *</label>
                                    <select
                                        className="form-control"
                                        required
                                        value={formData.grupo_sisben}
                                        onChange={(e) => setFormData({...formData, grupo_sisben: e.target.value})}
                                        disabled={isViewMode || submitting}
                                    >
                                        <option value="">Seleccione un grupo...</option>
                                        <optgroup label="Grupo A (Pobreza Extrema)">
                                            {Array.from({length: 5}, (_, i) => `A${i + 1}`).map(g => <option key={g} value={g}>{g}</option>)}
                                        </optgroup>
                                        <optgroup label="Grupo B (Pobreza Moderada)">
                                            {Array.from({length: 7}, (_, i) => `B${i + 1}`).map(g => <option key={g} value={g}>{g}</option>)}
                                        </optgroup>
                                        <optgroup label="Grupo C (Vulnerable)">
                                            {Array.from({length: 18}, (_, i) => `C${i + 1}`).map(g => <option key={g} value={g}>{g}</option>)}
                                        </optgroup>
                                        <optgroup label="Grupo D (No Pobre)">
                                            {Array.from({length: 21}, (_, i) => `D${i + 1}`).map(g => <option key={g} value={g}>{g}</option>)}
                                        </optgroup>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Observaciones Adicionales</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        value={formData.observaciones}
                                        onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                                        disabled={isViewMode || submitting}
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" disabled={submitting} onClick={() => setShowModal(false)}>
                                    {isViewMode ? 'Cerrar' : 'Cancelar'}
                                </button>
                                {!isViewMode && (
                                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                                        {submitting ? 'Guardando...' : (isEditMode ? 'Guardar Cambios' : 'Registrar Familia')}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Registrar Censo */}
            {showCensoModal && (
                <div className="modal-overlay" onClick={() => !submitting && setShowCensoModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Registrar Censo Socioeconómico</h3>
                            <button className="btn-close-modal" disabled={submitting} onClick={() => setShowCensoModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCensoSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Código de Familia</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={censoFormData.codigo_familia}
                                        disabled={true}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Fuente del Censo / Tipo de Vulnerabilidad *</label>
                                    <select
                                        className="form-control"
                                        required
                                        value={censoFormData.fuente}
                                        disabled={submitting}
                                        onChange={(e) => setCensoFormData({...censoFormData, fuente: e.target.value})}
                                    >
                                        <option value="">Seleccione una fuente...</option>
                                        <option value="SISBEN A1">SISBEN A1 (Pobreza Extrema)</option>
                                        <option value="SISBEN A2">SISBEN A2 (Pobreza Extrema)</option>
                                        <option value="SISBEN A3">SISBEN A3 (Pobreza Extrema)</option>
                                        <option value="Ficha Social Alcaldía">Ficha Social Alcaldía</option>
                                        <option value="Registro Unificado de Damnificados">Registro Unificado de Damnificados (RUD)</option>
                                        <option value="Declaración Juramentada">Declaración Juramentada Vulnerabilidad</option>
                                        <option value="Censo Comunitario">Censo Comunitario Barrial</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Detalles y Observaciones del Censo *</label>
                                    <textarea
                                        className="form-control"
                                        rows="4"
                                        required
                                        placeholder="Describa la situación del núcleo familiar, condiciones habitacionales, e ingresos aproximados..."
                                        value={censoFormData.observaciones}
                                        disabled={submitting}
                                        onChange={(e) => setCensoFormData({...censoFormData, observaciones: e.target.value})}
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" disabled={submitting} onClick={() => setShowCensoModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-success" disabled={submitting}>
                                    {submitting ? 'Guardando...' : 'Guardar y Activar Censo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Carga Masiva Excel */}
            {showBulkModal && (
                <div className="modal-overlay" onClick={() => !bulkSubmitting && setShowBulkModal(false)}>
                    <div className="modal-content" style={{ maxWidth: '850px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Importar Familias desde Excel</h3>
                            <button className="btn-close-modal" disabled={bulkSubmitting} onClick={() => setShowBulkModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleBulkSubmit}>
                            <div className="modal-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', backgroundColor: 'var(--bg-light)', padding: '0.75rem 1rem', borderRadius: 'var(--radius)' }}>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                        Descargue la plantilla, complete los datos de las familias y cárguela aquí.
                                    </span>
                                    <button type="button" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.375rem 0.75rem', fontSize: '0.875rem' }} onClick={downloadTemplate}>
                                        <Download size={16} /> Descargar Plantilla
                                    </button>
                                </div>

                                <div className="form-group">
                                    <label className="form-label" style={{ fontWeight: '600' }}>Seleccionar Archivo Excel (.xlsx) *</label>
                                    <input
                                        type="file"
                                        accept=".xlsx"
                                        className="form-control"
                                        required
                                        onChange={handleFileChange}
                                        disabled={bulkSubmitting}
                                        style={{ padding: '0.5rem 0.75rem' }}
                                    />
                                </div>

                                {errorExcel && (
                                    <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', borderRadius: 'var(--radius)', marginTop: '1rem', fontSize: '0.875rem' }}>
                                        <ShieldAlert size={18} style={{ flexShrink: 0 }} />
                                        <span>{errorExcel}</span>
                                    </div>
                                )}

                                {parsedData.length > 0 && (
                                    <div style={{ marginTop: '1.25rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-main)' }}>
                                                Previsualización de Datos ({parsedData.length} familias detectadas)
                                            </h4>
                                            <span style={{ fontSize: '0.85rem', padding: '0.25rem 0.5rem', borderRadius: '12px', background: parsedData.some(r => r._errors.length > 0) ? '#FEF2F2' : '#F0FDF4', color: parsedData.some(r => r._errors.length > 0) ? '#B91C1C' : '#15803D', fontWeight: '500' }}>
                                                {parsedData.some(r => r._errors.length > 0) 
                                                    ? `${parsedData.filter(r => r._errors.length > 0).length} con errores` 
                                                    : 'Todos los registros son válidos'}
                                            </span>
                                        </div>

                                        <div className="table-container" style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border-light)' }}>
                                            <table className="data-table" style={{ fontSize: '0.825rem' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: 'var(--bg-light)' }}>
                                                        <th style={{ padding: '0.5rem' }}>Fila Excel</th>
                                                        <th style={{ padding: '0.5rem' }}>Jefe Documento</th>
                                                        <th style={{ padding: '0.5rem' }}>Jefe Nombre</th>
                                                        <th style={{ padding: '0.5rem' }}>Sisbén</th>
                                                        <th style={{ padding: '0.5rem' }}>Integrantes</th>
                                                        <th style={{ padding: '0.5rem' }}>Dirección</th>
                                                        <th style={{ padding: '0.5rem' }}>Errores / Estado</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {parsedData.map((row, index) => (
                                                        <tr key={index} style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: row._errors.length > 0 ? '#FFF5F5' : 'transparent' }}>
                                                            <td style={{ padding: '0.5rem', fontWeight: '500' }}>{row._index}</td>
                                                            <td style={{ padding: '0.5rem' }}>{row.cabeza_documento || '-'}</td>
                                                            <td style={{ padding: '0.5rem' }}>{`${row.cabeza_nombres || ''} ${row.cabeza_apellidos || ''}`.trim() || '-'}</td>
                                                            <td style={{ padding: '0.5rem' }}><span className="badge badge-info">{row.grupo_sisben || '-'}</span></td>
                                                            <td style={{ padding: '0.5rem' }}>{row.numero_integrantes || '-'}</td>
                                                            <td style={{ padding: '0.5rem', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.direccion || '-'}</td>
                                                            <td style={{ padding: '0.5rem', color: '#B91C1C', fontWeight: '500' }}>
                                                                {row._errors.length > 0 ? (
                                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                                        {row._errors.map((err, errIdx) => (
                                                                            <span key={errIdx}>• {err}</span>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <span style={{ color: '#15803D' }}>Listo</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" disabled={bulkSubmitting} onClick={() => setShowBulkModal(false)}>
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn btn-primary" 
                                    disabled={bulkSubmitting || parsedData.length === 0 || parsedData.some(r => r._errors.length > 0)}
                                >
                                    {bulkSubmitting ? 'Importando...' : 'Importar Familias'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Familias;
