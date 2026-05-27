import { useState } from "react";

export default function CreateMenuModal({ onClose, onConfirm }) {
  const [menuName, setMenuName] = useState("");
  const [description, setDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function handleClose() {
    if (!isSaving) {
      onClose();
    }
  }

  async function handleConfirm() {
    if (isSaving) return;

    const trimmedName = menuName.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setErrorMessage("Escribe un nombre para guardar este men\u00fa.");
      return;
    }

    setErrorMessage("");
    setIsSaving(true);

    try {
      await onConfirm({
        name: trimmedName,
        description: trimmedDescription
      });
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMessage(
        err?.message || "No se pudo guardar el men\u00fa. Intenta de nuevo."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="create-menu-modal-overlay" onClick={handleClose}>
      <div
        className="create-menu-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-menu-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="create-menu-modal-title" id="create-menu-modal-title">
          {"Guardar men\u00fa"}
        </h2>

        <div className="create-menu-modal-fields">
          <label className="create-menu-modal-label" htmlFor="create-menu-name">
            {"Nombre del men\u00fa"}
          </label>
          <input
            id="create-menu-name"
            className="create-menu-modal-input"
            type="text"
            value={menuName}
            disabled={isSaving}
            onChange={(event) => {
              setMenuName(event.target.value);
              if (errorMessage) setErrorMessage("");
            }}
            autoComplete="off"
          />

          <label className="create-menu-modal-label" htmlFor="create-menu-description">
            Descripci&oacute;n
          </label>
          <textarea
            id="create-menu-description"
            className="create-menu-modal-input create-menu-modal-textarea"
            value={description}
            disabled={isSaving}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
          />
        </div>

        {errorMessage ? <p className="create-menu-modal-error">{errorMessage}</p> : null}

        <button
          type="button"
          className="notebook-button create-menu-modal-confirm"
          onClick={handleConfirm}
          disabled={isSaving}
        >
          {isSaving ? "Guardando..." : "Confirmar"}
        </button>
      </div>
    </div>
  );
}
