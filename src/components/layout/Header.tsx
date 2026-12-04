
import { useState } from 'react'
import { Bell, Share2, LogOut, CheckCircle2, Copy, X } from 'lucide-react'

import { supabase } from '../../lib/supabase'

function Header() {
    const [shareFeedback, setShareFeedback] = useState('')
    const [shareError, setShareError] = useState(false)
    const [sharing, setSharing] = useState(false)

    const publicListUrl = `${window.location.origin}/lista`

    const handleShare = async () => {
        setSharing(true)
        setShareFeedback('')
        setShareError(false)

        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'Enxoval do Ezequiel',
                    text: 'Confira nossa lista de presentes!',
                    url: publicListUrl,
                })

                setShareFeedback('Lista compartilhada com sucesso!')
            } else if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(publicListUrl)

                setShareFeedback('Link da lista copiado! Agora é só compartilhar.')
            } else {
                setShareError(true)
                setShareFeedback(
                    'Não foi possível compartilhar automaticamente. Copie o endereço da lista: ' + publicListUrl
                )
            }
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                return
            }

            console.error('Erro ao compartilhar lista:', error)
            setShareError(true)
            setShareFeedback(
                'Não foi possível compartilhar a lista. Tente novamente.'
            )
        } finally {
            setSharing(false)
        }
    }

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
                    onClick={() => void handleShare()}
                    disabled={sharing}
                    className="flex items-center gap-2 rounded-xl bg-[#829A83] px-3 py-2.5 text-xs font-medium text-white transition hover:bg-[#6F896F] disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-sm"
                >
                    <Share2 size={17} />
                    {sharing ? 'Compartilhando...' : 'Compartilhar lista'}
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

            {shareFeedback && (
                <div
                    role="status"
                    className={`flex w-full items-start gap-2 rounded-xl border p-3 text-xs sm:text-sm ${
                        shareError
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : 'border-[#D9E1D7] bg-[#F0F5ED] text-[#536B56]'
                    }`}
                >
                    {shareError ? (
                        <X size={17} className="mt-0.5 shrink-0" />
                    ) : (
                        <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                    )}

                    <p className="min-w-0 flex-1 break-words">
                        {shareFeedback}
                    </p>

                    {shareError && (
                        <button
                            type="button"
                            onClick={() => {
                                void navigator.clipboard?.writeText(publicListUrl)
                                    .then(() => {
                                        setShareError(false)
                                        setShareFeedback('Link da lista copiado!')
                                    })
                                    .catch(() => {
                                        setShareFeedback(
                                            'Não foi possível copiar. Endereço: ' + publicListUrl
                                        )
                                    })
                            }}
                            className="shrink-0 font-medium underline"
                        >
                            <Copy size={16} />
                        </button>
                    )}
                </div>
            )}
        </header>
    )
}

export default Header
