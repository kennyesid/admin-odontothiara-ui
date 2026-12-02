import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, User, FileText, Save, X, Plus } from "lucide-react";
import DentalChart from "./DentalChart/DentalChart";
import ButtonGeneric from "./Common/Button/ButtonGeneric";
import { getAllPatients } from "@/services";
import {
  DENTAL_FINDINGS,
  DENTAL_POINTS
} from "@/constants/DentalConstants";
import { saveOdontogram, getLastOdontogram } from "@/services/visit/OdontogramService";

const now = new Date();
const offset = now.getTimezoneOffset() * 60000;
const localISOTime = new Date(now - offset).toISOString().slice(0, 16);

const initialFormData = {
  patientId: 0,
  date: localISOTime,
  preObservations: "",
  postObservations: "",
  teethMarks: {},
};

const PatientVisit = ({ onSaveVisit, patient }) => {
  const [formData, setFormData] = useState({
    ...initialFormData,
    patientId: patient?.id ? String(patient.id) : ""
  });

  const [loadingOdontogram, setLoadingOdontogram] = useState(false);
  const [hasPreviousOdontogram, setHasPreviousOdontogram] = useState(false);
  const [patients, setPatients] = useState(patient);
  const [selectedFinding, setSelectedFinding] = useState("CARIES");
  const [saving, setSaving] = useState(false);
  const [isNewVisit, setIsNewVisit] = useState(false);

  const loadLastOdontogram = async (patientId) => {
    if (!patientId) return;

    try {
      setLoadingOdontogram(true);

      const response = await getLastOdontogram(patientId);

      if (response?.code !== 200 || !response?.content) {
        setHasPreviousOdontogram(false);

        setFormData(prev => ({
          ...prev,
          teethMarks: {},
          preObservations: "",
          postObservations: ""
        }));

        return;
      }

      const odontogram = response.content;

      // Transformar los datos de Supabase.
      const teethMarks = mapOdontogramToTeethMarks(odontogram);

      // Actualizar el formulario.
      setFormData(prev => ({
        ...prev,
        patientId: String(patientId),
        preObservations: odontogram.pre_observations ?? "",
        postObservations: odontogram.post_observations ?? "",
        teethMarks
      }));

      setHasPreviousOdontogram(true);

      console.log("Último odontograma:", odontogram);
      console.log("Marcas transformadas:", teethMarks);

    } catch (error) {
      console.error("Error cargando odontograma:", error);

    } finally {
      setLoadingOdontogram(false);
    }
  };


  /**
   * Convierte un odontograma obtenido de Supabase
   * al formato que utiliza DentalChart.
   *
   * Estructura resultante:
   * {
   *   "54": {
   *     "identificador-superficie": "CARIES"
   *   },
   *   "55": {
   *     "identificador-superficie": "CARIES"
   *   }
   * }
   */
  const mapOdontogramToTeethMarks = (odontogram) => {
    if (!odontogram || !Array.isArray(odontogram.teeth)) {
      return {};
    }

    return odontogram.teeth.reduce((result, tooth) => {
      // Ignorar dientes eliminados lógicamente.
      if (tooth.state === false) {
        return result;
      }

      const toothNumber = String(tooth.tooth_number);

      result[toothNumber] = {};

      const surfaces = Array.isArray(tooth.surfaces)
        ? tooth.surfaces
        : [];

      surfaces.forEach((surface) => {
        // Ignorar superficies eliminadas lógicamente.
        if (surface.state === false) {
          return;
        }

        // Buscar el identificador utilizado por DentalChart.
        const dentalPoint = DENTAL_POINTS.find(
          (point) => point.surface === surface.surface
        );

        if (!dentalPoint) {
          console.warn(
            `No se encontró la superficie: ${surface.surface}`
          );

          return;
        }

        result[toothNumber][dentalPoint.id] = surface.finding;
      });

      return result;
    }, {});
  };


  const handleMarkTooth = (toothNum, marks) => {
    setFormData((prev) => ({
      ...prev,
      teethMarks: { ...prev.teethMarks, [toothNum]: marks },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const asdasd = "";
    // if (!formData.patientId) {
    //   return;
    // }

    // if (!dentistId) {
    //   console.error("No se encontró el odontólogo autenticado");
    //   return;
    // }

    try {
      setSaving(true);

      const result = await saveOdontogram({
        patientId: Number(formData.patientId),
        // dentistId: Number(dentistId),
        dentistId: 1,
        visitDate: new Date(formData.date).toISOString(),
        preObservations: formData.preObservations,
        postObservations: formData.postObservations,
        teethMarks: formData.teethMarks,
      });

      if (result.code !== 200) {
        throw new Error(result.message);
      }

      alert('asdasd');
      onSaveVisit?.(result.content);

      setFormData({
        ...initialFormData,
        date: localISOTime,
      });

      setSelectedFinding("CARIES");

    } catch (error) {
      console.error("Error registrando visita:", error);
      // Aquí puedes utilizar tu CustomNotification o sistema de notificaciones.
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    if (typeof setFormData === 'function') {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const formatToLocalDatetime = (dateValue) => {
    if (!dateValue) return '';
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return '';

      const offset = date.getTimezoneOffset() * 60000;
      const localISOTime = new Date(date.getTime() - offset).toISOString().slice(0, 16);
      return localISOTime;
    } catch (e) {
      return '';
    }
  };

  const labelStyle = "block text-xs font-semibold text-slate-500  tracking-wider mb-1 ml-1";
  const inputStyle = `w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-700 placeholder:text-slate-400`;
  const cardStyle = "p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow";

  const handleNewVisit = () => {
    setIsNewVisit(true);
    handleChange("preObservations", "");
  };

  useEffect(() => {
    if (patient?.id) {
      setFormData(prev => ({
        ...prev,
        patientId: String(patient.id),
        teethMarks: {}
      }));

      // loadLastOdontogram(patient.id);
      loadLastOdontogram(1);
    }
  }, [patient?.id]);

  useEffect(() => {
    const loadPatients = async () => {
      const data = await getAllPatients();
      setPatients(data[0]);
    };
    loadPatients();
  }, []);

  // console.log('information pasient::', JSON.stringify(patient));
  // console.log('information formData::', JSON.stringify(formData));

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="lg:col-span-7 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 ">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 border border-blue-200 overflow-hidden flex items-center justify-center shrink-0">
                {patient?.image ? (
                  <img
                    src={patient.image}
                    alt={`${patient?.name || ""} ${patient?.first_surname || ""}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7 text-blue-600" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-800">
                    {[patient?.name, patient?.first_surname, patient?.second_surname]
                      .filter(Boolean)
                      .join(" ") || "Paciente sin nombre"}
                  </h2>
                  {patient?.id && (
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                      Telefono: {patient.phone}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {patient?.occupation || "Ocupación no registrada"}
                  {patient?.age ? ` • ${patient.age} años` : ""}
                  {patient?.sexo ? ` • ${patient.sexo}` : ""}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {patient?.email ? `${patient.email}` : ""}</p>
              </div>
            </div>

            {/* {patient?.identity_card && (
              <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-left sm:text-right shrink-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  CI / Documento
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {patient.identity_card}
                </span>
              </div>
            )} */}
            <div className="flex items-center gap-2 shrink-0">
              {patient?.identity_card && (
                <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-left sm:text-right">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    CI / Documento
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {patient.identity_card}
                  </span>
                </div>
              )}

              <ButtonGeneric
                variant="primary"
                className="mt-4"
                onClick={handleNewVisit}
              >
                <Plus className="w-5 h-5" />
                Nueva consulta
              </ButtonGeneric>
            </div>
          </div>
          <div className="rounded-xl bg-sky-50/80 border border-sky-200/90 p-3.5 space-y-2 mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900">
                Última Visita Registrada
              </span>
              <span className="text-xs font-semibold text-sky-900 bg-sky-100 px-2.5 py-0.5 rounded-lg">
                Fecha y Hora de la Ultima Visita
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-semibold text-sky-900/90">
                  Última observación previa:
                </span>
                <span className="text-xs font-semibold text-sky-900 bg-sky-100 px-2.5 py-0.5 rounded-lg">
                  {formData?.date
                    ? formData.date.replace("T", " ")
                    : "Sin fecha"}
                </span>
              </div>

              {isNewVisit ? (
                <textarea
                  rows={3}
                  value={formData?.preObservations || ""}
                  onChange={(e) => handleChange("preObservations", e.target.value)}
                  placeholder="Escribe la observación de la nueva consulta..."
                  className="w-full text-xs text-slate-700 bg-white border border-sky-200 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-400/30 focus:border-sky-500 outline-none transition-all resize-y"
                  autoFocus
                />
              ) : (
                <p className="text-xs text-slate-700 bg-white/95 border border-sky-100 rounded-lg p-2.5 min-h-[54px] break-words">
                  {formData?.preObservations?.trim()
                    ? formData.preObservations
                    : "Sin observaciones registradas en el formulario."}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 mb-4">
            {/* <label className={labelStyle}>
              Seleccione el tipo odontológico
            </label> */}

            <div className="flex flex-wrap gap-3 mt-2">
              {DENTAL_FINDINGS.map((finding) => (
                <button
                  key={finding.value}
                  type="button"
                  onClick={() => setSelectedFinding(finding.value)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${selectedFinding === finding.value
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                    : "border-slate-200 bg-white"
                    }`}
                >
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: finding.color }}
                  />

                  <span className="text-sm font-medium text-slate-700">
                    {finding.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <DentalChart
            onMarkTooth={handleMarkTooth}
            markedTeeth={formData.teethMarks}
            selectedFinding={selectedFinding}
          />


        </div>
      </div>




      <div className="flex flex-row gap-2">
        <ButtonGeneric
          variant="cancelPrimary"
          className="mt-4"
          disabled={saving}
        >
          <X className="w-5 h-5" />
          {saving ? "Cancelando..." : "Cancelar"}
        </ButtonGeneric>

        <ButtonGeneric
          variant="primary"
          className="mt-4"
          disabled={saving}
        >
          <Save className="w-5 h-5" />
          {saving ? "Guardando..." : "Guardar Visita"}
        </ButtonGeneric>
      </div>


    </motion.form >
  );
};

export default PatientVisit;
