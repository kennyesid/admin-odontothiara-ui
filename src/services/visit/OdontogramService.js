
import { DENTAL_POINTS } from '@/constants/DentalConstants';
import { DatabaseService } from '@/lib/database/databaseService';
// import { patientDatabaseService } from '@/services/user/UserService'

// ============================================
// CONFIGURACIÓN
// ============================================

const groupId = 1;

const odontogramDatabaseService = new DatabaseService(
    'odontograms',
    groupId,
    true
);

const odontogramTeethDatabaseService = new DatabaseService(
    'odontogram_teeth',
    groupId,
    true
);

const odontogramSurfacesDatabaseService = new DatabaseService(
    'odontogram_surfaces',
    groupId,
    true
);

const odontogramService = new DatabaseService(
    "odontograms",
    groupId,
    true
);

const odontogramToothService = new DatabaseService(
    "odontogram_teeth",
    groupId,
    true
);

const odontogramSurfaceService = new DatabaseService(
    "odontogram_surfaces",
    groupId,
    true
);

const odontogramTreatmentService = new DatabaseService(
    "odontogram_treatments",
    groupId,
    true
);

const movementService = new DatabaseService(
    "movements",
    groupId,
    true
);

export const patientDatabaseService = new DatabaseService("patients", groupId, true);

// ============================================
// RESPUESTA GENÉRICA
// ============================================

const response = (code, message, content) => ({
    code,
    message,
    content
});

// ============================================
// ODONTOGRAMS
// ============================================

/**
 * Obtener todos los odontogramas activos.
 */
export async function getAllOdontograms() {
    try {
        const data = await odontogramDatabaseService.getAll(
            'id',
            false
        );

        return response(
            200,
            'Odontogramas obtenidos correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getAllOdontograms:', error.message);

        return response(
            500,
            'Error al obtener los odontogramas',
            []
        );
    }
}

/**
 * Obtener odontogramas de un paciente.
 */
export async function getOdontogramsByPatientId(patientId) {
    try {
        const data = await odontogramDatabaseService.getAllByField(
            'patient_id',
            patientId,
            'created_at',
            false
        );

        return response(
            200,
            'Odontogramas del paciente obtenidos correctamente',
            data
        );
    } catch (error) {
        console.error(
            'Error en getOdontogramsByPatientId:',
            error.message
        );

        return response(
            500,
            'Error al obtener los odontogramas del paciente',
            []
        );
    }
}

/**
 * Obtener un odontograma por ID.
 */
export async function getOdontogramById(id) {
    try {
        const data = await odontogramDatabaseService.getByField(
            'id',
            id
        );

        if (!data) {
            return response(
                404,
                'Odontograma no encontrado',
                null
            );
        }

        return response(
            200,
            'Odontograma obtenido correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getOdontogramById:', error.message);

        return response(
            500,
            'Error al consultar el odontograma',
            null
        );
    }
}

/**
 * Crear un odontograma.
 */
export async function createOdontogram(data) {
    try {
        const result = await odontogramDatabaseService.create(data);

        return response(
            201,
            'Odontograma creado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en createOdontogram:', error.message);

        return response(
            400,
            'Error al crear el odontograma',
            null
        );
    }
}

/**
 * Actualizar un odontograma.
 */
export async function updateOdontogram(id, updates) {
    try {
        const result = await odontogramDatabaseService.update(
            'id',
            id,
            updates
        );

        if (!result) {
            return response(
                404,
                'Odontograma no encontrado',
                null
            );
        }

        return response(
            200,
            'Odontograma actualizado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en updateOdontogram:', error.message);

        return response(
            400,
            'Error al actualizar el odontograma',
            null
        );
    }
}

/**
 * Eliminación lógica de un odontograma.
 */
export async function deleteOdontogram(id) {
    try {
        const result = await odontogramDatabaseService.update(
            'id',
            id,
            { state: false }
        );

        if (!result) {
            return response(
                404,
                'Odontograma no encontrado',
                false
            );
        }

        return response(
            200,
            'Odontograma eliminado correctamente',
            true
        );
    } catch (error) {
        console.error('Error en deleteOdontogram:', error.message);

        return response(
            500,
            'Error al eliminar el odontograma',
            false
        );
    }
}

// ============================================
// ODONTOGRAM TEETH
// ============================================

/**
 * Obtener dientes de un odontograma.
 */
