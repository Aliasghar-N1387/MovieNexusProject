import { useCallback, useState } from "react";
import { ModalContext } from "../components/modal/ModalContext.jsx";

import GlobalModal from "../components/modal/GlobalModal.jsx";

export default function ModalProvider({ children }) {
  const [modal, setModal] = useState(null);

  const openModal = useCallback((config) => {
    setModal(config);
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  return (
    <ModalContext.Provider
      value={{
        openModal,
        closeModal,
        isOpen: !!modal,
      }}
    >
      {children}

      <GlobalModal
        isOpen={!!modal}
        onClose={closeModal}
        title={modal?.title}
        size={modal?.size}
        closeOnBackdrop={modal?.closeOnBackdrop}
      >
        {modal?.content}
      </GlobalModal>
    </ModalContext.Provider>
  );
}
