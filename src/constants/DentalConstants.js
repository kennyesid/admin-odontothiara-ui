/**
 * @typedef {Object} DentalPoint
 * @property {string} id
 * @property {string} label
 * @property {string} surface
 * @property {[number, number]} pos
 */

/**
 * @typedef {Object} DentalFinding
 * @property {string} value
 * @property {string} label
 * @property {string} color
 */

/**
 * Configuración de las cinco superficies de cada diente.
 *
 * pos representa la posición visual del punto dentro del diente.
 * surface representa el identificador que almacenaremos en Supabase.
 */
export const DENTAL_POINTS = [
    {
        id: 'distal-occlusal',
        label: 'Distal Oclusal',
        surface: 'DISTAL_OCCLUSAL',
        pos: [-14, -10]
    },
    {
        id: 'mesial-occlusal',
        label: 'Mesial Oclusal',
        surface: 'MESIAL_OCCLUSAL',
        pos: [14, -10]
    },
    {
        id: 'distal-gingival',
        label: 'Distal Gingival',
        surface: 'DISTAL_GINGIVAL',
        pos: [-14, 10]
    },
    {
        id: 'mesial-gingival',
        label: 'Mesial Gingival',
        surface: 'MESIAL_GINGIVAL',
        pos: [14, 10]
    },
    {
        id: 'occlusal-center',
        label: 'Centro Oclusal',
        surface: 'OCCLUSAL_CENTER',
        pos: [0, 0]
    }
];

/**
 * Catálogo de hallazgos odontológicos.
 *
 * value: identificador que se guardará en la base de datos.
 * label: descripción que verá el usuario.
 * color: representación visual en el odontograma.
 */
export const DENTAL_FINDINGS = [
    {
        value: 'CARIES',
        label: 'Caries',
        color: '#ef4444'
    },
    {
        value: 'RESTORATION',
        label: 'Restauración',
        color: '#3b82f6'
    },
    {
        value: 'FRACTURE',
        label: 'Fractura',
        color: '#eab308'
    },
    {
        value: 'TREATED',
        label: 'Tratamiento realizado',
        color: '#22c55e'
    }
];

/**
 * Obtiene un hallazgo por su identificador.
 */
export const getDentalFinding = (value) => {
    return DENTAL_FINDINGS.find(
        finding => finding.value === value
    ) || null;
};
