import { useState } from "react";
import Icon from "@/components/Icon/Icon";
import "@/components/TagInput/TagInput.css";
interface TagInputProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
}
export default function TagInput({
  label,
  values,
  onChange,
  placeholder,
}: TagInputProps) {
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
    <div className="tag-input">
      {values.map((value, index) => (
        <span className="tag-input__tag" key={value}>
          {value}
          <button
            type="button"
            aria-label={"Quitar " + label + ": " + value}
            onClick={() =>
              onChange(values.filter((_, itemIndex) => itemIndex !== index))
            }
          >
            <Icon name="x" size={11} />
          </button>
        </span>
      ))}
      <input
        aria-label={label + ": nueva etiqueta"}
        placeholder={placeholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={add}
        onKeyDown={(event) => {
          if (
            (event.key === "Enter" || event.key === ",") &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            add();
          }
        }}
      />
    </div>
  );
}