export async function getTeethByOdontogramId(odontogramId) {
    try {
        const data = await odontogramTeethDatabaseService.getAllByField(
            'odontogram_id',
            odontogramId
        );

        return response(
            200,
            'Dientes obtenidos correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getTeethByOdontogramId:', error.message);

        return response(
            500,
            'Error al obtener los dientes',
            []
        );
    }
}

/**
 * Registrar un diente.
 */
export async function createOdontogramTooth(data) {
    try {
        const result = await odontogramTeethDatabaseService.create(data);

        return response(
            201,
            'Diente registrado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en createOdontogramTooth:', error.message);

        return response(
            400,
            'Error al registrar el diente',
            null
        );
    }
}

/**
 * Actualizar un diente.
 */
export async function updateOdontogramTooth(id, updates) {
    try {
        const result = await odontogramTeethDatabaseService.update(
            'id',
            id,
            updates
        );

        if (!result) {
            return response(404, 'Diente no encontrado', null);
        }

        return response(
            200,
            'Diente actualizado correctamente',
            result
        );
    } catch (error) {
        console.error('Error en updateOdontogramTooth:', error.message);

        return response(
            400,
            'Error al actualizar el diente',
            null
        );
    }
}

/**
 * Eliminación lógica de un diente.
 */
export async function deleteOdontogramTooth(id) {
    try {
        const result = await odontogramTeethDatabaseService.update(
            'id',
            id,
            { state: false }
        );

        if (!result) {
            return response(404, 'Diente no encontrado', false);
        }

        return response(
            200,
            'Diente eliminado correctamente',
            true
        );
    } catch (error) {
        console.error('Error en deleteOdontogramTooth:', error.message);

        return response(
            500,
            'Error al eliminar el diente',
            false
        );
    }
}

// ============================================
// ODONTOGRAM SURFACES
// ============================================

/**
 * Obtener superficies de un diente.
 */
export async function getSurfacesByToothId(toothId) {
    try {
        const data = await odontogramSurfacesDatabaseService.getAllByField(
            'tooth_id',
            toothId
        );

        return response(
            200,
            'Superficies obtenidas correctamente',
            data
        );
    } catch (error) {
        console.error('Error en getSurfacesByToothId:', error.message);

        return response(
            500,
            'Error al obtener las superficies',
            []
        );
    }
}

/**
 * Registrar una superficie.
 */
export async function createOdontogramSurface(data) {
    try {
        const result = await odontogramSurfacesDatabaseService.create(data);

        return response(
            201,
            'Superficie registrada correctamente',
            result
        );
    } catch (error) {
        console.error('Error en createOdontogramSurface:', error.message);

        return response(
            400,
            'Error al registrar la superficie',
            null
        );
    }
}

/**
 * Actualizar una superficie.
 */
export async function updateOdontogramSurface(id, updates) {
    try {
        const result = await odontogramSurfacesDatabaseService.update(
            'id',
            id,
            updates
        );

        if (!result) {
            return response(404, 'Superficie no encontrada', null);
        }

        return response(
            200,
            'Superficie actualizada correctamente',
            result
        );
    } catch (error) {
        console.error('Error en updateOdontogramSurface:', error.message);

        return response(
            400,
            'Error al actualizar la superficie',
            null
        );
    }
}

/**
 * Eliminación lógica de una superficie.
 */
export async function deleteOdontogramSurface(id) {
    try {
        const result = await odontogramSurfacesDatabaseService.update(
            'id',
            id,
            { state: false }
        );

        if (!result) {
            return response(404, 'Superficie no encontrada', false);
        }

        return response(
            200,
            'Superficie eliminada correctamente',
            true
        );
    } catch (error) {
        console.error('Error en deleteOdontogramSurface:', error.message);

        return response(
            500,
            'Error al eliminar la superficie',
            false
        );
    }
}

// export const saveOdontogram = async ({
//     patientId,
//     dentistId,
//     appointmentId = null,
//     visitDate,
//     preObservations,
//     postObservations,
//     teethMarks,
// }) => {
//     try {
//         // 1. Guardar el encabezado del odontograma.
//         const odontogramResult = await odontogramService.create({
//             patient_id: patientId,
//             dentist_id: dentistId,
//             appointment_id: appointmentId,
//             visit_date: visitDate,
//             pre_observations: preObservations,
//             post_observations: postObservations,
//             notes: null,
//         });

//         if (!odontogramResult?.id) {
//             throw new Error(
//                 odontogramResult?.message || "No se pudo crear el odontograma"
//             );
//         }

//         const odontogramId = odontogramResult.id;

