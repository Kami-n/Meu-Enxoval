
import { useState } from 'react'
import type { FormEvent } from 'react'

import { supabase } from '../../lib/supabase'

function Auth() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        setLoading(true)
        setError('')

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) throw error
        } catch (err) {
            console.error('Erro ao realizar login:', err)

            setError(
                'Não foi possível entrar. Confira seu e-mail e sua senha e tente novamente.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#F7F6F1] p-4">
            <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-semibold text-[#526B58]">
                        Meu Enxoval
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Entre para administrar o enxoval do Ezequiel.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            E-mail
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            autoComplete="email"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#829783] focus:ring-2 focus:ring-[#829783]/20"
                            placeholder="seu@email.com"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Senha
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            autoComplete="current-password"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#829783] focus:ring-2 focus:ring-[#829783]/20"
                            placeholder="Sua senha"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-[#718875] px-4 py-3 font-medium text-white transition hover:bg-[#5D7461] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Aguarde...' : 'Entrar'}
                    </button>
                </form>
            </section>
        </main>
    )
}

export default Auth
