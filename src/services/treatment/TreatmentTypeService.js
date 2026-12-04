import { DatabaseService } from '@/lib/database/databaseService';

// ============================================
// CONFIGURACIÓN
// ============================================

const GROUP_ID = 1;

const treatmentTypeDatabaseService = new DatabaseService(
    'treatment_types',
    GROUP_ID,
    true
);

// ============================================
// RESPUESTA GENÉRICA
// ============================================

const response = (code, message, content) => ({
    code,
    message,
    content
});

// ============================================
// TREATMENT TYPES
// ============================================

/**
 * Obtener todos los tipos de tratamiento activos.
 */
export async function getAllTreatmentTypes() {
    try {
        const data = await treatmentTypeDatabaseService.getAll(
            'id',
            true
        );

        return response(
            200,
            'Tipos de tratamiento obtenidos correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getAllTreatmentTypes:', error.message);

        return response(
            500,
            'Error al obtener los tipos de tratamiento',
            []
        );
    }
}

/**
 * Obtener tipos de tratamiento por categoría.
 */
export async function getTreatmentTypesByCategory(category) {
    try {
        const data = await treatmentTypeDatabaseService.getAllByField(
            'category',
            category,
            'name',
            true
        );

        return response(
            200,
            'Tipos de tratamiento por categoría obtenidos correctamente',
            data
        );
    } catch (error) {
        console.error(
            'Error en getTreatmentTypesByCategory:',
            error.message
        );

        return response(
            500,
            'Error al obtener los tipos de tratamiento por categoría',
            []
        );
    }
}

/**
 * Obtener un tipo de tratamiento por ID.
 */
export async function getTreatmentTypeById(id) {
    try {
        const data = await treatmentTypeDatabaseService.getByField(
            'id',
            id
        );

        if (!data) {
            return response(
                404,
                'Tipo de tratamiento no encontrado',
                null
            );
        }

        return response(
            200,
            'Tipo de tratamiento obtenido correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getTreatmentTypeById:', error.message);

        return response(
            500,
            'Error al consultar el tipo de tratamiento',
            null
        );
    }
}

/**
 * Obtener un tipo de tratamiento por código.
 */
export async function getTreatmentTypeByCode(code) {
    try {
        const data = await treatmentTypeDatabaseService.getByField(
            'code',
            code
        );

        if (!data) {
            return response(
                404,
                'Tipo de tratamiento no encontrado',
                null
            );
        }

        return response(
            200,
            'Tipo de tratamiento obtenido correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getTreatmentTypeByCode:', error.message);

        return response(
            500,
            'Error al consultar el tipo de tratamiento por código',
            null
        );
    }
}

/**
 * Crear un tipo de tratamiento.
 */
export async function createTreatmentType(data) {
    try {
        const payload = {
            ...data,
            price: data.price !== undefined ? Number(data.price) : 0.00
        };

        const result = await treatmentTypeDatabaseService.create(payload);

        return response(
            201,
            'Tipo de tratamiento creado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en createTreatmentType:', error.message);

        return response(
            400,
            'Error al crear el tipo de tratamiento',
            null
        );
    }
}

/**
 * Actualizar un tipo de tratamiento.
 */
export async function updateTreatmentType(id, updates) {
    try {
        const payload = {
            ...updates,
            ...(updates.price !== undefined && { price: Number(updates.price) })
        };

        const result = await treatmentTypeDatabaseService.update(
            'id',
            id,
            payload
        );

        if (!result) {
            return response(
                404,
                'Tipo de tratamiento no encontrado',
                null
            );
        }

        return response(
            200,
            'Tipo de tratamiento actualizado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en updateTreatmentType:', error.message);

        return response(
            400,
            'Error al actualizar el tipo de tratamiento',
            null
        );
    }
}

/**
 * Eliminación lógica de un tipo de tratamiento.
 */
export async function deleteTreatmentType(id) {
    try {
        const result = await treatmentTypeDatabaseService.update(
            'id',
            id,
            { state: false }
        );

        if (!result) {
            return response(
                404,
                'Tipo de tratamiento no encontrado',
                false
            );
        }

        return response(
            200,
            'Tipo de tratamiento eliminado correctamente',
            true
        );
    } catch (error) {
        console.error('Error en deleteTreatmentType:', error.message);

        return response(
            500,
            'Error al eliminar el tipo de tratamiento',
            false
        );
    }
}