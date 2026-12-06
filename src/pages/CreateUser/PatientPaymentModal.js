import React, { useEffect, useState } from "react";
import { DollarSign, History, Wallet } from "lucide-react";
import { ResponsiveModal } from "@/components/Common/Modal/Generic2026/ResponsiveModal";
import {
  getMovementsByPatientId,
  registerPatientPayment,
} from "@/services/movement/MovementService";
import { showToast } from "@/utils/showToast";

const PatientPaymentModal = ({
  isOpen,
  patient,
  onClose,
  onPaymentSuccess,
}) => {
  const [amountPaid, setAmountPaid] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [movements, setMovements] = useState([]);
  const [loadingMovements, setLoadingMovements] = useState(false);

  const currentBalance = Number(Number(patient?.balance || 0).toFixed(2));
  const parsedAmount = Number(amountPaid);
  const isValidNumeric = !Number.isNaN(parsedAmount) && parsedAmount > 0;
  const projectedBalance = isValidNumeric
    ? Math.max(0, Number((currentBalance - parsedAmount).toFixed(2)))
    : currentBalance;

  useEffect(() => {
    if (!isOpen || !patient?.id) return;

    setAmountPaid("");
    setDescription("");
    setErrorMessage("");

    let isMounted = true;
    const loadMovements = async () => {
      setLoadingMovements(true);
      const res = await getMovementsByPatientId(patient.id);
      if (isMounted) {
        setMovements(res?.code === 200 && Array.isArray(res.content) ? res.content : []);
        setLoadingMovements(false);
      }
    };

    loadMovements();
    return () => {
      isMounted = false;
    };
  }, [isOpen, patient?.id]);

  const patientFullName = [
    patient?.name,
    patient?.first_surname,
    patient?.second_surname,
  ]
    .filter(Boolean)
    .join(" ");

  const handleAmountChange = (value) => {
    setErrorMessage("");
    if (value === "") {
      setAmountPaid("");
      return;
    }

    const numeric = Number(value);
    if (Number.isNaN(numeric) || numeric < 0) return;

    setAmountPaid(value);
  };

  const handlePayFull = () => {
    if (currentBalance <= 0) return;
    setErrorMessage("");
    setAmountPaid(currentBalance.toFixed(2));
  };

  const handleConfirm = async () => {
    if (!patient?.id) return;

    if (currentBalance <= 0) {
      setErrorMessage("El paciente no tiene deuda pendiente.");
      return;
    }

    if (!isValidNumeric) {
      setErrorMessage("Ingresa un monto de abono válido mayor a 0.");
      return;
    }

    if (parsedAmount > currentBalance) {
      setErrorMessage(
        `El abono no puede superar la deuda actual (Bs ${currentBalance.toFixed(2)}).`
      );
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const res = await registerPatientPayment({
        patientId: patient.id,
        amountPaid: parsedAmount,
        description,
      });

      if (res.code === 200) {
        showToast(
          "Abono Registrado",
          `Se abonó Bs ${res.content.amountPaid.toFixed(2)}. Nuevo saldo: Bs ${res.content.newBalance.toFixed(2)}.`,
          "success"
        );
        onPaymentSuccess?.(res.content);
        onClose();
      } else {
        setErrorMessage(res.message || "No se pudo registrar el abono.");
        showToast("Error", res.message || "No se pudo registrar el abono.", "error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={() => !isSaving && onClose()}
      onConfirm={handleConfirm}
      title="Registrar Abono"
      subtitle={patientFullName || "Paciente"}
      size="lg"
      confirmText={isSaving ? "Registrando..." : "Registrar Abono"}
      cancelText="Cancelar"
      isProcessing={isSaving}
      enableButtonConfirm={currentBalance > 0}
    >
      <div className="space-y-4">
        {/* Resumen de saldo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
                Deuda Actual
              </span>
              <Wallet className="w-4 h-4 text-amber-700" />
            </div>
            <p className="text-2xl font-black text-amber-900 tabular-nums mt-1">
              Bs {currentBalance.toFixed(2)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Nuevo Saldo
              </span>
              <DollarSign className="w-4 h-4 text-slate-500" />
            </div>
            <p
              className={`text-2xl font-black tabular-nums mt-1 ${
                projectedBalance > 0 ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              Bs {projectedBalance.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Formulario de abono */}
        {currentBalance <= 0 ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
            <p className="text-sm font-bold text-emerald-800">
              Este paciente no tiene deuda pendiente.
            </p>
            <p className="text-xs text-emerald-700 mt-1">
              Su saldo actual se encuentra en Bs 0.00.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Monto a abonar (Bs)
                </label>
                <button
                  type="button"
                  onClick={handlePayFull}
                  disabled={isSaving}
                  className="text-xs font-bold text-[#117192] hover:text-[#052A3D] underline cursor-pointer disabled:opacity-50"
                >
                  Pagar total (Bs {currentBalance.toFixed(2)})
                </button>
              </div>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="0.01"
                  max={currentBalance}
                  step="0.01"
                  placeholder="0.00"
                  value={amountPaid}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  disabled={isSaving}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Descripción / Observación (opcional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSaving}
                placeholder="Ej. Abono en efectivo, transferencia QR..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            {errorMessage && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {errorMessage}
              </p>
            )}
          </div>
        )}

        {/* Historial reciente de movimientos */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-[#117192]" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Historial de Movimientos
            </h4>
          </div>

          {loadingMovements ? (
            <p className="text-xs text-slate-400 py-2">Cargando movimientos...</p>
          ) : movements.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">
              No hay movimientos registrados para este paciente.
            </p>
          ) : (
            <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 pr-1">
              {movements.map((mov) => {
                const isPayment = mov.movement_type === "PAYMENT";
                return (
                  <div
                    key={mov.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                            isPayment
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {isPayment ? "Abono" : "Consulta"}
                        </span>
                        <span className="text-slate-400">
                          {mov.created_at
                            ? new Date(mov.created_at).toLocaleDateString("es-ES")
                            : ""}
                        </span>
                      </div>
                      {mov.description && (
                        <p className="text-slate-600 truncate mt-0.5">
                          {mov.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0 tabular-nums">
                      <p className="font-bold text-emerald-700">
                        + Bs {Number(mov.amount_paid || 0).toFixed(2)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Saldo: Bs {Number(mov.new_balance || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default PatientPaymentModal;
