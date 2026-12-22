import { useAuth } from "../context/AuthContext.js"
import { FcGoogle } from 'react-icons/fc';
import { Navigate } from "react-router-dom"

function AuthPage() {
    const { user, loginWithGoogle } = useAuth();

    if (user) return <Navigate to="/" replace />
    return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700 text-center">
                <h1 className="text-3xl font-bold mb-2">Jadwalin</h1>
                <p className="text-slate-400 mb-8 text-sm">
                    Kelola task harian tanpa bentrok jam dan tersinkronisasi otomatis dengan Google Calendar.
                </p>

                <button
                    onClick={loginWithGoogle}
                    className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 font-semibold py-3 px-4 rounded-xl hover:bg-slate-100 transition duration-200 shadow-md"
                >
                    <FcGoogle className="text-2xl" />
                    Masuk dengan Google
                </button>
            </div>
        </div>
    )
}

export default AuthPage