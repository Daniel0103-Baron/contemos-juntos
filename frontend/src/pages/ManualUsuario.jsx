import { useState } from 'react';
import { Download, BookOpen, ChevronRight, Users, Package, ClipboardCheck, FileText, Shield, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './ManualUsuario.css';

const ManualUsuario = () => {
    const [activeSection, setActiveSection] = useState('intro');

    const secciones = [
        { id: 'intro', title: 'Introducción', icon: BookOpen },
        { id: 'acceso', title: 'Acceso al Sistema', icon: Shield },
        { id: 'familias', title: 'Gestión de Familias', icon: Users },
        { id: 'inventario', title: 'Control de Inventario', icon: Package },
        { id: 'entregas', title: 'Registro de Entregas', icon: ClipboardCheck },
        { id: 'reportes', title: 'Reportes y Auditoría', icon: FileText },
    ];

    const contenidoManual = {
        intro: {
            titulo: 'Bienvenido a Contemos Juntos',
            subtitulo: 'Sistema de Control y Trazabilidad de Ayudas Humanitarias',
            contenido: `
                <p><strong>Contemos Juntos</strong> es una plataforma integral diseñada para garantizar la transparencia, eficiencia y equidad en la distribución de ayudas humanitarias.</p>
                
                <h3>Objetivos del Sistema:</h3>
                <ul>
                    <li>✅ Controlar el inventario de ayudas humanitarias por lote</li>
                    <li>✅ Prevenir duplicidades en las entregas a familias</li>
                    <li>✅ Generar reportes auditables para entes reguladores</li>
                    <li>✅ Garantizar trazabilidad completa del proceso</li>
                </ul>

                <h3>Características Principales:</h3>
                <div class="info-grid">
                    <div class="info-card">
                        <strong>Trazabilidad</strong>
                        <p>Seguimiento completo de cada ayuda desde su ingreso hasta la entrega final.</p>
                    </div>
                    <div class="info-card">
                        <strong>Transparencia</strong>
                        <p>Registros auditables con comprobantes en PDF para cada transacción.</p>
                    </div>
                    <div class="info-card">
                        <strong>Equidad</strong>
                        <p>Validaciones automáticas para evitar duplicidades y garantizar distribución justa.</p>
                    </div>
                </div>
            `
        },
        acceso: {
            titulo: 'Acceso al Sistema',
            subtitulo: 'Cómo ingresar a la plataforma',
            contenido: `
                <h3>Requisitos de Acceso:</h3>
                <ul>
                    <li>🔐 Credenciales proporcionadas por el administrador del sistema</li>
                    <li>💻 Conexión a internet estable</li>
                    <li>🌐 Navegador actualizado (Chrome, Firefox, Edge recomendado)</li>
                </ul>

                <h3>Pasos para Iniciar Sesión:</h3>
                <ol>
                    <li>Navegue a la página principal del sistema</li>
                    <li>Haga clic en el botón <strong>"Iniciar Sesión"</strong></li>
                    <li>Ingrese su correo electrónico y contraseña</li>
                    <li>Presione el botón <strong>"Ingresar"</strong></li>
                    <li>Será redirigido al panel principal (Dashboard)</li>
                </ol>

                <div class="alert-info">
                    <strong>⚠️ Importante:</strong> Si olvida su contraseña, contacte al administrador del sistema para restablecerla.
                </div>
            `
        },
        familias: {
            titulo: 'Gestión de Familias',
            subtitulo: 'Registro y control de núcleos familiares',
            contenido: `
                <h3>Registrar Nueva Familia:</h3>
                <ol>
                    <li>Navegue al menú <strong>"Familias"</strong></li>
                    <li>Haga clic en el botón <strong>"Nueva Familia"</strong></li>
                    <li>Complete los datos requeridos:
                        <ul>
                            <li>Nombre del representante</li>
                            <li>DNI/Cédula de identidad</li>
                            <li>Dirección completa</li>
                            <li>Teléfono de contacto</li>
                            <li>Número de miembros del núcleo familiar</li>
                        </ul>
                    </li>
                    <li>Presione <strong>"Guardar"</strong> para registrar</li>
                </ol>

                <h3>Buscar Familia:</h3>
                <p>Utilice la barra de búsqueda para encontrar familias por nombre, DNI o dirección.</p>

                <h3>Editar/Eliminar Familia:</h3>
                <p>Use los botones de acción en cada registro para modificar o eliminar datos.</p>

                <div class="alert-success">
                    <strong>✅ Validación Automática:</strong> El sistema verifica automáticamente que no existan familias duplicadas por DNI.
                </div>
            `
        },
        inventario: {
            titulo: 'Control de Inventario',
            subtitulo: 'Gestión de entradas y salidas de ayudas',
            contenido: `
                <h3>Registrar Entrada de Inventario:</h3>
                <ol>
                    <li>Navegue al menú <strong>"Inventario"</strong></li>
                    <li>Seleccione la pestaña <strong>"Entradas"</strong></li>
                    <li>Haga clic en <strong>"Nueva Entrada"</strong></li>
                    <li>Complete:
                        <ul>
                            <li>Tipo de ayuda (alimento, medicamento, abrigo, etc.)</li>
                            <li>Cantidad</li>
                            <li>Número de Lote</li>
                            <li>Fecha de vencimiento</li>
                            <li>Proveedor/Donante</li>
                        </ul>
                    </li>
                    <li>Guarde el registro</li>
                </ol>

                <h3>Consultar Stock Disponible:</h3>
                <p>El dashboard muestra el inventario actualizado en tiempo real con alertas de stock bajo.</p>

                <h3>Control por Lote:</h3>
                <p>Cada producto está asociado a un lote específico para garantizar trazabilidad completa.</p>

                <div class="alert-warning">
                    <strong>⚠️ Alerta de Vencimiento:</strong> El sistema notifica automáticamente sobre productos próximos a vencer.
                </div>
            `
        },
        entregas: {
            titulo: 'Registro de Entregas',
            subtitulo: 'Distribución de ayudas a familias',
            contenido: `
                <h3>Registrar Nueva Entrega:</h3>
                <ol>
                    <li>Navegue al menú <strong>"Entregas"</strong></li>
                    <li>Haga clic en <strong>"Nueva Entrega"</strong></li>
                    <li>Seleccione la familia beneficiaria (busque por nombre o DNI)</li>
                    <li>Seleccione los productos y cantidades a entregar</li>
                    <li>El sistema validará automáticamente:
                        <ul>
                            <li>✓ Stock disponible</li>
                            <li>✓ No duplicidad en el período</li>
                            <li>✓ Elegibilidad de la familia</li>
                        </ul>
                    </li>
                    <li>Confirme la entrega</li>
                    <li>Genere el comprobante en PDF</li>
                </ol>

                <h3>Comprobante de Entrega:</h3>
                <p>Cada entrega genera un comprobante oficial en PDF que incluye:</p>
                <ul>
                    <li>Datos de la familia beneficiaria</li>
                    <li>Detalle de productos entregados</li>
                    <li>Fecha y hora de la transacción</li>
                    <li>Código único de trazabilidad</li>
                </ul>

                <div class="alert-success">
                    <strong>✅ Prevención de Duplicidad:</strong> El sistema bloquea entregas duplicadas para garantizar equidad.
                </div>
            `
        },
        reportes: {
            titulo: 'Reportes y Auditoría',
            subtitulo: 'Generación de informes y exportación de datos',
            contenido: `
                <h3>Tipos de Reportes Disponibles:</h3>
                <ul>
                    <li>📊 <strong>Reporte de Entregas:</strong> Historial completo de distribuciones</li>
                    <li>📦 <strong>Reporte de Inventario:</strong> Stock actual y movimientos</li>
                    <li>👨‍👩‍👧‍👦 <strong>Reporte de Familias:</strong> Listado de beneficiarios atendidos</li>
                    <li>📈 <strong>Estadísticas:</strong> Gráficos y métricas de gestión</li>
                </ul>

                <h3>Generar Reporte:</h3>
                <ol>
                    <li>Navegue al menú <strong>"Reportes"</strong></li>
                    <li>Seleccione el tipo de reporte deseado</li>
                    <li>Filtre por fecha, tipo de ayuda o familia (opcional)</li>
                    <li>Haga clic en <strong>"Generar Reporte"</strong></li>
                    <li>Descargue en PDF o Excel según necesite</li>
                </ol>

                <h3>Auditoría:</h3>
                <p>Todos los movimientos quedan registrados con fecha, hora y usuario responsable para fines de auditoría.</p>

                <div class="alert-info">
                    <strong>📋 Exportación:</strong> Los reportes pueden exportarse en PDF para impresión o Excel para análisis adicional.
                </div>
            `
        }
    };

    const generarPDF = () => {
        const doc = new jsPDF();
        
        // Configurar fuentes y colores
        doc.setFont('helvetica');
        
        // Encabezado
        doc.setFillColor(99, 102, 241);
        doc.rect(0, 0, 210, 40, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('MANUAL DE USUARIO', 105, 20, { align: 'center' });
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Contemos Juntos - Sistema de Control y Trazabilidad', 105, 30, { align: 'center' });
        
        // Fecha de generación
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(10);
        const fecha = new Date().toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        doc.text(`Generado el: ${fecha}`, 105, 38, { align: 'center' });
        
        let yPos = 55;
        
        // Índice
        doc.setTextColor(99, 102, 241);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('ÍNDICE DE CONTENIDOS', 20, yPos);
        yPos += 15;
        
        doc.setTextColor(50, 50, 50);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        
        secciones.forEach((seccion, index) => {
            doc.text(`${index + 1}. ${seccion.title}`, 25, yPos);
            yPos += 8;
        });
        
        yPos += 15;
        
        // Contenido de cada sección
        secciones.forEach((seccion, idx) => {
            // Verificar salto de página
            if (yPos > 250) {
                doc.addPage();
                yPos = 30;
            }
            
            // Título de sección
            doc.setFillColor(99, 102, 241);
            doc.rect(20, yPos - 8, 170, 10, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(`${idx + 1}. ${seccion.title.toUpperCase()}`, 25, yPos);
            yPos += 15;
            
            // Contenido
            doc.setTextColor(50, 50, 50);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            
            const contenidoSeccion = contenidoManual[seccion.id];
            const lineas = contenidoSeccion.contenido.split('\n').filter(l => l.trim());
            
            lineas.forEach(linea => {
                // Limpiar HTML básico para el PDF
                let textoLimpio = linea.replace(/<[^>]*>/g, '').trim();
                
                if (textoLimpio) {
                    // Manejar saltos de página dentro del contenido
                    if (yPos > 270) {
                        doc.addPage();
                        yPos = 30;
                    }
                    
                    const lineasTexto = doc.splitTextToSize(textoLimpio, 165);
                    doc.text(lineasTexto, 25, yPos);
                    yPos += lineasTexto.length * 6;
                }
            });
            
            yPos += 10;
        });
        
        // Pie de página
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(9);
            doc.setTextColor(150, 150, 150);
            doc.text(`Página ${i} de ${totalPages}`, 105, 285, { align: 'center' });
            doc.text('© 2025 Contemos Juntos - Todos los derechos reservados', 105, 290, { align: 'center' });
        }
        
        // Guardar PDF
        doc.save('Manual_Usuario_ContemosJuntos.pdf');
    };

    return (
        <div className="manual-container">
            {/* Header */}
            <header className="manual-header">
                <div className="container header-content">
                    <Link to="/" className="btn-back">
                        <ArrowLeft size={20} />
                        <span>Volver al Inicio</span>
                    </Link>
                    <button className="btn-download" onClick={generarPDF}>
                        <Download size={20} />
                        <span>Descargar PDF</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="manual-main container">
                {/* Sidebar Navigation */}
                <aside className="manual-sidebar">
                    <div className="sidebar-header">
                        <BookOpen size={24} />
                        <h2>Manual de Usuario</h2>
                    </div>
                    <nav className="sidebar-nav">
                        {secciones.map((seccion) => {
                            const Icon = seccion.icon;
                            return (
                                <button
                                    key={seccion.id}
                                    className={`nav-item ${activeSection === seccion.id ? 'active' : ''}`}
                                    onClick={() => setActiveSection(seccion.id)}
                                >
                                    <Icon size={18} />
                                    <span>{seccion.title}</span>
                                    <ChevronRight size={16} className="chevron" />
                                </button>
                            );
                        })}
                    </nav>
                    <div className="sidebar-footer">
                        <p>¿Necesitas ayuda?</p>
                        <small>Contacta al administrador</small>
                    </div>
                </aside>

                {/* Content Area */}
                <section className="manual-content">
                    <div className="content-card">
                        <div className="content-header">
                            <h1>{contenidoManual[activeSection].titulo}</h1>
                            <p className="subtitle">{contenidoManual[activeSection].subtitulo}</p>
                        </div>
                        <div 
                            className="content-body"
                            dangerouslySetInnerHTML={{ __html: contenidoManual[activeSection].contenido }}
                        />
                        
                        {/* Navigation Buttons */}
                        <div className="content-navigation">
                            {secciones.findIndex(s => s.id === activeSection) > 0 && (
                                <button
                                    className="btn-nav"
                                    onClick={() => {
                                        const currentIndex = secciones.findIndex(s => s.id === activeSection);
                                        setActiveSection(secciones[currentIndex - 1].id);
                                    }}
                                >
                                    <ChevronRight size={16} className="rotate" />
                                    <span>Anterior</span>
                                </button>
                            )}
                            {secciones.findIndex(s => s.id === activeSection) < secciones.length - 1 && (
                                <button
                                    className="btn-nav btn-next"
                                    onClick={() => {
                                        const currentIndex = secciones.findIndex(s => s.id === activeSection);
                                        setActiveSection(secciones[currentIndex + 1].id);
                                    }}
                                >
                                    <span>Siguiente</span>
                                    <ChevronRight size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="manual-footer">
                <div className="container">
                    <p>© {new Date().getFullYear()} Contemos Juntos - Sistema de Control y Trazabilidad de Ayudas Humanitarias</p>
                </div>
            </footer>
        </div>
    );
};

export default ManualUsuario;
