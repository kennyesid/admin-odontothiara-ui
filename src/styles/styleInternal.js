import { STYLE_ROOT } from "@/styles/styleGeneric";

export const STYLE_INTERNAL = {
    primary: ` ${STYLE_ROOT.primary} px-5 py-2 rounded-2xl w-full `, // Fallback a azul estándar si la config no carga
    cancelPrimary: ` bg-odont-secondary text-white hover:bg-odont-secondary hover:text-white      px-5 py-2 rounded-2xl w-full `, // Fallback a azul estándar si la config no carga
    before: ` ${STYLE_ROOT.before} px-5 py-2 rounded-2xl w-full `,
    onlyPrimary: ` ${STYLE_ROOT.primary} `,

    buttonFormBlueBlack: " bg-[#052a3d] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#117192] shadow-sm gap-2 ",
    // Botón base (estilos compartidos)
    buttonBase: " inline-flex items-center justify-center transition-all active:scale-95 font-medium cursor-pointer",
    // Botón completo estándar
    button: " bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 ",
    // Inputs estándar (referencia)
    input: "w-full border-2 border-gray-100 p-2 rounded-md focus:border-blue-400 outline-none transition-colors"
};