// button.types.ts
export type ButtonSize = "small" | "medium" | "large";
export type ButtonShape = "square" | "rounded" | "circle";

export interface ButtonProps {
  size?: ButtonSize;
  shape?: ButtonShape;
  // Other props like onClick, children, disabled, etc.
  onClick: () => void;
  children: React.ReactNode;
}