import { useState } from 'react'
import api from '../../api/axios'
import { Link, useNavigate } from 'react-router-dom'

function Login({ onLogin }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate(); // Hook para movernos de pagina

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const { data } = await api.post(`${import.meta.env.VITE_API_URL}/api-token-auth/`, {
                username: email,
                password: password,
            })

            onLogin(data.token); // Pasamos el token al App.jsx
            navigate('/')

        } catch (err) {
            console.error(err)
            setError("Usuario o contraseña incorrectos")
        }
    }

    return (
        <div className='min-h-screen flex items-center justify-center bg-slate-50 p-4'>

            <div className='bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-100'>

                <div className='text-center mb-8'>
                    <h2 className='text-2xl font-bold text-slate-800'>Iniciar sesión</h2>
                    <p className='text-sm text-slate-500 mt-2'>Ingresa a tu banca inteligente</p>
                </div>

                <form onSubmit={handleSubmit} className='space-y-5'>

                    <div>
                        <label htmlFor="email" className='block text-sm font-semibold text-slate-700 mb-2'>
                            Correo Electrónico
                        </label>
                        <input
                            id="email"
                            type="email"
                            placeholder="nombre@ejemplo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm'
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className='block text-sm font-semibold text-slate-700 mb-2'>
                            Contraseña
                        </label>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm'
                        />
                    </div>

                    {error && (
                        <div className='bg-red-50 text-red-600 text-xs p-3 rounded-lg text-center border border-red-100'>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className='w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition duration-200 shadow-lg shadow-blue-500/30 active:scale-95'
                    >
                        Entrar
                    </button>
                </form>

                <div className='mt-6 text-center border-t border-slate-100 pt-6'>
                    <p className='text-sm text-slate-500'>
                        ¿No tienes cuenta?
                        <Link to="/signup" className='ml-2 text-blue-600 hover:text-blue-800 font-bold hover:underline transition'>
                            Crear cuenta
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    )
}

export default Login
