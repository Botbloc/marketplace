
import type { InputFieldProps } from "../../types/Components";

/** Applies the shared input wrapper while forwarding native input attributes. */
const InputField = ({
  wrapperClassName = "InputField",
  className,
  type = "text",
  ...props
}: InputFieldProps) => {
  return (
    <div className={wrapperClassName}>
      <input type={type} className={className} {...props} />
    </div>
  );
};

export default InputField;
