import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Loader, ShieldCheck, Activity } from 'lucide-react';
import logoImg from '../assets/logo.png';
import loginIllustration from '../assets/login_illustration.png';
import './Login.css';

const Login = () => {
    const [credenciales, setCredenciales] = useState({ usuario: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredenciales({ ...credenciales, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Garantizar un tiempo mínimo de carga para que el spinner sea visible
        const minDelay = new Promise(resolve => setTimeout(resolve, 1200));
        const [result] = await Promise.all([login(credenciales), minDelay]);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.mensaje);
        }
        setIsLoading(false);
    };

    return (
        <div className="login-wrapper">
            <div className="login-split">
                {/* Left Side: Modern Premium Presentation Panel */}
                <div className="login-visual-panel">
                    <div className="visual-panel-content">
                        <div className="visual-logo-area">
                            <img src={logoImg} alt="Logo" className="visual-logo-img" />
                            <span className="visual-brand-name">Contemos Juntos</span>
                        </div>
                        <div className="visual-main-text">
                            <span className="visual-eyebrow">Trazabilidad Humana Avanzada</span>
                            <h1>El poder de la transparencia en la gestión de ayudas.</h1>
                            <p>Plataforma centralizada para coordinar, registrar y auditar la distribución equitativa de suministros a familias vulnerables.</p>
                        </div>
                        
                        {/* Staggered features list */}
                        <div className="visual-stats-list">
                            <div className="visual-stat-item">
                                <div className="visual-stat-icon"><ShieldCheck size={20} /></div>
                                <div className="visual-stat-desc">
                                    <h4>Cruce Automático de Censos</h4>
                                    <p>Prevención estricta de duplicidades y validación activa contra censos registrados.</p>
                                </div>
                            </div>
                            <div className="visual-stat-item">
                                <div className="visual-stat-icon"><Activity size={20} /></div>
                                <div className="visual-stat-desc">
                                    <h4>Auditoría Inmutable</h4>
                                    <p>Trazabilidad completa de ingresos y egresos para entes de control y transparencia.</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="visual-image-wrapper">
                            <img src={loginIllustration} alt="Aid Illustration" className="visual-artwork" />
                        </div>
                    </div>
                </div>

                {/* Right Side: Login Form Panel */}
                <div className="login-form-panel">
                    <div className="login-form-container-bezel">
                        <div className="login-form-inner">
                            <div className="login-header">
                                <div className="login-mobile-header-logo">
                                    <img src={logoImg} alt="Logo" />
                                    <h3>Contemos Juntos</h3>
                                </div>
                                <div className="login-mobile-artwork-wrapper">
                                    <img src={loginIllustration} alt="Aid Illustration" className="login-mobile-artwork" />
                                </div>
                                <h2>Acceso al Sistema</h2>
                                <p>Ingrese sus credenciales corporativas autorizadas</p>
                            </div>

                            {error && <div className="alert-error">{error}</div>}

                            <form onSubmit={handleSubmit} className="login-form">
                                <div className="form-group">
                                    <label className="form-label">Usuario / Correo</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="usuario"
                                        value={credenciales.usuario}
                                        onChange={handleChange}
                                        placeholder="ej. admin@contemosjuntos.com"
                                        autocomplete="username"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Contraseña</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        name="password"
                                        value={credenciales.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        autocomplete="current-password"
                                        required
                                    />
                                </div>

                                <button type="submit" className="btn-full" disabled={isLoading}>
                                    {isLoading ? <Loader className="spin" size={20} /> : 'Iniciar Sesión'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
