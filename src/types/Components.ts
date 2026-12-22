import type { InputHTMLAttributes, MouseEvent, ReactNode } from "react";

export type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  wrapperClassName?: string;
};

export type ConfirmationButtonProps = {
  fnc?: (event: MouseEvent<HTMLButtonElement>) => void;
  type?: "submit" | "button" | "reset";
  text?: string;
  className?: string;
  name?: string;
  disabled?: boolean;
  color?: "primary" | "danger" | "success" | "neutral";
};

export type NotificationProps = {
  message: string;
  visible?: boolean;
  onClose?: () => void;
  duration?: number;
};

export type SidebarLayerProps = {
  children: ReactNode;
  header: string;
};
