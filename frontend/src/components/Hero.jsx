import React from "react";
import { FaArrowRight } from "react-icons/fa";

const Hero = () => {
    return (
        <section className="relative w-full min-h-[60vh] flex items-center overflow-hidden bg-white mb-20 rounded-[60px] border border-pastel-lavender/30">
            {/* 🌫️ EVOCATIVE PASTEL GRADIENT BACKGROUND */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] right-[-5%] w-[60%] h-[70%] bg-pastel-pink/40 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[50%] h-[60%] bg-pastel-blue/40 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
                <div className="absolute top-[20%] left-[20%] w-[40%] h-[50%] bg-pastel-lavender/30 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-12 items-center">
                {/* ✍️ TEXT CONTENT */}
                <div className="flex flex-col gap-8 animate-fadeIn pt-8">
                    <div className="flex items-center gap-3">
                        <span className="w-12 h-px bg-gray-900" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-400">
                            Essence of Elegance
                        </span>
                    </div>

                    <h1 className="text-4xl lg:text-6xl font-black text-gray-900 leading-[0.95] tracking-tighter">
                        Elevate <br />
                        <span className="text-pastel-lavender drop-shadow-sm">Your Style</span>
                    </h1>

                    <p className="max-w-md text-gray-500 font-medium text-sm leading-relaxed">
                        Discover a curated collection of premium essentials designed for the modern individual. Subtle and undeniably you.
                    </p>

                    <div className="flex items-center gap-6 mt-4">
                        <button
                            onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
                            className="px-6 py-3 bg-gray-900 text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 hover:shadow-2xl hover:shadow-black/10 transition-all active:scale-95 flex items-center gap-3 group"
                        >
                            Explore Now
                            <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                    {/* STATS / TRUST MARKS */}
                    <div className="flex gap-12 mt-8 border-t border-pastel-lavender/20 pt-8">
                        <div>
                            <p className="text-lg font-black text-gray-900">50k+</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Customers</p>
                        </div>
                        <div>
                            <p className="text-lg font-black text-gray-900">4.9/5</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Rating</p>
                        </div>
                        <div>
                            <p className="text-lg font-black text-gray-900">24h</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Delivery</p>
                        </div>
                    </div>
                </div>

                {/* 🎬 VISUAL / MOCKUP ASSET */}
                <div className="hidden lg:flex justify-center items-center relative animate-slideUp">
                    <div className="relative w-full aspect-square flex items-center justify-center group">
                        {/* Soft decorative shapes */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] border-2 border-pastel-lavender/20 rounded-full animate-spin-slow opacity-50" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] border border-pastel-pink/20 rounded-full animate-reverse-spin opacity-30" />

                        <div className="relative z-10 text-[160px] font-black tracking-tighter select-none text-gray-900">
                            SE
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
