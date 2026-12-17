import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout() {
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <div className="flex h-screen w-screen bg-slate-50 overflow-hidden font-sans text-slate-700 antialiased">

            <div className="hidden md:flex md:flex-col h-full flex-shrink-0">
                <Sidebar />
            </div>

            <div className="flex flex-1 flex-col overflow-hidden relative">

                <header className="flex h-16 w-full items-center justify-between bg-white px-6 border-b border-slate-200 shadow-sm md:hidden flex-shrink-0 z-40">
                    <div className="flex items-center space-x-2.5">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white font-extrabold text-xs">RC</div>
                        <span className="text-sm font-black text-slate-900 uppercase tracking-wider">RapidoCourier</span>
                    </div>
                    <button
                        onClick={() => setIsMobileOpen(!isMobileOpen)}
                        className="rounded-xl p-2 text-slate-600 hover:bg-slate-50 border border-slate-200 focus:outline-none transition-colors"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </header>

                {isMobileOpen && (
                    <div className="absolute inset-0 h-full w-full bg-slate-900/20 backdrop-blur-xs z-50 md:hidden animate-fadeIn flex">
                        <div className="w-64 h-full bg-white shadow-2xl animate-slideRight">
                            <Sidebar />
                        </div>
                        <div className="flex-1 h-full" onClick={() => setIsMobileOpen(false)}></div>
                    </div>
                )}

                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 lg:p-8 bg-slate-50/60">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>

        </div>
    );
}