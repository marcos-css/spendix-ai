import { Outlet, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from 'react'
import api from '../../api/axios'

const MainLayout = ({ token, logout }) => {
    const location = useLocation() //Hook para obtener la ruta actual e iluminar el enlace activo;
    const [usuario, setUsuario] = useState(null)

    //Obtenemos el perfil del usuario al iniciar sesion y al detectar cambios en el token
    useEffect(() => {
        obtenerPerfil()
    }, [token])

    //Funcion para obtener perfil del usuario
    const obtenerPerfil = async () => {
        try {
            const { data } = await api.get('perfil/', {
                headers: {
                    Authorization: `Token ${token}`,
                },
            })
            setUsuario(data)
        } catch (error) {
            console.error('Error al obtener perfil:', error)
        }
    }

    const menuItems = [
        { name: 'Perfil', path: '/profile', icon: '👤' },
        { name: 'Dashboard', path: '/', icon: '📊' },
        { name: 'Transacciones', path: '/transacciones', icon: '💰' },
        { name: 'Ajustes', path: '/ajustes', icon: '⚙️' },
    ]

    return (
        <div className="flex h-screen bg-slate-100">
            {/* Sidebar */}
            <aside className="flex flex-col max-w-64 justify-between p-4 md:flex">

                {/* Logo, Saludo y Menú */}
                <div className="space-y-8">
                    {/* Logo */}
                    <div className="p-6">
                        <h1 className="text-2xl font-bold text-blue-600">Spendix AI</h1>
                        <p className="text-xs text-slate-400 mt-1">Tu copiloto financiero</p>
                    </div>
                    {/* Saludo */}
                    <div className="p-6 bg-white rounded-2xl shadow">
                        <p className="text-s text-slate-400 mb-2">{new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <h1 className="text-2xl font-bold ">¡Hola de nuevo, {usuario?.first_name}!</h1>
                    </div>
                    {/* Enlaces */}
                    <nav className="p-4 space-y-2 bg-white rounded-2xl shadow">
                        {menuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-blue-50 text-blue-600 font-bold' // Estilo activo
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900' // Estilo normal
                                        }`}
                                >
                                    <span>{item.icon}</span>
                                    <span>{item.name}</span>
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                {/* Logout */}
                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={logout}
                        className=" w-full shadow flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 px-4 py-3 rounded-xl transition font-medium"
                    >
                        <span>Cerrar Sesión</span>
                    </button>
                </div>

            </aside>

            <main className="flex-1 flex flex-col overflow-hidden relative p-4 bg-slate-100">
                {/* aqui se renderiza el dashboard, settings, etc. */}
                <Outlet context={{ token }} />
            </main>

        </div>
    )
}
export default MainLayout