//         // 2. Recorrer los dientes que tienen hallazgos.
//         for (const [toothNumber, surfaces] of Object.entries(teethMarks)) {
//             const selectedSurfaces = Object.entries(surfaces).filter(
//                 ([, finding]) => Boolean(finding)
//             );

//             if (selectedSurfaces.length === 0) continue;

//             const toothNumberValue = Number(toothNumber);

//             const dentition =
//                 toothNumberValue >= 51 && toothNumberValue <= 85
//                     ? "TEMPORARY"
//                     : "PERMANENT";

//             // 3. Crear el registro del diente.
//             const toothResult = await odontogramToothService.create({
//                 odontogram_id: odontogramId,
//                 tooth_number: toothNumberValue,
//                 dentition,
//                 tooth_condition: null,
//                 notes: null,
//             });

//             if (!toothResult?.id) {
//                 throw new Error(
//                     toothResult?.message ||
//                     `No se pudo guardar el diente ${toothNumber}`
//                 );
//             }

//             const toothId = toothResult.id;

//             // 4. Crear los hallazgos de cada superficie.
//             for (const [surfaceId, finding] of selectedSurfaces) {
//                 const point = DENTAL_POINTS.find(
//                     (item) => item.id === surfaceId
//                 );

//                 if (!point) {
//                     throw new Error(
//                         `No se encontró la superficie ${surfaceId}`
//                     );
//                 }

//                 const surfaceResult = await odontogramSurfaceService.create({
//                     tooth_id: toothId,
//                     surface: point.surface,
//                     finding,
//                     notes: null,
//                 });

//                 if (!surfaceResult?.id) {
//                     throw new Error(
//                         surfaceResult?.message ||
//                         `No se pudo guardar la superficie ${surfaceId}`
//                     );
//                 }
//             }
//         }

//         return {
//             code: 200,
//             message: "Odontograma registrado correctamente",
//             content: odontogramResult.content,
//         };
//     } catch (error) {
//         console.error("Error guardando odontograma:", error);

//         return {
//             code: 500,
//             message: error.message || "Error al registrar el odontograma",
//             content: null,
//         };
//     }
// };

export const saveOdontogram = async ({
    patientId,
    dentistId,
    appointmentId = null,
    visitDate,
    preObservations,
    postObservations,
    teethMarks,
    treatments = [],
    amountPaid = 0,
    previousBalance = 0,
}) => {
    try {
        const paid = Number(amountPaid);
        const balance = Number(previousBalance);

        const totalTreatmentsAmount = treatments.reduce(
            (total, treatment) =>
                total + Number(treatment.final_price || 0),
            0
        );

        if (paid < 0 || balance < 0) {
            throw new Error("Los importes no pueden ser negativos.");
        }

        if (paid > balance + totalTreatmentsAmount) {
            throw new Error(
                "El pago no puede superar el saldo pendiente total."
            );
        }

        const newBalance =
            balance + totalTreatmentsAmount - paid;

        // 1. Crear encabezado del odontograma.
        const odontogramResult = await odontogramService.create({
            patient_id: patientId,
            dentist_id: dentistId,
            appointment_id: appointmentId,
            visit_date: visitDate,
            pre_observations: preObservations,
            post_observations: postObservations,
            notes: null,
        });

        if (!odontogramResult?.id) {
            throw new Error("No se pudo crear el odontograma.");
        }

        const odontogramId = odontogramResult.id;

        // 2. Guardar dientes y superficies.
        for (const [toothNumber, surfaces] of Object.entries(teethMarks)) {
            const selectedSurfaces = Object.entries(surfaces).filter(
                ([, finding]) => Boolean(finding)
            );

            if (selectedSurfaces.length === 0) continue;

            const toothNumberValue = Number(toothNumber);

            const dentition =
                toothNumberValue >= 51 && toothNumberValue <= 85
                    ? "TEMPORARY"
                    : "PERMANENT";

            const toothResult = await odontogramToothService.create({
                odontogram_id: odontogramId,
                tooth_number: toothNumberValue,
                dentition,
                tooth_condition: null,
                notes: null,
            });

            if (!toothResult?.id) {
                throw new Error(
                    `No se pudo guardar el diente ${toothNumber}.`
                );
            }

            const toothId = toothResult.id;

            for (const [surfaceId, finding] of selectedSurfaces) {
                const point = DENTAL_POINTS.find(
                    (item) => item.id === surfaceId
                );

                if (!point) {
                    throw new Error(
                        `No se encontró la superficie ${surfaceId}.`
                    );
                }

                const surfaceResult = await odontogramSurfaceService.create({
                    tooth_id: toothId,
                    surface: point.surface,
                    finding,
                    notes: null,
                });

                if (!surfaceResult?.id) {
                    throw new Error(
                        `No se pudo guardar la superficie ${surfaceId}.`
                    );
                }
            }
        }

        // 3. Guardar tratamientos asociados al odontograma.
        for (const treatment of treatments) {
            const originalPrice = Number(treatment.original_price || 0);
            const finalPrice = Number(treatment.final_price || 0);
            const quantity = Number(treatment.quantity || 1);

            const treatmentResult =
                await odontogramTreatmentService.create({
                    odontogram_id: odontogramId,
                    treatment_type_id: treatment.id,
                    treatment_name: treatment.name,
                    original_price: originalPrice,
                    final_price: finalPrice,
                    discount: Math.max(0, originalPrice - finalPrice),
                    quantity,
                    subtotal: finalPrice * quantity,
                });

            if (!treatmentResult?.id) {
                throw new Error(
                    `No se pudo guardar el tratamiento ${treatment.name}.`
                );
            }
        }

        // 4. Registrar movimiento económico.
        const movementResult = await movementService.create({
            patient_id: patientId,
            odontogram_id: odontogramId,
            movement_type: "CONSULTATION",
            previous_balance: balance,
            total_treatments_amount: totalTreatmentsAmount,
            amount_paid: paid,
            new_balance: newBalance,
            description: "Movimiento generado por visita odontológica.",
        });

        if (!movementResult?.id) {
            throw new Error("No se pudo registrar el movimiento económico.");
        }

        // 5. Actualizar el saldo del paciente.
        const patientUpdateResult = await patientDatabaseService.update(
            "id",
            patientId,
            {
                balance: newBalance,
            }
        );

        if (!patientUpdateResult) {
            throw new Error("No se pudo actualizar el saldo del paciente.");
        }

        return {
            code: 200,
            message: "Visita registrada correctamente.",
            content: {
                odontogram: odontogramResult,
                movement: movementResult,
                previousBalance: balance,
                totalTreatmentsAmount,
                amountPaid: paid,
                newBalance,
            },
        };

    } catch (error) {
        console.error("Error guardando odontograma:", error);

        return {
            code: 500,
            message: error.message || "Error al registrar la visita.",
            content: null,
        };
    }
};

