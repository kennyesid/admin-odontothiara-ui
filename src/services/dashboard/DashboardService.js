import { calendarService } from "@/services/calendar/CalendarService2026";
import { getAllPatients } from "@/services/user/UserService";
import { getAllMovements } from "@/services/movement/MovementService";
import { getAllOdontogramTreatments } from "@/services/visit/OdontogramService";
import { getAllTreatmentTypes } from "@/services/treatment/TreatmentTypeService";
import { getAllDentists } from "@/services/dentist/DentistService";

/**
 * Carga en paralelo toda la información requerida para el Dashboard desde Supabase.
 */
export async function getDashboardData() {
  const [
    appointmentsRes,
    patientsRes,
    movementsRes,
    odontogramTreatmentsRes,
    treatmentTypesRes,
    dentistsRes,
  ] = await Promise.allSettled([
    calendarService.getAllAppointments(),
    getAllPatients(),
    getAllMovements(),
    getAllOdontogramTreatments(),
    getAllTreatmentTypes(),
    getAllDentists(),
  ]);

  const extractContent = (settledResult) => {
    if (settledResult.status !== "fulfilled") return [];
    const value = settledResult.value;
    if (value?.code === 200 && Array.isArray(value.content)) {
      return value.content;
    }
    return [];
  };

  return {
    code: 200,
    message: "Datos del dashboard obtenidos correctamente.",
    content: {
      appointments: extractContent(appointmentsRes),
      patients: extractContent(patientsRes),
      movements: extractContent(movementsRes),
      odontogramTreatments: extractContent(odontogramTreatmentsRes),
      treatmentTypes: extractContent(treatmentTypesRes),
      dentists: extractContent(dentistsRes),
    },
  };
}
