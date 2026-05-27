import { useEffect, useState } from "react";

const WEEKLY_MENU_URL = "http://localhost:4000/weekly-menu/";
const CURRENT_MENU_URL = "http://localhost:4000/current-menu/";

export default function ChooseMenuPopover({ isOpen }) {
  const [menus, setMenus] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectionError, setSelectionError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    async function fetchMenus() {
      setIsLoading(true);
      setErrorMessage("");
      setSelectionError("");

      try {
        const [menusRes, currentMenuRes] = await Promise.all([
          fetch(WEEKLY_MENU_URL),
          fetch(CURRENT_MENU_URL)
        ]);

        if (!menusRes.ok) {
          throw new Error(`GET weekly-menu: ${menusRes.status}`);
        }

        if (!currentMenuRes.ok) {
          throw new Error(`GET current-menu: ${currentMenuRes.status}`);
        }

        const data = await menusRes.json();
        const currentMenu = await currentMenuRes.json();
        const currentMenuId = currentMenu?.weekly_menu_id;
        const visibleMenus = Array.isArray(data)
          ? data.filter((menu) => Number(menu.id) !== Number(currentMenuId))
          : [];

        if (isMounted) {
          setMenus(visibleMenus);
        }
      } catch (error) {
        if (isMounted) {
          setMenus([]);
          setErrorMessage("No se pudieron cargar los menus.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchMenus();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  async function handleMenuSelect(menuId) {
    if (isSelecting) return;

    setIsSelecting(true);
    setSelectedMenuId(menuId);
    setSelectionError("");

    try {
      const res = await fetch(CURRENT_MENU_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekly_menu_id: menuId })
      });

      if (!res.ok) {
        throw new Error(`PUT current-menu: ${res.status}`);
      }

      window.location.reload();
    } catch (error) {
      setSelectionError("No se pudo elegir este menu.");
      setIsSelecting(false);
      setSelectedMenuId(null);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="choose-menu-popover"
      id="choose-menu-popover"
      role="dialog"
      aria-label="Elegir menu semanal"
    >
      <p className="choose-menu-popover-title">Menus semanales</p>

      <div className="choose-menu-popover-content" aria-live="polite">
        {isLoading ? <p className="choose-menu-popover-message">Cargando menus...</p> : null}

        {!isLoading && errorMessage ? (
          <p className="choose-menu-popover-message choose-menu-popover-error">
            {errorMessage}
          </p>
        ) : null}

        {!isLoading && !errorMessage && selectionError ? (
          <p className="choose-menu-popover-message choose-menu-popover-error">
            {selectionError}
          </p>
        ) : null}

        {!isLoading && !errorMessage && menus.length === 0 ? (
          <p className="choose-menu-popover-message">No hay otros menus guardados.</p>
        ) : null}

        {!isLoading && !errorMessage && menus.length > 0 ? (
          <ul className="choose-menu-list">
            {menus.map((menu) => (
              <li className="choose-menu-list-item" key={menu.id}>
                <button
                  type="button"
                  className="choose-menu-card"
                  disabled={isSelecting}
                  onClick={() => handleMenuSelect(menu.id)}
                >
                  <span className="choose-menu-card-name">
                    {selectedMenuId === menu.id ? "Eligiendo..." : menu.name}
                  </span>
                  {menu.description ? (
                    <span className="choose-menu-card-description">{menu.description}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
