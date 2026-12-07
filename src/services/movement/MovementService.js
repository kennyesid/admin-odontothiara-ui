import { DatabaseService } from "@/lib/database/databaseService";

const groupId = 1;

const movementDatabaseService = new DatabaseService("movements", groupId, true);
const patientDatabaseService = new DatabaseService("patients", groupId, true);

const response = (code, message, content) => ({
  code,
  message,
  content,
});

/**
 * Obtiene todos los movimientos económicos activos ordenados del más reciente al más antiguo.
 */
export async function getAllMovements() {
  try {
    const data = await movementDatabaseService.getAll("created_at", false);
    return response(200, "Movimientos obtenidos correctamente.", data || []);
  } catch (error) {
    console.error("Error en getAllMovements:", error.message);
    return response(500, "Error al obtener los movimientos.", []);
  }
}

/**
 * Obtiene los movimientos económicos activos de un paciente ordenados del más reciente al más antiguo.
 */
export async function getMovementsByPatientId(patientId) {
  try {
    if (!patientId) {
      return response(400, "El ID del paciente es requerido.", []);
    }

    const data = await movementDatabaseService.getAllByField(
      "patient_id",
      patientId,
      "created_at",
      false
    );

    return response(200, "Movimientos obtenidos correctamente.", data || []);
  } catch (error) {
    console.error("Error en getMovementsByPatientId:", error.message);
    return response(500, "Error al obtener los movimientos del paciente.", []);
  }
}

/**
 * Registra un abono/pago a la deuda actual del paciente en la tabla movements
 * y actualiza su saldo en la tabla patients.
 */
export async function registerPatientPayment({
  patientId,
  amountPaid,
  description = "",
}) {
  try {
    if (!patientId) {
      return response(400, "Paciente no válido.", null);
    }

    const paid = Number(Number(amountPaid).toFixed(2));
    if (Number.isNaN(paid) || paid <= 0) {
      return response(400, "El monto del abono debe ser mayor a 0.", null);
    }

    const freshPatient = await patientDatabaseService.getByField("id", patientId);
    if (!freshPatient) {
      return response(404, "No se encontró el paciente.", null);
    }

    const previousBalance = Number(Number(freshPatient.balance || 0).toFixed(2));
    if (previousBalance <= 0) {
      return response(400, "El paciente no tiene deuda pendiente.", null);
    }

    if (paid > previousBalance) {
      return response(
        400,
        `El abono (Bs ${paid.toFixed(2)}) no puede superar la deuda actual (Bs ${previousBalance.toFixed(2)}).`,
        null
      );
    }

    const newBalance = Number((previousBalance - paid).toFixed(2));

    const movementResult = await movementDatabaseService.create({
      patient_id: Number(patientId),
      odontogram_id: null,
      movement_type: "PAYMENT",
      previous_balance: previousBalance,
      total_treatments_amount: 0,
      amount_paid: paid,
      new_balance: newBalance,
      description: description?.trim() || "Abono a deuda del paciente.",
    });

    if (!movementResult?.id) {
      return response(500, "No se pudo registrar el movimiento de abono.", null);
    }

    try {
      const updatedPatient = await patientDatabaseService.update("id", patientId, {
        balance: newBalance,
      });

      if (!updatedPatient) {
        throw new Error("No se pudo actualizar el saldo del paciente.");
      }

      return response(200, "Abono registrado correctamente.", {
        movement: movementResult,
        patient: updatedPatient,
        previousBalance,
        amountPaid: paid,
        newBalance,
      });
    } catch (updateError) {
      // Revertir el movimiento si falla la actualización del saldo del paciente.
      await movementDatabaseService.delete("id", movementResult.id);
      throw updateError;
    }
  } catch (error) {
    console.error("Error en registerPatientPayment:", error.message);
    return response(
      500,
      error.message || "Error al registrar el abono.",
      null
    );
  }
}
