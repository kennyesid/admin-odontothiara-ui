
import { DatabaseService } from '@/lib/database/databaseService';
import { visitService } from '@/services/visit/VisitService';

// ============================================
// CONFIGURACIÓN
// ============================================

const groupId = 1;

const appointmentsDatabaseService = new DatabaseService(
    'appointments',
    groupId,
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
// MAPEO DE DATOS
// ============================================

const mapAppointment = (appointment) => ({
    id: appointment.id,
    patientId: appointment.patient_id,
    dentistId: appointment.dentist_id,
    date: appointment.date,
    durationMinutes: appointment.duration_minutes,
    description: appointment.description,
    status: appointment.status,
    state: appointment.state,
    createdAt: appointment.created_at,
    updatedAt: appointment.updated_at
});

const mapAppointmentToDatabase = (data) => ({
    patient_id: data.patientId,
    dentist_id: data.dentistId || null,
    date: data.date,
    duration_minutes: data.durationMinutes || 30,
    description: data.description.trim(),
    status: data.status || 'SCHEDULED',
    state: true
});

// ============================================
// APPOINTMENTS
// ============================================

/**
 * Obtener todas las citas activas.
 */
export async function getAllAppointments() {
    try {
        const data = await appointmentsDatabaseService.getAll(
            'date',
            false
        );

        const appointments = (data || [])
            .filter(item => item.state === true)
            .map(mapAppointment);

        return response(
            200,
            'Citas obtenidas correctamente',
            appointments
        );

    } catch (error) {
        console.error('Error en getAllAppointments:', error);

        return response(
            500,
            'Error al obtener las citas',
            []
        );
    }
}

/**
 * Obtener las citas de un paciente.
 */
export async function getAppointmentsByPatientId(patientId) {
    try {
        const data = await appointmentsDatabaseService.getAllByField(
            'patient_id',
            patientId,
            'date',
            false
        );

        const appointments = (data || [])
            .filter(item => item.state === true)
            .map(mapAppointment);

        return response(
            200,
            'Citas del paciente obtenidas correctamente',
            appointments
        );

    } catch (error) {
        console.error('Error en getAppointmentsByPatientId:', error);

        return response(
            500,
            'Error al obtener las citas del paciente',
            []
        );
    }
}

/**
 * Obtener una cita por ID.
 */
export async function getAppointmentById(id) {
    try {
        const data = await appointmentsDatabaseService.getByField(
            'id',
            id
        );

        if (!data || data.state !== true) {
            return response(
                404,
                'Cita no encontrada',
                null
            );
        }

        return response(
            200,
            'Cita obtenida correctamente',
            mapAppointment(data)
        );

    } catch (error) {
        console.error('Error en getAppointmentById:', error);

        return response(
            500,
            'Error al consultar la cita',
            null
        );
    }
}

/**
 * Crear una nueva cita.
 */
export async function createAppointment(data) {
    try {
        const mapped = mapAppointmentToDatabase(data);

        const result = await appointmentsDatabaseService.create(mapped);

        if (!result?.id) {
            throw new Error(
                result?.message || 'No se pudo crear la cita'
            );
        }

        return response(
            201,
            'Cita registrada correctamente',
            mapAppointment(result)
        );

    } catch (error) {
        console.error('Error en createAppointment:', error);

        return response(
            400,
            error.message || 'Error al registrar la cita',
            null
        );
    }
}

/**
 * Actualizar una cita existente.
 */
export async function updateAppointment(id, data) {
    try {
        const mapped = mapAppointmentToDatabase(data);

        const result = await appointmentsDatabaseService.update(
            'id',
            id,
            mapped
        );

        if (!result) {
            return response(
                404,
                'Cita no encontrada',
                null
            );
        }

        return response(
            200,
            'Cita actualizada correctamente',
            result
        );

    } catch (error) {
        console.error('Error en updateAppointment:', error);

        return response(
            400,
            'Error al actualizar la cita',
            null
        );
    }
}

/**
 * Guardar una cita.
 * Si tiene ID, actualiza.
 * Si no tiene ID, crea.
 */
export async function saveAppointment(data) {
    if (data.id) {
        return updateAppointment(data.id, data);
    }

    return createAppointment(data);
}

/**
 * Cancelar una cita.
 * Conservamos el registro para mantener el historial.
 */
export async function cancelAppointment(id) {
    try {
        const result = await appointmentsDatabaseService.update(
            'id',
            id,
            {
                status: 'CANCELLED'
            }
        );

        if (!result) {
            return response(
                404,
                'Cita no encontrada',
                false
            );
        }

        return response(
            200,
            'Cita cancelada correctamente',
            true
        );

    } catch (error) {
        console.error('Error en cancelAppointment:', error);

        return response(
            500,
            'Error al cancelar la cita',
            false
        );
    }
}

/**
 * Eliminación lógica de una cita.
 * Se utiliza únicamente cuando se requiere ocultarla.
 */
export async function deleteAppointment(id) {
    try {
        const result = await appointmentsDatabaseService.update(
            'id',
            id,
            {
                state: false
            }
        );

        if (!result) {
            return response(
                404,
                'Cita no encontrada',
                false
            );
        }

        return response(
            200,
            'Cita eliminada correctamente',
            true
        );

    } catch (error) {
        console.error('Error en deleteAppointment:', error);

        return response(
            500,
            'Error al eliminar la cita',
            false
        );
    }
}

// ============================================
// PACIENTES
// ============================================

/**
 * Obtener pacientes con historial de visitas.
 */
export async function getPatients() {
    try {
        const data = await visitService.getPatientsWithVisits();

        return response(
            200,
            'Pacientes obtenidos correctamente',
            data || []
        );

    } catch (error) {
        console.error('Error en getPatients:', error);

        return response(
            500,
            'Error al obtener pacientes',
            []
        );
    }
}

// ============================================
// EXPORTACIÓN
// ============================================

export const calendarService = {
    getAllAppointments,
    getAppointmentsByPatientId,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    saveAppointment,
    cancelAppointment,
    deleteAppointment,
    getPatients
};
