
import { Bell, Share2, LogOut } from 'lucide-react'

import { supabase } from '../../lib/supabase'

function Header() {
    const handleSignOut = async () => {
        const { error } = await supabase.auth.signOut()

        if (error) {
            console.error('Erro ao sair da conta:', error)
        }
    }

    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E5DC] bg-white px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
            <div>
                <p className="text-xs text-gray-400 sm:text-sm">
                    Área administrativa
                </p>

                <h2 className="text-lg font-semibold text-[#536B56] sm:text-xl">
                    Olá! Bem-vindo(a) 💚
                </h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    aria-label="Notificações"
                    className="rounded-xl p-2.5 text-gray-500 transition hover:bg-[#F4F5F0]"
                >
                    <Bell size={20} />
                </button>

                <button
                    type="button"
                    className="flex items-center gap-2 rounded-xl bg-[#829A83] px-3 py-2.5 text-xs font-medium text-white transition hover:bg-[#6F896F] sm:px-4 sm:text-sm"
                >
                    <Share2 size={17} />
                    Compartilhar lista
                </button>

                <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-2 rounded-xl border border-[#D9E1D7] px-3 py-2.5 text-xs font-medium text-[#536B56] transition hover:bg-[#F4F5F0] sm:px-4 sm:text-sm"
                >
                    <LogOut size={17} />
                    Sair
                </button>
            </div>
        </header>
    )
}

export default Header