/**
 * Obtener todos los tratamientos registrados en odontogramas activos.
 */
export async function getAllOdontogramTreatments() {
    try {
        const data = await odontogramTreatmentService.getAll(
            'created_at',
            false
        );

        return response(
            200,
            'Tratamientos de odontogramas obtenidos correctamente',
            data || []
        );
    } catch (error) {
        console.error('Error en getAllOdontogramTreatments:', error.message);

        return response(
            500,
            'Error al obtener los tratamientos de odontogramas',
            []
        );
    }
}

/**
 * Obtener el último odontograma activo de un paciente con sus dientes y superficies.
 */
export async function getLastOdontogram(patientId) {
    try {
        const odontogramsRes = await getOdontogramsByPatientId(patientId);
        const odontograms = Array.isArray(odontogramsRes?.content)
            ? odontogramsRes.content
            : [];

        // Filtrar odontogramas activos y ordenar por created_at desc, id desc
        const activeOdontograms = odontograms
            .filter((item) => item.state === true)
            .sort((a, b) => {
                const dateDiff = new Date(b.created_at) - new Date(a.created_at);
                if (dateDiff !== 0) return dateDiff;
                return Number(b.id) - Number(a.id);
            });

        const latestOdontogram = activeOdontograms[0] || null;

        if (!latestOdontogram) {
            return response(
                404,
                'No se encontró un odontograma activo para el paciente',
                null
            );
        }

        const teethRes = await getTeethByOdontogramId(latestOdontogram.id);
        const teeth = Array.isArray(teethRes?.content)
            ? teethRes.content
            : [];

        const teethWithSurfaces = await Promise.all(
            teeth.map(async (tooth) => {
                const surfacesRes = await getSurfacesByToothId(tooth.id);
                const surfaces = Array.isArray(surfacesRes?.content)
                    ? surfacesRes.content
                    : [];

                return {
                    ...tooth,
                    surfaces,
                };
            })
        );

        return response(
            200,
            'Último odontograma obtenido correctamente',
            {
                ...latestOdontogram,
                teeth: teethWithSurfaces,
            }
        );
    } catch (error) {
        console.error(
            'Error en getLatestOdontogramByPatientId:',
            error.message
        );

        return response(
            500,
            'Error al obtener el último odontograma del paciente',
            null
        );
    }
};