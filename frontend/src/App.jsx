import { useState } from "react";
import Tabs from "./Tabs.jsx";
import Notebook from "./Notebook.jsx";
import WeekView from "./WeekView.jsx";
import CreateMenuView from "./CreateMenuView.jsx";
import MealsView from "./MealsView.jsx";
import ChooseMenuPopover from "./ChooseMenuPopover.jsx";
import { downloadShoppingList } from "./downloadShoppingList.js";
import "./styles.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("week");
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isChooseMenuOpen, setIsChooseMenuOpen] = useState(false);

  const tabs = {
    week: {
      title: "Esta semana",
      content: <WeekView />
    },
    create: {
      title: "Crear men\u00fa semanal",
      content: (
        <CreateMenuView
          isSaveModalOpen={isSaveModalOpen}
          setIsSaveModalOpen={setIsSaveModalOpen}
        />
      )
    },
    meals: {
      title: "Recetas",
      content: <MealsView />
    }
  };

  const { title, content } = tabs[activeTab];

  async function handleShoppingListClick() {
    try {
      await downloadShoppingList();
    } catch (error) {
      console.error(error);
      alert("No se pudo descargar la lista de compras.");
    }
  }

  const actions =
    activeTab === "week" ? (
      <>
        <button
          type="button"
          className="notebook-button"
          onClick={handleShoppingListClick}
        >
          Lista de compras
        </button>
        <div className="choose-menu-anchor">
          <ChooseMenuPopover isOpen={isChooseMenuOpen} />
          <button
            type="button"
            className="notebook-button choose-menu-button"
            aria-controls="choose-menu-popover"
            aria-expanded={isChooseMenuOpen}
            onClick={() => setIsChooseMenuOpen((isOpen) => !isOpen)}
          >
            Elegir Menu
          </button>
        </div>
      </>
    ) : activeTab === "create" ? (
      <button
        type="button"
        className="notebook-button"
        onClick={() => setIsSaveModalOpen(true)}
      >
        + Guardar Menu
      </button>
    ) : null;

  return (
    <div className="page">
      <div className="notebook-wrap">
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <Notebook title={title} actions={actions}>
          {content}
        </Notebook>
      </div>
    </div>
  );
}
