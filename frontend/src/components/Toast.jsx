import { useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

function Toast({ message, type = "success", onClose }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed bottom-24 md:bottom-10 inset-x-0 z-[100] flex justify-center pointer-events-none">
            <div className="bg-[#1f2937] text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 min-w-[300px] justify-center animate-slideUp pointer-events-auto">
                {type === "success" ? (
                    <FaCheckCircle className="text-green-400 text-xl" />
                ) : (
                    <FaExclamationCircle className="text-red-400 text-xl" />
                )}
                <span className="font-medium text-sm tracking-wide">{message}</span>
            </div>
        </div>
    );
}

export default Toast;
