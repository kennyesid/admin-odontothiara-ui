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
import { getAllTreatmentTypes } from "@/services/treatment/TreatmentTypeService";
import { ResponsiveModal } from "./Common/Modal/Generic2026/ResponsiveModal";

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
  const [saving, setSaving] = useState(true);
  const [isNewVisit, setIsNewVisit] = useState(false);

  const [treatmentTypes, setTreatmentTypes] = useState([]);
  const [selectedTreatmentIds, setSelectedTreatmentIds] = useState([]);
  const [loadingTreatments, setLoadingTreatments] = useState(false);
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [customTreatmentPrices, setCustomTreatmentPrices] = useState({});
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);

  const [amountPaid, setAmountPaid] = useState("0");

  const currentBalance = Number(patient?.balance || 0);
  const paidAmount = Number(amountPaid || 0);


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

  const handleSubmit = async () => {
    if (saving) return;

    try {
      if (selectedTreatments.length === 0) {
        alert("Debes seleccionar al menos un tratamiento.");
        return;
      }

      if (!Number.isFinite(paidAmount) || paidAmount < 0) {
        alert("El importe a cuenta no es válido.");
        return;
      }

      if (paidAmount > currentBalance + totalTreatmentsAmount) {
        alert("El pago no puede superar el importe total pendiente.");
        return;
      }

      setSaving(true);

      const result = await saveOdontogram({
        patientId: Number(formData.patientId),
        dentistId: 1,
        appointmentId: null,
        visitDate: new Date(formData.date).toISOString(),
        preObservations: formData.preObservations,
        postObservations: formData.postObservations,
        teethMarks: formData.teethMarks,

        previousBalance: currentBalance,
        amountPaid: paidAmount,

        treatments: selectedTreatments.map((treatment) => ({
          id: treatment.id,
          name: treatment.name,
          original_price: Number(treatment.price || 0),
          final_price: getEffectiveTreatmentPrice(treatment),
          quantity: 1,
        })),
      });

      if (result.code !== 200) {
        throw new Error(result.message);
      }

      setIsConfirmationModalOpen(false);

      onSaveVisit?.(result.content);

      setSelectedFinding("CARIES");
      setSelectedTreatmentIds([]);
      setCustomTreatmentPrices({});
      setAmountPaid("0");
      setIsNewVisit(false);

    } catch (error) {
      console.error("Error registrando visita:", error);
      alert(error.message || "No se pudo registrar la visita.");
    } finally {
      setSaving(false);
    }
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   try {
  //     setSaving(true);

  //     const result = await saveOdontogram({
  //       patientId: Number(formData.patientId),
  //       // dentistId: Number(dentistId),
  //       dentistId: 1,
  //       visitDate: new Date(formData.date).toISOString(),
  //       preObservations: formData.preObservations,
  //       postObservations: formData.postObservations,
  //       teethMarks: formData.teethMarks,
  //     });

  //     if (result.code !== 200) {
  //       throw new Error(result.message);
  //     }

  //     alert('asdasd');
  //     onSaveVisit?.(result.content);

  //     setFormData({
  //       ...initialFormData,
  //       date: localISOTime,
  //     });

  //     setSelectedFinding("CARIES");

  //   } catch (error) {
  //     console.error("Error registrando visita:", error);
  //   } finally {
  //     setSaving(false);
  //     setSelectedTreatmentIds([]);
  //   }
  // };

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

  // const handleNewVisit = () => {
  //   setIsNewVisit(true);
  //   handleChange("preObservations", "");
  // };

  const handleNewVisit = () => {
    setSaving(false);
    setIsNewVisit(true);
    setFormData((prev) => ({
      ...prev,
      preObservations: "",
      teethMarks: {},
    }));
  };

  const getEffectiveTreatmentPrice = (treatment) => {
    if (Object.prototype.hasOwnProperty.call(customTreatmentPrices, treatment.id)) {
      return Number(customTreatmentPrices[treatment.id] || 0);
    }
    return Number(treatment.price || 0);
  };

  const handleTreatmentPriceChange = (treatmentId, rawValue) => {
    if (rawValue === "") {
      setCustomTreatmentPrices((prev) => ({
        ...prev,
        [treatmentId]: "",
      }));
      return;
    }

    const parsed = Number(rawValue);
    if (Number.isNaN(parsed) || parsed < 0) return;

    setCustomTreatmentPrices((prev) => ({
      ...prev,
      [treatmentId]: rawValue,
    }));
  };

  const handleToggleTreatment = (treatmentId) => {
    setSelectedTreatmentIds((prev) => {
      const exists = prev.includes(treatmentId);
      if (exists) {
        setCustomTreatmentPrices((pricesPrev) => {
          const next = { ...pricesPrev };
          delete next[treatmentId];
          return next;
        });
        return prev.filter((id) => id !== treatmentId);
      }
      return [...prev, treatmentId];
    });
  };

  const selectedTreatments = treatmentTypes.filter((item) =>
    selectedTreatmentIds.includes(item.id)
  );

  const totalTreatmentsAmount = selectedTreatments.reduce(
    (acc, item) => acc + getEffectiveTreatmentPrice(item),
    0
  );

  const newBalance = currentBalance + totalTreatmentsAmount - paidAmount;

  useEffect(() => {
    if (patient?.id) {
      setFormData(prev => ({
        ...prev,
        patientId: String(patient.id),
        teethMarks: {}
      }));
      loadLastOdontogram(patient.id);
      // loadLastOdontogram(1);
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

  useEffect(() => {
    const loadTreatmentTypes = async () => {
      try {
        setLoadingTreatments(true);
        const res = await getAllTreatmentTypes();

        if (res?.code === 200 && Array.isArray(res.content)) {
          setTreatmentTypes(res.content);
        } else {
          setTreatmentTypes([]);
        }
      } catch (error) {
        console.error("Error cargando tipos de tratamiento:", error);
        setTreatmentTypes([]);
      } finally {
        setLoadingTreatments(false);
      }
    };

    loadTreatmentTypes();
  }, []);

  return (
    <motion.form
      // onSubmit={handleSubmit}
      onSubmit={(e) => e.preventDefault()}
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

            <div className="flex items-center gap-2 shrink-0">
              {patient?.identity_card && (
                <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-left sm:text-right">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Documento
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {patient.identity_card}
                  </span>
                </div>
              )}

              <ButtonGeneric
                type="button"
                variant="primary"
                className="mt-4"
                disabled={!saving}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNewVisit();
                }}
              >
                <Plus className="w-5 h-5" />
                Nueva consulta
              </ButtonGeneric>
            </div>
          </div>
          <div className="rounded-xl bg-sky-50/80 border border-sky-200/90 p-3.5 space-y-2 mt-4">

            {isNewVisit ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900">
                  Observación:
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900">
                  Última Visita Registrada
                </span>
                <span className="text-xs font-semibold text-sky-900 bg-sky-100 px-2.5 py-0.5 rounded-lg">
                  Fecha Ultima Visita: {formData?.date
                    ? formData.date.replace("T", " ")
                    : "Sin fecha"}
                </span>
              </div>
            )}
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-sky-900/90 block mb-1">
                    Observación previa:
                  </label>
                  {isNewVisit ? (
                    <textarea
                      rows={3}
                      value={formData?.preObservations || ""}
                      onChange={(e) => handleChange("preObservations", e.target.value)}
                      placeholder="Escribe la observación previa..."
                      className="w-full text-xs text-slate-700 bg-white border border-sky-200 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-400/30 focus:border-sky-500 outline-none transition-all resize-y"
                      autoFocus
                    />
                  ) : (
                    <p className="text-xs text-slate-700 bg-white/95 border border-sky-100 rounded-lg p-2.5 min-h-[54px] break-words">
                      {formData?.preObservations?.trim()
                        ? formData.preObservations
                        : "Sin observaciones previas registradas."}
                    </p>
                  )}
                </div>

                {/* Columna 2: Observación Posterior */}
                <div>
                  <label className="text-[11px] font-semibold text-sky-900/90 block mb-1">
                    Observación posterior:
                  </label>

                  {isNewVisit ? (
                    <textarea
                      rows={3}
                      value={formData?.postObservations || ""}
                      onChange={(e) => handleChange("postObservations", e.target.value)}
                      placeholder="Escribe la observación posterior..."
                      className="w-full text-xs text-slate-700 bg-white border border-sky-200 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-400/30 focus:border-sky-500 outline-none transition-all resize-y"
                    />
                  ) : (
                    <p className="text-xs text-slate-700 bg-white/95 border border-sky-100 rounded-lg p-2.5 min-h-[54px] break-words">
                      {formData?.postObservations?.trim()
                        ? formData.postObservations
                        : "Sin observaciones posteriores registradas."}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsVisitModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all cursor-pointer shrink-0"
            >
              <span>Total:</span>
              <span className="font-bold tabular-nums">
                {totalTreatmentsAmount.toFixed(2)}
              </span>
            </button>
          </div>
          <div className="mt-4 mb-4">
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

      <ResponsiveModal
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
        onConfirm={() => setIsVisitModalOpen(false)}
        title="Detalle de Consulta y Tratamientos"
        subtitle={
          [patient?.name, patient?.first_surname, patient?.second_surname]
            .filter(Boolean)
            .join(" ") || "Paciente"
        }
        size="4xl"
        confirmText="Aceptar"
        cancelText="Cerrar"
      >
        <div className="rounded-xl bg-white border border-slate-200/90 p-4 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 shrink-0">
                  Tratamientos:
                </span>

                {selectedTreatments.map((treatment) => (
                  <span
                    key={treatment.id}
                    className="relative inline-flex items-center px-2.5 py-0.5 pr-3 rounded-full text-xs font-medium bg-sky-50 text-sky-800 border border-sky-200 max-w-[200px]"
                    title={treatment.name}
                  >
                    <span className="truncate">{treatment.name}</span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleTreatment(treatment.id);
                      }}
                      aria-label={`Quitar ${treatment.name}`}
                      title={`Quitar ${treatment.name}`}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-sm ring-2 ring-white transition-all cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5 stroke-[2.75]" />
                    </button>
                  </span>
                ))}
              </div>

              <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg shrink-0">
                {selectedTreatmentIds.length} seleccionados
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200/80 rounded-lg bg-slate-50/40">
              {loadingTreatments ? (
                <p className="text-xs text-slate-500 p-3">
                  Cargando tratamientos...
                </p>
              ) : treatmentTypes.length === 0 ? (
                <p className="text-xs text-slate-500 p-3">
                  No hay tratamientos disponibles.
                </p>
              ) : (

                treatmentTypes.map((treatment) => {
                  const isChecked = selectedTreatmentIds.includes(treatment.id);
                  const basePriceNumber = Number(treatment.price || 0);
                  const effectivePrice = getEffectiveTreatmentPrice(treatment);
                  const inputValue = isChecked
                    ? (Object.prototype.hasOwnProperty.call(customTreatmentPrices, treatment.id)
                      ? customTreatmentPrices[treatment.id]
                      : basePriceNumber)
                    : basePriceNumber;

                  return (
                    <div
                      key={treatment.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors text-xs sm:text-sm ${isChecked
                        ? "bg-blue-50/80 text-slate-900 font-medium"
                        : "hover:bg-slate-100/70 text-slate-700"
                        }`}
                    >
                      <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleTreatment(treatment.id)}
                          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                        />
                        <span className="truncate" title={treatment.name}>
                          {treatment.name}
                        </span>
                      </label>

                      {isChecked ? (
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={inputValue}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleTreatmentPriceChange(treatment.id, e.target.value)}
                          aria-label={`Precio de ${treatment.name}`}
                          className="w-28 px-2 py-1 text-right font-semibold text-slate-800 bg-white border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none tabular-nums shrink-0"
                        />
                      ) : (
                        <span className="w-28 text-right font-semibold text-slate-500 tabular-nums shrink-0">
                          {basePriceNumber.toFixed(2)}
                        </span>
                      )}
                    </div>
                  );
                })

              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Total tratamientos:
            </span>
            <span className="text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg tabular-nums">
              {totalTreatmentsAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </ResponsiveModal>

      <ResponsiveModal
        isOpen={isConfirmationModalOpen}
        onClose={() => setIsConfirmationModalOpen(false)}
        onConfirm={handleSubmit}
        title="Confirmar registro de visita"
        subtitle="Revisa la información antes de guardar"
        size="4xl"
        confirmText={saving ? "Guardando..." : "Confirmar visita"}
        cancelText="Volver"
      >
        <div className="space-y-4">

          {/* Información del paciente */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Información del paciente
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-slate-500">Nombre completo</p>
                <p className="text-sm font-semibold text-slate-800">
                  {[
                    patient?.name,
                    patient?.first_surname,
                    patient?.second_surname
                  ].filter(Boolean).join(" ")}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Documento</p>
                <p className="text-sm font-semibold text-slate-800">
                  {patient?.identity_card || "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Teléfono</p>
                <p className="text-sm font-semibold text-slate-800">
                  {patient?.phone || "No registrado"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Fecha de visita</p>
                <p className="text-sm font-semibold text-slate-800">
                  {formData.date?.replace("T", " ")}
                </p>
              </div>
            </div>
          </div>

          {/* Observaciones */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Observaciones de la visita
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-1">
                  Observación previa
                </p>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3 min-h-14 whitespace-pre-wrap">
                  {formData.preObservations || "Sin observaciones"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-600 mb-1">
                  Observación posterior
                </p>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3 min-h-14 whitespace-pre-wrap">
                  {formData.postObservations || "Sin observaciones"}
                </p>
              </div>
            </div>
          </div>

          {/* Tratamientos seleccionados */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tratamientos seleccionados
              </h3>

              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                {selectedTreatments.length} tratamientos
              </span>
            </div>

            {selectedTreatments.length === 0 ? (
              <p className="text-sm text-slate-500">
                No se seleccionaron tratamientos.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {selectedTreatments.map((treatment) => (
                  <div
                    key={treatment.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {treatment.name}
                    </span>

                    <span className="text-sm font-semibold text-slate-800 tabular-nums">
                      Bs {getEffectiveTreatmentPrice(treatment).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-slate-200 flex justify-between items-center">
              <span className="text-sm font-bold text-slate-700">
                Total tratamientos
              </span>

              <span className="text-lg font-bold text-emerald-700 tabular-nums">
                Bs {totalTreatmentsAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Resumen financiero */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Resumen financiero
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                <p className="text-xs font-semibold text-amber-800">
                  Saldo actual
                </p>

                <p className="text-xl font-bold text-amber-900 tabular-nums mt-1">
                  Bs {currentBalance.toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 border border-blue-200 p-3">
                <p className="text-xs font-semibold text-blue-800">
                  Total tratamientos
                </p>

                <p className="text-xl font-bold text-blue-900 tabular-nums mt-1">
                  Bs {totalTreatmentsAmount.toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                <label className="text-xs font-semibold text-emerald-800">
                  A cuenta (Bs)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="w-full mt-1 px-2 py-1.5 rounded-lg border border-emerald-300 bg-white text-lg font-bold text-emerald-900 outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Nuevo saldo pendiente
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  Saldo actual + tratamientos - pago
                </p>
              </div>

              <p className={`text-xl font-bold tabular-nums ${newBalance > 0
                ? "text-rose-600"
                : "text-emerald-600"
                }`}>
                Bs {newBalance.toFixed(2)}
              </p>
            </div>
          </div>

        </div>
      </ResponsiveModal>

      <div className="flex flex-row gap-2">
        <ButtonGeneric
          variant="cancelPrimary"
          className="mt-4"
          disabled={saving}
        >
          <X className="w-5 h-5" />
          Cancelar
        </ButtonGeneric>

        <ButtonGeneric
          type="button"
          variant="primary"
          className="mt-4"
          disabled={saving}
          onClick={() => setIsConfirmationModalOpen(true)}
        >
          <Save className="w-5 h-5" />
          Guardar Visita
        </ButtonGeneric>
        {/* <ButtonGeneric
          variant="primary"
          className="mt-4"
          disabled={saving}
        >
          <Save className="w-5 h-5" />
          Guardar Visita
        </ButtonGeneric> */}
      </div>
    </motion.form >
  );
};

export default PatientVisit;
