import { useState } from "react";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import "@/components/ListEditor/ListEditor.css";
interface ListEditorProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
}
export default function ListEditor({
  label,
  values,
  onChange,
  placeholder,
}: ListEditorProps) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (
      !values.some(
        (item) => item.toLocaleLowerCase() === value.toLocaleLowerCase(),
      )
    )
      onChange([...values, value]);
    setDraft("");
  };
  return (
    <div className="list-editor">
      {values.length > 0 && (
        <ul className="list-editor__list">
          {values.map((value, index) => (
            <li key={value}>
              <span>{value}</span>
              <button
                type="button"
                className="icon-button"
                aria-label={"Eliminar " + label + ": " + value}
                onClick={() =>
                  onChange(values.filter((_, itemIndex) => itemIndex !== index))
                }
              >
                <Icon name="x" size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="list-editor__add">
        <input
          aria-label={label + ": nuevo elemento"}
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button
          icon="plus"
          className="list-editor__button"
          aria-label={"Agregar " + label}
          disabled={!draft.trim()}
          onClick={add}
        >
          Agregar
        </Button>
      </div>
    </div>
  );
}
