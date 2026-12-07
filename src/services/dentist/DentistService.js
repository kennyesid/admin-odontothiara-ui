import { DatabaseService } from "@/lib/database/databaseService";

const GROUP_ID = 1;

const dentistDatabaseService = new DatabaseService("dentists", GROUP_ID, true);

const response = (code, message, content) => ({
  code,
  message,
  content,
});

/**
 * Obtiene todos los odontólogos activos de Supabase.
 */
export async function getAllDentists() {
  try {
    const data = await dentistDatabaseService.getAll("id", true);
    return response(200, "Odontólogos obtenidos correctamente.", data || []);
  } catch (error) {
    console.warn("No se pudo consultar la tabla dentists:", error.message);
    return response(500, "Error al obtener los odontólogos.", []);
  }
}
