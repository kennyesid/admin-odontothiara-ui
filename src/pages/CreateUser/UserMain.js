// 1. React y librerías externas
import React, { useEffect, useState } from 'react';
// 2. Servicios y Utilidades (Capa de datos)
import { createPatient, getAllPatients, saveOrUpdatePatient, userService } from '@/services/user/UserService';
import { showToast } from '@/utils/showToast';
// 3. Componentes de la aplicación
import UserForm from '@/pages/CreateUser/UserForm';
import UserDataTable from '@/components/DataTable/UserDataTable';
import ButtonGeneric from '@/components/Common/Button/ButtonGeneric';
import PatientPaymentModal from '@/pages/CreateUser/PatientPaymentModal';
// 4. Estilos y Constantes
import { STYLE_ROOT } from '@/styles/styleGeneric';
import { INITIAL_PATIENT_STATE } from '@/constants/UserConstants';

const UserMain = () => {
  const [levelSection, setLevelSection] = useState(1);
  const [view, setView] = useState("userIndex");
  const [patients, setPatients] = useState([]);
  // const [patientData, setPatientData] = useState(INITIAL_PATIENT_STATE);
  const [patientData, setPatientData] = useState([]);
  const [selectedPatientForPayment, setSelectedPatientForPayment] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const loadPatients = async () => {
    const response = await getAllPatients();

    if (response.code === 200) {
      setPatients(response.content);
    } else {
      console.error(response.message);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSave = async (intoPatientData) => {
    const response = await saveOrUpdatePatient(intoPatientData);

    if (response.code === 200 || response.code === 201) {
      showToast(
        "Registro Exitoso",
        "El paciente ha sido guardado en la base de datos.",
        "success"
      );

      const patientsResponse = await getAllPatients();

      if (patientsResponse.code === 200) {
        setPatients(patientsResponse.content);
      }

      setPatientData({});
      setView("userIndex");
    } else {
      console.error(response.message);
    }
  };

  const handleNewUser = () => {
    setLevelSection(1);
    setPatientData({});
    setView("userForm");
  };

  const handleTestToast = () => {
    showToast(
      "Test Toast",
      "This is a test toast message.",
      "success"
    );
  };

  const handleEdit = (patient) => {
    setPatientData(patient);
    setView("userForm");
  };

  const handleDelete = (patient) => {
    setPatientData(patient);
    setView("userForm");
  };

  const handleOpenPaymentModal = (patient) => {
    setSelectedPatientForPayment(patient);
    setIsPaymentModalOpen(true);
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setSelectedPatientForPayment(null);
  };

  const handlePaymentSuccess = async () => {
    await loadPatients();
  };

  // useEffect(() => {
  //   const loadPatients = async () => {
  //     const response = await getAllPatients();

  //     if (response.code === 200) {
  //       setPatientData(response.content);
  //     } else {
  //       console.error(response.message);
  //     }
  //   };
  //   loadPatients();
  // }, []);

  return (
    // <div className="h-full w-full font-sans flex flex-col overflow-hidden">
    <>
      {view === "userIndex" ? (
        <div className="flex flex-col h-full overflow-hidden">
          <div className={`mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-3 md:px-12 shadow-sm border border-slate-100 flex-shrink-0 ${STYLE_ROOT.roundedPanelMain}`}>
            <div>
              <h1 className="text-3xl font-black text-[#052a3d] tracking-tight">
                Pacientes
              </h1>
            </div>
            {/* <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-200">
            </div> */}
          </div>
          <div className={`bg-white shadow-sm border border-slate-100 flex flex-col flex-1 overflow-hidden ${STYLE_ROOT.roundedPanelMain}`}>
            <div className="flex-1 overflow-y-auto p-8 md:px-12 custom-scrollbar">
              <div className="w-full mb-4">
                <div className="w-full md:w-1/3 max-w-xs lg:max-w-[30%]">
                  <ButtonGeneric
                    variant="primary"
                    onClick={handleNewUser}
                  >
                    Nuevo Usuario
                  </ButtonGeneric>
                </div>
              </div>
              <UserDataTable
                patients={patients}
                onAddNew={handleNewUser}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onPayment={handleOpenPaymentModal}
              />
              {/* <UserDataTable
                patients={patientData}
                onAddNew={() => setView("userForm")}
                onEdit={handleEdit}
                onDelete={handleDelete}
              /> */}
            </div>
          </div>

          <PatientPaymentModal
            isOpen={isPaymentModalOpen}
            patient={selectedPatientForPayment}
            onClose={handleClosePaymentModal}
            onPaymentSuccess={handlePaymentSuccess}
          />
        </div>
      ) : (
        <UserForm
          formData={patientData}
          setFormData={setPatientData}
          onSave={handleSave}
        />
      )
      }
    </ >
  );
};

export default UserMain;