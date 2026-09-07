import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function StyleTextField({
  label,
  multiline,
  ...inputProps
}: {
  label: string;
  multiline?: boolean;
  value: string;
  maxLength: number;
  onBlur: () => void;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  className?: string;
}) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      {multiline ? <Textarea {...inputProps} /> : <Input {...inputProps} />}
    </label>
  );
}
