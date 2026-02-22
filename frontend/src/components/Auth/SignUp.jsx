import { useState } from 'react'
import api from '../../api/axios'
import { Link } from 'react-router-dom'
import { TOKEN_KEY } from '../../constants'

function Register({ setToken, irAlLogin }) {
    const [formData, setFormData] = useState({
        email: '',
        first_name: '',
        last_name: '',
        password: '',
    })

    const [error, setError] = useState('')

    const handleChange = ({ target }) => {
        const { name, value } = target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            // Crear usuario
            await api.post('registro/', formData)

            // Si se crea el usuario, iniciar sesion 
            const { data } = await api.post(`${import.meta.env.VITE_API_URL}/api-token-auth/`, {
                username: formData.email,
                password: formData.password,
            })

            // Se guarda el token
            persistToken(data.token)
        } catch (err) {
            console.error(err)
            setError(parseError(err))
        }
    }

    //Guardamos el token en el localStorage y en el state
    const persistToken = (token) => {
        localStorage.setItem(TOKEN_KEY, token)
        setToken(token)
    }
    //Si hay un error, parsearlo para mostrar un mensaje amigable
    const parseError = (err) => {
        if (!err.response?.data) return 'Error al registrarse'
        return JSON.stringify(err.response.data)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p4">
            <div className='bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-100'>
                <div className='text-center mb-8'>
                    <h2 className='text-2xl font-bold text-slate-800'>Crear cuenta</h2>
                    <p className='text-sm text-slate-500 mt-2'>Regístrate para llevar mejor control de tus finanzas</p>
                </div>
                <form onSubmit={handleSubmit} className='space-y-5'>
                    <div>
                        <label htmlFor="email" className='block text-sm font-semibold text-slate-700 mb-2'>Correo electrónico</label>
                        <input
                            name="email"
                            type="email"
                            placeholder="Correo electrónico"
                            onChange={handleChange} //actualizamos el estado del formulario conforme el usuario escribe
                            required
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm'
                        />
                    </div>

                    <div>
                        <label htmlFor="first_name" className='block text-sm font-semibold text-slate-700 mb-2'>Nombre</label>
                        <input
                            name="first_name"
                            type="text"
                            placeholder="Nombre"
                            onChange={handleChange} //actualizamos el estado del formulario conforme el usuario escribe
                            required
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm'
                        />
                    </div>

                    <div>
                        <label htmlFor="last_name" className='block text-sm font-semibold text-slate-700 mb-2'>Apellido</label>
                        <input
                            name="last_name"
                            type="text"
                            placeholder="Apellido(s)"
                            onChange={handleChange} //actualizamos el estado del formulario conforme el usuario escribe
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm'
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className='block text-sm font-semibold text-slate-700 mb-2'>Contraseña</label>
                        <input
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            onChange={handleChange}
                            required
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm'
                        />
                    </div>

                    {/* Mostrar error si existe */}
                    {error && <p>{error}</p>}
                    <button type="submit" className='w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition duration-200 shadow-lg shadow-blue-500/30 active:scale-95'>
                        Registrarse
                    </button>
                </form>

                <div className='border-t border-slate-100 pt-6 m t-6 text-center'>
                    <p className='text-sm text-slate-500'>
                        ¿Ya tienes cuenta?
                        <Link to="/login">
                            <button type="button" onClick={irAlLogin} className='ml-2 text-blue-600 hover:text-blue-800 font-bold hover:underline transition'>
                                Iniciar Sesión
                            </button>
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}


export default Register
