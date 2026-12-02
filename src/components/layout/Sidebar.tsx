
import {
    Baby,
    LayoutDashboard,
    Package,
    Tags,
    Gift,
    Settings,
    ExternalLink,
} from "lucide-react"

type Page = "dashboard" | "products"

interface SidebarProps {
    currentPage: Page
    onNavigate: (page: Page) => void
}

const menuItems = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        page: "dashboard" as const,
    },
    {
        label: "Meu enxoval",
        icon: Package,
        page: "products" as const,
    },
]

function Sidebar({ currentPage, onNavigate }: SidebarProps) {
    return (
        <aside className="flex w-full shrink-0 flex-col border-b border-[#E8E5DC] bg-white p-4 sm:p-5 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
            <div className="mb-5 flex items-center gap-3 lg:mb-10">
                <div className="rounded-xl bg-[#E5EDE3] p-2">
                    <Baby className="h-7 w-7 text-[#829A83]" />
                </div>

                <div>
                    <h1 className="font-semibold text-[#536B56]">
                        Meu enxoval
                    </h1>
                    <p className="text-xs text-gray-400">
                        Enxoval do Ezequiel
                    </p>
                </div>
            </div>

            <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-gray-400 lg:block">
                Menu Principal
            </p>

            <nav className="flex flex-row gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {menuItems.map((item) => {
                    const Icon = item.icon
                    const isActive = currentPage === item.page

                    return (
                        <button
                            key={item.page}
                            type="button"
                            onClick={() => onNavigate(item.page)}
                            className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                                isActive
                                    ? "bg-[#E5EDE3] font-semibold text-[#536B56]"
                                    : "text-gray-500 hover:bg-[#F4F5F0]"
                            }`}
                        >
                            <Icon size={19} />
                            {item.label}
                        </button>
                    )
                })}
            </nav>

            <div className="mt-4 hidden flex-col gap-2 border-t border-[#E8E5DC] pt-4 lg:mt-auto lg:flex">
                <button
                    type="button"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-[#F4F5F0]"
                >
                    <Tags size={19} />
                    Categorias
                </button>

                <button
                    type="button"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-[#F4F5F0]"
                >
                    <Gift size={19} />
                    Reservas
                </button>

                <button
                    type="button"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-[#F4F5F0]"
                >
                    <ExternalLink size={19} />
                    Visualizar lista pública
                </button>

                <button
                    type="button"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-[#F4F5F0]"
                >
                    <Settings size={19} />
                    Configurações
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
