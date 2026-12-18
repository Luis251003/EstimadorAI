import type { ButtonHTMLAttributes } from "react";
import Icon, { type IconName } from "@/components/Icon/Icon";
import "@/components/Button/Button.css";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: IconName;
}
export default function Button({
  variant = "secondary",
  icon,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={"button button--" + variant + " " + className}
      {...props}
    >
      {icon && <Icon name={icon} size={17} />}
      <span className="button__content">{children}</span>
    </button>
  );
}
