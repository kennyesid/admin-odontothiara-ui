import { DatabaseService } from '@/lib/database/databaseService';

// ============================================
// CONFIGURACIÓN
// ============================================

const GROUP_ID = 1;

const parameterDatabaseService = new DatabaseService(
    'parameters',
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
// PARAMETERS
// ============================================

/**
 * Obtener todos los parámetros activos ordenados por sort_order.
 */
export async function getAllParameters() {
    try {
        const data = await parameterDatabaseService.getAll(
            'sort_order',
            true
        );

        return response(
            200,
            'Parámetros obtenidos correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getAllParameters:', error.message);

        return response(
            500,
            'Error al obtener los parámetros',
            []
        );
    }
}

/**
 * Obtener un parámetro por ID.
 */
export async function getParameterById(id) {
    try {
        const data = await parameterDatabaseService.getByField(
            'id',
            id
        );

        if (!data) {
            return response(
                404,
                'Parámetro no encontrado',
                null
            );
        }

        return response(
            200,
            'Parámetro obtenido correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getParameterById:', error.message);

        return response(
            500,
            'Error al consultar el parámetro',
            null
        );
    }
}

/**
 * Obtener un parámetro por código.
 */
export async function getParameterByCode(code) {
    try {
        const data = await parameterDatabaseService.getByField(
            'code',
            code
        );

        if (!data) {
            return response(
                404,
                'Parámetro no encontrado',
                null
            );
        }

        return response(
            200,
            'Parámetro obtenido correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getParameterByCode:', error.message);

        return response(
            500,
            'Error al consultar el parámetro por código',
            null
        );
    }
}

/**
 * Obtener directamente el arreglo (value_array) o valor (value) de un parámetro por código.
 */
export async function getParameterValuesByCode(code) {
    try {
        const res = await getParameterByCode(code);

        if (res.code !== 200 || !res.content) {
            return response(
                res.code,
                res.message,
                []
            );
        }

        const values = Array.isArray(res.content.value_array)
            ? res.content.value_array
            : res.content.value
                ? [res.content.value]
                : [];

        return response(
            200,
            'Valores del parámetro obtenidos correctamente',
            values
        );
    } catch (error) {
        console.error('Error en getParameterValuesByCode:', error.message);

        return response(
            500,
            'Error al obtener los valores del parámetro',
            []
        );
    }
}

/**
 * Crear un parámetro.
 */
export async function createParameter(data) {
    try {
        const payload = {
            ...data,
            value_array: Array.isArray(data.value_array) ? data.value_array : null,
            sort_order: data.sort_order !== undefined ? Number(data.sort_order) : 0
        };

        const result = await parameterDatabaseService.create(payload);

        return response(
            201,
            'Parámetro creado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en createParameter:', error.message);

        return response(
            400,
            'Error al crear el parámetro',
            null
        );
    }
}

/**
 * Actualizar un parámetro.
 */
export async function updateParameter(id, updates) {
    try {
        const payload = {
            ...updates,
            ...(updates.value_array !== undefined && {
                value_array: Array.isArray(updates.value_array) ? updates.value_array : null
            }),
            ...(updates.sort_order !== undefined && {
                sort_order: Number(updates.sort_order)
            })
        };

        const result = await parameterDatabaseService.update(
            'id',
            id,
            payload
        );

        if (!result) {
            return response(
                404,
                'Parámetro no encontrado',
                null
            );
        }

        return response(
            200,
            'Parámetro actualizado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en updateParameter:', error.message);

        return response(
            400,
            'Error al actualizar el parámetro',
            null
        );
    }
}

/**
 * Eliminación lógica de un parámetro.
 */
export async function deleteParameter(id) {
    try {
        const result = await parameterDatabaseService.update(
            'id',
            id,
            { state: false }
        );

        if (!result) {
            return response(
                404,
                'Parámetro no encontrado',
                false
            );
        }

        return response(
            200,
            'Parámetro eliminado correctamente',
            true
        );
    } catch (error) {
        console.error('Error en deleteParameter:', error.message);

        return response(
            500,
            'Error al eliminar el parámetro',
            false
        );
    }
}